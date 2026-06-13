#!/usr/bin/env python3
"""문서 허브를 중앙 기록부(registry)에 등록/해제 — doc-hub 스킬.

`/doc-hub` 설치 마지막에 호출되어, 만든 허브를 한 곳(기록부)에 적는다.
Electron 앱은 이 기록부만 읽어 모든 허브를 모아 보여준다(디스크 스캔 없음).

기록부 위치(고정 기본값):  ~/.doc-hub/registry.json
  { "version": 1, "projects": [ { id, name, docsRoot, indexFile, hasPrivate,
                                  source, installedAt, updatedAt }, ... ] }

사용법:
  register.py <docsRoot> <name> <indexFile> <hasPrivate:0|1> [source]
  register.py --remove <docsRoot>
  register.py --list
"""

from __future__ import annotations

import datetime
import hashlib
import json
import os
import sys
from pathlib import Path

REGISTRY = Path.home() / ".doc-hub" / "registry.json"


def load():
    if REGISTRY.exists():
        try:
            data = json.loads(REGISTRY.read_text(encoding="utf-8"))
            if isinstance(data, dict) and isinstance(data.get("projects"), list):
                return data
        except Exception:
            pass
    return {"version": 1, "projects": []}


def save(data):
    REGISTRY.parent.mkdir(parents=True, exist_ok=True)
    tmp = REGISTRY.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, REGISTRY)  # 원자적 교체 — 중간에 깨진 파일이 남지 않게


def project_id(docs_root):
    return hashlib.sha1(docs_root.encode("utf-8")).hexdigest()[:10]


def now():
    return datetime.datetime.now().isoformat(timespec="seconds")


def upsert(docs_root, name, index_file, has_private, source):
    docs_root = os.path.abspath(docs_root)
    data = load()
    projects = data.setdefault("projects", [])
    for p in projects:
        if os.path.abspath(p.get("docsRoot", "")) == docs_root:
            p.update({
                "name": name,
                "indexFile": index_file,
                "hasPrivate": bool(has_private),
                "updatedAt": now(),
            })
            save(data)
            print(f"updated: {name} → {docs_root}")
            return
    projects.append({
        "id": project_id(docs_root),
        "name": name,
        "docsRoot": docs_root,
        "indexFile": index_file,
        "hasPrivate": bool(has_private),
        "source": source or "skill",
        "installedAt": now(),
        "updatedAt": now(),
    })
    save(data)
    print(f"registered: {name} → {docs_root}")


def remove(docs_root):
    docs_root = os.path.abspath(docs_root)
    data = load()
    before = len(data.get("projects", []))
    data["projects"] = [p for p in data.get("projects", [])
                        if os.path.abspath(p.get("docsRoot", "")) != docs_root]
    save(data)
    print(f"removed {before - len(data['projects'])} entry: {docs_root}")


def main(argv):
    if not argv:
        print(__doc__)
        return 1
    if argv[0] == "--list":
        for p in load().get("projects", []):
            print(f"  [{p.get('id')}] {p.get('name')}  ({p.get('docsRoot')})")
        return 0
    if argv[0] == "--remove":
        if len(argv) < 2:
            print("사용법: register.py --remove <docsRoot>")
            return 1
        remove(argv[1])
        return 0
    if len(argv) < 4:
        print("사용법: register.py <docsRoot> <name> <indexFile> <hasPrivate:0|1> [source]")
        return 1
    docs_root, name, index_file = argv[0], argv[1], argv[2]
    has_private = argv[3] in ("1", "true", "True", "yes")
    source = argv[4] if len(argv) > 4 else "skill"
    upsert(docs_root, name, index_file, has_private, source)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
