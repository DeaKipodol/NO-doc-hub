---
name: doc-hub
description: 어떤 폴더에서든 그 안의 md·html·이미지 문서를 브라우저에서 예쁘게 렌더링해 보여주는 정적 "문서 허브"를 설치한다. 더블클릭으로 열리고(로컬 서버 불필요·오프라인), 검색·목차(TOC) 드롭다운·앵커 딥링크·트리 사이드바를 갖춘다. 실행 시 ①문서 폴더 ②공개/개인 분리 ③변경 반영 방식(Claude 훅 vs 백그라운드 워처)을 사용자에게 묻고 그대로 구성한다. "문서 허브", "doc hub", "문서 뷰어 만들어", "md 렌더링해서 보여줘", "자료 전시", "이 폴더 문서 브라우저로 보게" 등에서 트리거.
---

# doc-hub — 폴더용 정적 문서 허브 설치 스킬

이 스킬은 대상 폴더에 `_hub/`(렌더러·빌더)와 `index.html`(진입점)을 깔아,
그 폴더의 문서를 브라우저에서 보게 만든다. 데이터는 빌드 때 `window.DOCS` 한 덩어리로
구워지므로 `fetch`·CORS·로컬 서버가 전혀 필요 없다(파일 더블클릭으로 열림).

## 허브가 제공하는 화면 기능

설치된 허브(`_hub/` 렌더러)는 아래를 기본 제공한다. 모두 `template/_hub/`에 구현돼 있어
새 허브 설치 시 자동 포함된다(별도 설정 불필요).

- **파일명을 문서 제목으로 사용** — 사이드바·탭에 문서의 첫 줄(H1)이 아니라 **실제 파일명**을
  보여준다(`build.py`가 `entry.stem` 사용). 첫 줄이 긴 문서도 어떤 파일인지 바로 식별된다.
- **파일 형식 배지** — 각 항목에 `MD`·`HTML`·`PNG` 같은 형식 배지를 **항상** 표시한다(`.t-ext`).
  파일명이 길어도 형식이 가려지지 않는다.
- **사이드바 폭 조절** — 사이드바 오른쪽 경계를 드래그해 폭을 바꾼다(`.side-resizer`).
  폭은 `localStorage`(`tree-sidebar-width`)에 저장돼 다음 실행에도 유지된다.
- **파일명 중간 생략** — 사이드바 폭에 맞춰 긴 파일명을 `앞부분…뒷부분` 꼴로 줄인다.
  글자 폭을 canvas `measureText`로 **픽셀 단위 측정**해 맞추며, 폭을 바꾸면 실시간으로 다시 계산된다.
- **방향키 파일 탐색** — **마우스가 사이드바 위에 있을 때만** ↑/↓ 키로 파일을 위아래로 넘긴다
  (검색 입력에 포커스가 있을 때는 제외).
- (이전부터) **검색, 목차(TOC) 드롭다운, 앵커 딥링크, 접이식 트리 사이드바.**

> **윈도우 지원은 다음 페이즈**로 분리돼 있다. 현재 `scripts/open-hub.sh`·`rebuild-hub.sh`는
> bash(`osascript`·`open`) 기준이라 macOS 전용이며, 크로스플랫폼화(Python 전환)는 미진행 상태다.

**템플릿 위치**: `$HOME/.claude/skills/doc-hub/template/`
- `_hub/` : `build.py`(빌더), `app.js`·`style.css`·`lib/`(렌더러), `index.template.html`(셸), `watch.py`(워처)
- `scripts/` : `open-hub.sh`(브라우저 포커스·열기), `rebuild-hub.sh`(편집 시 재빌드)

아래 순서를 **그대로** 수행한다. 추측하지 말고 모르면 사용자에게 묻는다.

---

## 0. 대상 폴더 후보 파악

- 현재 작업 폴더(cwd)를 기준으로 한다.
- cwd 에 `docs/`(또는 `doc/`, `documents/`, `문서/`)가 있으면 그것을 **문서 루트 후보**로,
  없으면 **cwd 자체**를 후보로 잡는다.
- 후보 폴더의 바로 아래 하위 폴더 목록을 `ls` 로 확인해 둔다(공개/개인 분리 질문에서 보여줄 것).

## 1. 사용자에게 구성요소 질문 (AskUserQuestion, 한 번에)

세 가지를 묻는다. 각 답의 기본값은 아래와 같다.

1. **문서 폴더** — "어느 폴더를 문서 루트로 쓸까요?"
   - 0번에서 잡은 후보를 첫 옵션(권장)으로, "현재 폴더 자체"를 다른 옵션으로 제시.
   - 사용자가 Other 로 다른 경로를 줄 수 있음.

