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
      noVisualAssets: t.noVisualAssets,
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
    var wfl = document.getElementById("wfLabel");
    if (wfl) wfl.innerHTML = t.visualAssets;
    var on = document.getElementById("openNew");
    if (on) on.textContent = t.openNewTab;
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

  /* ---------- 헤딩 이동/하이라이트 ---------- */
  function findHeading(id) {
    var t = null;
    try { t = docbody.querySelector("#" + CSS.escape(id)); } catch (e) {}
    if (!t) {
      var all = docbody.querySelectorAll("[id]");
      for (var i = 0; i < all.length; i++) { if (all[i].id === id) { t = all[i]; break; } }
    }
    return t;
  }
  function scrollToHeading(id, flash) {
    if (!id) return;
    var t = findHeading(id);
    if (!t) return;
    t.scrollIntoView({ block: "start" });
    if (flash) {
      t.classList.add("anchor-flash");
      setTimeout(function () { t.classList.remove("anchor-flash"); }, 1400);
    }
  }
  // 비동기 레이아웃(웹폰트 스왑·이미지 로드)으로 위치가 밀리는 것을 보정한다.
  // 첫 보정만 하이라이트하고, 도중에 다른 문서로 넘어갔으면 중단한다.
  function settleScroll(path, heading) {
    if (!heading) { docbody.scrollTop = 0; return; }
    var flashed = false;
    var go = function () {
      if (current !== path) return;
      scrollToHeading(heading, !flashed);
      flashed = true;
    };
    requestAnimationFrame(go);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    docbody.querySelectorAll("img").forEach(function (img) {
      if (!img.complete) img.addEventListener("load", go, { once: true });
    });
  }
  // 현재 문서 안에서 헤딩으로 이동 + 해시 갱신 (재렌더 없음)
  function goHeading(id) {
    scrollToHeading(id, true);
    if (current) {
      var hash = "#" + encodeURIComponent(current) + "::" + encodeURIComponent(id);
      if (hash !== location.hash) history.replaceState(null, "", hash);
    }
  }

  /* ---------- 사이드바 헤더/통계 ---------- */
  var c = DOCS.counts || {};
  $("#brandSub").textContent = "md " + (c.md || 0) + " · html " + (c.html || 0) + " · image " + (c.image || 0);
  $("#genAt").textContent = DOCS.generatedAt ? (t.builtAt + DOCS.generatedAt + " · ") : "";

  var wstats = [
    ["md", c.md || 0, t.docsLabel],
    ["html", c.html || 0, t.htmlLabel],
    ["image", c.image || 0, t.imagesLabel],
  ];
  var statsWrap = $("#welcomeStats");
  wstats.forEach(function (s) {
    var w = el("div", "wstat");
    w.appendChild(el("div", "n", String(s[1])));
    w.appendChild(el("div", "l", s[2]));
    statsWrap.appendChild(w);
  });

  /* ---------- 한눈에 보기: 모든 html 카드 ---------- */
  var featured = [];
  Object.keys(DOCS.files).forEach(function (p) {
    if (DOCS.files[p].type === "html") featured.push(p);
  });
  featured.sort();
  var fg = $("#featuredGrid");
  if (featured.length === 0) {
    fg.appendChild(el("div", "wf-path", t.noVisualAssets));
  }
  featured.forEach(function (p) {
    var f = DOCS.files[p];
    var card = el("div", "wf-card");
    if (f.private) card.classList.add("is-private");
    var wfIco = el("div", "wf-ico");
    wfIco.innerHTML = ICON.image;
    card.appendChild(wfIco);
    card.appendChild(el("div", "wf-title", f.title));
    card.appendChild(el("div", "wf-path", p));
    card.addEventListener("click", function () { open(p); });
    fg.appendChild(card);
  });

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

  function renderNodes(nodes, container, depth, prefix) {
    nodes.forEach(function (node) {
      if (node.type === "dir") {
        var key = (prefix ? prefix + "/" : "") + node.name;
        var group = el("div", "t-group");
        group.dataset.key = key;
        group.dataset.depth = String(depth);
        if (node.private) group.classList.add("is-private");
        // 저장된 펼침 상태가 있으면 우선, 없으면 기본 규칙(2단계 이하 접힘)
        if (canonicalCollapsed(key, depth)) group.classList.add("collapsed");
        var dir = el("div", "t-dir");
        dir.appendChild(el("span", "caret", "▾"));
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
        file.title = node.path;
        file.addEventListener("click", function () { open(node.path); });
        if (window.docHubApp && window.docHubApp.isApp) {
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
  renderNodes(DOCS.tree, treeRoot, 0, "");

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
      if (current && fileNodes[current]) {
        var p = fileNodes[current].parentElement;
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

  /* ---------- 문서 열기 ---------- */
  var welcome = $("#welcome");
  var docframe = $("#docframe");
  var docbody = $("#docbody");
  var docPath = $("#docPath");
  var openNew = $("#openNew");
  var current = null;

  /* ---------- 목차 드롭다운 (도구바) ---------- */
  var docActions = $(".doc-bar-actions");
  // 앱(Electron) 안에서 열렸을 때만: 현재 문서를 휴지통으로 이동하는 버튼
  if (window.docHubApp && window.docHubApp.isApp && docActions) {
    var docTrash = el("button", "btn doc-trash");
    docTrash.type = "button";
    docTrash.innerHTML = t.trashButton;
    docTrash.title = t.trashDocTitle;
    docTrash.addEventListener("click", function () {
      if (current && t.trashDocConfirm(current)) window.docHubApp.trashFile(current);
    });
    docActions.appendChild(docTrash);
  }
  var tocWrap = el("div", "toc-wrap");
  var tocToggle = el("button", "btn toc-toggle");
  tocToggle.type = "button";
  tocToggle.innerHTML = "<span class='toc-ico'>☰</span> " + t.contents + " <span class='toc-caret'>▾</span>";
  var tocMenu = el("div", "toc-menu");
  tocWrap.appendChild(tocToggle);
  tocWrap.appendChild(tocMenu);
  if (docActions) docActions.insertBefore(tocWrap, docActions.firstChild);
  var tocEls = [];   // [{ id, item(메뉴 버튼), el(헤딩 element) }]
  var tocOpen = false;

  function setTocOpen(on) {
    tocOpen = !!on && tocEls.length > 0;
    tocMenu.classList.toggle("open", tocOpen);
    tocToggle.classList.toggle("active", tocOpen);
    if (tocOpen) updateTocActive();
  }

  // 현재 문서의 헤딩 목록으로 드롭다운을 다시 만든다. 헤딩 2개 미만이면 버튼째 숨김.
  function setTocItems(items) {
    setTocOpen(false);
    tocMenu.innerHTML = "";
    tocEls = [];
    if (!items || items.length < 2) { tocWrap.style.display = "none"; return; }
    tocWrap.style.display = "";
    var minLevel = items.reduce(function (m, it) { return Math.min(m, it.level); }, 9);
    items.forEach(function (it) {
      var b = el("button", "toc-item", it.text);
      b.type = "button";
      b.style.paddingLeft = (10 + (it.level - minLevel) * 14) + "px";
      b.title = it.text;
      b.addEventListener("click", function () { goHeading(it.id); setTocOpen(false); });
      tocMenu.appendChild(b);
      tocEls.push({ id: it.id, item: b, el: findHeading(it.id) });
    });
  }

  // 스크롤스파이: 메뉴가 열려 있을 때만 현재 보고 있는 섹션을 강조한다.
  function updateTocActive() {
    if (!tocOpen || !tocEls.length) return;
    var base = docbody.getBoundingClientRect().top;
    var activeIdx = 0;
    for (var i = 0; i < tocEls.length; i++) {
      var h = tocEls[i].el;
      if (!h) continue;
      if (h.getBoundingClientRect().top - base <= 80) activeIdx = i; else break;
    }
    tocEls.forEach(function (e, i) {
      var on = (i === activeIdx);
      e.item.classList.toggle("active", on);
      if (on) {
        var off = e.item.offsetTop, h = e.item.offsetHeight, m = tocMenu;
        if (off < m.scrollTop) m.scrollTop = off - 6;
        else if (off + h > m.scrollTop + m.clientHeight) m.scrollTop = off + h - m.clientHeight + 6;
      }
    });
  }

  tocToggle.addEventListener("click", function (ev) { ev.stopPropagation(); setTocOpen(!tocOpen); });
  document.addEventListener("click", function (ev) {
    if (tocOpen && !tocWrap.contains(ev.target)) setTocOpen(false);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && tocOpen) setTocOpen(false);
  });
  var tocSpyTick = false;
  docbody.addEventListener("scroll", function () {
    if (!tocOpen || tocSpyTick) return;
    tocSpyTick = true;
    requestAnimationFrame(function () { tocSpyTick = false; updateTocActive(); });
  });

  function setActive(path) {
    if (current && fileNodes[current]) fileNodes[current].classList.remove("active");
    if (fileNodes[path]) {
      fileNodes[path].classList.add("active");
      // 부모 그룹 펼치기
      var p = fileNodes[path].parentElement;
      while (p && p !== treeRoot) {
        if (p.classList && p.classList.contains("t-group")) p.classList.remove("collapsed");
        p = p.parentElement;
      }
      fileNodes[path].scrollIntoView({ block: "nearest" });
    }
    current = path;
    scheduleRelayout(); // 활성 항목의 조상 그룹이 펼쳐지며 보이는 파일이 늘어날 수 있음
  }

  function render(path, heading) {
    var f = DOCS.files[path];
    if (!f) { showWelcome(); return; }
    docPath.textContent = path;
    welcome.hidden = true;
    docframe.hidden = false;
    openNew.onclick = function () { window.open(encodeURI(path), "_blank"); };

    if (f.type === "md") {
      docbody.className = "";
      docbody.innerHTML = "<div class='markdown-body'></div>";
      var body = docbody.firstChild;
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
          goHeading(id);
          try {
            if (location.protocol !== "file:" && navigator.clipboard) {
              navigator.clipboard.writeText(location.href);
            }
          } catch (e) {}
        });
        h.appendChild(a);
      });
      setTocItems(tocItems);
      // 링크 처리: #앵커 → 문서 내 이동 / 내부 문서 → 허브에서 열기 / 그 외 → 새 탭
      body.querySelectorAll("a[href]").forEach(function (a) {
        if (a.classList.contains("h-anchor")) return; // 위에서 이미 처리
        var href = a.getAttribute("href");
        if (/^#/.test(href)) {
          a.addEventListener("click", function (ev) {
            ev.preventDefault(); goHeading(anchorTarget(href.slice(1)));
          });
          return;
        }
        if (/^https?:|^mailto:/.test(href)) { a.target = "_blank"; return; }
        var hashIdx = href.indexOf("#");
        var frag = hashIdx >= 0 ? anchorTarget(href.slice(hashIdx + 1)) : null;
        var resolved = resolveRel(path, href);
        if (DOCS.files[resolved]) {
          a.addEventListener("click", function (ev) { ev.preventDefault(); open(resolved, frag); });
        } else {
          a.target = "_blank";
        }
      });
      // 스크롤: 헤딩 타깃이 있으면 그쪽으로(폰트·이미지 비동기 로드 후 보정), 없으면 맨 위
      settleScroll(path, heading);
    } else if (f.type === "html") {
      docbody.className = "iframe-host";
      docbody.innerHTML = "";
      var ifr = el("iframe", "doc-iframe");
      ifr.src = encodeURI(path);
      docbody.appendChild(ifr);
      setTocItems([]); // iframe 내부 헤딩엔 접근 불가 → 목차 없음
    } else if (f.type === "image") {
      docbody.className = "";
      docbody.innerHTML = "<div class='doc-image-wrap'></div>";
      var img = el("img");
      img.src = encodeURI(path);
      img.alt = f.title;
      docbody.firstChild.appendChild(img);
      setTocItems([]);
    }
  }

  function showWelcome() {
    docframe.hidden = true;
    welcome.hidden = false;
    setTocItems([]);
    if (current && fileNodes[current]) fileNodes[current].classList.remove("active");
    current = null;
  }

  function open(path, heading) {
    if (!DOCS.files[path]) return;
    setActive(path);
    render(path, heading);
    var hash = "#" + encodeURIComponent(path) + (heading ? "::" + encodeURIComponent(heading) : "");
    // 문서 이동은 히스토리에 쌓는다(pushState) → 브라우저/앱의 뒤로·앞으로가 문서 단위로 동작.
    if (hash !== location.hash) history.pushState(null, "", hash);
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
      // 미리보기에서 가려진 문서를 보고 있었다면 환영 화면으로
      if (on && current && DOCS.files[current] && DOCS.files[current].private) showWelcome();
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
    try { localStorage.setItem(SIDEBAR_KEY, on ? "1" : "0"); } catch (e) {}
  }
  function toggleSidebar() {
    setCollapsed(!document.body.classList.contains("sidebar-collapsed"));
  }
  try { if (localStorage.getItem(SIDEBAR_KEY) === "1") setCollapsed(true); } catch (e) {}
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
    if (document.activeElement === searchInput) return; // 검색칸 캐럿 이동은 방해하지 않음
    var list = visibleFileEls();
    if (!list.length) return;
    e.preventDefault();
    var curEl = (current && fileNodes[current]) ? fileNodes[current] : null;
    var idx = curEl ? list.indexOf(curEl) : -1;
    if (e.key === "ArrowDown") idx = (idx < 0) ? 0 : Math.min(list.length - 1, idx + 1);
    else idx = (idx < 0) ? list.length - 1 : Math.max(0, idx - 1);
    var target = list[idx];
    if (target && target.dataset.path) open(target.dataset.path);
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
  function fromHash() {
    var r = parseHash();
    if (!r) { showWelcome(); return; }
    if (!DOCS.files[r.path]) { showWelcome(); return; }
    if (r.path === current) { if (r.heading) scrollToHeading(r.heading, true); return; }
    setActive(r.path); render(r.path, r.heading);
  }
  window.addEventListener("hashchange", fromHash);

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

  fromHash(); // 활성 문서 복원 (setActive 가 active 항목으로 트리를 스크롤할 수 있음)
  // 저장된 사이드바 스크롤 위치를 마지막에 복원 → 사용자가 보던 위치가 setActive 자동 스크롤보다 우선
  var savedScroll = parseInt(lsGet(SCROLL_KEY) || "", 10);
  if (!isNaN(savedScroll)) treeRoot.scrollTop = savedScroll;
  scheduleRelayout(); // 초기 1회 중간생략 계산(폰트 로드 후 fonts.ready 로 한 번 더 보정)
})();
