/* 문서 허브 — 트리·검색·렌더. data.js(window.DOCS) 를 읽어 동작. */
(function () {
  "use strict";
  var DOCS = window.DOCS || { tree: [], files: {}, counts: {}, generatedAt: "" };
  /* ---------- i18n ---------- */
  var I18N = {
    en: {
      loading: "Loading…",
      openSidebar: "Open sidebar (\u2318B)",
      collapseSidebar: "Collapse sidebar (\u2318B)",
      searchPlaceholder: "Search by title or path\u2026",
      clearSearch: "Clear",
      docList: "Document list",
      rebuildHint: "Rebuild: <code>python3 _hub/build.py</code>",
      visualAssets: "\u2b50 Visual assets",
      openNewTab: "Open in new tab \u2197",
      builtAt: "Built ",
      docsLabel: "docs", htmlLabel: "html", imagesLabel: "images",
      noVisualAssets: "No visual assets yet.",
      moveToTrash: "Move to trash",
      moveToTrashConfirm: function(f) { return "Move \"" + f + "\" to trash?"; },
      trashButton: "\ud83d\uddd1 Trash",
      trashDocTitle: "Move this document to trash",
      trashDocConfirm: function(f) { return "Move \"" + f + "\" to trash?"; },
      contents: "Contents",
      linkToSection: "Link to this section",
      privateMode: "Private mode",
      teamPreview: "Team preview",
      backToFull: "Back to full view \u21a9",
      previewAsTeam: "Preview as team member",
      moreTools: "More",
      selectedSuffix: " selected",
      moveAction: "Move",
      cancelAction: "Cancel",
      moveRootLabel: "(Root)",
      trashManyConfirm: function (n) { return "Move " + n + " item(s) to trash?"; },
      trashFailedAlert: function (n) { return n + " item(s) failed to trash."; },
      moveFailedAlert: function (n) { return n + " item(s) failed to move."; },
      closeTab: "Close tab",
      closeSplit: "Close split",
      dropOpenHere: "Open here",
      dropSplitRight: "Split right",
      dropSplitLeft: "Split left",
      selectHint: "⌘/Shift + click or drag to select multiple",
      sortLabel: "Sort",
      sortByName: "By name",
      sortByCreated: "Newest created",
      sortByModified: "Recently edited",
      createdAt: "Created",
      modifiedAt: "Edited",
      today: "Today",
      yesterday: "Yesterday",
      timeToggleHint: function (l) { return "Show “" + l + "” on cards"; },
      renameTitle: "Rename (F2)",
      renameBadName: "A file name cannot contain / or \\.",
      renameFailed: function (m) { return "Rename failed — " + m; },
      featuredLabel: { md: "📄 All documents", html: "⭐ Visual assets", image: "🖼 All images" },
      featuredEmpty: { md: "No documents yet.", html: "No visual assets yet.", image: "No images yet." },
      goHome: "Home — browse all documents",
      backToDocs: "Back to open documents ↩",
    },
    ko: {
      loading: "\ubd88\ub7ec\uc624\ub294 \uc911\u2026",
      openSidebar: "\ubb38\uc11c \ubaa9\ub85d \uc5f4\uae30 (\u2318B)",
      collapseSidebar: "\uc0ac\uc774\ub4dc\ubc14 \uc811\uae30 (\u2318B)",
      searchPlaceholder: "\uc81c\ubaa9\u00b7\uacbd\ub85c \uac80\uc0c9 \u2026",
      clearSearch: "\uc9c0\uc6b0\uae30",
      docList: "\ubb38\uc11c \ubaa9\ub85d",
      rebuildHint: "<code>python3 _hub/build.py</code> \ub85c \uac31\uc2e0",
      visualAssets: "\u2b50 \uc2dc\uac01 \uc790\ub8cc \ud55c\ub208\uc5d0 \ubcf4\uae30",
      openNewTab: "\uc0c8 \ud0ed\uc73c\ub85c \uc5f4\uae30 \u2197",
      builtAt: "\uac31\uc2e0 ",
      docsLabel: "\ubb38\uc11c", htmlLabel: "\uc2dc\uac01\uc790\ub8cc", imagesLabel: "\uc774\ubbf8\uc9c0",
      noVisualAssets: "\uc544\uc9c1 \uc2dc\uac01 \uc790\ub8cc\uac00 \uc5c6\uc2b5\ub2c8\ub2e4.",
      moveToTrash: "\ud734\uc9c0\ud1b5\uc73c\ub85c \uc774\ub3d9",
      moveToTrashConfirm: function(f) { return '"' + f + '" \ub97c \ud734\uc9c0\ud1b5\uc73c\ub85c \uc635\uae38\uae4c\uc694?'; },
      trashButton: "\ud83d\uddd1 \ud734\uc9c0\ud1b5",
      trashDocTitle: "\uc774 \ubb38\uc11c\ub97c \ud734\uc9c0\ud1b5\uc73c\ub85c \uc774\ub3d9",
      trashDocConfirm: function(f) { return '"' + f + '" \ub97c \ud734\uc9c0\ud1b5\uc73c\ub85c \uc625\uae38\uae4c\uc694?'; },
      contents: "\ubaa9\ucc28",
      linkToSection: "\uc774 \uc139\uc158 \ub9c1\ud06c",
      privateMode: "\uac1c\uc778 \ubaa8\ub4dc",
      teamPreview: "\ud300\uc6d0 \ubcf4\uae30 \uc911",
      backToFull: "\uc804\uccb4 \ubcf4\uae30\ub85c \u21a9",
      previewAsTeam: "\ud300\uc6d0 \ubcf4\uae30 \ubbf8\ub9ac\ubcf4\uae30",
      moreTools: "\ub354 \ubcf4\uae30",
      selectedSuffix: "\uac1c \uc120\ud0dd\ub428",
      moveAction: "\uc774\ub3d9",
      cancelAction: "\ucde8\uc18c",
      moveRootLabel: "(\ucd5c\uc0c1\uc704)",
      trashManyConfirm: function (n) { return n + "\uac1c \ud56d\ubaa9\uc744 \ud734\uc9c0\ud1b5\uc73c\ub85c \uc62e\uae38\uae4c\uc694?"; },
      trashFailedAlert: function (n) { return n + "\uac1c \ud56d\ubaa9 \uc774\ub3d9(\ud734\uc9c0\ud1b5) \uc2e4\ud328."; },
      moveFailedAlert: function (n) { return n + "\uac1c \ud56d\ubaa9 \uc774\ub3d9 \uc2e4\ud328."; },
      closeTab: "\ud0ed \ub2eb\uae30",
      closeSplit: "\ubd84\ud560 \ub2eb\uae30",
      dropOpenHere: "\uc5ec\uae30\uc5d0 \uc5f4\uae30",
      dropSplitRight: "\uc624\ub978\ucabd\uc5d0 \ub098\ub780\ud788",
      dropSplitLeft: "\uc67c\ucabd\uc5d0 \ub098\ub780\ud788",
      selectHint: "\u2318/Shift+\ud074\ub9ad \ub610\ub294 \ub4dc\ub798\uadf8\ub85c \uc5ec\ub7ec \uac1c \uc120\ud0dd",
      sortLabel: "\uc815\ub82c",
      sortByName: "\uc774\ub984\uc21c",
      sortByCreated: "\uc0dd\uc131\uc21c (\ucd5c\uc2e0)",
      sortByModified: "\ud3b8\uc9d1\uc21c (\ucd5c\uc2e0)",
      createdAt: "\ub9cc\ub4e0 \ub0a0",
      modifiedAt: "\uace0\uce5c \ub0a0",
      today: "\uc624\ub298",
      yesterday: "\uc5b4\uc81c",
      timeToggleHint: function (l) { return "\uce74\ub4dc\uc5d0 \u2018" + l + "\u2019 \uc2dc\uac01 \ud45c\uc2dc"; },
      renameTitle: "\uc774\ub984 \ubc14\uafb8\uae30 (F2)",
      renameBadName: "\ud30c\uc77c \uc774\ub984\uc5d0\ub294 / \ub098 \\ \ub97c \uc4f8 \uc218 \uc5c6\uc2b5\ub2c8\ub2e4.",
      renameFailed: function (m) { return "\uc774\ub984 \ubc14\uafb8\uae30 \uc2e4\ud328 \u2014 " + m; },
      featuredLabel: { md: "\ud83d\udcc4 \ubb38\uc11c \ud55c\ub208\uc5d0 \ubcf4\uae30", html: "\u2b50 \uc2dc\uac01 \uc790\ub8cc \ud55c\ub208\uc5d0 \ubcf4\uae30", image: "\ud83d\uddbc \uc774\ubbf8\uc9c0 \ud55c\ub208\uc5d0 \ubcf4\uae30" },
      featuredEmpty: { md: "\uc544\uc9c1 \ubb38\uc11c\uac00 \uc5c6\uc2b5\ub2c8\ub2e4.", html: "\uc544\uc9c1 \uc2dc\uac01 \uc790\ub8cc\uac00 \uc5c6\uc2b5\ub2c8\ub2e4.", image: "\uc544\uc9c1 \uc774\ubbf8\uc9c0\uac00 \uc5c6\uc2b5\ub2c8\ub2e4." },
      goHome: "\uccab \ud654\uba74 \u2014 \ubb38\uc11c \uace0\ub974\ub7ec \uac00\uae30",
      backToDocs: "\ubcf4\ub358 \ubb38\uc11c\ub85c \ub3cc\uc544\uac00\uae30 \u21a9",
    },
  };
  var t = I18N[DOCS.lang || "en"] || I18N.en;

  /* ---------- i18n: DOM 초기 적용 ---------- */
  (function applyI18N() {
    var sr = document.getElementById("btnSideReopen");
    if (sr) { sr.title = t.openSidebar; sr.setAttribute("aria-label", t.openSidebar.replace(/ \(.*\)$/, "")); }
    var sc = document.getElementById("btnSideCollapse");
    if (sc) { sc.title = t.collapseSidebar; sc.setAttribute("aria-label", t.collapseSidebar.replace(/ \(.*\)$/, "")); }
    var si = document.getElementById("search");
    if (si) si.placeholder = t.searchPlaceholder;
    var cl = document.getElementById("btnSearchClear");
    if (cl) { cl.title = t.clearSearch; cl.setAttribute("aria-label", t.clearSearch); }
    var nav = document.getElementById("tree");
    if (nav) nav.setAttribute("aria-label", t.docList);
    var rh = document.getElementById("rebuildHint");
    if (rh) rh.innerHTML = t.rebuildHint;
    var sl = document.getElementById("sortLabel");
    if (sl) sl.textContent = t.sortLabel;
    var ss = document.getElementById("sortSelect");
    if (ss) {
      ss.setAttribute("aria-label", t.sortLabel);
      var sopt = [t.sortByName, t.sortByCreated, t.sortByModified];
      Array.prototype.forEach.call(ss.options, function (o, i) { o.textContent = sopt[i]; });
    }
    var bs = document.getElementById("brandSub");
    if (bs) bs.textContent = "Loading\u2026";
  })();



  // Lucide 아이콘(SVG, currentColor) — 글리프 대신 또렷한 라인 아이콘
  var svgI = function (p) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
  };
  var ICON = {
    md: svgI('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>'),
    html: svgI('<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>'),
    image: svgI('<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'),
    chevron: svgI('<path d="m6 9 6 6 6-6"/>'),
    close: svgI('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    home: svgI('<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>'),
    pencil: svgI('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };

  /* ---------- marked 설정 ---------- */
  // marked v14 는 headerIds 옵션이 없다 → 헤딩 id 는 render 에서 직접 부여한다.
  if (window.marked) {
    marked.setOptions({ gfm: true, breaks: false });
  }

  /* ---------- 상태 저장 키 (새로고침 시 위치 유지) ---------- */
  // 네임스페이스는 이 허브의 이름(document.title = hub.config.json 의 title)에서 자동 도출한다.
  // 특정 프로젝트명을 하드코딩하지 않으며, 허브마다 자기 이름으로 분리 저장된다.
  // file:// 는 공용/개인 진입점이 서로 다른 origin 으로 분리되지만, 안전하게 모드까지 키에 넣는다.
  var HUB_NS = (document.title || "doc-hub").trim().toLowerCase()
    .replace(/\s+/g, "-").replace(/[^a-z0-9가-힣_-]/g, "") || "doc-hub";
  var NS = HUB_NS + ":" + (DOCS.mode || "pub") + ":";
  function lsGet(k) { try { return localStorage.getItem(NS + k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(NS + k, v); } catch (e) {} }
  // 파일 정렬 모드: "name"(이름순) · "created"(생성순·최신 먼저) · "modified"(편집순·최신 먼저)
  var sortMode = (function () { var v = lsGet("sort"); return (v === "created" || v === "modified") ? v : "name"; })();

  // 트리 펼침 상태: { dirKey: true(펼침)/false(접힘) } — 사용자가 직접 토글한 것만 기록
  var expandState = {};
  try { expandState = JSON.parse(lsGet("tree-expand") || "{}") || {}; } catch (e) { expandState = {}; }
  function saveExpand() { lsSet("tree-expand", JSON.stringify(expandState)); }
  // 그룹의 정규 접힘 상태: 사용자가 저장한 값 우선, 없으면 기본 규칙(2단계 이하 접힘)
  function canonicalCollapsed(key, depth) {
    var saved = expandState[key];
    return (saved != null) ? !saved : (depth >= 1);
  }

  /* ---------- 헤딩 slug 생성기 (GitHub 호환: 소문자·문장부호 제거·공백→하이픈, 한글 유지) ---------- */
  function normalizeSlug(text) {
    // GitHub 호환: 소문자화 · 문장부호 제거(언더스코어·하이픈은 유지) · 공백→하이픈
    var base = String(text).toLowerCase().trim()
      .replace(/[^\p{L}\p{N}\s_-]/gu, "")
      .replace(/\s+/g, "-");
    return base || "section";
  }
  function makeSlugger() {
    var seen = {};
    return function (text) {
      var base = normalizeSlug(text);
      if (seen[base] === undefined) { seen[base] = 0; return base; }
      seen[base] += 1; return base + "-" + seen[base];
    };
  }
  // 퍼센트 디코드 안전 래퍼: 유효 이스케이프가 아닌 리터럴 '%'가 섞여도 throw 하지 않는다.
  // 예: marked 가 만든 "#100%-%ED..." → decodeURIComponent 가 '%-' 에서 던지는 것을 방어.
  function safeDecode(s) {
    try { return decodeURIComponent(s); }
    catch (e) {
      try { return decodeURIComponent(String(s).replace(/%(?![0-9A-Fa-f]{2})/g, "%25")); }
      catch (e2) { return String(s); }
    }
  }
  // 본문/문서간 #링크의 조각을 우리 헤딩 id 규칙과 같게 정규화해 매칭률을 높인다.
  function anchorTarget(fragment) { return normalizeSlug(safeDecode(fragment)); }

  /* ---------- 헤딩 이동/하이라이트 (문서는 패널별로 열리므로 대상 패널을 받는다) ---------- */
  function findHeading(pane, id) {
    var body = pane && pane.bodyEl;
    if (!body) return null;
    var t = null;
    try { t = body.querySelector("#" + CSS.escape(id)); } catch (e) {}
    if (!t) {
      var all = body.querySelectorAll("[id]");
      for (var i = 0; i < all.length; i++) { if (all[i].id === id) { t = all[i]; break; } }
    }
    return t;
  }
  function scrollToHeading(pane, id, flash) {
    if (!id) return;
    var t = findHeading(pane, id);
    if (!t) return;
    t.scrollIntoView({ block: "start" });
    if (flash) {
      t.classList.add("anchor-flash");
      setTimeout(function () { t.classList.remove("anchor-flash"); }, 1400);
    }
  }
  /* ---------- 읽던 위치 기억 ----------
     문서마다 어디까지 읽었는지 저장해 두고, 새로고침·탭 전환 후에도 그 자리에서 이어 읽게 한다.
     (문서가 갱신돼 화면을 다시 그려도 맨 위로 튀지 않는다) */
  var SCROLL_POS_KEY = "doc-scroll";
  var scrollPos = {};
  try { scrollPos = JSON.parse(lsGet(SCROLL_POS_KEY) || "{}") || {}; } catch (e) { scrollPos = {}; }
  var scrollSaveTimers = {};
  // 복원이 끝나기 전에는 저장하지 않는다. 복원 도중의 scrollTop 은 아직 0(=화면이 덜 그려진 상태)이라,
  // 그걸 저장하면 애써 기억해 둔 위치를 스스로 지워버린다.
  function savePaneScroll(pane) {
    if (!pane || !pane.active || pane.restoring) return;
    saveScrollPos(pane.active, pane.bodyEl.scrollTop);
  }
  function saveScrollPos(path, top) {
    if (!path) return;
    if (top > 4) scrollPos[path] = Math.round(top);
    else delete scrollPos[path];                 // 맨 위면 굳이 기억하지 않는다
    var keys = Object.keys(scrollPos);
    if (keys.length > 300) {                     // 오래된 것부터 덜어내 저장소가 불어나지 않게
      keys.slice(0, keys.length - 300).forEach(function (k) { delete scrollPos[k]; });
    }
    lsSet(SCROLL_POS_KEY, JSON.stringify(scrollPos));
  }
  // 폰트 스왑·이미지 로드로 높이가 나중에 바뀌므로 몇 번에 걸쳐 다시 맞춘다.
  function restoreScrollPos(pane, path) {
    var top = scrollPos[path] || 0;
    pane.restoring = false;
    if (!top) { pane.bodyEl.scrollTop = 0; return; }
    pane.restoring = true;
    // 렌더 직후엔 높이가 아직 안 잡혀 scrollTop 이 먹지 않는다. 그래서 자리를 잡을 때까지 짧게 재시도하되,
    //  · 한 번 성공하면 곧바로 손을 뗀다 (뒤늦은 보정이 읽던 자리를 덮어쓰지 않도록)
    //  · 사용자가 스크롤을 건드리면 그 즉시 그만둔다 (사용자 조작이 언제나 우선)
    var done = false;
    var release = function () {
      if (done) return;
      done = true;
      pane.restoring = false;      // 이제부터는 사용자가 보는 위치를 정상적으로 기억한다
      pane.bodyEl.removeEventListener("wheel", release);
      pane.bodyEl.removeEventListener("touchstart", release);
      document.removeEventListener("keydown", release);
    };
    pane.bodyEl.addEventListener("wheel", release, { passive: true });
    pane.bodyEl.addEventListener("touchstart", release, { passive: true });
    document.addEventListener("keydown", release);

    var apply = function () {
      if (done || pane.active !== path) return true;              // 남의 문서가 됐으면 그만
      var body = pane.bodyEl;
      if (!body.clientHeight) return false;                       // 아직 화면에 자리를 못 잡음
      if (body.scrollHeight <= body.clientHeight + top) return false; // 아직 내용이 덜 그려짐
      body.scrollTop = top;
      return Math.abs(body.scrollTop - top) < 4;                  // 실제로 반영됐는지 확인
    };
    var tries = 0;
    (function tick() {
      if (done) return;
      if (apply()) { release(); return; }
      if (++tries > 60) { release(); return; }                    // 3초쯤 시도하고 포기
      setTimeout(tick, 50);
    })();
  }

  // 비동기 레이아웃(웹폰트 스왑·이미지 로드)으로 위치가 밀리는 것을 보정한다.
  // 첫 보정만 하이라이트하고, 도중에 그 패널이 다른 문서로 넘어갔으면 중단한다.
  function settleScroll(pane, path, heading) {
    if (!heading) { restoreScrollPos(pane, path); return; }
    var flashed = false;
    var go = function () {
      if (pane.active !== path) return;
      scrollToHeading(pane, heading, !flashed);
      flashed = true;
    };
    requestAnimationFrame(go);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    pane.bodyEl.querySelectorAll("img").forEach(function (img) {
      if (!img.complete) img.addEventListener("load", go, { once: true });
    });
  }
  // 현재 문서 안에서 헤딩으로 이동 + 해시 갱신 (재렌더 없음)
  function goHeading(pane, id) {
    scrollToHeading(pane, id, true);
    if (pane.active && pane === activePane) {
      var hash = "#" + encodeURIComponent(pane.active) + "::" + encodeURIComponent(id);
      if (hash !== location.hash) history.replaceState(null, "", hash);
    }
  }

  /* ---------- 사이드바 헤더/통계 ---------- */
  var c = DOCS.counts || {};
  $("#brandSub").textContent = "md " + (c.md || 0) + " · html " + (c.html || 0) + " · image " + (c.image || 0);
  $("#genAt").textContent = DOCS.generatedAt ? (t.builtAt + DOCS.generatedAt + " · ") : "";

  // 통계 카드 = '한눈에 보기' 종류 선택 탭. 카드를 누르면 아래 목록이 그 종류(문서/시각자료/이미지)로 바뀐다.
  var wstats = [
    ["md", c.md || 0, t.docsLabel],
    ["html", c.html || 0, t.htmlLabel],
    ["image", c.image || 0, t.imagesLabel],
  ];
  var statsWrap = $("#welcomeStats");
  var statEls = {};
  // 기본 선택: 저장값 → 없으면 시각자료(기존 첫인상 유지)
  var featuredKind = lsGet("featured-kind");
  if (featuredKind !== "md" && featuredKind !== "html" && featuredKind !== "image") featuredKind = "html";
  wstats.forEach(function (s) {
    var w = el("div", "wstat");
    w.dataset.kind = s[0];
    w.appendChild(el("div", "n", String(s[1])));
    w.appendChild(el("div", "l", s[2]));
    w.addEventListener("click", function () { setFeaturedKind(s[0]); });
    statsWrap.appendChild(w);
    statEls[s[0]] = w;
  });

  /* ---------- 한눈에 보기: 선택한 종류의 카드 (현재 정렬 모드 반영) ---------- */
  var fg = $("#featuredGrid");
  var wfLabel = $("#wfLabel");
  var wfTimes = $("#wfTimes");

  /* ── 카드에 시각 보이기 — 만든 날·고친 날을 따로 켜고 끈다 ──
     "방금 생긴 문서"를 알아보려면 목록에서 바로 시각이 보여야 한다(문서를 하나씩 열어볼 일이 아니다).
     처음엔 둘 다 켜 두고, 눈에 거슬리면 끌 수 있게 한다. 선택은 이 허브에 기억된다. */
  var showTime = (function () {
    var v = lsGet("home-time");
    if (v == null) return { ctime: true, mtime: true };
    return { ctime: v.indexOf("c") >= 0, mtime: v.indexOf("m") >= 0 };
  })();
  function saveShowTime() {
    lsSet("home-time", ((showTime.ctime ? "c" : "") + (showTime.mtime ? "m" : "")) || "-");
  }
  var timeChips = {};
  [["ctime", t.createdAt], ["mtime", t.modifiedAt]].forEach(function (s) {
    var b = el("button", "wf-time-chip", s[1]);
    b.type = "button";
    b.title = t.timeToggleHint(s[1]);
    b.addEventListener("click", function () {
      showTime[s[0]] = !showTime[s[0]];
      saveShowTime();
      paintTimeChips();
      renderFeatured();
    });
    if (wfTimes) wfTimes.appendChild(b);
    timeChips[s[0]] = b;
  });
  function paintTimeChips() {
    Object.keys(timeChips).forEach(function (k) {
      timeChips[k].classList.toggle("on", !!showTime[k]);
    });
  }
  paintTimeChips();

  // 종류별 파일 경로를 현재 정렬 모드대로 정렬해 돌려준다.
  function sortedPaths(kind) {
    var arr = Object.keys(DOCS.files).filter(function (p) { return DOCS.files[p].type === kind; });
    if (sortMode === "created" || sortMode === "modified") {
      var k = sortMode === "created" ? "ctime" : "mtime";
      arr.sort(function (a, b) {
        return ((DOCS.files[b][k] || 0) - (DOCS.files[a][k] || 0)) || a.localeCompare(b);
      });
    } else {
      arr.sort(function (a, b) {
        var ta = DOCS.files[a].title || a, tb = DOCS.files[b].title || b;
        return ta.localeCompare(tb) || a.localeCompare(b);
      });
    }
    return arr;
  }

  function renderFeatured() {
    if (wfLabel) wfLabel.textContent = t.featuredLabel[featuredKind] || t.featuredLabel.html;
    fg.innerHTML = "";
    var list = sortedPaths(featuredKind);
    if (list.length === 0) {
      fg.appendChild(el("div", "wf-path", t.featuredEmpty[featuredKind] || ""));
      return;
    }
    // 시간순으로 줄 세워 놨다면 어느 시각이 그 기준인지 카드에서도 표가 나야 한다.
    var keyField = sortMode === "created" ? "ctime" : (sortMode === "modified" ? "mtime" : null);
    list.forEach(function (p) {
      var f = DOCS.files[p];
      var card = el("div", "wf-card");
      if (f.private) card.classList.add("is-private");
      var wfIco = el("div", "wf-ico");
      wfIco.innerHTML = ICON[f.type] || ICON.image;
      card.appendChild(wfIco);
      card.appendChild(el("div", "wf-title", f.title));
      card.appendChild(el("div", "wf-path", p));
      if (showTime.ctime || showTime.mtime) {
        var when = el("div", "wf-time");
        [["ctime", t.createdAt], ["mtime", t.modifiedAt]].forEach(function (s) {
          if (!showTime[s[0]] || !f[s[0]]) return;
          var row = el("div", "wf-time-row" + (s[0] === keyField ? " is-key" : ""));
          row.appendChild(el("span", "k", s[1]));
          row.appendChild(el("span", "v", fmtStamp(f[s[0]])));
          when.appendChild(row);
        });
        if (when.childNodes.length) card.appendChild(when);
      }
      var full = timeLine(p);                       // 툴팁에는 늘 연·월·일까지 정확히
      card.title = p + (full ? "\n" + full : "");
      card.addEventListener("click", function () { openDoc(p, null, activePane); });
      fg.appendChild(card);
    });
  }

  function setFeaturedKind(kind) {
    featuredKind = kind;
    lsSet("featured-kind", kind);
    Object.keys(statEls).forEach(function (k) {
      statEls[k].classList.toggle("active", k === kind);
    });
    renderFeatured();
  }

  setFeaturedKind(featuredKind); // 초기 렌더 + 선택된 탭 강조

  /* ---------- 트리 렌더 ---------- */
  var treeRoot = $("#tree");
  var fileNodes = {}; // path -> .t-file element (active 토글용)

  function countLeaves(nodes) {
    var n = 0;
    nodes.forEach(function (x) {
      if (x.type === "dir") n += countLeaves(x.children);
      else n += 1;
    });
    return n;
  }

  // 파일 노드의 시간값(초). build.py 가 각 파일 메타에 mtime/ctime 을 넣어준다.
  function timeOf(node, key) {
    var f = DOCS.files[node.path];
    return (f && f[key]) || 0;
  }
  // 초 단위 시각 → 보이는 글자. 자리가 좁은 트리에는 날짜만(dateOnly).
  function fmtTime(sec, dateOnly) {
    if (!sec) return "";
    var d = new Date(sec * 1000);
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    var day = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    return dateOnly ? day : day + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  // 카드에 얹는 짧은 시각. 방금 만들어진 문서를 알아보는 게 목적이라 분까지 적되,
  // 오늘·어제·올해는 앞자리를 덜어 읽는 데 걸리는 시간을 줄인다(정확한 값은 툴팁에 있다).
  function fmtStamp(sec) {
    if (!sec) return "";
    var d = new Date(sec * 1000), n = new Date();
    var p = function (x) { return (x < 10 ? "0" : "") + x; };
    var hm = p(d.getHours()) + ":" + p(d.getMinutes());
    var days = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) -
                           new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    if (days === 0) return t.today + " " + hm;
    if (days === 1) return t.yesterday + " " + hm;
    if (d.getFullYear() === n.getFullYear()) return p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + hm;
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + hm;
  }
  // 만든 날과 고친 날을 한 줄로. 값이 같아도 둘 다 적는다 — "안 고쳤다"는 것도 알아야 할 정보다.
  function timeLine(path) {
    var f = DOCS.files[path];
    if (!f) return "";
    var out = [];
    if (f.ctime) out.push(t.createdAt + " " + fmtTime(f.ctime));
    if (f.mtime) out.push(t.modifiedAt + " " + fmtTime(f.mtime));
    return out.join("  ·  ");
  }
  // 한 폴더 안에서 자식 정렬: 폴더 먼저(이름순), 그다음 파일을 현재 정렬 모드대로.
  function sortChildren(nodes) {
    var dirs = [], files = [];
    nodes.forEach(function (n) { (n.type === "dir" ? dirs : files).push(n); });
    dirs.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (sortMode === "created" || sortMode === "modified") {
      var key = sortMode === "created" ? "ctime" : "mtime";
      files.sort(function (a, b) { return (timeOf(b, key) - timeOf(a, key)) || a.name.localeCompare(b.name); });
    } else {
      files.sort(function (a, b) { return a.name.localeCompare(b.name); });
    }
    return dirs.concat(files);
  }

  function renderNodes(nodes, container, depth, prefix) {
    sortChildren(nodes).forEach(function (node) {
      if (node.type === "dir") {
        var key = (prefix ? prefix + "/" : "") + node.name;
        var group = el("div", "t-group");
        group.dataset.key = key;
        group.dataset.depth = String(depth);
        if (node.private) group.classList.add("is-private");
        // 저장된 펼침 상태가 있으면 우선, 없으면 기본 규칙(2단계 이하 접힘)
        if (canonicalCollapsed(key, depth)) group.classList.add("collapsed");
        var dir = el("div", "t-dir");
        var caret = el("span", "caret");
        caret.innerHTML = ICON.chevron;   // 접히면 CSS 로 -90° 돌아 ">" 모양이 된다
        dir.appendChild(caret);
        dir.appendChild(el("span", "t-dir-name", node.name));
        dir.appendChild(el("span", "t-count", String(countLeaves(node.children))));
        dir.addEventListener("click", function () {
          group.classList.toggle("collapsed");
          expandState[key] = !group.classList.contains("collapsed");
          saveExpand();
          scheduleRelayout(); // 접힘/펼침으로 보이는 파일이 바뀌면 중간생략 재계산
        });
        group.appendChild(dir);
        var kids = el("div", "t-children");
        renderNodes(node.children, kids, depth + 1, key);
        group.appendChild(kids);
        container.appendChild(group);
      } else {
        var file = el("div", "t-file");
        if (node.private) file.classList.add("is-private");
        file.dataset.path = node.path;
        var ico = el("span", "t-ico ico-" + node.type);
        ico.innerHTML = ICON[node.type] || "";
        file.appendChild(ico);
        var nameEl = el("span", "t-name", node.title);
        nameEl.dataset.full = node.title; // 전체 파일명 — 중간생략 계산·검색의 원본
        file.appendChild(nameEl);
        var ext = (node.name || node.path || "").split(".").pop();
        if (ext && ext !== (node.name || "")) file.appendChild(el("span", "t-ext", ext.toLowerCase()));
        // 시간순으로 정렬해 놨을 때는 무엇을 기준으로 줄 세웠는지 그 값이 보여야 한다.
        // 이름순일 때는 이름 읽는 걸 방해하므로 넣지 않는다(툴팁에는 늘 있다).
        if (sortMode === "created" || sortMode === "modified") {
          var ts = timeOf(node, sortMode === "created" ? "ctime" : "mtime");
          if (ts) file.appendChild(el("span", "t-time", fmtTime(ts, true)));
        }
        var when = timeLine(node.path);
        file.title = node.path + (when ? "\n" + when : "");
        // 드래그해서 문서 영역에 떨어뜨리면: 가운데=그 패널에 탭으로, 좌우 가장자리=분할해서 나란히.
        file.draggable = true;
        file.addEventListener("dragstart", function (ev) { onFileDragStart(ev, node.path); });
        file.addEventListener("dragend", onDragFinish);
        // ⌘/Ctrl+클릭=낱개 선택, Shift+클릭=범위 선택, 그냥 클릭=문서 열기
        file.addEventListener("click", function (ev) { onFileClick(ev, node.path); });
        // ⌘/Shift 를 누른 채 파일 위를 훑고 지나가면 지나간 것들이 선택된다
        file.addEventListener("mousedown", function (ev) { maybeStartSweep(ev, node.path); });
        file.addEventListener("mouseenter", function () { sweepTo(node.path); });
        if (window.docHubApp && window.docHubApp.isApp) {
          // 이름 바꾸기 — 파일을 열지 않고 목록에서 바로 고친다(AI가 붙인 이름을 정리할 때 쓴다)
          var ren = el("span", "t-rename");
          ren.innerHTML = ICON.pencil;
          ren.title = t.renameTitle;
          (function (rel, row) {
            ren.addEventListener("click", function (ev) {
              ev.stopPropagation();
              startRename(row, rel);
            });
            ren.addEventListener("mousedown", function (ev) { ev.stopPropagation(); });
          })(node.path, file);
          file.appendChild(ren);

          var del = el("span", "t-trash", "🗑");
          del.title = t.moveToTrash;
          (function (rel) {
            del.addEventListener("click", function (ev) {
              ev.stopPropagation();
              if (t.moveToTrashConfirm(rel)) window.docHubApp.trashFile(rel);
            });
          })(node.path);
          file.appendChild(del);
        }
        fileNodes[node.path] = file;
        container.appendChild(file);
      }
    });
  }
  // 트리 전체를 (재)렌더한다. 정렬 모드가 바뀌면 다시 호출한다.
  function renderTree() {
    treeRoot.innerHTML = "";
    fileNodes = {};
    renderNodes(DOCS.tree, treeRoot, 0, "");
  }
  renderTree();

  /* ---------- 다중 선택 — ⌘/Ctrl+클릭(낱개), Shift+클릭(범위), ⌘/Shift 누른 채 드래그(훑기) ----------
     선택해서 할 수 있는 일(일괄 이동·휴지통)이 앱 안에서만 가능하므로 선택 자체도 앱에서만 켠다.
     정적 더블클릭 모드에서는 어떤 조합키를 눌러도 그냥 문서가 열린다. */
  var canManageFiles = !!(window.docHubApp && window.docHubApp.isApp);
  var selected = {};
  var selectAnchor = null;          // Shift 범위 선택의 기준점
  var actionBar = null, actionCount = null;

  function isMultiKey(ev) { return ev.metaKey || ev.ctrlKey; }
  // 화면에 실제로 보이는 파일만 순서대로 — 범위 선택은 "보이는 순서" 기준이어야 직관적이다
  // (접힌 폴더 안이나 검색으로 걸러진 파일까지 딸려오면 놀란다).
  function visibleFilePaths() {
    return Array.prototype.filter.call(treeRoot.querySelectorAll(".t-file"), function (f) {
      return f.offsetParent !== null;
    }).map(function (f) { return f.dataset.path; });
  }
  function paintSelection() {
    treeRoot.querySelectorAll(".t-file").forEach(function (f) {
      f.classList.toggle("selected", !!selected[f.dataset.path]);
    });
    updateActionBar();
  }
  function clearSelection() { selected = {}; selectAnchor = null; paintSelection(); }
  function selectRange(fromPath, toPath) {
    var list = visibleFilePaths();
    var a = list.indexOf(fromPath), b = list.indexOf(toPath);
    if (a < 0 || b < 0) { selected[toPath] = true; return; }
    if (a > b) { var tmp = a; a = b; b = tmp; }
    for (var i = a; i <= b; i++) selected[list[i]] = true;
  }
  function updateActionBar() {
    if (!actionBar) return;
    var n = Object.keys(selected).length;
    actionBar.hidden = n === 0;
    if (actionCount) actionCount.textContent = n + t.selectedSuffix;
  }

  function onFileClick(ev, path) {
    if (canManageFiles && isMultiKey(ev)) {
      ev.preventDefault();
      if (selected[path]) delete selected[path]; else selected[path] = true;
      selectAnchor = path;
      paintSelection();
      return;
    }
    if (canManageFiles && ev.shiftKey) {
      ev.preventDefault();
      selectRange(selectAnchor || path, path);
      paintSelection();
      return;
    }
    if (Object.keys(selected).length) clearSelection();
    openDoc(path, null, activePane);
  }

  // 훑어서 선택: ⌘/Shift 를 누른 채 파일 위에서 드래그. mousedown 에서 기본동작을 막아야
  // (파일이 draggable=true 라) 브라우저의 요소 드래그가 시작되지 않고 훑기가 먹는다.
  var sweeping = false;
  function maybeStartSweep(ev, path) {
    if (!canManageFiles) return;
    if (!(isMultiKey(ev) || ev.shiftKey)) return;
    ev.preventDefault();
    sweeping = true;
    if (!selectAnchor) selectAnchor = path;
    selected[path] = true;
    paintSelection();
  }
  function sweepTo(path) {
    if (!sweeping) return;
    selectRange(selectAnchor || path, path);
    paintSelection();
  }
  document.addEventListener("mouseup", function () { sweeping = false; });

  if (canManageFiles) {
    actionBar = el("div", "action-bar");
    actionBar.hidden = true;
    actionCount = el("span", "action-count");
    var actionMove = el("button", "action-btn", t.moveAction);
    var actionTrash = el("button", "action-btn", t.trashButton);
    var actionCancel = el("button", "action-btn ghost", t.cancelAction);
    actionMove.type = "button"; actionTrash.type = "button"; actionCancel.type = "button";
    actionBar.appendChild(actionCount);
    actionBar.appendChild(actionMove);
    actionBar.appendChild(actionTrash);
    actionBar.appendChild(actionCancel);
    treeRoot.parentNode.insertBefore(actionBar, treeRoot);

    actionCancel.addEventListener("click", clearSelection);

    actionTrash.addEventListener("click", async function () {
      var paths = Object.keys(selected);
      if (!paths.length) return;
      if (!confirm(t.trashManyConfirm(paths.length))) return;
      actionTrash.disabled = true;
      var res = await window.docHubApp.trashMany(paths);
      actionTrash.disabled = false;
      var list = (res && res.results) || [];
      list.forEach(function (r) { if (r.ok) delete selected[r.relPath]; });
      var failed = list.filter(function (r) { return !r.ok; });
      if (failed.length) alert(t.trashFailedAlert(failed.length));
      paintSelection();
    });

    // 이동 대상 폴더 선택 모달 — DOCS.tree 에서 폴더만 뽑아 depth 만큼 들여써 보여준다.
    function collectFolders(nodes, prefix, depth, out) {
      nodes.forEach(function (node) {
        if (node.type !== "dir") return;
        var key = (prefix ? prefix + "/" : "") + node.name;
        out.push({ key: key, depth: depth, name: node.name });
        collectFolders(node.children, key, depth + 1, out);
      });
    }
    var moveModal = el("div", "move-modal-overlay");
    moveModal.hidden = true;
    var moveCard = el("div", "move-modal-card");
    moveCard.appendChild(el("h3", "move-modal-title", t.moveAction));
    var moveList = el("div", "move-modal-list");
    var moveActionsRow = el("div", "move-modal-actions");
    var moveCancelBtn = el("button", "btn", t.cancelAction);
    var moveConfirmBtn = el("button", "btn primary", t.moveAction);
    moveCancelBtn.type = "button"; moveConfirmBtn.type = "button";
    moveConfirmBtn.disabled = true;
    moveActionsRow.appendChild(moveCancelBtn);
    moveActionsRow.appendChild(moveConfirmBtn);
    moveCard.appendChild(moveList);
    moveCard.appendChild(moveActionsRow);
    moveModal.appendChild(moveCard);
    document.body.appendChild(moveModal);

    var moveDest = null;
    function openMoveDialog() {
      var folders = [{ key: "", depth: 0, name: t.moveRootLabel }];
      collectFolders(DOCS.tree, "", 1, folders);
      moveList.innerHTML = "";
      moveDest = null;
      moveConfirmBtn.disabled = true;
      folders.forEach(function (f) {
        var row = el("div", "move-modal-item", f.name);
        row.style.paddingLeft = (10 + f.depth * 16) + "px";
        row.addEventListener("click", function () {
          moveList.querySelectorAll(".move-modal-item").forEach(function (r) { r.classList.remove("active"); });
          row.classList.add("active");
          moveDest = f.key;
          moveConfirmBtn.disabled = false;
        });
        moveList.appendChild(row);
      });
      moveModal.hidden = false;
    }
    moveCancelBtn.addEventListener("click", function () { moveModal.hidden = true; });
    moveModal.addEventListener("click", function (ev) { if (ev.target === moveModal) moveModal.hidden = true; });
    moveConfirmBtn.addEventListener("click", async function () {
      var paths = Object.keys(selected);
      if (!paths.length || moveDest === null) return;
      moveConfirmBtn.disabled = true;
      var res = await window.docHubApp.moveMany(paths, moveDest);
      moveModal.hidden = true;
      var list = (res && res.results) || [];
      list.forEach(function (r) { if (r.ok) delete selected[r.relPath]; });
      var failed = list.filter(function (r) { return !r.ok; });
      if (failed.length) alert(t.moveFailedAlert(failed.length));
      paintSelection();
    });
    actionMove.addEventListener("click", openMoveDialog);
  }

  /* ---------- 사이드바에서 파일 이름 바꾸기 (앱 안에서만) ----------
     목록의 이름칸을 그 자리에서 입력칸으로 바꿔 고친다. Enter=확정 · Esc=취소 · 딴 데 누르면 확정.
     확장자는 손대지 않는다 — .md 를 실수로 지우면 그 문서는 허브에서 통째로 사라지기 때문이다.
     (확장자를 정말 바꿔야 한다면 파인더에서 하는 편이 안전하다.) */
  var renaming = null;   // 지금 편집 중인 파일 경로 — 한 번에 하나만 연다

  function startRename(fileEl, path) {
    if (!fileEl || renaming || !(window.docHubApp && window.docHubApp.isApp)) return;
    var nameEl = fileEl.querySelector(".t-name");
    if (!nameEl) return;
    var base = path.split("/").pop();
    var dot = base.lastIndexOf(".");
    var stem = dot > 0 ? base.slice(0, dot) : base;
    var ext = dot > 0 ? base.slice(dot) : "";

    renaming = path;
    fileEl.classList.add("renaming");
    fileEl.draggable = false;          // 편집 중엔 글자를 끌어 선택할 수 있어야 한다
    nameEl.style.display = "none";

    var input = el("input", "t-rename-input");
    input.type = "text";
    input.value = stem;
    input.spellcheck = false;
    nameEl.parentNode.insertBefore(input, nameEl);

    var done = false;
    function finish(commit) {
      if (done) return;
      done = true;
      var next = input.value;
      try { input.remove(); } catch (e) {}
      nameEl.style.display = "";
      fileEl.classList.remove("renaming");
      fileEl.draggable = true;
      renaming = null;
      if (commit) applyRename(path, next, stem, ext);
    }
    // 편집 중의 키는 트리 밖으로 내보내지 않는다 (↑/↓ 문서 이동 · ⌘B 사이드바 접기와 부딪힌다)
    input.addEventListener("keydown", function (ev) {
      ev.stopPropagation();
      // "Return" 은 일부 자동화·구형 환경이 보내는 이름 — 같은 키로 취급한다
      if (ev.key === "Enter" || ev.key === "Return") { ev.preventDefault(); finish(true); }
      else if (ev.key === "Escape" || ev.key === "Esc") { ev.preventDefault(); finish(false); }
    });
    input.addEventListener("click", function (ev) { ev.stopPropagation(); });
    input.addEventListener("mousedown", function (ev) { ev.stopPropagation(); });
    input.addEventListener("blur", function () { finish(true); });
    input.focus();
    input.select();
  }

  // 이름이 바뀌면 앱이 다시 굽고 화면을 새로 읽는다. 그 전에 열어둔 탭·읽던 위치를 새 이름으로 옮겨 둔다
  // — 안 그러면 보고 있던 문서가 "사라진 문서"로 취급돼 탭이 닫힌다.
  function repathOpenState(oldPath, newPath) {
    eachPane(function (p) {
      var i = p.tabs.indexOf(oldPath);
      if (i >= 0) p.tabs[i] = newPath;
      if (p.active === oldPath) p.active = newPath;
    });
    if (selected[oldPath]) { delete selected[oldPath]; selected[newPath] = true; }
    if (scrollPos[oldPath] != null) {
      scrollPos[newPath] = scrollPos[oldPath];
      delete scrollPos[oldPath];
      lsSet(SCROLL_POS_KEY, JSON.stringify(scrollPos));
    }
    saveTabs();
  }

  async function applyRename(path, rawStem, oldStem, ext) {
    var stem = (rawStem || "").trim();
    if (!stem || stem === oldStem) return;
    if (/[\\/]/.test(stem)) { alert(t.renameBadName); return; }
    var newName = stem + ext;
    var slash = path.lastIndexOf("/");
    var newPath = slash >= 0 ? path.slice(0, slash + 1) + newName : newName;
    repathOpenState(path, newPath);
    var res = null;
    try {
      res = await window.docHubApp.renameFile(path, newName);
    } catch (e) {
      res = { ok: false, error: String(e) };
    }
    if (!res || !res.ok) {
      repathOpenState(newPath, path);   // 실패했으면 없던 일로
      alert(t.renameFailed((res && res.error) || "?"));
    }
  }

  /* ---------- 검색 ---------- */
  var searchInput = $("#search");
  var searchClear = $("#searchClear");

  function applySearch(q) {
    q = q.trim().toLowerCase();
    searchClear.style.display = q ? "block" : "none";
    var groups = treeRoot.querySelectorAll(".t-group");
    if (!q) {
      treeRoot.querySelectorAll(".t-file").forEach(function (f) { f.style.display = ""; });
      // 검색이 임시로 펼친 그룹을 원래(저장/기본) 접힘 상태로 복원
      groups.forEach(function (g) {
        g.style.display = "";
        g.classList.toggle("collapsed", canonicalCollapsed(g.dataset.key, parseInt(g.dataset.depth, 10) || 0));
      });
      // 복원으로 활성 문서의 조상이 접혔으면 다시 펼쳐 보이게
      var act = activePane && activePane.active;
      if (act && fileNodes[act]) {
        var p = fileNodes[act].parentElement;
        while (p && p !== treeRoot) {
          if (p.classList && p.classList.contains("t-group")) p.classList.remove("collapsed");
          p = p.parentElement;
        }
      }
      return;
    }
    treeRoot.querySelectorAll(".t-file").forEach(function (f) {
      var p = f.dataset.path.toLowerCase();
      var nm = f.querySelector(".t-name");
      var t = ((nm.dataset.full || nm.textContent) || "").toLowerCase();
      f.style.display = (p.indexOf(q) >= 0 || t.indexOf(q) >= 0) ? "" : "none";
    });
    // 보이는 파일이 있는 그룹만 펼쳐 표시
    groups.forEach(function (g) {
      var anyVisible = Array.prototype.some.call(
        g.querySelectorAll(":scope > .t-children .t-file"),
        function (f) { return f.style.display !== "none"; }
      );
      g.style.display = anyVisible ? "" : "none";
      if (anyVisible) g.classList.remove("collapsed");
    });
  }
  searchInput.addEventListener("input", function () { applySearch(this.value); scheduleRelayout(); });
  searchClear.addEventListener("click", function () {
    searchInput.value = ""; applySearch(""); searchInput.focus(); scheduleRelayout();
  });

  /* ---------- 정렬 (사이드바 트리 + 한눈에 보기 공통) ---------- */
  function applySort(mode) {
    sortMode = (mode === "created" || mode === "modified") ? mode : "name";
    lsSet("sort", sortMode);
    renderTree();                             // 사이드바 트리 재정렬 (DOM 이 새로 만들어진다)
    applySearch(searchInput.value || "");     // 검색 필터 다시 적용
    paintSelection();                         // 재렌더로 사라진 선택 표시를 다시 칠한다
    syncTreeMarks();                          // 열린 문서·현재 문서 표시 복원
    renderFeatured();                         // '한눈에 보기' 카드 재정렬
    scheduleRelayout();
  }
  var sortSelect = $("#sortSelect");
  if (sortSelect) {
    sortSelect.value = sortMode;
    sortSelect.addEventListener("change", function () { applySort(this.value); });
  }

  /* ---------- 문서 패널(pane) — 문서를 탭으로 여러 개 열고, 드래그해 좌우로 나란히 본다 ----------
     구조:  #panes > .doc-pane(왼쪽) [ + .pane-splitter + .doc-pane(오른쪽, 분할했을 때만) ]
       패널 하나 = [탭줄 + 도구(목차·⋯)] + 문서 본문. 탭은 그 패널이 들고 있는 문서 목록이다.
     사이드바의 파일이나 탭을 끌어다 패널 가운데에 놓으면 그 패널의 탭으로 열리고,
     오른쪽 가장자리에 놓으면 화면을 갈라 나란히 띄운다(드래그 중 놓일 자리가 미리 보인다). */
  var welcome = $("#welcome");
  var docframe = $("#docframe");
  var panesEl = $("#panes");
  var paneA = null, paneB = null;   // paneB 는 분할했을 때만 존재
  var splitterEl = null;
  var activePane = null;            // 사이드바에서 문서를 누르면 열릴 패널
  var splitRatio = 0.5;
  var TABS_KEY = "open-tabs";

  function eachPane(fn) { if (paneA) fn(paneA); if (paneB) fn(paneB); }
  function docCaption(path) {
    var cap = el("div", "doc-caption");
    cap.appendChild(el("div", "doc-caption-path", path));
    var when = timeLine(path);
    if (when) cap.appendChild(el("div", "doc-caption-time", when));
    return cap;
  }

  function openInNewWindow(path) {
    if (!path) return;
    // 원본 파일을 그대로 여는 게 아니라, 지금 로드된 이 허브 셸을 그 문서의 해시로 다시 열어야
    // 마크다운 렌더 파이프라인을 거친다(안 그러면 브라우저가 원본을 플레인 텍스트로 보여줌).
    var target = location.href.split("#")[0] + "#" + encodeURIComponent(path);
    if (window.docHubApp && window.docHubApp.isApp && window.docHubApp.openExternal) {
      // Electron <webview> 안에서는 window.open 이 보안설정(allowpopups=false)에 막혀 조용히 실패하므로,
      // 메인 프로세스에 새 창으로 열어달라고 위임한다.
      window.docHubApp.openExternal(target);
    } else {
      window.open(target, "_blank");
    }
  }

  /* ── 목차(TOC)·도구 메뉴 — 패널마다 따로 갖는다 ── */
  function setTocOpen(pane, on) {
    pane.tocOpen = !!on && pane.tocEls.length > 0;
    pane.tocMenu.classList.toggle("open", pane.tocOpen);
    pane.tocToggle.classList.toggle("active", pane.tocOpen);
    if (pane.tocOpen) updateTocActive(pane);
  }
  // 현재 문서의 헤딩 목록으로 드롭다운을 다시 만든다. 헤딩 2개 미만이면 버튼째 숨김.
  function setTocItems(pane, items) {
    setTocOpen(pane, false);
    pane.tocMenu.innerHTML = "";
    pane.tocEls = [];
    if (!items || items.length < 2) { pane.tocWrap.style.display = "none"; return; }
    pane.tocWrap.style.display = "";
    var minLevel = items.reduce(function (m, it) { return Math.min(m, it.level); }, 9);
    items.forEach(function (it) {
      var b = el("button", "toc-item", it.text);
      b.type = "button";
      b.style.paddingLeft = (10 + (it.level - minLevel) * 14) + "px";
      b.title = it.text;
      b.addEventListener("click", function () { goHeading(pane, it.id); setTocOpen(pane, false); });
      pane.tocMenu.appendChild(b);
      pane.tocEls.push({ id: it.id, item: b, el: findHeading(pane, it.id) });
    });
  }
  // 스크롤스파이: 메뉴가 열려 있을 때만 현재 보고 있는 섹션을 강조한다.
  function updateTocActive(pane) {
    if (!pane.tocOpen || !pane.tocEls.length) return;
    var base = pane.bodyEl.getBoundingClientRect().top;
    var activeIdx = 0;
    for (var i = 0; i < pane.tocEls.length; i++) {
      var h = pane.tocEls[i].el;
      if (!h) continue;
      if (h.getBoundingClientRect().top - base <= 80) activeIdx = i; else break;
    }
    pane.tocEls.forEach(function (e, i) {
      var on = (i === activeIdx);
      e.item.classList.toggle("active", on);
      if (on) {
        var off = e.item.offsetTop, hh = e.item.offsetHeight, m = pane.tocMenu;
        if (off < m.scrollTop) m.scrollTop = off - 6;
        else if (off + hh > m.scrollTop + m.clientHeight) m.scrollTop = off + hh - m.clientHeight + 6;
      }
    });
  }
  function setToolsOpen(pane, on) {
    pane.toolsOpen = !!on;
    pane.toolsMenu.classList.toggle("open", pane.toolsOpen);
    pane.toolsToggle.classList.toggle("active", pane.toolsOpen);
  }
  document.addEventListener("click", function (ev) {
    eachPane(function (p) {
      if (p.tocOpen && !p.tocWrap.contains(ev.target)) setTocOpen(p, false);
      if (p.toolsOpen && !p.toolsWrap.contains(ev.target)) setToolsOpen(p, false);
    });
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    eachPane(function (p) { setTocOpen(p, false); setToolsOpen(p, false); });
  });

  /* ── 패널 만들기 ── */
  function makePane(id) {
    var pane = { id: id, tabs: [], active: null, tocEls: [], tocOpen: false, toolsOpen: false };

    pane.root = el("section", "doc-pane");
    pane.root.dataset.pane = id;
    pane.head = el("div", "pane-head");
    // 왼쪽 패널 탭줄 맨 앞에 홈 버튼 — 탭을 닫지 않고도 언제든 첫 화면으로 돌아간다
    if (id === "a") {
      pane.homeBtn = el("button", "pane-home");
      pane.homeBtn.type = "button";
      pane.homeBtn.title = t.goHome;
      pane.homeBtn.innerHTML = ICON.home;
      pane.homeBtn.addEventListener("click", function (ev) { ev.stopPropagation(); goHome(); });
      pane.head.appendChild(pane.homeBtn);
    }
    pane.tabsEl = el("div", "pane-tabs");
    pane.head.appendChild(pane.tabsEl);

    var actions = el("div", "pane-actions");
    pane.head.appendChild(actions);

    pane.tocWrap = el("div", "toc-wrap");
    pane.tocToggle = el("button", "btn toc-toggle");
    pane.tocToggle.type = "button";
    pane.tocToggle.innerHTML = "<span class='toc-ico'>☰</span><span class='toc-label'>" + t.contents +
      "</span><span class='toc-caret'>▾</span>";
    pane.tocMenu = el("div", "toc-menu");
    pane.tocWrap.appendChild(pane.tocToggle);
    pane.tocWrap.appendChild(pane.tocMenu);
    actions.appendChild(pane.tocWrap);

    // 파일이름 외의 도구는 여기 접어둔다 — 문서 보는 영역을 상시로 가리지 않게.
    pane.toolsWrap = el("div", "tools-wrap");
    pane.toolsToggle = el("button", "btn tools-toggle");
    pane.toolsToggle.type = "button";
    pane.toolsToggle.innerHTML = "<span class='tools-ico'>⋯</span>";
    pane.toolsToggle.title = t.moreTools;
    pane.toolsMenu = el("div", "tools-menu");
    pane.toolsWrap.appendChild(pane.toolsToggle);
    pane.toolsWrap.appendChild(pane.toolsMenu);
    actions.appendChild(pane.toolsWrap);

    var openNewBtn = el("button", "btn", t.openNewTab);
    openNewBtn.type = "button";
    openNewBtn.addEventListener("click", function () { openInNewWindow(pane.active); });
    pane.toolsMenu.appendChild(openNewBtn);
    // 앱(Electron) 안에서만: 지금 보고 있는 문서를 휴지통으로
    if (canManageFiles) {
      var docTrash = el("button", "btn doc-trash");
      docTrash.type = "button";
      docTrash.innerHTML = t.trashButton;
      docTrash.title = t.trashDocTitle;
      docTrash.addEventListener("click", function () {
        if (pane.active && confirm(t.trashDocConfirm(pane.active))) window.docHubApp.trashFile(pane.active);
      });
      pane.toolsMenu.appendChild(docTrash);
    }

    pane.closeBtn = el("button", "pane-close");
    pane.closeBtn.type = "button";
    pane.closeBtn.title = t.closeSplit;
    pane.closeBtn.innerHTML = ICON.close;
    pane.closeBtn.addEventListener("click", function () { closeSplit(); });
    actions.appendChild(pane.closeBtn);

    pane.bodyEl = el("div", "docbody");
    pane.root.appendChild(pane.head);
    pane.root.appendChild(pane.bodyEl);

    // 이 패널을 건드리면 "지금 작업 중인 패널"이 된다 → 사이드바에서 누른 문서가 여기 열린다
    pane.root.addEventListener("mousedown", function () { setActivePane(pane); });
    pane.toolsToggle.addEventListener("click", function (ev) {
      ev.stopPropagation(); setToolsOpen(pane, !pane.toolsOpen);
    });
    pane.tocToggle.addEventListener("click", function (ev) {
      ev.stopPropagation(); setTocOpen(pane, !pane.tocOpen);
    });
    var spyTick = false;
    pane.bodyEl.addEventListener("scroll", function () {
      // 읽던 위치 기억 (연속 스크롤은 한 번으로 묶어 저장)
      clearTimeout(scrollSaveTimers[pane.id]);
      scrollSaveTimers[pane.id] = setTimeout(function () { savePaneScroll(pane); }, 200);
      if (!pane.tocOpen || spyTick) return;
      spyTick = true;
      requestAnimationFrame(function () { spyTick = false; updateTocActive(pane); });
    });
    setupPaneDrop(pane);
    setupTabReorder(pane);
    return pane;
  }

  function setActivePane(pane) {
    if (!pane || activePane === pane) return;
    activePane = pane;
    eachPane(function (p) { p.root.classList.toggle("is-active", p === activePane); });
    syncTreeMarks();
  }

  /* ── 탭줄 ── */
  function renderPaneTabs(pane) {
    pane.tabsEl.innerHTML = "";
    pane.tabs.forEach(function (path) {
      var f = DOCS.files[path];
      var tab = el("div", "pane-tab" + (path === pane.active ? " active" : ""));
      tab.title = path;
      tab.draggable = true;
      var ico = el("span", "pane-tab-ico ico-" + (f ? f.type : "md"));
      ico.innerHTML = ICON[f ? f.type : "md"] || "";
      tab.appendChild(ico);
      tab.appendChild(el("span", "pane-tab-name", f ? f.title : path));
      var x = el("button", "pane-tab-close");
      x.type = "button";
      x.title = t.closeTab;
      x.innerHTML = ICON.close;
      x.addEventListener("click", function (ev) { ev.stopPropagation(); closeTab(pane, path); });
      tab.appendChild(x);
      tab.addEventListener("click", function () { setActivePane(pane); activateTab(pane, path); });
      tab.addEventListener("dragstart", function (ev) {
        onFileDragStart(ev, path, pane);
        // 흐리게 만드는 건 한 박자 뒤에 — 여기서 바로 바꾸면 끌고 다니는 그림까지 흐려진다
        setTimeout(function () { tab.classList.add("is-dragging"); }, 0);
      });
      tab.addEventListener("dragend", function () {
        tab.classList.remove("is-dragging");
        onDragFinish();
      });
      // 가운데 버튼으로 닫기 — 브라우저 탭과 같은 습관
      tab.addEventListener("auxclick", function (ev) {
        if (ev.button === 1) { ev.preventDefault(); closeTab(pane, path); }
      });
      pane.tabsEl.appendChild(tab);
    });
    pane.closeBtn.hidden = (pane !== paneB);
  }

  /* ── 첫 화면(홈) 오가기 ──
     문서를 열어도 탭은 그대로 둔 채 첫 화면으로 돌아갈 수 있어야 한다(탭을 다 닫을 필요 없이).
     showingHome 은 "탭이 있는데도 일부러 첫 화면을 보는 중"이라는 뜻. */
  var showingHome = false;
  var backToDocsBtn = null;
  function updateFrameVisibility() {
    var anyTab = (paneA && paneA.tabs.length) || (paneB && paneB.tabs.length);
    var home = showingHome || !anyTab;
    docframe.hidden = home;
    welcome.hidden = !home;
    if (backToDocsBtn) backToDocsBtn.hidden = !anyTab;  // 돌아갈 문서가 있을 때만
  }
  function goHome() {
    showingHome = true;
    updateFrameVisibility();
    welcome.scrollTop = 0;
  }
  function leaveHome() {
    showingHome = false;
    updateFrameVisibility();
  }

  // 트리에서 "열려 있는 문서"와 "지금 보고 있는 문서"를 구분해 표시
  function syncTreeMarks() {
    var openMap = {}, act = null;
    eachPane(function (p) {
      p.tabs.forEach(function (x) { openMap[x] = true; });
    });
    if (activePane && activePane.active) act = activePane.active;
    treeRoot.querySelectorAll(".t-file").forEach(function (f) {
      f.classList.toggle("opened", !!openMap[f.dataset.path]);
      f.classList.toggle("active", f.dataset.path === act);
    });
    treeRoot.querySelectorAll(".t-group.is-ancestor").forEach(function (g) { g.classList.remove("is-ancestor"); });
    if (act && fileNodes[act]) {
      // 조상 폴더 펼치기 + "지금 이 폴더 안"임을 표시(깊은 트리에서 현재 위치를 잃지 않도록)
      var p = fileNodes[act].parentElement;
      while (p && p !== treeRoot) {
        if (p.classList && p.classList.contains("t-group")) {
          p.classList.remove("collapsed");
          p.classList.add("is-ancestor");
        }
        p = p.parentElement;
      }
      fileNodes[act].scrollIntoView({ block: "nearest" });
    }
    scheduleRelayout(); // 조상 그룹이 펼쳐지며 보이는 파일이 늘어날 수 있음
  }

  /* ── 문서 열기/닫기 ── */
  function openDoc(path, heading, pane) {
    if (!DOCS.files[path]) return;
    pane = pane || activePane || paneA;
    if (pane.tabs.indexOf(path) < 0) pane.tabs.push(path);
    setActivePane(pane);
    activateTab(pane, path, heading);
  }
  function activateTab(pane, path, heading) {
    // 떠나기 전 지금 문서의 읽던 위치를 확정 저장 (디바운스를 기다리지 않고)
    if (pane.active && pane.active !== path) savePaneScroll(pane);
    pane.active = path;
    showingHome = false;      // 문서를 열면 첫 화면에서 빠져나온다
    updateFrameVisibility();
    renderPaneTabs(pane);
    renderDoc(pane, path, heading);
    syncTreeMarks();
    saveTabs();
    if (pane === activePane) {
      var hash = "#" + encodeURIComponent(path) + (heading ? "::" + encodeURIComponent(heading) : "");
      // 문서 이동은 히스토리에 쌓는다(pushState) → 브라우저/앱의 뒤로·앞으로가 문서 단위로 동작.
      if (hash !== location.hash) history.pushState(null, "", hash);
    }
  }
  function closeTab(pane, path) {
    var i = pane.tabs.indexOf(path);
    if (i < 0) return;
    pane.tabs.splice(i, 1);
    if (pane.active === path) {
      var next = pane.tabs[i] || pane.tabs[i - 1] || null;
      if (next) { activateTab(pane, next); return; }
      pane.active = null;
      pane.bodyEl.innerHTML = "";
      setTocItems(pane, []);
      renderPaneTabs(pane);
      if (pane === paneB) { closeSplit(); return; }  // 오른쪽 패널이 비면 분할을 접는다
    } else {
      renderPaneTabs(pane);
    }
    updateFrameVisibility();
    syncTreeMarks();
    saveTabs();
  }
  // 탭을 다른 패널로 옮길 때: 원래 패널에서 조용히 떼어낸다(히스토리·해시는 건드리지 않음)
  function detachTab(pane, path) {
    var i = pane.tabs.indexOf(path);
    if (i < 0) return;
    pane.tabs.splice(i, 1);
    if (pane.active === path) {
      pane.active = pane.tabs[i] || pane.tabs[i - 1] || null;
      if (pane.active) renderDoc(pane, pane.active, null);
      else { pane.bodyEl.innerHTML = ""; setTocItems(pane, []); }
    }
    renderPaneTabs(pane);
  }
  // 팀원 보기 미리보기로 전환할 때, 가려져야 할 개인 문서 탭을 닫는다
  function closePrivateTabs() {
    eachPane(function (p) {
      p.tabs.slice().forEach(function (path) {
        var f = DOCS.files[path];
        if (f && f.private) closeTab(p, path);
      });
    });
  }

  /* ── 분할 ── */
  function applySplitRatio() {
    if (!paneA) return;
    if (!paneB) { paneA.root.style.flex = ""; return; }
    paneA.root.style.flex = "0 0 " + (splitRatio * 100) + "%";
    paneB.root.style.flex = "1 1 0";
  }
  function ensureSplit() {
    if (paneB) return paneB;
    paneB = makePane("b");
    splitterEl = el("div", "pane-splitter");
    setupSplitter(splitterEl);
    panesEl.appendChild(splitterEl);
    panesEl.appendChild(paneB.root);
    document.body.classList.add("has-split");
    applySplitRatio();
    renderPaneTabs(paneA);
    return paneB;
  }
  function closeSplit() {
    if (!paneB) return;
    // 오른쪽에 있던 문서는 잃지 않도록 왼쪽 탭으로 합친다
    paneB.tabs.forEach(function (p) { if (paneA.tabs.indexOf(p) < 0) paneA.tabs.push(p); });
    try { paneB.root.remove(); } catch (e) {}
    try { splitterEl.remove(); } catch (e) {}
    paneB = null; splitterEl = null;
    document.body.classList.remove("has-split");
    applySplitRatio();
    activePane = paneA;
    paneA.root.classList.add("is-active");
    if (!paneA.active && paneA.tabs.length) activateTab(paneA, paneA.tabs[paneA.tabs.length - 1]);
    else { renderPaneTabs(paneA); updateFrameVisibility(); syncTreeMarks(); saveTabs(); }
  }
  function setupSplitter(sp) {
    sp.addEventListener("mousedown", function (ev) {
      ev.preventDefault();
      document.body.classList.add("resizing-split");
      function onMove(e) {
        var r = panesEl.getBoundingClientRect();
        var ratio = (e.clientX - r.left) / r.width;
        splitRatio = Math.min(0.8, Math.max(0.2, ratio));
        applySplitRatio();
      }
      function onUp() {
        document.body.classList.remove("resizing-split");
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        saveTabs();
      }
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    });
  }

  /* ── 드래그해서 열기/분할 (놓일 자리를 미리 보여준다) ── */
  var dragPath = null, dragFromPane = null;
  var dropHint = el("div", "drop-hint");
  var dropHintLabel = el("div", "drop-hint-label");
  dropHint.appendChild(dropHintLabel);
  dropHint.hidden = true;
  panesEl.appendChild(dropHint);

  function onFileDragStart(ev, path, fromPane) {
    dragPath = path;
    dragFromPane = fromPane || null;
    try {
      ev.dataTransfer.effectAllowed = "move";
      ev.dataTransfer.setData("text/plain", path);
    } catch (e) {}
    document.body.classList.add("dragging-doc");
  }
  function onDragFinish() {
    dragPath = null; dragFromPane = null;
    document.body.classList.remove("dragging-doc");
    dropHint.hidden = true;
    eachPane(function (p) { if (p.clearTabGap) p.clearTabGap(); });
  }
  // 패널 오른쪽 끝 40% 에 놓으면 분할, 그 밖은 그 패널의 탭으로. 이미 분할돼 있으면 탭으로만.
  function dropZoneFor(pane, ev) {
    if (paneB) return "center";
    var r = pane.root.getBoundingClientRect();
    return (ev.clientX - r.left) / r.width > 0.6 ? "split" : "center";
  }
  function showDropHint(pane, zone) {
    var r = pane.root.getBoundingClientRect(), pr = panesEl.getBoundingClientRect();
    var left = r.left - pr.left, width = r.width;
    if (zone === "split") { left += r.width / 2; width = r.width / 2; }
    dropHint.style.left = left + "px";
    dropHint.style.top = (r.top - pr.top) + "px";
    dropHint.style.width = width + "px";
    dropHint.style.height = r.height + "px";
    dropHintLabel.textContent = (zone === "split") ? t.dropSplitRight : t.dropOpenHere;
    dropHint.hidden = false;
  }
  /* ── 탭 자리 옮기기 (브라우저 탭처럼 끌어서) ──
     탭줄은 pane.root 안에 있어서, 그냥 두면 패널의 "여기 열기" 드롭이 먼저 먹는다.
     그래서 같은 패널 안에서 끌 때만 이쪽이 이벤트를 가로챈다 — 다른 패널이나 사이드바에서
     끌어온 것은 지금까지처럼 패널 드롭이 맡아 문서를 연다.
     끄는 동안 옆 탭들을 실제로 밀어 자리를 비워 보여준다. 선 하나를 긋는 것보다
     어디에 놓이는지가 분명하고, 놓기 전에 결과를 그대로 본다. */
  function setupTabReorder(pane) {
    var geom = null;   // 끌기 시작할 때의 탭 위치. transform 을 준 뒤에는 실측이 흔들려 쓸 수 없다
    var slotW = 0;     // 끌고 있는 탭이 비우는 폭 (탭 사이 간격 포함)

    function measure() {
      var gap = 2;     // .pane-tabs 의 gap
      geom = Array.prototype.slice.call(pane.tabsEl.children).map(function (node) {
        var r = node.getBoundingClientRect();
        return { node: node, mid: r.left + r.width / 2, w: r.width + gap };
      });
      var d = pane.tabs.indexOf(dragPath);
      slotW = (d >= 0 && geom[d]) ? geom[d].w : 0;
    }
    function clear() {
      if (geom) geom.forEach(function (g) { g.node.style.transform = ""; });
      geom = null;
    }
    function slotAt(x) {
      for (var i = 0; i < geom.length; i++) if (x < geom[i].mid) return i;
      return geom.length;
    }
    // 끌고 있는 탭이 k 번째로 갈 때, 사이에 낀 탭들을 한 칸씩 밀어 자리를 만든다
    function openGap(k) {
      var d = pane.tabs.indexOf(dragPath);
      geom.forEach(function (g, i) {
        var dx = 0;
        if (i > d && i < k) dx = -slotW;        // 오른쪽으로 옮기는 중 — 사이 탭들이 왼쪽으로
        else if (i >= k && i < d) dx = slotW;   // 왼쪽으로 옮기는 중 — 사이 탭들이 오른쪽으로
        g.node.style.transform = dx ? "translateX(" + dx + "px)" : "";
      });
    }

    pane.clearTabGap = clear;

    pane.tabsEl.addEventListener("dragover", function (ev) {
      if (!dragPath || dragFromPane !== pane) return;
      ev.preventDefault();
      ev.stopPropagation();      // 패널의 "여기 열기" 힌트가 뜨지 않게
      dropHint.hidden = true;
      if (!geom) measure();
      openGap(slotAt(ev.clientX));
    });
    pane.tabsEl.addEventListener("dragleave", function (ev) {
      if (!pane.tabsEl.contains(ev.relatedTarget)) clear();
    });
    pane.tabsEl.addEventListener("drop", function (ev) {
      if (!dragPath || dragFromPane !== pane) return;
      ev.preventDefault();
      ev.stopPropagation();
      var k = geom ? slotAt(ev.clientX) : -1;
      var path = dragPath;
      clear();
      onDragFinish();
      var d = pane.tabs.indexOf(path);
      if (d < 0 || k < 0) return;
      if (k > d) k--;            // 자기 자신을 뺀 뒤의 자리로 고쳐 센다
      if (k === d) return;       // 제자리 — 아무 일도 없었던 것으로
      pane.tabs.splice(d, 1);
      pane.tabs.splice(k, 0, path);
      renderPaneTabs(pane);
      saveTabs();                // 앱이 문서를 다시 구우면 화면을 새로 읽으므로 순서를 남겨둔다
    });
  }

  function setupPaneDrop(pane) {
    pane.root.addEventListener("dragover", function (ev) {
      if (!dragPath) return;
      ev.preventDefault();
      try { ev.dataTransfer.dropEffect = "move"; } catch (e) {}
      showDropHint(pane, dropZoneFor(pane, ev));
    });
    pane.root.addEventListener("dragleave", function (ev) {
      if (!pane.root.contains(ev.relatedTarget)) dropHint.hidden = true;
    });
    pane.root.addEventListener("drop", function (ev) {
      if (!dragPath) return;
      ev.preventDefault();
      var zone = dropZoneFor(pane, ev);
      var path = dragPath, from = dragFromPane;
      onDragFinish();
      var target = (zone === "split") ? ensureSplit() : pane;
      if (from && from !== target) detachTab(from, path);
      openDoc(path, null, target);
    });
  }

  /* ── 실제 렌더 ── */
  function renderDoc(pane, path, heading) {
    var f = DOCS.files[path];
    if (!f) return;
    var body;
    if (f.type === "md") {
      pane.bodyEl.className = "docbody";
      pane.bodyEl.innerHTML = "";
      pane.bodyEl.appendChild(docCaption(path));
      body = el("div", "markdown-body");
      pane.bodyEl.appendChild(body);
      body.innerHTML = window.marked ? marked.parse(f.content) : ("<pre>" + escapeHtml(f.content) + "</pre>");
      if (window.hljs) {
        body.querySelectorAll("pre code").forEach(function (b) {
          try { hljs.highlightElement(b); } catch (e) {}
        });
      }
      // 헤딩에 id(slug) 부여 + 호버 시 나타나는 앵커(#) 링크 + 목차 항목 수집
      var slug = makeSlugger();
      var tocItems = [];
      body.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach(function (h) {
        var id = slug(h.textContent || "");
        h.id = id;
        h.classList.add("has-anchor");
        tocItems.push({ id: id, text: h.textContent || "", level: parseInt(h.tagName.slice(1), 10) });
        var a = el("a", "h-anchor", "#");
        a.href = "#" + encodeURIComponent(path) + "::" + encodeURIComponent(id);
        a.title = t.linkToSection;
        a.addEventListener("click", function (ev) {
          ev.preventDefault();
          goHeading(pane, id);
          try {
            if (location.protocol !== "file:" && navigator.clipboard) {
              navigator.clipboard.writeText(location.href);
            }
          } catch (e) {}
        });
        h.appendChild(a);
      });
      setTocItems(pane, tocItems);
      // 링크 처리: #앵커 → 문서 내 이동 / 내부 문서 → 같은 패널에서 열기 / 그 외 → 새 탭
      body.querySelectorAll("a[href]").forEach(function (a) {
        if (a.classList.contains("h-anchor")) return; // 위에서 이미 처리
        var href = a.getAttribute("href");
        if (/^#/.test(href)) {
          a.addEventListener("click", function (ev) {
            ev.preventDefault(); goHeading(pane, anchorTarget(href.slice(1)));
          });
          return;
        }
        if (/^https?:|^mailto:/.test(href)) { a.target = "_blank"; return; }
        var hashIdx = href.indexOf("#");
        var frag = hashIdx >= 0 ? anchorTarget(href.slice(hashIdx + 1)) : null;
        var resolved = resolveRel(path, href);
        if (DOCS.files[resolved]) {
          a.addEventListener("click", function (ev) { ev.preventDefault(); openDoc(resolved, frag, pane); });
        } else {
          a.target = "_blank";
        }
      });
      // 스크롤: 헤딩 타깃이 있으면 그쪽으로(폰트·이미지 비동기 로드 후 보정), 없으면 맨 위
      settleScroll(pane, path, heading);
    } else if (f.type === "html") {
      pane.bodyEl.className = "docbody iframe-host";
      pane.bodyEl.innerHTML = "";
      pane.bodyEl.appendChild(docCaption(path));
      var ifr = el("iframe", "doc-iframe");
      ifr.src = encodeURI(path);
      pane.bodyEl.appendChild(ifr);
      setTocItems(pane, []); // iframe 내부 헤딩엔 접근 불가 → 목차 없음
    } else if (f.type === "image") {
      pane.bodyEl.className = "docbody";
      pane.bodyEl.innerHTML = "";
      pane.bodyEl.appendChild(docCaption(path));
      var imgWrap = el("div", "doc-image-wrap");
      var img = el("img");
      img.src = encodeURI(path);
      img.alt = f.title;
      imgWrap.appendChild(img);
      pane.bodyEl.appendChild(imgWrap);
      setTocItems(pane, []);
    }
  }

  /* ── 열어둔 탭 기억하기 — 앱은 문서가 바뀌면 화면을 새로 읽으므로, 안 그러면 탭이 매번 날아간다 ── */
  function saveTabs() {
    try {
      lsSet(TABS_KEY, JSON.stringify({
        a: paneA ? paneA.tabs : [], aActive: paneA ? paneA.active : null,
        b: paneB ? paneB.tabs : [], bActive: paneB ? paneB.active : null,
        ratio: splitRatio, active: (activePane === paneB) ? "b" : "a",
      }));
    } catch (e) {}
  }
  function restoreTabs() {
    var saved = null;
    try { saved = JSON.parse(lsGet(TABS_KEY) || "null"); } catch (e) {}
    if (!saved) return false;
    var alive = function (p) { return !!DOCS.files[p]; };  // 그새 지워진 문서는 버린다
    var aTabs = (saved.a || []).filter(alive);
    var bTabs = (saved.b || []).filter(alive);
    if (saved.ratio > 0.15 && saved.ratio < 0.85) splitRatio = saved.ratio;
    if (!aTabs.length && !bTabs.length) return false;
    paneA.tabs = aTabs;
    if (bTabs.length) { ensureSplit(); paneB.tabs = bTabs; }
    // 그리기 전에 먼저 화면을 보이게 한다 — 숨겨진(높이 0) 상태에서는 스크롤 위치를 되돌릴 수 없다
    updateFrameVisibility();
    if (bTabs.length) {
      var bAct = alive(saved.bActive) ? saved.bActive : bTabs[0];
      paneB.active = bAct;
      renderPaneTabs(paneB);
      renderDoc(paneB, bAct, null);
    }
    if (aTabs.length) {
      var aAct = alive(saved.aActive) ? saved.aActive : aTabs[0];
      paneA.active = aAct;
      renderPaneTabs(paneA);
      renderDoc(paneA, aAct, null);
    }
    activePane = (saved.active === "b" && paneB) ? paneB : paneA;
    eachPane(function (p) { p.root.classList.toggle("is-active", p === activePane); });
    updateFrameVisibility();
    syncTreeMarks();
    return true;
  }

  /* ── 첫 화면 구성 ── */
  function initPanes() {
    paneA = makePane("a");
    panesEl.insertBefore(paneA.root, dropHint);
    activePane = paneA;
    paneA.root.classList.add("is-active");
    renderPaneTabs(paneA);

    // 첫 화면 → 보던 문서로 돌아가는 버튼 (열린 탭이 있을 때만 보인다)
    backToDocsBtn = el("button", "back-to-docs", t.backToDocs);
    backToDocsBtn.type = "button";
    backToDocsBtn.hidden = true;
    backToDocsBtn.addEventListener("click", leaveHome);
    var wInner = document.querySelector(".welcome-inner");
    if (wInner) wInner.insertBefore(backToDocsBtn, wInner.firstChild);

    // 사이드바 제목을 눌러도 첫 화면으로 (접기 버튼 클릭은 제외)
    var brandEl = document.querySelector(".brand");
    if (brandEl) {
      brandEl.classList.add("brand-home");
      brandEl.title = t.goHome;
      brandEl.addEventListener("click", function (ev) {
        if (ev.target.closest(".side-collapse")) return;
        goHome();
      });
    }

    restoreTabs();
    fromHash();          // 해시에 문서가 있으면 그걸 활성 문서로
    updateFrameVisibility();
  }
  /* ---------- 유틸 ---------- */
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function resolveRel(fromPath, href) {
    href = href.split("#")[0].split("?")[0];
    var base = fromPath.split("/"); base.pop();
    href.split("/").forEach(function (part) {
      if (part === "" || part === ".") return;
      if (part === "..") base.pop();
      else base.push(part);
    });
    return base.join("/");
  }

  /* ---------- 개인 모드: '팀원 보기' 미리보기 토글 ---------- */
  // 개인 문서(private)가 하나라도 있으면 = 개인 허브(index.dev.html)
  var isDev = (DOCS.mode === "dev") || Object.keys(DOCS.files).some(function (p) {
    return DOCS.files[p].private;
  });
  if (isDev) {
    var PREVIEW_KEY = NS + "preview-public";
    var bar = el("div", "view-toggle");
    var label = el("span", "vt-label", t.privateMode);
    var btn = el("button", "vt-btn");
    btn.id = "viewToggle";
    bar.appendChild(label);
    bar.appendChild(btn);
    // 검색창 바로 아래 삽입
    treeRoot.parentNode.insertBefore(bar, treeRoot);

    function applyPreview(on) {
      document.body.classList.toggle("preview-public", on);
      label.textContent = on ? t.teamPreview : t.privateMode;
      label.classList.toggle("teamview", on);
      btn.textContent = on ? t.backToFull : t.previewAsTeam;
      try { localStorage.setItem(PREVIEW_KEY, on ? "1" : "0"); } catch (e) {}
      // 미리보기에서 가려져야 할 개인 문서가 열려 있으면 그 탭들을 닫는다
      if (on && paneA) closePrivateTabs();
    }
    btn.addEventListener("click", function () {
      applyPreview(!document.body.classList.contains("preview-public"));
    });
    var saved = "0";
    try { saved = localStorage.getItem(PREVIEW_KEY) || "0"; } catch (e) {}
    applyPreview(saved === "1");
  }

  /* ---------- 사이드바 접기/펼치기 ---------- */
  var SIDEBAR_KEY = NS + "sidebar";
  function setCollapsed(on) {
    document.body.classList.toggle("sidebar-collapsed", on);
    // 첫 그림용 예비 클래스(index 셸의 인라인 스크립트가 붙인 것)는 여기서 뗀다 — 이제 body 가 진짜 상태다
    document.documentElement.classList.remove("pre-collapsed");
    try { localStorage.setItem(SIDEBAR_KEY, on ? "1" : "0"); } catch (e) {}
  }
  function toggleSidebar() {
    setCollapsed(!document.body.classList.contains("sidebar-collapsed"));
  }
  try {
    setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
  } catch (e) { document.documentElement.classList.remove("pre-collapsed"); }
  $("#sideCollapse").addEventListener("click", toggleSidebar);
  $("#sideReopen").addEventListener("click", toggleSidebar);
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === "b" || e.key === "B")) {
      e.preventDefault(); toggleSidebar();
    }
  });

  /* ---------- 키보드 화살표로 파일 탐색 (마우스가 사이드바 위에 있을 때만) ---------- */
  // 요구: 마우스 커서가 사이드바 영역 안에 있을 때만 ↑/↓ 로 파일 목록을 위아래로 이동·열기.
  var sidebarEl = $("#sidebar");
  var sidebarHovered = false;
  if (sidebarEl) {
    sidebarEl.addEventListener("mouseenter", function () { sidebarHovered = true; });
    sidebarEl.addEventListener("mouseleave", function () { sidebarHovered = false; });
  }
  // 화면에 실제로 보이는 파일만(접힌 그룹·검색 숨김·개인 미리보기 숨김 제외) 순서대로 모은다.
  // offsetParent === null 이면 자신 또는 조상이 display:none → 보이지 않으므로 건너뛴다.
  function visibleFileEls() {
    return Array.prototype.filter.call(
      treeRoot.querySelectorAll(".t-file"),
      function (f) { return f.offsetParent !== null; }
    );
  }
  document.addEventListener("keydown", function (e) {
    if (!sidebarHovered) return;
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    // 글자를 치고 있는 중이면(검색칸·이름 바꾸기) 캐럿 이동을 가로채지 않는다
    var ae = document.activeElement;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.isContentEditable)) return;
    var list = visibleFileEls();
    if (!list.length) return;
    e.preventDefault();
    var act = activePane && activePane.active;
    var curEl = (act && fileNodes[act]) ? fileNodes[act] : null;
    var idx = curEl ? list.indexOf(curEl) : -1;
    if (e.key === "ArrowDown") idx = (idx < 0) ? 0 : Math.min(list.length - 1, idx + 1);
    else idx = (idx < 0) ? list.length - 1 : Math.max(0, idx - 1);
    var target = list[idx];
    if (target && target.dataset.path) openDoc(target.dataset.path, null, activePane);
  });

  // F2 — 지금 보고 있는 문서의 이름을 사이드바에서 바로 고친다 (파인더의 습관 그대로)
  document.addEventListener("keydown", function (e) {
    if (e.key !== "F2" || !canManageFiles || renaming) return;
    var act = activePane && activePane.active;
    if (!act || !fileNodes[act]) return;
    e.preventDefault();
    fileNodes[act].scrollIntoView({ block: "nearest" });
    startRename(fileNodes[act], act);
  });

  /* ---------- 사이드바 너비 조절(드래그) + 파일명 중간 생략(…) ---------- */
  // 오른쪽 가장자리 핸들을 끌어 너비를 바꾸고, 그 너비에 맞춰 파일명을 'prefix…suffix' 로 줄인다.
  var SIDEBAR_W_KEY = "tree-sidebar-width";
  function clampW(w) { return Math.max(200, Math.min(680, w)); }
  function applySidebarWidth(w) {
    document.documentElement.style.setProperty("--sidebar-w", clampW(w) + "px");
  }
  (function initSidebarResize() {
    if (!sidebarEl) return;
    var savedW = parseInt(lsGet(SIDEBAR_W_KEY) || "", 10);
    if (!isNaN(savedW)) applySidebarWidth(savedW);
    var rez = el("div", "side-resizer");
    sidebarEl.appendChild(rez);
    var dragging = false;
    rez.addEventListener("mousedown", function (e) {
      dragging = true; document.body.classList.add("resizing-sidebar"); e.preventDefault();
    });
    document.addEventListener("mousemove", function (e) {
      if (!dragging) return;
      applySidebarWidth(e.clientX - sidebarEl.getBoundingClientRect().left);
    });
    document.addEventListener("mouseup", function () {
      if (!dragging) return;
      dragging = false; document.body.classList.remove("resizing-sidebar");
      lsSet(SIDEBAR_W_KEY, String(Math.round(sidebarEl.getBoundingClientRect().width)));
      scheduleRelayout();
    });
  })();

  // 캔버스로 글자폭을 재서, .t-name 의 실제 가용 px(clientWidth) 안에 들어가도록 양쪽을 깎는다.
  var _mctx = document.createElement("canvas").getContext("2d");
  function _ensureFont() {
    var sample = treeRoot.querySelector(".t-name");
    if (!sample) return false;
    var cs = getComputedStyle(sample);
    _mctx.font = (cs.fontWeight || "400") + " " + cs.fontSize + " " + cs.fontFamily;
    return true;
  }
  function _middle(text, maxPx) {
    if (maxPx <= 0 || _mctx.measureText(text).width <= maxPx) return text;
    var head = Math.ceil(text.length / 2), tail = text.length - head - 1;
    while (head + tail > 1) {
      var cand = text.slice(0, head) + "…" + text.slice(text.length - tail);
      if (_mctx.measureText(cand).width <= maxPx) return cand;
      if (head > tail) head--; else tail--;
    }
    return text.charAt(0) + "…";
  }
  function relayoutTreeLabels() {
    if (!_ensureFont()) return;
    var names = treeRoot.querySelectorAll(".t-name"), jobs = [];
    for (var i = 0; i < names.length; i++) {          // 읽기 단계(레이아웃 1회) — 보이는 항목만
      if (names[i].offsetParent === null) continue;
      jobs.push([names[i], names[i].clientWidth - 4]);
    }
    for (var j = 0; j < jobs.length; j++) {            // 쓰기 단계 — 원본(full)에서 매번 재계산
      var n = jobs[j][0], full = n.dataset.full || n.textContent;
      n.textContent = _middle(full, jobs[j][1]);
    }
  }
  var _relayoutRAF = null;
  function scheduleRelayout() {
    if (_relayoutRAF) cancelAnimationFrame(_relayoutRAF);
    _relayoutRAF = requestAnimationFrame(function () { _relayoutRAF = null; relayoutTreeLabels(); });
  }
  if (window.ResizeObserver) { try { new ResizeObserver(scheduleRelayout).observe(treeRoot); } catch (e) {} }
  window.addEventListener("resize", scheduleRelayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleRelayout);

  /* ---------- 해시 라우팅 ---------- */
  // 해시 형식: #<encPath>            (문서)
  //            #<encPath>::<encId>   (문서 + 헤딩 앵커)
  // encodeURIComponent(path) 에는 ':' 가 들어갈 수 없어 '::' 구분자는 안전하다.
  function parseHash() {
    var h = location.hash.replace(/^#/, "");
    if (!h) return null;
    var i = h.indexOf("::");
    if (i >= 0) return { path: safeDecode(h.slice(0, i)), heading: safeDecode(h.slice(i + 2)) };
    return { path: safeDecode(h), heading: null };
  }
  // 해시가 가리키는 문서를 활성 패널에서 연다. 해시가 비었거나 없는 문서면 열린 탭은 그대로 둔다
  // (탭 목록이 곧 사용자의 작업 상태이므로, 해시 하나 때문에 날려버리지 않는다).
  function fromHash() {
    var r = parseHash();
    if (!r || !DOCS.files[r.path]) return;
    var pane = activePane || paneA;
    if (!pane) return;
    if (pane.active === r.path) {
      if (r.heading) scrollToHeading(pane, r.heading, true);
      return;
    }
    openDoc(r.path, r.heading, pane);
  }
  window.addEventListener("hashchange", fromHash);

  // 새로고침·창 닫기 직전 — 디바운스를 기다리다 놓치지 않도록 지금 위치를 확정 저장한다.
  // (문서가 갱신돼 화면을 다시 그려도 읽던 자리에서 이어 읽게 하는 핵심)
  window.addEventListener("pagehide", function () {
    eachPane(savePaneScroll);
  });

  /* ---------- 네비게이션바 스크롤 위치 유지 (새로고침 후 복원) ---------- */
  var SCROLL_KEY = "tree-scroll";
  var scrollSaveTimer = null;
  treeRoot.addEventListener("scroll", function () {
    // 검색 중에는 트리 높이가 줄어 scrollTop 이 클램프되므로 저장하지 않는다(오염 방지).
    if (searchInput.value && searchInput.value.trim()) return;
    if (scrollSaveTimer) return;
    scrollSaveTimer = setTimeout(function () {
      scrollSaveTimer = null;
      lsSet(SCROLL_KEY, String(treeRoot.scrollTop));
    }, 160);
  });

  initPanes(); // 패널 구성 + 지난번 열어둔 탭 복원 + 해시가 가리키는 문서 열기
  // 저장된 사이드바 스크롤 위치를 마지막에 복원 → 사용자가 보던 위치가 자동 스크롤보다 우선
  var savedScroll = parseInt(lsGet(SCROLL_KEY) || "", 10);
  if (!isNaN(savedScroll)) treeRoot.scrollTop = savedScroll;
  scheduleRelayout(); // 초기 1회 중간생략 계산(폰트 로드 후 fonts.ready 로 한 번 더 보정)
})();
