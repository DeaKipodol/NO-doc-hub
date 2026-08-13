#!/usr/bin/env python3
"""문서 허브 데이터 생성기 (범용) — doc-hub 스킬 템플릿.

이 스크립트가 있는 _hub/ 의 부모 폴더를 "문서 루트"로 보고, 그 아래의
md / html / 이미지 문서를 훑어 브라우저가 읽을 데이터 한 덩어리를 굽는다.

생성물:
  - _hub/data.public.js : 공용. private 폴더 제외. index.html 이 읽음. → 커밋 O
  - index.html          : 공용 진입점 (index.template.html 에서 생성)
  - (private 폴더가 지정된 경우에만 추가로)
    - _hub/data.dev.js   : 전체. private 포함. index.dev.html 이 읽음. → gitignore
    - index.dev.html     : 개인 진입점
    - .gitignore         : data.dev.js · index.dev.html 커밋 차단 보장

설정 파일:  _hub/hub.config.json  (없으면 합리적 기본값)
  {
    "title": "...",          # 허브 제목 (사이드바·환영 화면·탭 타이틀)
    "mark":  "M",            # 브랜드 한 글자 마크
    "lede":  "...",          # 환영 화면 한 줄 설명
    "private_dirs": [...],   # 공용에서 제외할 최상위 폴더명 목록. 비면 단일 빌드.
    "skip_dirs":   [...]     # 아예 무시할 폴더명 (기본 _hub/.git/__pycache__/.obsidian/node_modules)
  }

사용법:  python3 _hub/build.py
"""

from __future__ import annotations

import copy
import datetime
import json
import sys
from pathlib import Path

HUB_DIR = Path(__file__).resolve().parent
DOCS_ROOT = HUB_DIR.parent
CONFIG_PATH = HUB_DIR / "hub.config.json"
TEMPLATE_PATH = HUB_DIR / "index.template.html"
INDEX = DOCS_ROOT / "index.html"
INDEX_DEV = DOCS_ROOT / "index.dev.html"

DEFAULT_SKIP = {"_hub", ".git", "__pycache__", ".obsidian", "node_modules"}
SKIP_NAMES = {".DS_Store", ".gitmodules", ".gitignore"}
SKIP_PATHS = {"index.html", "index.dev.html"}  # 허브 진입점 자기 자신 (자기참조 방지)

MD_EXT = {".md", ".markdown"}
HTML_EXT = {".html", ".htm"}
IMG_EXT = {".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"}


def load_config():
    cfg = {
        "title": DOCS_ROOT.name + " 문서 허브",
        "mark": (DOCS_ROOT.name[:1] or "D").upper(),
        "lede": "이 폴더의 문서를 한 곳에서.<br>왼쪽에서 문서를 고르면 여기 펼쳐집니다.",
        "lang": "en",
        "private_dirs": [],
        "skip_dirs": [],
    }
    if CONFIG_PATH.exists():
        try:
            user = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
            if isinstance(user, dict):
                cfg.update({k: v for k, v in user.items() if v is not None})
        except Exception as e:  # 설정이 깨져도 빌드는 진행
            print(f"  ! hub.config.json 읽기 실패({e}) — 기본값 사용")
    cfg["private_dirs"] = set(cfg.get("private_dirs") or [])
    cfg["skip_dirs"] = DEFAULT_SKIP | set(cfg.get("skip_dirs") or [])
    return cfg


def classify(path):
    ext = path.suffix.lower()
    if ext in MD_EXT:
        return "md"
    if ext in HTML_EXT:
        return "html"
    if ext in IMG_EXT:
        return "image"
    return None


def collect(cfg):
    """전체(개인) 기준 files dict + tree. private 폴더는 private 표식만 달고 포함."""
    files = {}
    private_dirs = cfg["private_dirs"]
    skip_dirs = cfg["skip_dirs"]

    def is_private(rel):
        return rel.split("/", 1)[0] in private_dirs

    def walk(folder):
        dirs, leaves = [], []
        for entry in sorted(folder.iterdir(), key=lambda p: p.name.lower()):
            if entry.name in SKIP_NAMES or entry.name.startswith("._"):
                continue
            if entry.is_dir():
                if entry.name in skip_dirs:
                    continue
                # 폴더는 비어 있어도 항상 트리에 노출한다 (구조가 바로 보이도록).
                node = {"type": "dir", "name": entry.name, "children": walk(entry)}
                if entry.name in private_dirs:
                    node["private"] = True
                dirs.append(node)
                continue

            kind = classify(entry)
            if not kind:
                continue
            rel = entry.relative_to(DOCS_ROOT).as_posix()
            if rel in SKIP_PATHS:
                continue
            priv = is_private(rel)

            # 정렬용 시간값(초). 생성순=ctime(맥은 birthtime), 편집순=mtime.
            st = entry.stat()
            mtime = int(st.st_mtime)
            ctime = int(getattr(st, "st_birthtime", st.st_ctime))
            # 제목은 파일명(확장자 뗀 것)을 쓴다 — 문서 첫 줄(H1)이 아니라.
            if kind == "md":
                text = entry.read_text(encoding="utf-8", errors="replace")
                meta = {"type": "md", "title": entry.stem, "content": text, "mtime": mtime, "ctime": ctime}
            elif kind == "html":
                meta = {"type": "html", "title": entry.stem, "mtime": mtime, "ctime": ctime}
            else:
                meta = {"type": "image", "title": entry.stem, "mtime": mtime, "ctime": ctime}
            if priv:
                meta["private"] = True
            files[rel] = meta

            leaf = {"type": kind, "name": entry.name, "title": meta["title"], "path": rel}
            if priv:
                leaf["private"] = True
            leaves.append(leaf)
        return dirs + leaves

    return walk(DOCS_ROOT), files


