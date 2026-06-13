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
});
