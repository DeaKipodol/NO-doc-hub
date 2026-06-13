# doc-hub-app

> 내 모든 문서 허브를 한 창에서 살아있게 보는 데스크톱 앱.

`/doc-hub` 스킬로 만든 문서 허브들을 **한 곳에 모아** 보여주는 Electron 앱이다.
Claude를 켜지 않아도 앱만 실행하면, 등록된 프로젝트들이 목록에 뜨고, 파일이 바뀌면
백그라운드로 감지해 다시 렌더한다.

## 실행

```bash
cd ~/Developer/doc-hub-app
npm install     # 최초 1회 (electron 설치)
npm start
```

## 동작 원리

- **발견(push 전용)**: 디스크를 스캔하지 않는다. `/doc-hub` 스킬이 설치 시
  중앙 기록부 `~/.doc-hub/registry.json` 에 자기 자신을 적고, 이 앱은 그 기록부만 읽는다.
  스킬을 안 거친 허브는 앱의 **＋ (프로젝트 추가)** 로 폴더를 집어 등록한다.
- **렌더링(그대로)**: 각 프로젝트의 정적 허브(`index.html` / `index.dev.html`)를
  `<webview>` 로 그대로 띄운다. 보이는 화면 = 더블클릭으로 여는 그 허브와 동일.
- **라이브 갱신**: 선택한 프로젝트 폴더를 감시(`fs.watch`)하다가 문서가 바뀌면
  그 프로젝트의 `_hub/build.py` 를 돌려 데이터를 다시 굽고, webview 를 새로고침한다.
  (`_hub/` 생성물·`index*.html` 변경은 무시해 무한 재빌드를 막는다.)
- **휴지통**:
  - 문서 1개 → 허브 안에서 파일 옆 🗑 또는 문서바 `🗑 휴지통` (앱 안에서만 보임)
  - 프로젝트 → 목록 행의 `✕`(목록에서만 제거, 파일 유지) / `🗑`(폴더째 휴지통)
  - 전부 macOS 휴지통으로 이동(복구 가능). 영구 삭제 아님.

## 설정 (⚙)

- **기록부 경로**: 기본 `~/.doc-hub/registry.json`. 다른 위치로 바꿀 수 있다.
  (스킬은 기본 경로에 쓰므로, 경로를 바꾸면 스킬 자동등록과 어긋날 수 있다.)

## 파일 구성

| 파일 | 역할 |
|---|---|
| `main.js` | Electron 메인 — 창·IPC·워처·휴지통·build.py 실행 |
| `preload.js` | 메인 창에 `window.hub` IPC 다리 노출 |
| `webview-preload.js` | 허브 webview 에 `window.docHubApp`(파일 휴지통) 주입 |
| `registry.js` | 기록부 읽기/쓰기 (register.py 와 같은 파일·스키마 공유) |
| `renderer/` | 앱 UI — 프로젝트 레일 + 무대(webview) + 설정 |

## 의존성

- Node.js / npm
- Electron (`npm install` 로 자동)
- python3 — 각 프로젝트의 `build.py` 실행에 사용 (시스템 python3 자동 탐색)
