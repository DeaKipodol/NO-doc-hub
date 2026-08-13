// doc-hub-app — Electron 메인 프로세스.
// 역할: 창 띄우기 / 기록부 읽어 프로젝트 목록 제공 / 선택 프로젝트 폴더를
//       백그라운드 감시 → 변경 시 build.py 재실행 → 렌더러에 알림(라이브 재렌더) /
//       파일·프로젝트 휴지통 이동 / 프로젝트 추가(폴더 선택) / 설정(기록부 경로).
const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const registry = require("./registry");

let mainWindow = null;

/* ---------- 진단 로그 (DOCHUB_DEBUG=1 일 때만) ----------
   "왜 화면이 새로 그려졌나"를 추적하려면 워처·빌드·렌더러 동작을 한 줄로 이어 봐야 한다. */
const DEBUG = process.env.DOCHUB_DEBUG === "1";
function dlog() {
  if (!DEBUG) return;
  const t = new Date().toISOString().slice(11, 23);
  console.log("[dochub " + t + "]", Array.prototype.join.call(arguments, " "));
}

/* ---------- 앱 설정 (기록부 경로 등) ---------- */
function configPath() {
  return path.join(app.getPath("userData"), "config.json");
}
function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(configPath(), "utf-8")) || {};
  } catch (e) {
    return {};
  }
}
function saveConfig(cfg) {
  fs.mkdirSync(path.dirname(configPath()), { recursive: true });
  fs.writeFileSync(configPath(), JSON.stringify(cfg, null, 2), "utf-8");
}
function registryPath() {
  return loadConfig().registryPath || registry.DEFAULT_REGISTRY;
}

/* ---------- build.py 실행 ---------- */
function findPython() {
  const cands = [
    "/opt/homebrew/bin/python3",
    "/Library/Frameworks/Python.framework/Versions/Current/bin/python3",
    "/usr/local/bin/python3",
    "/usr/bin/python3",
  ];
  for (const c of cands) {
    try {
      if (fs.existsSync(c)) return c;
    } catch (e) {}
  }
  return "python3"; // PATH 에 맡김 (터미널에서 npm start 시 동작)
}

function buildProject(docsRoot) {
  return new Promise((resolve) => {
    const build = path.join(docsRoot, "_hub", "build.py");
    if (!fs.existsSync(build)) return resolve({ ok: false, error: "_hub/build.py 없음" });
    let err = "";
    let ps;
    try {
      ps = spawn(findPython(), [build], { cwd: docsRoot });
    } catch (e) {
      return resolve({ ok: false, error: String(e) });
    }
    ps.stderr.on("data", (d) => (err += d));
    ps.on("error", (e) => resolve({ ok: false, error: String(e) }));
    ps.on("close", (code) => resolve({ ok: code === 0, error: err.trim() }));
  });
}

/* ---------- 프로젝트 메타 / 목록 ---------- */
function indexFileFor(docsRoot, stored) {
  // private 분리본(index.dev.html)이 있으면 그걸, 없으면 index.html
  if (stored && fs.existsSync(path.join(docsRoot, stored))) return stored;
  if (fs.existsSync(path.join(docsRoot, "index.dev.html"))) return "index.dev.html";
  return "index.html";
}

function listProjects() {
  const data = registry.readRegistry(registryPath());
  return data.projects.map((p) => {
    const exists = fs.existsSync(p.docsRoot);
    const idx = indexFileFor(p.docsRoot, p.indexFile);
    const indexExists = exists && fs.existsSync(path.join(p.docsRoot, idx));
    return { ...p, indexFile: idx, exists, indexExists };
  });
}

function deriveName(docsRoot) {
  const base = path.basename(docsRoot);
  const generic = new Set(["docs", "doc", "documents", "문서"]);
  const label = generic.has(base.toLowerCase())
    ? path.basename(path.dirname(docsRoot))
    : base;
  return (label || base) + " 문서 허브";
}

/* ---------- 백그라운드 워처 ----------
   여러 프로젝트를 동시에 탭/분할로 열어둘 수 있으므로, docsRoot 별로 워처를
   독립적으로 유지한다 (하나 선택 시 이전 걸 끄지 않음 — 열려있는 모든 탭이 라이브 갱신됨). */
const watchers = new Map(); // docsRoot -> { watcher, timer }

