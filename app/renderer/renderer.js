// 앱 렌더러 — 상단바 프로젝트 탭(바로가기) + 무대(webview) 2층 구조.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $("#stage");
  var emptyEl = $("#empty");
  var tabsEl = $("#tabs");
  var LAST_KEY = "dochub:lastRoot";

  var state = {
    projects: [],
    currentRoot: null,
    webviewPreload: null,
    view: null,
  };

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function shortPath(p) {
    var home = "/Users/";
    if (p.indexOf(home) === 0) {
      var parts = p.split("/");
      if (parts.length > 3) return "~/" + parts.slice(3).join("/");
    }
    return p;
  }

  /* ---------- 상단 프로젝트 탭 ---------- */
  function renderTabs() {
    tabsEl.innerHTML = "";
    if (!state.projects.length) {
      tabsEl.appendChild(el("div", "tabs-empty", "등록된 허브 없음 — ＋ 로 추가"));
      return;
    }
    state.projects.forEach(function (p) {
      var tab = el("div", "tab" + (p.docsRoot === state.currentRoot ? " active" : ""));
      if (!p.exists) tab.classList.add("stale");
      tab.title = p.docsRoot + (p.exists ? "" : "  (경로 없음)");
      tab.appendChild(el("span", "tab-dot"));
      tab.appendChild(el("span", "tab-name", p.name || p.docsRoot));
      tab.addEventListener("click", function () { selectProject(p); });
      tabsEl.appendChild(tab);
    });
  }

  /* ---------- 선택 → webview 로 렌더 ---------- */
  async function selectProject(p) {
    if (!p.exists) { toast("폴더가 없습니다: " + p.docsRoot); return; }
    state.currentRoot = p.docsRoot;
    try { localStorage.setItem(LAST_KEY, p.docsRoot); } catch (e) {}
    renderTabs();
    var res = await window.hub.selectProject(p.docsRoot);
    if (!res || !res.ok) { toast("열기 실패"); return; }
    if (!res.buildOk && res.error) toast("빌드 경고: " + res.error.slice(0, 120));
    mountWebview(res.fileUrl);
  }

  function mountWebview(fileUrl) {
    emptyEl.hidden = true;
    if (state.view) { try { state.view.remove(); } catch (e) {} state.view = null; }
    var view = document.createElement("webview");
    view.setAttribute("src", fileUrl);
    if (state.webviewPreload) view.setAttribute("preload", state.webviewPreload);
    view.setAttribute("allowpopups", "false");
    view.className = "hub-view";
    view.addEventListener("did-fail-load", function (e) {
      if (e.errorCode && e.errorCode !== -3) toast("렌더 실패(" + e.errorCode + ")");
    });
    view.addEventListener("dom-ready", function () {
      updateNav();
      // 허브(webview)에 포커스를 줘서, 마우스를 사이드바에 올리면 ↑/↓ 키 탐색이 바로 먹게 한다.
      try { view.focus(); } catch (e) {}
    });
    view.addEventListener("did-navigate", updateNav);
    view.addEventListener("did-navigate-in-page", updateNav);
    stage.appendChild(view);
    state.view = view;
    updateNav();
  }

  function reloadCurrentView(docsRoot) {
    if (state.view && state.currentRoot && state.currentRoot === docsRoot) {
      try { state.view.reload(); } catch (e) {}
    }
  }

  // 새로고침 = build.py 재실행(모든 문서 다시 굽기) → webview reload(새 데이터 반영).
  // reload 는 현재 해시(보던 문서 위치)를 유지하므로 같은 문서가 그대로 다시 보인다.
  async function doRefresh() {
    if (!state.currentRoot) { toast("열린 허브가 없습니다"); return; }
    var r = await window.hub.rebuild(state.currentRoot);
    if (state.view) { try { state.view.reload(); } catch (e) {} }
    if (r && !r.ok && r.error) toast("빌드 경고: " + r.error.slice(0, 120));
    else toast("다시 빌드함 · 새로고침");
  }

  // 이전/다음 버튼 활성 상태 갱신 (webview 자체 히스토리 기준)
  function updateNav() {
    var b = document.getElementById("btnBack"), f = document.getElementById("btnFwd");
    var canB = false, canF = false;
    try { if (state.view) { canB = state.view.canGoBack(); canF = state.view.canGoForward(); } } catch (e) {}
    if (b) b.disabled = !canB;
    if (f) f.disabled = !canF;
  }
  function clearStage() {
    state.currentRoot = null;
    if (state.view) { try { state.view.remove(); } catch (e) {} state.view = null; }
    emptyEl.hidden = false;
    updateNav();
  }

  /* ---------- 설정 + 프로젝트 관리 모달 ---------- */
  var modal = $("#settingsModal");
  async function openSettings() {
    var s = await window.hub.getSettings();
    $("#registryPathInput").value = s.registryPath || "";
    $("#registryHint").textContent = "기본값: " + s.defaultRegistryPath;
    renderMgmt();
    modal.hidden = false;
  }
  function closeSettings() { modal.hidden = true; }

  function renderMgmt() {
    var box = $("#mgmtList");
    box.innerHTML = "";
    if (!state.projects.length) {
      box.appendChild(el("div", "mgmt-empty", "등록된 프로젝트가 없습니다."));
      return;
    }
    state.projects.forEach(function (p) {
      var row = el("div", "mgmt-row");
      var info = el("div", "mgmt-info");
      info.appendChild(el("div", "mgmt-name", p.name || p.docsRoot));
      info.appendChild(el("div", "mgmt-path", shortPath(p.docsRoot) + (p.exists ? "" : "  · 경로 없음")));
      var acts = el("div", "mgmt-acts");
      acts.appendChild(mgmtBtn(window.ICONS.folderOpen, "Finder에서 보기", function () { window.hub.reveal(p.docsRoot); }));
      acts.appendChild(mgmtBtn(window.ICONS.x, "목록에서 제거 (파일 유지)", function () { removeFromList(p); }));
      acts.appendChild(mgmtBtn(window.ICONS.trash, "폴더째 휴지통으로", function () { trashProject(p); }));
      row.appendChild(info);
      row.appendChild(acts);
      box.appendChild(row);
    });
  }
  function mgmtBtn(svg, title, fn) {
    var b = el("button", "icon-btn small light");
    b.innerHTML = svg;
    b.title = title;
    b.addEventListener("click", fn);
    return b;
  }

  async function removeFromList(p) {
    if (!confirm('"' + p.name + '" 를 목록에서 제거할까요?\n(실제 파일은 그대로 둡니다)')) return;
    state.projects = await window.hub.removeProject(p.docsRoot);
    if (state.currentRoot === p.docsRoot) clearStage();
    renderTabs(); renderMgmt();
    toast("목록에서 제거됨");
  }
  async function trashProject(p) {
    if (!confirm('"' + p.name + '" 폴더 전체를 휴지통으로 옮길까요?\n\n' + p.docsRoot + '\n\n(복구 가능하지만 폴더 안 모든 파일이 이동합니다)')) return;
    var res = await window.hub.trashProject(p.docsRoot);
    if (!res || !res.ok) { toast("휴지통 이동 실패: " + (res && res.error ? res.error : "")); return; }
    state.projects = res.projects;
    if (state.currentRoot === p.docsRoot) clearStage();
    renderTabs(); renderMgmt();
    toast("휴지통으로 이동됨");
  }
  async function saveSettings() {
    var p = $("#registryPathInput").value;
    state.projects = await window.hub.setRegistryPath(p);
    if (state.currentRoot && !state.projects.some(function (x) { return x.docsRoot === state.currentRoot; })) clearStage();
    renderTabs(); renderMgmt();
    toast("기록부 경로 저장됨");
  }

  /* ---------- 부팅 ---------- */
  async function boot() {
    // 상단바 아이콘 주입 (Lucide)
    try {
      $("#brandIco").innerHTML = window.ICONS.library;
      $("#addIco").innerHTML = window.ICONS.folderPlus;
      $("#btnSettings").innerHTML = window.ICONS.settings;
      $("#btnBack").innerHTML = window.ICONS.arrowLeft;
      $("#btnFwd").innerHTML = window.ICONS.arrowRight;
      $("#btnRefresh").innerHTML = window.ICONS.refresh;
    } catch (e) {}
    $("#btnBack").addEventListener("click", function () {
      try { if (state.view && state.view.canGoBack()) state.view.goBack(); } catch (e) {}
    });
    $("#btnFwd").addEventListener("click", function () {
      try { if (state.view && state.view.canGoForward()) state.view.goForward(); } catch (e) {}
    });
    $("#btnRefresh").addEventListener("click", doRefresh);
    window.hub.onRefresh(doRefresh); // ⌘R(메인이 가로채 보냄) → 같은 새로고침 동작
    try {
      var paths = await window.hub.paths();
      state.webviewPreload = paths && paths.webviewPreload;
    } catch (e) {}
    state.projects = await window.hub.listProjects();
    renderTabs();

    // 마지막으로 보던 프로젝트, 없으면 첫 프로젝트를 자동 선택 → 바로 자료가 보이게
    var last = null;
    try { last = localStorage.getItem(LAST_KEY); } catch (e) {}
    var target = state.projects.filter(function (p) { return p.exists; });
    var pick = target.find(function (p) { return p.docsRoot === last; }) || target[0];
    if (pick) selectProject(pick);

    window.hub.onProjectChanged(function (data) {
      if (data && data.docsRoot) reloadCurrentView(data.docsRoot);
    });

    // 기록부가 바뀌면(스킬이 새 허브를 기록 등) 탭을 즉시 갱신 — 현재 선택은 유지
    window.hub.onRegistryChanged(async function () {
      state.projects = await window.hub.listProjects();
      renderTabs();
      if (modal && !modal.hidden) renderMgmt();
      if (state.currentRoot && !state.projects.some(function (p) { return p.docsRoot === state.currentRoot && p.exists; })) clearStage();
    });

    $("#btnAdd").addEventListener("click", async function () {
      var res = await window.hub.addProject();
      if (res && res.canceled) return;
      if (!res || !res.ok) { toast(res && res.error ? res.error : "추가 실패"); return; }
      state.projects = res.projects;
      renderTabs();
      var added = state.projects[state.projects.length - 1];
      if (added) selectProject(added);
      toast("프로젝트 추가됨");
    });
    $("#btnSettings").addEventListener("click", openSettings);
    $("#settingsCancel").addEventListener("click", closeSettings);
    $("#settingsSave").addEventListener("click", saveSettings);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeSettings(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeSettings(); });
  }

  boot();
})();
