#!/usr/bin/env python3
"""문서 허브 백그라운드 워처 — doc-hub 스킬.

이 스크립트가 있는 _hub/ 의 부모(문서 루트)를 일정 간격으로 폴링하며
파일/폴더 변경(추가·수정·삭제·이름변경, 빈 폴더 생성 포함)을 감지하면
build.py 를 다시 돌린다. Claude 훅과 달리 사람이 손으로 고친 변경도 잡는다.

  python3 _hub/watch.py [간격초=1.5]

중단: Ctrl-C. 백그라운드 실행 후 끄려면 해당 프로세스를 kill.
의존성 없음(표준 라이브러리만). 심볼릭 링크 폴더도 따라가되 순환은 막는다.
"""

from __future__ import annotations

import os
import subprocess
import sys
import time
from pathlib import Path

HUB_DIR = Path(__file__).resolve().parent
DOCS_ROOT = HUB_DIR.parent
BUILD = HUB_DIR / "build.py"

SKIP_DIRS = {"_hub", ".git", "__pycache__", ".obsidian", "node_modules"}
SKIP_NAMES = {".DS_Store"}


def signature():
    """문서 루트의 (경로, mtime, size) 스냅샷. 폴더 mtime 도 포함해 빈 폴더 생성도 감지."""
    sig = []
    visited = set()  # 심볼릭 순환 차단용 realpath 집합
    stack = [DOCS_ROOT]
    while stack:
        folder = stack.pop()
        real = os.path.realpath(folder)
        if real in visited:
            continue
        visited.add(real)
        try:
            entries = list(os.scandir(folder))
        except OSError:
            continue
        for e in entries:
            name = e.name
            if name in SKIP_NAMES or name.startswith("._"):
                continue
            try:
                if e.is_dir():
                    if name in SKIP_DIRS or name.startswith("."):
                        continue  # 생성물(_hub)·숨김 폴더는 감시 제외
                    st = e.stat()
                    sig.append((e.path, st.st_mtime))
                    stack.append(Path(e.path))
                else:
                    st = e.stat()
                    sig.append((e.path, st.st_mtime, st.st_size))
            except OSError:
                pass
    return tuple(sorted(sig))


def rebuild():
    subprocess.run(
        [sys.executable, str(BUILD)],
        cwd=str(DOCS_ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main():
    interval = 1.5
    if len(sys.argv) > 1:
        try:
            interval = max(0.3, float(sys.argv[1]))
        except ValueError:
            pass
    if not BUILD.exists():
        print(f"[doc-hub watch] build.py 없음: {BUILD}")
        return 1
    rebuild()  # 시작할 때 한 번 최신화
    last = signature()
    print(f"[doc-hub watch] 감시 시작 — {DOCS_ROOT} (간격 {interval}s). 중단은 Ctrl-C.")
    while True:
        time.sleep(interval)
        cur = signature()
        if cur != last:
            last = cur
            rebuild()
            print("[doc-hub watch] 변경 감지 → 재빌드 완료. 브라우저 새로고침(⌘R) 하세요.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print("\n[doc-hub watch] 종료")