/* build.py 가 실제로 굽는 것만 감시한다.
   build.py 가 쳐다보지도 않는 파일(에디터 임시파일 · .DS_Store · .git 내부)이 바뀌었을 때
   다시 구워봐야 결과물은 한 글자도 안 달라진다 — 수십 MB 를 다시 쓰고 알림만 띄우는 낭비다.
   아래 목록은 _hub/build.py 의 MD_EXT/HTML_EXT/IMG_EXT · SKIP_NAMES · DEFAULT_SKIP 과 맞춰둔 것.
   (build.py 의 hub.config.json skip_dirs 사용자 추가분은 여기 반영되지 않는다 —
    그런 폴더의 변경은 헛빌드 한 번으로 끝나므로 굳이 설정을 두 곳에서 읽지 않는다.) */
const DOC_EXT = new Set([".md", ".markdown", ".html", ".htm",
                         ".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"]);
const SKIP_DIRS = new Set(["_hub", ".git", "__pycache__", ".obsidian", "node_modules"]);
const GENERATED = new Set(["index.html", "index.dev.html"]); // 허브 진입점(최상위) — build.py 자신의 산출물

function shouldIgnore(docsRoot, rel) {
  const r = rel.replace(/\\/g, "/");
  if (GENERATED.has(r)) return true;
  const parts = r.split("/");
  // 무시 폴더 안의 변경, 그리고 그 폴더 자체의 이벤트(빌드가 _hub 에 쓰면 _hub 도 바뀐 것으로 온다)
  if (parts.some((seg) => SKIP_DIRS.has(seg))) return true;
  const base = parts[parts.length - 1];
  if (base.startsWith(".")) return true;                       // .DS_Store · ._foo 등 점파일
  if (/(~|\.swp|\.swx|\.tmp|\.part|\.crdownload)$/i.test(base)) return true; // 에디터·다운로드 임시파일
  const dot = base.lastIndexOf(".");
  if (dot > 0 && DOC_EXT.has(base.slice(dot).toLowerCase())) return false; // 문서 — 삭제된 것도 여기서 통과
  // 나머지는 폴더일 때만 통과(트리가 바뀐 것이므로). 확장자로 판정하면 안 된다 —
  // "05.테스트" 같은 폴더 이름이 흔해서 점 뒤를 확장자로 오인하면 폴더 변경을 통째로 놓친다.
  // 지워진 폴더는 stat 이 실패해 무시되지만, 그 안의 문서 삭제 이벤트가 따로 오므로 갱신은 된다.
  try {
    return !fs.statSync(path.join(docsRoot, r)).isDirectory();
  } catch (e) {
    return true; // 이미 사라진 이름 = 임시파일(XXB9Z84b 류)이거나 지워진 폴더
  }
}

function startWatch(docsRoot) {
  if (!docsRoot || !fs.existsSync(docsRoot)) return;
  if (watchers.has(docsRoot)) return; // 이미 감시 중인 프로젝트
  try {
    // changed: 디바운스 구간에 바뀐 파일들. "무엇이 바뀌었는지" 알려주려고 모아둔다.
    const entry = { watcher: null, timer: null, changed: new Set() };
    entry.watcher = fs.watch(docsRoot, { recursive: true }, (_evt, filename) => {
      // filename 없는 이벤트는 무엇이 바뀐지 알 수 없다 — 그것만으로 수십 MB 를 다시 굽지 않는다(⌘R 로 수동 갱신).
      if (!filename || shouldIgnore(docsRoot, filename)) {
        dlog("watch skip", path.basename(docsRoot), String(filename));
        return;
      }
      dlog("watch HIT", path.basename(docsRoot), filename);
      entry.changed.add(filename);
      clearTimeout(entry.timer);
      entry.timer = setTimeout(async () => {
        const files = Array.from(entry.changed);
        entry.changed.clear();
        dlog("build+notify", path.basename(docsRoot), JSON.stringify(files));
        await buildProject(docsRoot);
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send("project:changed", { docsRoot, files });
        }
      }, 400); // 디바운스: 연속 저장을 한 번으로
    });
    watchers.set(docsRoot, entry);
  } catch (e) {
    /* recursive 미지원 등 — 조용히 무시 */
  }
}
function stopWatch(docsRoot) {
  const entry = watchers.get(docsRoot);
  if (!entry) return;
  try {
    entry.watcher.close();
  } catch (e) {}
  clearTimeout(entry.timer);
  watchers.delete(docsRoot);
}
function stopAllWatch() {
  Array.from(watchers.keys()).forEach(stopWatch);
}

