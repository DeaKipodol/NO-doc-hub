// 앱 렌더러 — 상단바 프로젝트 탭(바로가기) + 무대(webview) 2층 구조.
// 열어본 프로젝트는 webview 를 계속 살려둔 채 숨겨두므로(탭 전환), 다시 돌아오면
// 스크롤 위치 등 이전 상태 그대로 보인다. 탭의 분할(⊞) 아이콘으로 두 프로젝트를
// 좌우로 나란히(분할 뷰) 볼 수도 있다.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $("#stage");
  var emptyEl = $("#empty");
  var tabsEl = $("#tabs");
  var paneBHead = $("#paneBHead");
  var paneBTitleEl = $("#paneBTitle");
  var splitDivider = $("#splitDivider");
  var LAST_KEY = "dochub:lastRoot";
  var SPLIT_RATIO_KEY = "dochub:splitRatio";
  var DIVIDER_W = 6;
  var PANE_B_HEAD_H = 32;

  var state = {
    projects: [],
    currentRoot: null,   // 왼쪽(기본) 화면에 보이는 프로젝트
    splitRoot: null,     // 오른쪽(분할) 화면에 보이는 프로젝트 — 없으면 분할 꺼짐
    splitRatio: 0.55,
    webviewPreload: null,
    views: {},            // docsRoot -> <webview>  (열어본 프로젝트는 계속 살아있음)
    stale: {},            // docsRoot -> true  (파일이 바뀌어 새로고침이 필요한 프로젝트)
  };
  try {
    var savedRatio = parseFloat(localStorage.getItem(SPLIT_RATIO_KEY));
    if (savedRatio > 0.15 && savedRatio < 0.85) state.splitRatio = savedRatio;
  } catch (e) {}

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function toast(msg, tip) {
    var t = $("#toast");
    t.textContent = msg;
    t.className = "toast";
    t.title = tip || "";
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }
  // 버튼이 달린 알림 — 사용자가 직접 누를 때까지 저절로 사라지지 않는다.
  // (문서가 바뀌었다고 화면을 멋대로 새로고침하면 읽던 자리를 잃으므로, 알리기만 하고 선택은 맡긴다)
  function toastAction(msg, actionLabel, fn, tip) {
    var t = $("#toast");
    clearTimeout(toastTimer);
    t.className = "toast toast-action";
    t.title = tip || "";
    t.innerHTML = "";
    t.appendChild(el("span", "toast-msg", msg));
    var go = el("button", "toast-btn", actionLabel);
    go.addEventListener("click", function () { t.hidden = true; fn(); });
    t.appendChild(go);
    var x = el("button", "toast-x", "✕");
    x.title = "닫기";
    x.addEventListener("click", function () { t.hidden = true; });
    t.appendChild(x);
    t.hidden = false;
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
  function projectName(root) {
    var p = state.projects.filter(function (x) { return x.docsRoot === root; })[0];
    return (p && (p.name || p.docsRoot)) || root;
  }

  /* ---------- 상단 프로젝트 탭 ---------- */
  function renderTabs() {
    tabsEl.innerHTML = "";
    if (!state.projects.length) {
      tabsEl.appendChild(el("div", "tabs-empty", "등록된 허브 없음 — ＋ 로 추가"));
      return;
    }
    state.projects.forEach(function (p) {
      var cls = "tab";
      if (p.docsRoot === state.currentRoot) cls += " active";
      if (p.docsRoot === state.splitRoot) cls += " in-split";
      if (!p.exists) cls += " stale";
      if (state.stale[p.docsRoot]) cls += " is-stale-doc";
      var tab = el("div", cls);
      tab.title = p.docsRoot + (p.exists ? "" : "  (경로 없음)") +
        (state.stale[p.docsRoot] ? "\n문서가 바뀌었습니다 — 클릭 후 새로고침(⌘R)" : "");
      tab.appendChild(el("span", "tab-dot"));
      tab.appendChild(el("span", "tab-name", p.name || p.docsRoot));
      var splitBtn = el("button", "tab-split");
      splitBtn.innerHTML = window.ICONS.columns;
      splitBtn.title = p.docsRoot === state.splitRoot ? "분할 닫기" : "옆에 나란히 열기(분할)";
      splitBtn.addEventListener("click", function (e) { openInSplitPane(p, e); });
      tab.appendChild(splitBtn);
      tab.addEventListener("click", function () { openInPrimary(p); });
      tabsEl.appendChild(tab);
    });
  }

  /* ---------- webview 생성/배치 ---------- */
  function createWebview(docsRoot, fileUrl) {
    dbg("CREATE webview " + shortPath(docsRoot));
    var view = document.createElement("webview");
    view.setAttribute("src", fileUrl);
    if (state.webviewPreload) view.setAttribute("preload", state.webviewPreload);
    view.setAttribute("allowpopups", "false");
    view.className = "hub-view";
    view.style.display = "none";
    view.addEventListener("did-fail-load", function (e) {
      if (e.errorCode && e.errorCode !== -3) toast("렌더 실패(" + e.errorCode + ")");
    });
    view.addEventListener("dom-ready", function () {
      if (docsRoot === state.currentRoot) {
        updateNav();
        // 허브(webview)에 포커스를 줘서, 마우스를 사이드바에 올리면 ↑/↓ 키 탐색이 바로 먹게 한다.
        try { view.focus(); } catch (e) {}
      }
    });
    view.addEventListener("did-navigate", function () { if (docsRoot === state.currentRoot) updateNav(); });
    view.addEventListener("did-navigate-in-page", function () { if (docsRoot === state.currentRoot) updateNav(); });
    stage.appendChild(view);
    state.views[docsRoot] = view;
  }

  // 이미 열려있으면(webview 존재) 그대로 재사용, 아니면 새로 빌드+워치 시작 후 생성.
  async function ensureOpen(docsRoot) {
    if (state.views[docsRoot]) return true;
    var p = state.projects.filter(function (x) { return x.docsRoot === docsRoot; })[0];
    if (!p || !p.exists) { toast("폴더가 없습니다: " + docsRoot); return false; }
    var res = await window.hub.selectProject(docsRoot);
    if (!res || !res.ok) { toast("열기 실패"); return false; }
    if (!res.buildOk && res.error) toast("빌드 경고: " + res.error.slice(0, 120));
    createWebview(docsRoot, res.fileUrl);
    return true;
  }

  // 열려있는(=views 에 존재하는) webview 들을 현재 배치(기본/분할/숨김)에 맞춰 절대좌표로 재배치.
  // webview 는 DOM 재부착 시 게스트가 다시 로드되므로, 절대 옮기지 않고 좌표만 바꾼다.
  function layoutPanes() {
    var rect = stage.getBoundingClientRect();
    var w = rect.width, h = rect.height;
    var splitOn = !!(state.splitRoot && state.views[state.splitRoot]);
    var aw = splitOn ? Math.round(w * state.splitRatio) : w;
    var bx = aw + DIVIDER_W;
    var bw = Math.max(0, w - bx);

    Object.keys(state.views).forEach(function (root) {
      var v = state.views[root];
      if (root === state.currentRoot) {
        v.style.display = "";
        v.style.left = "0px"; v.style.top = "0px";
        v.style.width = aw + "px"; v.style.height = h + "px";
      } else if (splitOn && root === state.splitRoot) {
        v.style.display = "";
        v.style.left = bx + "px"; v.style.top = PANE_B_HEAD_H + "px";
        v.style.width = bw + "px"; v.style.height = Math.max(0, h - PANE_B_HEAD_H) + "px";
      } else {
        v.style.display = "none";
      }
    });

    paneBHead.hidden = !splitOn;
    splitDivider.hidden = !splitOn;
    if (splitOn) {
      paneBHead.style.left = bx + "px"; paneBHead.style.width = bw + "px";
      paneBTitleEl.textContent = projectName(state.splitRoot);
      splitDivider.style.left = aw + "px"; splitDivider.style.height = h + "px";
    }
  }
  window.addEventListener("resize", layoutPanes);

  function updateEmptyVisibility() { emptyEl.hidden = !!state.currentRoot; }

  /* ---------- 탭 클릭 → 기본/분할 화면에 배치 ---------- */
  async function openInPrimary(p) {
    if (!p.exists) { toast("폴더가 없습니다: " + p.docsRoot); return; }
    // 화면에서 빠지는 프로젝트가 갱신 대기 중이었다면 지금 갈아끼운다 — 안 보이는 동안이 적기다
    var leaving = state.currentRoot;
    if (leaving && leaving !== p.docsRoot && state.stale[leaving]) {
      setTimeout(function () { if (!isOnScreen(leaving)) reloadViewFor(leaving); }, 0);
    }
    if (state.splitRoot === p.docsRoot) {
      // 분할 쪽에 있던 걸 기본으로 끌어오고, 기존 기본은 분할 쪽으로 — 서로 자리를 바꾼다.
      var old = state.currentRoot;
      state.currentRoot = p.docsRoot;
      state.splitRoot = old;
    } else {
      state.currentRoot = p.docsRoot;
    }
    try { localStorage.setItem(LAST_KEY, p.docsRoot); } catch (e) {}
    renderTabs();
    var ok = await ensureOpen(p.docsRoot);
    if (!ok) return;
    updateEmptyVisibility();
    layoutPanes();
    updateNav();
    try { state.views[state.currentRoot].focus(); } catch (e) {}
  }

  async function openInSplitPane(p, ev) {
    if (ev) ev.stopPropagation();
    if (!p.exists) { toast("폴더가 없습니다: " + p.docsRoot); return; }
    if (!state.currentRoot) { return openInPrimary(p); } // 기본 화면이 비어있으면 분할은 의미 없음
    if (p.docsRoot === state.currentRoot) { toast("이미 기본 화면에 열려 있습니다"); return; }
    if (state.splitRoot === p.docsRoot) { closeSplit(); return; } // 같은 탭 다시 누르면 분할 닫기(토글)
    state.splitRoot = p.docsRoot;
    renderTabs();
    var ok = await ensureOpen(p.docsRoot);
    if (!ok) { state.splitRoot = null; renderTabs(); return; }
    layoutPanes();
  }

  function closeSplit() {
    state.splitRoot = null;
    renderTabs();
    layoutPanes();
  }

  /* ---------- 워처 알림 ----------
     문서가 바뀌면 화면을 갈아끼워야 하지만, 읽고 있는 도중에 하면 자리를 잃고 번쩍인다.
     그래서 "지금 보고 있는가"를 따져 타이밍을 고른다:
       · 화면에 없는 프로젝트          → 즉시 (어차피 안 보이니 티가 안 난다)
       · 보고 있지만 창이 비활성       → 즉시 (사용자가 다른 앱에 가 있다)
       · 지금 눈으로 보고 있는 중      → 미룬다. 창을 벗어나거나 다른 탭으로 옮길 때 처리. */
  function isOnScreen(docsRoot) {
    return docsRoot === state.currentRoot || docsRoot === state.splitRoot;
  }

  function dbg(msg) { try { window.hub.debugLog(msg); } catch (e) {} }

  function reloadViewFor(docsRoot) {
    dbg("RELOAD " + shortPath(docsRoot) + " ← " + (new Error().stack || "").split("\n")[2]);
    var v = state.views[docsRoot];
    if (v) { try { v.reload(); } catch (e) {} }
    delete state.stale[docsRoot];
    renderTabs();
  }

  // 바뀐 파일들을 사람이 읽을 한 줄로: "설계.md" / "설계.md 외 3개"
  function changedLabel(files) {
    if (!files || !files.length) return "문서";
    var first = String(files[0]).split("/").pop();
    return files.length > 1 ? first + " 외 " + (files.length - 1) + "개" : first;
  }

  function markStale(docsRoot, files) {
    var what = changedLabel(files);
    var full = (files || []).join("\n");
    // 화면에 없는 프로젝트만 조용히 갈아끼운다. 지금 띄워져 있는 화면은 — 다른 앱을 쓰는 중이라
    // 잠시 눈을 뗐더라도 — 절대 건드리지 않는다. 돌아왔을 때 보던 자리가 그대로여야 하기 때문.
    if (!isOnScreen(docsRoot)) {
      reloadViewFor(docsRoot);
      toast(projectName(docsRoot) + " · " + what + " 갱신됨", full);
      return;
    }
    // 띄워져 있는 화면 — 바뀐 사실만 알리고, 새로고침은 사용자가 누를 때만
    state.stale[docsRoot] = true;
    renderTabs();
    toastAction(what + " 바뀜 · 보던 화면은 그대로 둡니다", "지금 새로고침", function () {
      reloadViewFor(docsRoot);
    }, full);
  }

  // 새로고침(⌘R) = 기본 화면 프로젝트의 build.py 재실행 → webview reload.
  // reload 는 현재 해시(보던 문서 위치)를 유지하므로 같은 문서가 그대로 다시 보인다.
  async function doRefresh() {
    if (!state.currentRoot) { toast("열린 허브가 없습니다"); return; }
    var r = await window.hub.rebuild(state.currentRoot);
    reloadViewFor(state.currentRoot);
    if (r && !r.ok && r.error) toast("빌드 경고: " + r.error.slice(0, 120));
    else toast("다시 빌드함 · 새로고침");
  }

  // 이전/다음 버튼 활성 상태 갱신 (기본 화면 webview 의 히스토리 기준)
  function updateNav() {
    var b = document.getElementById("btnBack"), f = document.getElementById("btnFwd");
    var canB = false, canF = false;
    var v = state.currentRoot && state.views[state.currentRoot];
    try { if (v) { canB = v.canGoBack(); canF = v.canGoForward(); } } catch (e) {}
    if (b) b.disabled = !canB;
    if (f) f.disabled = !canF;
  }

  function destroyView(docsRoot) {
    var v = state.views[docsRoot];
    if (v) { dbg("DESTROY webview " + shortPath(docsRoot)); try { v.remove(); } catch (e) {} delete state.views[docsRoot]; }
  }
  // 프로젝트가 목록에서 사라졌을 때(제거/휴지통/기록부 변경) 그 webview 를 정리한다.
  function forgetRoot(docsRoot) {
    destroyView(docsRoot);
    if (state.currentRoot === docsRoot) {
      state.currentRoot = state.splitRoot;
      state.splitRoot = null;
    } else if (state.splitRoot === docsRoot) {
      state.splitRoot = null;
    }
    updateEmptyVisibility();
    layoutPanes();
    updateNav();
  }
  function resetAllViews() {
    Object.keys(state.views).forEach(destroyView);
    state.currentRoot = null;
    state.splitRoot = null;
    updateEmptyVisibility();
    layoutPanes();
    updateNav();
  }

  /* ---------- 분할선 드래그 리사이즈 ---------- */
  function setupDivider() {
    splitDivider.addEventListener("mousedown", function (e) {
      e.preventDefault();
      stage.classList.add("resizing"); // 드래그 중엔 webview 가 마우스를 가로채지 않게
      splitDivider.classList.add("dragging");
      function onMove(ev) {
        var rect = stage.getBoundingClientRect();
        var ratio = (ev.clientX - rect.left) / rect.width;
        ratio = Math.min(0.8, Math.max(0.2, ratio));
        state.splitRatio = ratio;
        layoutPanes();
      }
      function onUp() {
        stage.classList.remove("resizing");
        splitDivider.classList.remove("dragging");
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        try { localStorage.setItem(SPLIT_RATIO_KEY, String(state.splitRatio)); } catch (e) {}
      }
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    });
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
    forgetRoot(p.docsRoot);
    renderTabs(); renderMgmt();
    toast("목록에서 제거됨");
  }
  async function trashProject(p) {
    if (!confirm('"' + p.name + '" 폴더 전체를 휴지통으로 옮길까요?\n\n' + p.docsRoot + '\n\n(복구 가능하지만 폴더 안 모든 파일이 이동합니다)')) return;
    var res = await window.hub.trashProject(p.docsRoot);
    if (!res || !res.ok) { toast("휴지통 이동 실패: " + (res && res.error ? res.error : "")); return; }
    state.projects = res.projects;
    forgetRoot(p.docsRoot);
    renderTabs(); renderMgmt();
    toast("휴지통으로 이동됨");
  }
  async function saveSettings() {
    var p = $("#registryPathInput").value;
    state.projects = await window.hub.setRegistryPath(p);
    resetAllViews(); // 기록부 자체가 바뀌었으니 지금 열려있던 프로젝트들은 새 목록과 무관 — 전부 정리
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
      $("#btnCloseSplit").innerHTML = window.ICONS.x;
    } catch (e) {}
    $("#btnBack").addEventListener("click", function () {
      var v = state.currentRoot && state.views[state.currentRoot];
      try { if (v && v.canGoBack()) v.goBack(); } catch (e) {}
    });
    $("#btnFwd").addEventListener("click", function () {
      var v = state.currentRoot && state.views[state.currentRoot];
      try { if (v && v.canGoForward()) v.goForward(); } catch (e) {}
    });
    $("#btnRefresh").addEventListener("click", doRefresh);
    $("#btnCloseSplit").addEventListener("click", closeSplit);
    setupDivider();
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
    var pick = target.filter(function (p) { return p.docsRoot === last; })[0] || target[0];
    if (pick) openInPrimary(pick);

    window.hub.onProjectChanged(function (data) {
      if (!data || !data.docsRoot) return;
      if (!state.views[data.docsRoot]) return;  // 아직 열지 않은 프로젝트면 알릴 것도 없음
      markStale(data.docsRoot, data.files);
    });

    // 기록부가 바뀌면(스킬이 새 허브를 기록 등) 탭을 즉시 갱신 — 사라진 프로젝트만 정리, 나머진 그대로 유지
    window.hub.onRegistryChanged(async function () {
      dbg("registry:changed");
      state.projects = await window.hub.listProjects();
      var stillExists = {};
      state.projects.forEach(function (p) { stillExists[p.docsRoot] = p.exists; });
      Object.keys(state.views).forEach(function (root) {
        if (!stillExists[root]) forgetRoot(root);
      });
      renderTabs();
      if (modal && !modal.hidden) renderMgmt();
    });

    $("#btnAdd").addEventListener("click", async function () {
      var res = await window.hub.addProject();
      if (res && res.canceled) return;
      if (!res || !res.ok) { toast(res && res.error ? res.error : "추가 실패"); return; }
      state.projects = res.projects;
      renderTabs();
      var added = state.projects[state.projects.length - 1];
      if (added) openInPrimary(added);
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