2. **공개/개인 분리** — "공용(커밋용) 빌드에서 제외할 개인 폴더가 있나요?"
   - 0번에서 본 하위 폴더들을 multiSelect 옵션으로 제시 + "분리 안 함(전체 공개)" 옵션.
   - 선택된 폴더 = `private_dirs`. 비면 단일 빌드(`index.html`만).
   - 하나라도 선택되면 공용 `index.html`(개인 폴더 제외)과 개인 `index.dev.html`(전체) 두 벌이 생기고,
     `index.dev.html`·`data.dev.js`는 자동으로 `.gitignore` 처리된다.

3. **변경 반영 방식** — "문서를 고쳤을 때 허브에 어떻게 반영할까요?" (single select)
   - `Claude 훅` : Claude가 편집(Edit/Write)할 때 자동 재빌드 + 세션 시작 시 브라우저 자동 열기.
     장점: 가볍고 항상 떠 있음. 한계: **사람이 손으로 고친 변경은 감지 못 함**.
   - `백그라운드 워처` : `watch.py`가 폴더를 실시간 폴링 → **수동 편집·빈 폴더 생성까지 모든 변경** 자동 재빌드.
     한계: 워처 프로세스가 떠 있어야 하고, 세션/터미널을 닫으면 멈춤.
   - `둘 다` / `없음(수동 build.py)` 도 제시.

## 2. 골격 복사

대상 문서 루트를 `$DOCS`(절대경로)라 하자. 다음을 수행:

```bash
SK="$HOME/.claude/skills/doc-hub/template"
mkdir -p "$DOCS/_hub"
# 렌더러·빌더·셸·워처 복사 (생성물 data.*.js·index*.html 은 빌드가 만든다)
cp -R "$SK/_hub/lib" "$DOCS/_hub/"
cp "$SK/_hub/app.js" "$SK/_hub/style.css" "$SK/_hub/build.py" \
   "$SK/_hub/index.template.html" "$SK/_hub/watch.py" "$DOCS/_hub/"
```

- 이미 `$DOCS/_hub/build.py`가 있으면 **재설치가 아니라 재구성**이다: 렌더러(app.js·style.css·lib)는
  덮어쓰되, 사용자가 손댔을 수 있으니 먼저 알리고 진행한다. `hub.config.json`은 3번에서 갱신.

## 3. 설정 파일 작성 — `$DOCS/_hub/hub.config.json`

```json
{
  "title": "<제목>",
  "mark": "<한 글자 마크>",
  "lede": "이 폴더의 문서를 한 곳에서.<br>왼쪽에서 문서를 고르면 여기 펼쳐집니다.",
  "private_dirs": ["<선택된 개인 폴더들>"]
}
```

- **title 기본값**: 문서 루트 폴더명이 `docs`/`doc`/`documents`/`문서` 같은 일반명이면 그 **부모 폴더명**을
  써서 `"<부모명> 문서 허브"`, 아니면 `"<폴더명> 문서 허브"`.
- **mark 기본값**: title 첫 글자(영문이면 대문자).
- title·mark·lede 는 사용자가 따로 요청하지 않으면 위 기본값으로 자동 결정한다(질문하지 않음).

## 4. 첫 빌드

```bash
python3 "$DOCS/_hub/build.py"
```

출력의 md/html/image 개수와, private 분리 시 "개인 전용 N개 제외" 문구를 사용자에게 그대로 보고한다.

## 4.5 중앙 기록부에 등록 (필수 — 앱이 이걸로 발견)

설치한 허브를 중앙 기록부(`~/.doc-hub/registry.json`)에 적는다. Electron 앱은 디스크를
스캔하지 않고 **이 기록부만 읽어** 모든 허브를 모아 보여준다. 열_파일은 private 분리면
`index.dev.html`, 아니면 `index.html`:

```bash
python3 "$SK/scripts/register.py" "$DOCS" "<제목>" "<열_파일>" "<0|1: private 있으면 1>"
```

- `$SK` = `$HOME/.claude/skills/doc-hub/template`, `$DOCS` = 문서 루트 절대경로.
- 같은 `docsRoot`가 이미 있으면 갱신(upsert)되므로 재설치해도 중복되지 않는다.
- 등록 후 사용자에게 "중앙 기록부에 등록됨 — Electron 앱에서 바로 보임"을 알린다.

## 5. 변경 반영 방식 설정 (1번 3째 답에 따라)