/* ---------- 기록부(registry) 감시 — 스킬이 새 허브를 기록하면 앱 목록에 즉시 반영 ---------- */
let registryWatcher = null;
let registryWatchTimer = null;
function startRegistryWatch() {
  stopRegistryWatch();
  const p = registryPath();
  const dir = path.dirname(p);
  const base = path.basename(p);
  try {
    fs.mkdirSync(dir, { recursive: true });
    registryWatcher = fs.watch(dir, (_evt, filename) => {
      // registry.json (또는 그 임시파일) 변경만 관심
      if (filename && filename !== base && filename !== base + ".tmp") return;
      clearTimeout(registryWatchTimer);
      registryWatchTimer = setTimeout(() => {
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("registry:changed");
      }, 200);
    });
  } catch (e) {
    /* 디렉토리 감시 불가 — 조용히 무시(부팅 시 1회 읽기는 동작) */
  }
}
function stopRegistryWatch() {
  if (registryWatcher) {
    try { registryWatcher.close(); } catch (e) {}
  }
  registryWatcher = null;
}

/* ---------- 어떤 docsRoot 가 이 절대경로를 품는가 ---------- */
function ownerRoot(absPath) {
  const data = registry.readRegistry(registryPath());
  const hit = data.projects.find((p) => absPath.startsWith(path.resolve(p.docsRoot) + path.sep));
  return hit ? path.resolve(hit.docsRoot) : null;
}