def prune_public(tree):
    """private 노드를 제거한 공용 트리 사본. 빈 폴더는 유지(구조 노출)."""
    out = []
    for node in tree:
        if node.get("private"):
            continue
        if node["type"] == "dir":
            kids = prune_public(node["children"])
            out.append({"type": "dir", "name": node["name"], "children": kids})
        else:
            out.append({k: v for k, v in node.items() if k != "private"})
    return out


def count(files):
    c = {"md": 0, "html": 0, "image": 0}
    for m in files.values():
        c[m["type"]] += 1
    return c


def emit(path, payload):
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    path.write_text(
        "// 자동 생성 파일 — 직접 수정 금지. `python3 _hub/build.py` 로 재생성.\n"
        f"window.DOCS = {body};\n",
        encoding="utf-8",
    )
    return path.stat().st_size / 1024


def render_index(cfg, data_file):
    """index.template.html 을 설정값으로 채워 HTML 문자열 반환."""
    tpl = TEMPLATE_PATH.read_text(encoding="utf-8")
    return (tpl.replace("{{TITLE}}", cfg["title"])
               .replace("{{MARK}}", cfg["mark"])
               .replace("{{LEDE}}", cfg["lede"])
               .replace("{{DATA_FILE}}", data_file))


def ensure_gitignore(wanted):
    """data.dev.js · index.dev.html 이 절대 커밋되지 않도록 .gitignore 보장."""
    gi = DOCS_ROOT / ".gitignore"
    lines = gi.read_text(encoding="utf-8").splitlines() if gi.exists() else []
    marker = "# 문서 허브 — 개인 전용(절대 커밋 금지)"
    changed = False
    if marker not in [l.strip() for l in lines]:
        if lines and lines[-1].strip():
            lines.append("")
        lines.append(marker)
        changed = True
    for w in wanted:
        if w not in [l.strip() for l in lines]:
            lines.append(w)
            changed = True
    if changed:
        gi.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return changed


def build():
    if not TEMPLATE_PATH.exists():
        print("  ! index.template.html not found — cannot locate hub shell. Aborting")
        return 1

    cfg = load_config()
    has_private = bool(cfg["private_dirs"])
    tree_all, files_all = collect(cfg)
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")

    # 공용: private 제외
    files_pub = {k: {kk: vv for kk, vv in v.items() if kk != "private"}
                 for k, v in files_all.items() if not v.get("private")}
    pub_payload = {
        "generatedAt": now,
        "lang": cfg.get("lang", "en"),
        "mode": "public",
        "counts": count(files_pub),
        "tree": prune_public(copy.deepcopy(tree_all)),
        "files": files_pub,
    }
    kb_pub = emit(HUB_DIR / "data.public.js", pub_payload)
    INDEX.write_text(render_index(cfg, "_hub/data.public.js"), encoding="utf-8")

    cp = pub_payload["counts"]
    print(f"✓ data.public.js ({kb_pub:.0f} KB) · index.html — md {cp['md']} html {cp['html']} image {cp['image']}")

    # 개인(전체): private 폴더가 지정된 경우에만 별도 빌드
    if has_private:
        dev_payload = {
            "generatedAt": now,
            "lang": cfg.get("lang", "en"),
            "mode": "dev",
            "counts": count(files_all),
            "tree": tree_all,
            "files": files_all,
        }
        kb_dev = emit(HUB_DIR / "data.dev.js", dev_payload)
        INDEX_DEV.write_text(render_index(cfg, "_hub/data.dev.js"), encoding="utf-8")
        gi_changed = ensure_gitignore(["_hub/data.dev.js", "index.dev.html", "_hub/__pycache__/"])
        cd = dev_payload["counts"]
        priv = len(files_all) - len(files_pub)
        print(f"✓ data.dev.js ({kb_dev:.0f} KB) · index.dev.html — md {cd['md']} html {cd['html']} image {cd['image']}")
        print(f"  Private files {priv}개 ({', '.join(sorted(cfg['private_dirs']))})  excluded from public build")
        if gi_changed:
            print("  .gitignore updated (data.dev.js · index.dev.html blocked from commit)")

    # 구버전 단일 데이터 파일 정리
    old = HUB_DIR / "data.js"
    if old.exists():
        old.unlink()
    return 0


if __name__ == "__main__":
    sys.exit(build())
