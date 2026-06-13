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

/* ---------- 백그라운드 워처 ---------- */
let watcher = null;
let watchTimer = null;
let watchedRoot = null;

// build.py 생성물 → 감시 무시 (안 그러면 빌드→감지→빌드 무한루프)
function isGenerated(rel) {
  const r = rel.replace(/\\/g, "/");
  if (r.includes("/_hub/") || r.startsWith("_hub/")) return true;
  const base = path.basename(r);
  return base === "index.html" || base === "index.dev.html" || base === ".gitignore";
}

function startWatch(docsRoot) {
  stopWatch();
  if (!docsRoot || !fs.existsSync(docsRoot)) return;
  watchedRoot = docsRoot;
  try {
    watcher = fs.watch(docsRoot, { recursive: true }, (_evt, filename) => {
      if (filename && isGenerated(filename)) return;
      clearTimeout(watchTimer);
      watchTimer = setTimeout(async () => {
        await buildProject(docsRoot);
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send("project:changed", { docsRoot });
        }
      }, 400); // 디바운스: 연속 저장을 한 번으로
    });
  } catch (e) {
    /* recursive 미지원 등 — 조용히 무시 */
  }
}
function stopWatch() {
  if (watcher) {
    try {
      watcher.close();
    } catch (e) {}
  }
  watcher = null;
  watchedRoot = null;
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
    if (watchedRoot && path.resolve(watchedRoot) === path.resolve(docsRoot)) stopWatch();
    registry.removeByRoot(registryPath(), docsRoot);
    return listProjects();
  });

  ipcMain.handle("project:trash", async (_e, docsRoot) => {
    if (watchedRoot && path.resolve(watchedRoot) === path.resolve(docsRoot)) stopWatch();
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

  ipcMain.handle("reveal", (_e, p) => {
    try {
      shell.showItemInFolder(path.resolve(p));
    } catch (e) {}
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
    stopWatch();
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
