// 메인 창 preload — 렌더러에 안전한 IPC 다리(window.hub)만 노출.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("hub", {
  paths: () => ipcRenderer.invoke("app:paths"),
  listProjects: () => ipcRenderer.invoke("projects:list"),
  selectProject: (docsRoot) => ipcRenderer.invoke("project:select", docsRoot),
  rebuild: (docsRoot) => ipcRenderer.invoke("project:rebuild", docsRoot),
  addProject: () => ipcRenderer.invoke("project:add"),
  removeProject: (docsRoot) => ipcRenderer.invoke("project:remove", docsRoot),
  trashProject: (docsRoot) => ipcRenderer.invoke("project:trash", docsRoot),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  setRegistryPath: (p) => ipcRenderer.invoke("settings:setRegistryPath", p),
  reveal: (p) => ipcRenderer.invoke("reveal", p),
  onProjectChanged: (cb) =>
    ipcRenderer.on("project:changed", (_e, data) => cb(data)),
  onRegistryChanged: (cb) =>
    ipcRenderer.on("registry:changed", () => cb()),
  onRefresh: (cb) =>
    ipcRenderer.on("menu:refresh", () => cb()),
  debugLog: (msg) => ipcRenderer.send("debug:log", msg),
});