프로젝트 루트(`$CLAUDE_PROJECT_DIR`, 보통 cwd)를 `$PROJ`라 하자.

### (A) Claude 훅 — `둘 다` 포함 시
```bash
mkdir -p "$PROJ/.claude/hooks"
cp "$SK/scripts/open-hub.sh" "$PROJ/.claude/hooks/doc-hub-open.sh"
cp "$SK/scripts/rebuild-hub.sh" "$PROJ/.claude/hooks/doc-hub-rebuild.sh"
chmod +x "$PROJ/.claude/hooks/doc-hub-open.sh" "$PROJ/.claude/hooks/doc-hub-rebuild.sh"
```
그 뒤 `$PROJ/.claude/settings.local.json`을 **읽어서 머지**(통째로 덮어쓰지 말 것). 열_파일은
private 분리면 `index.dev.html`, 아니면 `index.html`:
```json
{
  "hooks": {
    "SessionStart": [
      { "matcher": "startup", "hooks": [
        { "type": "command", "command": "python3 \"$DOCS/_hub/build.py\" >/dev/null 2>&1 || true" },
        { "type": "command", "command": "bash \"$PROJ/.claude/hooks/doc-hub-open.sh\" \"$DOCS/<열_파일>\"" }
      ]}
    ],
    "PostToolUse": [
      { "matcher": "Edit|Write|MultiEdit", "hooks": [
        { "type": "command", "command": "bash \"$PROJ/.claude/hooks/doc-hub-rebuild.sh\" \"$DOCS\"" }
      ]}
    ],
    "Stop": [
      { "hooks": [
        { "type": "command", "command": "python3 \"$DOCS/_hub/build.py\" >/dev/null 2>&1 || true" }
      ]}
    ]
  }
}
```
- `$DOCS`·`$PROJ`·`<열_파일>`은 **실제 절대경로/파일명으로 치환**해서 쓴다(변수 그대로 두지 말 것).
- 기존 `hooks` 가 있으면 같은 이벤트 배열에 항목을 **추가**하고, 없으면 새로 만든다.
- 훅은 **다음 세션부터** 적용된다는 점을 사용자에게 알린다(현재 세션엔 즉시 반영 안 됨).

### (B) 백그라운드 워처 — `둘 다` 포함 시
```bash
python3 "$DOCS/_hub/watch.py"
```
를 **백그라운드로 실행**(run_in_background)한다. 사용자에게:
- 이 워처는 **이 세션/터미널이 살아 있는 동안만** 돈다. 끄려면 프로세스를 종료.
- 손으로 고친 변경도 1~2초 내 재빌드됨 → 브라우저 ⌘R 로 확인.
- 항상 떠 있게 하려면 launchd LaunchAgent 등록이 필요하다(원하면 추가 설치) — 먼저 묻지 말고 한계만 안내.

### (C) 없음
- 안내만: 변경 후 `python3 "$DOCS/_hub/build.py"` 수동 실행 → ⌘R.

## 6. 브라우저로 열기

```bash
chmod +x "$SK/scripts/open-hub.sh" 2>/dev/null
bash "$SK/scripts/open-hub.sh" "$DOCS/<열_파일>"   # private면 index.dev.html, 아니면 index.html
```
(이미 열려 있으면 그 탭 포커스, 없으면 새로 연다.)

## 7. 보고

다음을 솔직하게 정리한다:
- 설치 위치(`$DOCS/_hub`, `index.html`/`index.dev.html`), 문서 개수.
- 공개/개인 분리 결과(개인 폴더가 공용 빌드에서 제외됐는지 — `data.public.js`에 누수 없는지 한 줄 점검 권장).
- 선택한 변경 반영 방식과 그 한계(훅=다음 세션부터·수동편집 미감지 / 워처=세션 동안만).
- 다음 행동: 브라우저에서 ⌘R 또는 더블클릭.

---

## 보안 주의 (절대 준수)

- `private_dirs`로 지정된 폴더(개인 문서·심볼릭 링크 포함)는 **공용 `data.public.js`·`index.html`에 절대 들어가면 안 된다.**
  빌드 후 `grep` 으로 공용 산출물에 개인 폴더명/내용이 없는지 점검하고 결과를 보고한다.
- `index.dev.html`·`data.dev.js`는 개인 전체를 담으므로 **반드시 `.gitignore`** 되어야 한다
  (build.py가 자동 처리하지만, 대상 폴더가 다른 git 루트면 경로를 확인한다).
- 확신이 없으면 커밋·강제추가하지 말고 사용자에게 먼저 확인한다.
