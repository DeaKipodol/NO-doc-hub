#!/bin/bash
# 문서 허브를 연다. 이미 브라우저 탭에 열려 있으면 그 탭으로 포커스만 주고
# 새 탭을 만들지 않는다. AppleScript 권한이 없으면 조용히 새로 여는 동작으로 degrade.
#
# 사용법: open-hub.sh <열_파일의_절대경로>
#   예) open-hub.sh /Users/me/proj/docs/index.dev.html
#
# Claude Code SessionStart(startup) 훅에서 호출하도록 설계됨.

FILE="$1"
[ -n "$FILE" ] && [ -f "$FILE" ] || exit 0

# URL 매칭용 꼬리: 끝 3개 경로 요소 (한글 경로 인코딩 차이를 피하려 ASCII 비교는 부분일치)
NAME="$(basename "$FILE")"
P1="$(basename "$(dirname "$FILE")")"
P2="$(basename "$(dirname "$(dirname "$FILE")")")"
TAIL="$P2/$P1/$NAME"

focus_chromium() {
  osascript 2>/dev/null <<EOF
if application "$1" is running then
  tell application "$1"
    repeat with w in windows
      set i to 0
      repeat with t in tabs of w
        set i to i + 1
        if (URL of t) contains "$TAIL" then
          set active tab index of w to i
          set index of w to 1
          activate
          return "FOUND"
        end if
      end repeat
    end repeat
  end tell
end if
return "NOTFOUND"
EOF
}

focus_safari() {
  osascript 2>/dev/null <<EOF
if application "Safari" is running then
  tell application "Safari"
    repeat with w in windows
      repeat with t in tabs of w
        if (URL of t) contains "$TAIL" then
          set current tab of w to t
          set index of w to 1
          activate
          return "FOUND"
        end if
      end repeat
    end repeat
  end tell
end if
return "NOTFOUND"
EOF
}

for app in "Google Chrome" "Microsoft Edge" "Brave Browser" "Arc"; do
  if [ "$(focus_chromium "$app")" = "FOUND" ]; then exit 0; fi
done
if [ "$(focus_safari)" = "FOUND" ]; then exit 0; fi

open "$FILE"   # 어디에도 안 열려 있음 → 새로 연다
