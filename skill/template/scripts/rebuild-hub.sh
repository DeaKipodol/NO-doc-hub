#!/bin/bash
# Claude가 문서를 고치면 허브 데이터를 다시 굽는다. PostToolUse(Edit|Write|MultiEdit) 훅용.
# stdin JSON 의 tool_input.file_path 가 문서 루트 안의 파일일 때만 build.py 를 돌린다.
#  - 문서 루트(_hub 의 부모)는 인자 $1 로 받는다.  사용법: rebuild-hub.sh <문서_루트_절대경로>
#  - _hub/ (허브 셸·생성물) 변경은 무시 → 무의미한 재빌드·루프 방지
#  - 문서 루트 밖의 편집도 무시

DOCS_ROOT="$1"
[ -n "$DOCS_ROOT" ] || exit 0
BUILD="$DOCS_ROOT/_hub/build.py"
[ -f "$BUILD" ] || exit 0

FP="$(python3 -c 'import sys, json
try:
    print(json.load(sys.stdin).get("tool_input", {}).get("file_path", ""))
except Exception:
    print("")' 2>/dev/null)"

# 편집 파일이 문서 루트 안인지, _hub 생성물은 아닌지 판정
case "$FP" in
  "$DOCS_ROOT"/_hub/*) exit 0 ;;                                  # 허브 셸·생성물 → 무시
  "$DOCS_ROOT"/*)      python3 "$BUILD" >/dev/null 2>&1 || true ;; # 문서 → 재빌드
esac
exit 0