/* ---------- IPC ---------- */
function registerIpc() {
  ipcMain.handle("app:paths", () => ({
    webviewPreload: "file://" + path.join(__dirname, "webview-preload.js"),
  }));

  ipcMain.handle("projects:list", () => listProjects());

  ipcMain.handle("project:select", async (_e, docsRoot) => {
    // 선택 즉시 최신화 후 감시 시작
    dlog("project:select", path.basename(docsRoot));
    const res = await buildProject(docsRoot);
    startWatch(docsRoot);
    const idx = indexFileFor(docsRoot, null);
    return {
      ok: true,
      buildOk: res.ok,
      error: res.error,
      fileUrl: "file://" + path.join(docsRoot, idx),
      indexFile: idx,
    };
  });

  // 새로고침: 현재 허브의 build.py 를 다시 돌려 모든 문서를 새로 굽는다(클로드가 만진 것만이 아니라
  //           폴더에 실제로 존재하는 전부). 렌더러가 이어서 webview 를 reload 한다.
  ipcMain.handle("project:rebuild", async (_e, docsRoot) => {
    if (!docsRoot) return { ok: false, error: "docsRoot 없음" };
    const res = await buildProject(docsRoot);
    return { ok: res.ok, error: res.error };
  });

  ipcMain.handle("project:add", async () => {
    const r = await dialog.showOpenDialog(mainWindow, {
      title: "허브 폴더 선택 ( _hub 가 들어있는 문서 폴더 )",
      properties: ["openDirectory"],
    });
    if (r.canceled || !r.filePaths.length) return { ok: false, canceled: true };
    const docsRoot = r.filePaths[0];
    if (!fs.existsSync(path.join(docsRoot, "_hub", "build.py"))) {
      return {
        ok: false,
        error: "이 폴더엔 _hub/build.py 가 없습니다. /doc-hub 스킬로 먼저 허브를 설치하세요.",
      };
    }
    await buildProject(docsRoot);
    const idx = indexFileFor(docsRoot, null);
    registry.upsert(registryPath(), {
      name: deriveName(docsRoot),
      docsRoot,
      indexFile: idx,
      hasPrivate: fs.existsSync(path.join(docsRoot, "index.dev.html")),
      source: "manual",
    });
    return { ok: true, projects: listProjects() };
  });

  ipcMain.handle("project:remove", (_e, docsRoot) => {
    stopWatch(docsRoot);
    registry.removeByRoot(registryPath(), docsRoot);
    return listProjects();
  });

  ipcMain.handle("project:trash", async (_e, docsRoot) => {
    stopWatch(docsRoot);
    try {
      await shell.trashItem(path.resolve(docsRoot));
    } catch (e) {
      return { ok: false, error: String(e) };
    }
    registry.removeByRoot(registryPath(), docsRoot);
    return { ok: true, projects: listProjects() };
  });

  ipcMain.handle("file:trash", async (_e, payload) => {
    const docsRoot = payload && payload.docsRoot;
    const relPath = payload && payload.relPath;
    if (!docsRoot || !relPath) return { ok: false, error: "경로 없음" };
    const abs = path.join(docsRoot, relPath);
    // 안전장치: 반드시 docsRoot 내부여야 함
    if (!path.resolve(abs).startsWith(path.resolve(docsRoot) + path.sep)) {
      return { ok: false, error: "허용되지 않은 경로" };
    }
    try {
      await shell.trashItem(path.resolve(abs));
    } catch (e) {
      return { ok: false, error: String(e) };
    }
    await buildProject(docsRoot);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("project:changed", { docsRoot });
    }
    return { ok: true };
  });

  // 여러 파일을 한꺼번에 휴지통으로 — 개별 검증은 file:trash 와 동일 패턴, 실패는 fail-soft(개별 결과 반환).
  // build.py 재실행/이벤트 브로드캐스트는 개별이 아니라 배치 종료 후 딱 1회만(불필요한 중복 빌드 방지).
  ipcMain.handle("file:trashMany", async (_e, payload) => {
    const docsRoot = payload && payload.docsRoot;
    const relPaths = (payload && payload.relPaths) || [];
    if (!docsRoot || !relPaths.length) return { ok: false, error: "경로 없음" };
    const rootAbs = path.resolve(docsRoot);
    const results = [];
    for (const relPath of relPaths) {
      const abs = path.resolve(path.join(docsRoot, relPath));
      if (abs !== rootAbs && !abs.startsWith(rootAbs + path.sep)) {
        results.push({ relPath, ok: false, error: "허용되지 않은 경로" });
        continue;
      }
      try {
        await shell.trashItem(abs);
        results.push({ relPath, ok: true });
      } catch (e) {
        results.push({ relPath, ok: false, error: String(e) });
      }
    }
    await buildProject(docsRoot);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("project:changed", { docsRoot });
    }
    return { ok: results.every((r) => r.ok), results };
  });

  // 여러 파일을 한꺼번에 다른 폴더로 이동. destDir 은 docsRoot 기준 상대경로("" = 최상위).
  ipcMain.handle("file:moveMany", async (_e, payload) => {
    const docsRoot = payload && payload.docsRoot;
    const relPaths = (payload && payload.relPaths) || [];
    const destDir = payload && typeof payload.destDir === "string" ? payload.destDir : null;
    if (!docsRoot || !relPaths.length || destDir === null) return { ok: false, error: "경로 없음" };
    const rootAbs = path.resolve(docsRoot);
    const destAbs = path.resolve(path.join(docsRoot, destDir));
    // destDir === "" 이면 destAbs === rootAbs 이므로, startsWith(sep) 만으로는 최상위 이동이 걸러져버린다.
    if (destAbs !== rootAbs && !destAbs.startsWith(rootAbs + path.sep)) {
      return { ok: false, error: "허용되지 않은 대상 경로" };
    }
    try {
      fs.mkdirSync(destAbs, { recursive: true });
    } catch (e) {
      return { ok: false, error: String(e) };
    }
    const results = [];
    for (const relPath of relPaths) {
      const srcAbs = path.resolve(path.join(docsRoot, relPath));
      if (srcAbs !== rootAbs && !srcAbs.startsWith(rootAbs + path.sep)) {
        results.push({ relPath, ok: false, error: "허용되지 않은 경로" });
        continue;
      }
      const targetAbs = path.join(destAbs, path.basename(srcAbs));
      if (path.resolve(targetAbs) === srcAbs) {
        results.push({ relPath, ok: false, error: "이미 그 위치에 있습니다" });
        continue;
      }
      // fs.rename 은 대상이 이미 있으면 조용히 덮어쓰므로, 미리 검사해 명시적으로 막는다.
      if (fs.existsSync(targetAbs)) {
        results.push({ relPath, ok: false, error: "대상에 같은 이름의 파일이 있습니다" });
        continue;
      }
      try {
        fs.renameSync(srcAbs, targetAbs);
        results.push({ relPath, ok: true });
      } catch (e) {
        results.push({ relPath, ok: false, error: String(e) });
      }
    }
    await buildProject(docsRoot);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("project:changed", { docsRoot });
    }
    return { ok: results.every((r) => r.ok), results };
  });

  // 파일 이름 바꾸기 — 같은 폴더 안에서 이름만. newName 은 경로가 아니라 "이름"이어야 한다
  // (다른 폴더로 옮기는 일은 file:moveMany 의 몫이고, 여기서 경로를 허용하면 문서 루트 밖으로 나갈 수 있다).
  ipcMain.handle("file:rename", async (_e, payload) => {
    const docsRoot = payload && payload.docsRoot;
    const relPath = payload && payload.relPath;
    const newName = payload && typeof payload.newName === "string" ? payload.newName.trim() : "";
    if (!docsRoot || !relPath || !newName) return { ok: false, error: "경로 없음" };
    if (/[\\/]/.test(newName) || newName === "." || newName === "..") {
      return { ok: false, error: "이름에 / 나 \\ 는 쓸 수 없습니다" };
    }
    const rootAbs = path.resolve(docsRoot);
    const srcAbs = path.resolve(path.join(docsRoot, relPath));
    if (!srcAbs.startsWith(rootAbs + path.sep)) return { ok: false, error: "허용되지 않은 경로" };
    if (!fs.existsSync(srcAbs)) return { ok: false, error: "원본 파일이 없습니다" };
    const destAbs = path.resolve(path.join(path.dirname(srcAbs), newName));
    if (destAbs === srcAbs) return { ok: true, relPath };  // 같은 이름 — 할 일 없음
    // fs.rename 은 대상이 있으면 조용히 덮어쓴다. 다만 맥 기본 파일시스템은 대소문자를 구분하지 않아
    // "a.md → A.md" 같은 변경도 existsSync 가 참이 되므로, 그 경우만 통과시킨다.
    if (fs.existsSync(destAbs) && destAbs.toLowerCase() !== srcAbs.toLowerCase()) {
      return { ok: false, error: "같은 이름의 파일이 이미 있습니다" };
    }
    try {
      fs.renameSync(srcAbs, destAbs);
    } catch (e) {
      return { ok: false, error: String(e) };
    }
    await buildProject(docsRoot);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("project:changed", { docsRoot });
    }
    return { ok: true, relPath: path.relative(rootAbs, destAbs).split(path.sep).join("/") };
  });

  ipcMain.handle("settings:get", () => ({
    registryPath: registryPath(),
    defaultRegistryPath: registry.DEFAULT_REGISTRY,
  }));

  ipcMain.handle("settings:setRegistryPath", (_e, p) => {
    const cfg = loadConfig();
    cfg.registryPath = p && p.trim() ? p.trim() : undefined;
    saveConfig(cfg);
    startRegistryWatch(); // 경로가 바뀌었으니 새 위치를 감시
    return listProjects();
  });

  // 렌더러 쪽 동작도 같은 로그에 이어 붙인다 (화면이 왜 다시 그려졌는지 추적용)
  ipcMain.on("debug:log", (_e, msg) => dlog("renderer:", String(msg)));

  ipcMain.handle("reveal", (_e, p) => {
    try {
      shell.showItemInFolder(path.resolve(p));
    } catch (e) {}
  });

  // 허브 안 "새 탭으로 열기" 전용 — <webview> 는 allowpopups=false 라 window.open 이 막히므로,
  // 메인 프로세스가 대신 OS 기본 브라우저로 열어준다. file:// 로만 제한(임의 URL 오픈 방지).
  ipcMain.handle("shell:openExternal", (_e, url) => {
    if (typeof url !== "string" || !url.startsWith("file://")) {
      return { ok: false, error: "허용되지 않은 URL" };
    }
    shell.openExternal(url);
    return { ok: true };
  });
}

/* ---------- Cmd/Ctrl + R : 기본 새로고침을 가로챈다 ----------
   기본 동작은 "보이는 webview 만 reload" → build.py 를 안 돌려 옛 데이터가 그대로 뜬다.
   대신 렌더러에 'menu:refresh' 를 보내 build.py 재실행 → webview reload 순서로 처리하게 한다.
   (webview 자체 webContents 에도 걸어, 사용자가 허브 안을 클릭한 상태에서도 동작) */
app.on("web-contents-created", (_e, contents) => {
  contents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    const k = (input.key || "").toLowerCase();
    if ((input.meta || input.control) && k === "r") {
      event.preventDefault();
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("menu:refresh");
    }
  });
});

/* ---------- 창 ---------- */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1340,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: "hiddenInset",
    backgroundColor: "#F4EFE6",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true, // 각 허브를 <webview> 로 그대로 렌더
    },
  });
  mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));
  mainWindow.on("closed", () => {
    stopAllWatch();
    stopRegistryWatch();
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  registerIpc();
  createWindow();
  startRegistryWatch();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
