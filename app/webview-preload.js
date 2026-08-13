// <webview> 안에서 도는 허브에 주입되는 preload.
// 허브(app.js)가 "앱 안에서 도는지" 알게 해주고, 파일 휴지통 기능을 건넨다.
// 정적 허브를 그냥 더블클릭으로 열면 이 preload 가 없으므로 window.docHubApp 도 없다
//  → 허브는 평소처럼(휴지통 버튼 없이) 동작한다.
const { contextBridge, ipcRenderer } = require("electron");

// 이 허브 파일의 위치에서 문서 루트(docsRoot)를 역산한다.
//   location.href = file:///.../<docsRoot>/index(.dev).html
//   → 디렉토리 = docsRoot
function docsRootFromHere() {
  try {
    const dirUrl = new URL(".", location.href); // 끝 파일명 제거 → 폴더 URL
    return decodeURIComponent(dirUrl.pathname.replace(/\/$/, ""));
  } catch (e) {
    return "";
  }
}

contextBridge.exposeInMainWorld("docHubApp", {
  isApp: true,
  // relPath: 허브가 다루는 문서 상대경로(docsRoot 기준)
  trashFile: (relPath) =>
    ipcRenderer.invoke("file:trash", { docsRoot: docsRootFromHere(), relPath }),
  // relPaths: 다중 선택된 문서들의 상대경로 배열 — 사이드바 "선택 모드" 일괄 휴지통
  trashMany: (relPaths) =>
    ipcRenderer.invoke("file:trashMany", { docsRoot: docsRootFromHere(), relPaths }),
  // destDir: docsRoot 기준 상대 폴더 경로("" = 최상위) — 사이드바 "선택 모드" 일괄 이동
  moveMany: (relPaths, destDir) =>
    ipcRenderer.invoke("file:moveMany", { docsRoot: docsRootFromHere(), relPaths, destDir }),
  // newName: 폴더는 그대로 둔 채 바꿀 파일 이름(경로 아님) — 사이드바 인라인 이름 바꾸기
  renameFile: (relPath, newName) =>
    ipcRenderer.invoke("file:rename", { docsRoot: docsRootFromHere(), relPath, newName }),
  // url: file:// 로 시작하는 허브 셸 URL — <webview> 안에서 막힌 window.open 대신 OS 기본 브라우저로 연다.
  openExternal: (url) => ipcRenderer.invoke("shell:openExternal", url),
});
