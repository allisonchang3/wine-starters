/* 와인 서재 — 공통 기능
   (메뉴, 서재 목록, 단원 목차 바, 진도, 이전/다음, 사진 확대)

   ▶ 새 단원을 추가할 때
   1) 아래 CHAPTERS 에 한 줄을 추가하세요 (level: 1 기초 / 2 중급 / 3 심화).
   2) 같은 주제가 PLANNED 에 있으면 그 줄은 지워주세요.
   3) 기존 단원 HTML 을 복사해 body 의 data-page 값을 id 와 똑같이 맞추세요.
   홈 목록, 메뉴, 이전/다음 버튼, 퀴즈 분류는 자동으로 따라 바뀝니다. */
(function () {
  "use strict";

  var SITE = "와인 서재";

  var LEVELS = [
    { id: 1, name: "기초", en: "Foundations", desc: "와인의 종류와 품종, 산지, 맛보는 법, 라벨과 음식 궁합까지. 이후 모든 내용의 바탕이 되는 개념이에요." },
    { id: 2, name: "중급", en: "Intermediate", desc: "와인이 만들어지는 과정과 나라별 등급 체계를 다뤄요. '왜 이런 맛이 나는지'를 설명할 수 있게 돼요." },
    { id: 3, name: "심화", en: "Advanced", desc: "테루아, 빈티지, 체계적인 블라인드 테이스팅처럼 한 잔을 깊이 읽어내는 주제예요." }
  ];

  var CHAPTERS = [
    { id: "types",   level: 1, group: "와인 이해하기",   file: "types.html",   title: "와인의 종류",        desc: "레드·화이트·로제·스파클링·디저트, 그리고 오렌지 와인과 내추럴 와인까지", img: "images/type-red.jpg",       min: 13 },
    { id: "grapes",  level: 1, group: "와인 이해하기",   file: "grapes.html",  title: "대표 품종 8가지",     desc: "카베르네 소비뇽부터 리슬링까지, 품종별 맛의 구조와 대표 산지", img: "images/header-grapes.jpg", min: 12 },
    { id: "regions", level: 1, group: "와인 이해하기",   file: "regions.html", title: "세계의 와인 산지",    desc: "구대륙과 신대륙, 나라별 지도로 익히는 주요 산지의 위치와 스타일", img: "images/region-tuscany.jpg", min: 18 },
    { id: "tasting", level: 1, group: "맛보고 표현하기", file: "tasting.html", title: "테이스팅의 기본",     desc: "보고, 돌리고, 맡고, 맛보는 4단계와 향의 세 갈래, 블라인드 테이스팅", img: "images/tasting-smell.jpg",  min: 10 },
    { id: "words",   level: 1, group: "맛보고 표현하기", file: "words.html",   title: "와인 용어 사전",      desc: "바디, 타닌, 피니시… 맛·양조·라벨·서비스 용어를 검색하는 단어장", img: "images/header-words.jpg",   min: 6 },
    { id: "label",   level: 1, group: "고르고 즐기기",   file: "label.html",   title: "라벨 읽는 법",        desc: "구대륙과 신대륙 라벨의 차이, 나라별 라벨 용어와 스파클링 당도 표기", img: "images/label-closeup.jpg",  min: 8 },
    { id: "buying",  level: 1, group: "고르고 즐기기",   file: "buying.html",  title: "와인 고르기와 구매",  desc: "구매처와 가격대별 선택, 와인바 리스트 읽기, 콜키지와 와인 가져가기", img: "images/header-buying.jpg", min: 10 },
    { id: "pairing", level: 1, group: "고르고 즐기기",   file: "pairing.html", title: "음식과 와인 궁합",    desc: "페어링의 6가지 원칙과 고전 조합, 치즈·한식·디저트와의 궁합", img: "images/header-pairing.jpg", min: 8 }
  ];

  // 아직 쓰지 않은, 앞으로 채워갈 주제 (홈에 '준비 중'으로 보여요)
  var PLANNED = [
    { level: 2, group: "양조와 숙성",     title: "와인은 어떻게 만들어질까", desc: "수확, 발효, 압착, 숙성, 병입까지. 양조 과정이 맛을 바꾸는 지점" },
    { level: 2, group: "양조와 숙성",     title: "오크와 숙성",             desc: "오크통의 종류와 새 오크·헌 오크, 병 숙성이 만드는 향의 변화" },
    { level: 2, group: "양조와 숙성",     title: "스파클링 와인 제조법",     desc: "샴페인 방식과 탱크 방식, 숙성 기간이 기포와 맛에 주는 차이" },
    { level: 2, group: "등급과 규정",     title: "프랑스 와인 등급",         desc: "AOC 체계, 보르도 1855 등급, 부르고뉴의 그랑 크뤼와 프리미에 크뤼" },
    { level: 2, group: "등급과 규정",     title: "이탈리아·스페인·독일 등급", desc: "DOCG, 리제르바와 그란 레세르바, 프레디카츠바인의 당도 등급" },
    { level: 3, group: "한 잔을 깊이 읽기", title: "테루아: 토양과 기후",     desc: "석회암·점토·자갈 토양, 서늘한 기후와 따뜻한 기후가 맛에 남기는 흔적" },
    { level: 3, group: "한 잔을 깊이 읽기", title: "빈티지와 숙성 잠재력",    desc: "좋은 해와 어려운 해, 마시기 좋은 시기를 판단하는 법" },
    { level: 3, group: "한 잔을 깊이 읽기", title: "체계적인 블라인드 테이스팅", desc: "구조를 단계별로 기록하고 품종·산지·빈티지를 추론하는 방법" },
    { level: 3, group: "한 잔을 깊이 읽기", title: "와인의 결함 구별하기",     desc: "코르크 오염, 산화, 환원 등 '문제 있는 와인'을 알아보는 법" }
  ];

  // 레벨 안에서의 번호 (기초 01, 기초 02 …)
  var perLevel = {};
  CHAPTERS.forEach(function (c) {
    perLevel[c.level] = (perLevel[c.level] || 0) + 1;
    c.no = perLevel[c.level];
    c.code = levelName(c.level) + " " + pad(c.no);
  });

  function pad(n) { return String(n).padStart(2, "0"); }
  function levelName(id) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i].name; return ""; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  window.WINE_SITE = SITE;
  window.WINE_LEVELS = LEVELS;
  window.WINE_CHAPTERS = CHAPTERS;
  window.WINE_PLANNED = PLANNED;

  var page = document.body.getAttribute("data-page") || "";
  var STORE_KEY = "wine101-done";

  function readDone() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch (e) { return []; }
  }
  function writeDone(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* 저장 안 돼도 괜찮아요 */ }
  }

  var logo =
    '<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">' +
    '<circle cx="16" cy="16" r="16" fill="#7b1e2e"/>' +
    '<path d="M11 8h10c0 5-1.6 8.6-5 9.2C12.6 16.6 11 13 11 8z" fill="#fbf7f1"/>' +
    '<path d="M11.6 11.5h8.8c-.4 2.9-1.8 4.9-4.4 5.3-2.6-.4-4-2.4-4.4-5.3z" fill="#c2485c"/>' +
    '<rect x="15.3" y="17" width="1.4" height="5.5" fill="#fbf7f1"/>' +
    '<rect x="12.5" y="22.3" width="7" height="1.5" rx=".75" fill="#fbf7f1"/></svg>';

  var idx = -1;
  CHAPTERS.forEach(function (c, i) { if (c.id === page) idx = i; });
  var cur = CHAPTERS[idx];

  /* ---------- Header ---------- */
  var headerSlot = document.getElementById("site-header");
  if (headerSlot) {
    var links = [
      { href: "index.html#library", label: "서재", active: page === "home" || idx > -1 && page !== "words" },
      { href: "words.html", label: "용어 사전", active: page === "words" },
      { href: "helper.html", label: "맛 표현 도우미", active: page === "helper" },
      { href: "quiz.html", label: "퀴즈", active: page === "quiz" }
    ];
    var nav = links.map(function (l) {
      return '<a href="' + l.href + '"' + (l.active ? ' class="active"' : "") + ">" + l.label + "</a>";
    }).join("");
    var drawerCh = LEVELS.map(function (lv) {
      var items = CHAPTERS.filter(function (c) { return c.level === lv.id; });
      if (!items.length) return "";
      return "<h4>" + lv.name + "</h4>" + items.map(function (c) {
        return '<a href="' + c.file + '"' + (c.id === page ? ' class="active"' : "") + '><span class="num">' + pad(c.no) + "</span>" + c.title + "</a>";
      }).join("");
    }).join("");
    headerSlot.outerHTML =
      '<header class="site-header"><div class="wrap">' +
      '<a class="brand" href="index.html">' + logo + "<span>" + SITE + "</span></a>" +
      '<nav class="nav" aria-label="주요 메뉴">' + nav + "</nav>" +
      '<button class="menu-btn" aria-expanded="false" aria-controls="drawer" aria-label="메뉴 열기">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      "</div>" +
      '<div class="drawer" id="drawer"><div class="wrap">' +
      drawerCh +
      "<h4>도구</h4>" +
      '<a href="words.html">용어 사전</a><a href="helper.html">맛 표현 도우미</a><a href="quiz.html">퀴즈</a><a href="index.html">서재 홈</a>' +
      "</div></div></header>";

    var btn = document.querySelector(".menu-btn");
    var drawer = document.getElementById("drawer");
    btn.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
  }

  /* ---------- Footer ---------- */
  var footSlot = document.getElementById("site-footer");
  if (footSlot) {
    footSlot.outerHTML =
      '<footer class="site-footer"><div class="wrap">' +
      '<div><a class="brand" href="index.html">' + logo + "<span>" + SITE + "</span></a>" +
      "<p>기초부터 심화까지 한 단원씩 쌓아가는 개인 와인 공부 노트예요. 단원은 계속 늘어납니다.</p></div>" +
      '<div class="foot-links"><a href="index.html#library">전체 단원</a><a href="words.html">용어 사전</a><a href="helper.html">맛 표현 도우미</a><a href="quiz.html">퀴즈</a><a href="credits.html">사진 출처</a></div>' +
      "</div></footer>";
  }

  /* ---------- Chapter pages ---------- */
  if (cur) {
    // 제목 위 작은 글씨: 레벨 · 주제 · 번호 · 시간
    var eb = document.querySelector(".chapter-hero .eyebrow");
    if (eb) {
      eb.innerHTML = '<a href="index.html#level-' + cur.level + '">' + levelName(cur.level) + "</a> · " + esc(cur.group) + " · " + pad(cur.no) + " · 약 " + cur.min + "분";
    }

    // 단원 목차 바 (화면 위에 붙어 다니는 목차 + 읽은 정도)
    var heads = Array.prototype.slice.call(document.querySelectorAll(".article h2"));
    var header = document.querySelector(".site-header");
    if (heads.length && header) {
      heads.forEach(function (h, i) { if (!h.id) h.id = "sec-" + (i + 1); });
      var items = heads.map(function (h) {
        var num = h.querySelector(".h-num");
        var text = h.textContent.replace(num ? num.textContent : "", "").trim();
        return '<li><a href="#' + h.id + '"><span>' + (num ? esc(num.textContent) : "") + "</span>" + esc(text) + "</a></li>";
      }).join("");
      var bar = document.createElement("div");
      bar.className = "chapter-bar";
      bar.innerHTML =
        '<div class="wrap">' +
        '<p class="cb-title"><b>' + esc(cur.code) + "</b>" + esc(cur.title) + "</p>" +
        '<button type="button" class="cb-toggle" aria-expanded="false" aria-controls="cb-toc">목차 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' +
        '<ol class="cb-toc" id="cb-toc">' + items + "</ol>" +
        "</div>" +
        '<div class="cb-progress"><i></i></div>';
      header.insertAdjacentElement("afterend", bar);

      var tog = bar.querySelector(".cb-toggle");
      var toc = bar.querySelector(".cb-toc");
      var fill = bar.querySelector(".cb-progress i");
      var links2 = toc.querySelectorAll("a");
      tog.addEventListener("click", function () {
        var open = toc.classList.toggle("open");
        tog.setAttribute("aria-expanded", open ? "true" : "false");
      });
      toc.addEventListener("click", function (e) {
        if (e.target.closest("a")) { toc.classList.remove("open"); tog.setAttribute("aria-expanded", "false"); }
      });
      document.addEventListener("click", function (e) {
        if (!bar.contains(e.target)) { toc.classList.remove("open"); tog.setAttribute("aria-expanded", "false"); }
      });
      var article = document.querySelector(".article");
      var ticking = false;
      function onScroll() {
        ticking = false;
        var r = article.getBoundingClientRect();
        var total = r.height - window.innerHeight * 0.6;
        var p = Math.min(1, Math.max(0, (-r.top + 140) / (total > 0 ? total : 1)));
        fill.style.width = (p * 100) + "%";
        var active = -1;
        heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 160) active = i; });
        links2.forEach(function (a, i) { a.classList.toggle("on", i === active); });
      }
      window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
      onScroll();
    }
  }

  /* ---------- Chapter end: 다 읽었어요 + 이전/다음 ---------- */
  var endSlot = document.getElementById("chapter-end");
  if (endSlot && cur) {
    var prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
    var done = readDone().indexOf(page) > -1;
    endSlot.innerHTML =
      '<div class="chapter-end">' +
      '<span class="eyebrow">' + esc(cur.code) + " 마침</span>" +
      "<h3>" + esc(cur.title) + "</h3>" +
      '<p class="muted">퀴즈로 한 번 더 확인하면 다음 단원을 읽을 때 훨씬 잘 연결돼요.</p>' +
      '<div class="btn-row">' +
      '<button class="btn btn-ghost mark-done' + (done ? " is-done" : "") + '" type="button">' + (done ? "✓ 읽음 표시됨" : "다 읽었어요") + "</button>" +
      '<a class="btn btn-primary" href="quiz.html?ch=' + page + '">이 단원 퀴즈 풀기</a>' +
      "</div></div>" +
      '<nav class="pager" aria-label="단원 이동">' +
      (prev ? '<a class="prev" href="' + prev.file + '"><small>← 이전 · ' + esc(prev.code) + "</small><b>" + esc(prev.title) + "</b></a>" : "<span></span>") +
      (next ? '<a class="next" href="' + next.file + '"><small>다음 · ' + esc(next.code) + " →</small><b>" + esc(next.title) + "</b></a>"
            : '<a class="next" href="index.html#library"><small>지금까지의 마지막 단원 →</small><b>서재에서 다음 주제 보기</b></a>') +
      "</nav>";
    var mark = endSlot.querySelector(".mark-done");
    mark.addEventListener("click", function () {
      var list = readDone();
      var pos = list.indexOf(page);
      if (pos > -1) { list.splice(pos, 1); mark.classList.remove("is-done"); mark.textContent = "다 읽었어요"; }
      else { list.push(page); mark.classList.add("is-done"); mark.textContent = "✓ 읽음 표시됨"; }
      writeDone(list);
    });
  }

  /* ---------- Home: 서재 목록 ---------- */
  var lib = document.getElementById("library-list");
  if (lib) {
    var doneList = readDone();
    var isDone = function (c) { return doneList.indexOf(c.id) > -1; };

    // 레벨 바로가기
    var lvNav = document.getElementById("level-nav");
    if (lvNav) {
      lvNav.innerHTML = LEVELS.map(function (lv) {
        var ch = CHAPTERS.filter(function (c) { return c.level === lv.id; });
        var soon = PLANNED.filter(function (p) { return p.level === lv.id; });
        var d = ch.filter(isDone).length;
        var sub = ch.length ? (d + " / " + ch.length + " 읽음") : "준비 중 " + soon.length + "개";
        return '<a href="#level-' + lv.id + '" class="lv-tab' + (ch.length ? "" : " is-soon") + '">' +
          '<span class="lv-badge lv' + lv.id + '">' + lv.name + "</span>" +
          "<b>" + lv.en + "</b><small>" + sub + "</small>" +
          '<i class="lv-bar"><i style="width:' + (ch.length ? d / ch.length * 100 : 0) + '%"></i></i></a>';
      }).join("");
    }

    lib.innerHTML = LEVELS.map(function (lv) {
      var ch = CHAPTERS.filter(function (c) { return c.level === lv.id; });
      var soon = PLANNED.filter(function (p) { return p.level === lv.id; });
      var groups = [];
      ch.concat(soon).forEach(function (x) { if (groups.indexOf(x.group) < 0) groups.push(x.group); });
      var body = groups.map(function (g) {
        var rows = ch.filter(function (c) { return c.group === g; }).map(function (c) {
          return '<li><a class="row' + (isDone(c) ? " is-done" : "") + '" href="' + c.file + '">' +
            '<span class="row-no">' + pad(c.no) + "</span>" +
            '<span class="row-main"><b>' + esc(c.title) + "</b><span>" + esc(c.desc) + "</span></span>" +
            '<span class="row-meta"><span class="row-min">약 ' + c.min + '분</span><span class="done-badge">✓ 읽음</span></span>' +
            '<span class="row-img"><img src="' + c.img + '" alt="" loading="lazy"></span>' +
            "</a></li>";
        }).concat(soon.filter(function (p) { return p.group === g; }).map(function (p) {
          return '<li><div class="row is-soon">' +
            '<span class="row-no">—</span>' +
            '<span class="row-main"><b>' + esc(p.title) + "</b><span>" + esc(p.desc) + "</span></span>" +
            '<span class="row-meta"><span class="soon-badge">준비 중</span></span>' +
            "</div></li>";
        })).join("");
        return '<div class="group"><h4>' + esc(g) + '</h4><ul class="rows">' + rows + "</ul></div>";
      }).join("");
      return '<section class="level" id="level-' + lv.id + '">' +
        '<header class="level-head"><span class="lv-badge lv' + lv.id + '">' + lv.name + "</span>" +
        "<h3>" + lv.en + "</h3><p>" + lv.desc + "</p></header>" + body + "</section>";
    }).join("");

    // 이어서 읽기
    var cont = document.getElementById("continue");
    if (cont) {
      var nextUp = CHAPTERS.filter(function (c) { return !isDone(c); })[0];
      var count = CHAPTERS.filter(isDone).length;
      cont.innerHTML = nextUp
        ? '<a class="btn btn-primary" href="' + nextUp.file + '">' + (count ? "이어서 읽기 · " : "처음부터 읽기 · ") + esc(nextUp.code) + " " + esc(nextUp.title) + "</a>" +
          '<a class="btn btn-ghost" href="#library">전체 단원 보기</a>'
        : '<a class="btn btn-primary" href="quiz.html">전체 퀴즈로 복습하기</a><a class="btn btn-ghost" href="#library">전체 단원 보기</a>';
    }
    var stats = document.getElementById("stats");
    if (stats) {
      var nTerms = (window.WINE_TERMS || []).length;
      var nQuiz = (window.WINE_QUIZ || []).length;
      stats.innerHTML =
        "<div><dt>단원</dt><dd>" + CHAPTERS.length + "</dd></div>" +
        "<div><dt>읽은 단원</dt><dd>" + CHAPTERS.filter(isDone).length + "</dd></div>" +
        (nTerms ? "<div><dt>용어</dt><dd>" + nTerms + "</dd></div>" : "") +
        "<div><dt>준비 중인 주제</dt><dd>" + PLANNED.length + "</dd></div>";
    }
  }

  /* ---------- Home: 오늘의 용어 ---------- */
  var tod = document.getElementById("term-of-day");
  if (tod && window.WINE_TERMS && window.WINE_TERMS.length) {
    var T = window.WINE_TERMS;
    var d0 = new Date();
    var seed = d0.getFullYear() * 400 + d0.getMonth() * 32 + d0.getDate();
    var t = T[seed % T.length];
    tod.innerHTML =
      '<span class="eyebrow">오늘의 용어</span>' +
      "<h3>" + esc(t.t) + (t.o ? " <small>" + esc(t.o) + "</small>" : "") + "</h3>" +
      "<p>" + esc(t.d) + "</p>" +
      (t.ex ? '<p class="ex">“' + esc(t.ex) + "”</p>" : "") +
      '<a href="words.html?q=' + encodeURIComponent(t.t) + '">용어 사전에서 보기 →</a>';
  }

  /* ---------- Taste profile meters ---------- */
  var WORDS = {
    body: ["아주 가벼움", "가벼움", "중간", "묵직함", "아주 묵직함"],
    acid: ["낮음", "약간 낮음", "중간", "높음", "아주 높음"],
    tannin: ["거의 없음", "낮음", "중간", "높음", "아주 높음"],
    sweet: ["드라이", "거의 드라이", "약간 단맛", "달콤함", "아주 달콤함"]
  };
  var LABELS = { body: "바디", acid: "산미", tannin: "타닌", sweet: "당도" };
  document.querySelectorAll(".profile[data-profile]").forEach(function (el) {
    var html = "";
    el.getAttribute("data-profile").split(",").forEach(function (pair) {
      var kv = pair.trim().split(":");
      var k = kv[0], v = parseFloat(kv[1]);
      if (!LABELS[k]) return;
      var dots = "";
      for (var i = 1; i <= 5; i++) dots += '<i class="' + (i <= Math.round(v) ? "on" : "") + '"></i>';
      var word = kv[2] || WORDS[k][Math.round(v) - 1];
      html += '<div class="meter-row" role="img" aria-label="' + LABELS[k] + " 5점 중 " + v + "점, " + word + '">' +
        '<span class="lbl">' + LABELS[k] + '</span><span class="dots">' + dots + '</span><span class="word">' + word + "</span></div>";
    });
    el.innerHTML = html;
  });

  /* ---------- Lightbox (사진 누르면 크게) ---------- */
  var lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-label", "사진 크게 보기");
  lb.innerHTML = '<img alt=""><p></p>';
  document.body.appendChild(lb);
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.matches && t.matches("img.zoom")) {
      lb.querySelector("img").src = t.currentSrc || t.src;
      lb.querySelector("img").alt = t.alt;
      lb.querySelector("p").textContent = t.alt || "";
      lb.classList.add("open");
    } else if (lb.classList.contains("open") && lb.contains(t)) {
      lb.classList.remove("open");
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") lb.classList.remove("open"); });

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }
})();
