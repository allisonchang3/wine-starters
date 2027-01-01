/* 와인, 처음이라도 — 공통 기능 (메뉴, 진도, 이전/다음, 사진 확대) */
(function () {
  "use strict";

  var CHAPTERS = [
    { id: "types",    file: "types.html",    title: "와인의 종류",       desc: "레드·화이트·로제·스파클링·디저트 와인, 무엇이 다를까?", img: "images/type-red.jpg",        min: 8 },
    { id: "grapes",   file: "grapes.html",   title: "꼭 알아야 할 품종 8가지", desc: "카베르네 소비뇽부터 리슬링까지, 모임에서 가장 많이 듣는 이름들", img: "images/header-grapes.jpg", min: 12 },
    { id: "regions",  file: "regions.html",  title: "세계의 와인 산지",   desc: "보르도, 부르고뉴, 토스카나… 라벨에 적힌 지명이 읽히기 시작해요", img: "images/region-tuscany.jpg", min: 12 },
    { id: "tasting",  file: "tasting.html",  title: "테이스팅 하는 법",   desc: "보고, 돌리고, 맡고, 맛보기. 그리고 블라인드 테이스팅 요령", img: "images/tasting-smell.jpg",  min: 10 },
    { id: "words",    file: "words.html",    title: "와인 용어 사전",     desc: "바디, 타닌, 피니시… 모임 중에도 바로 찾아보는 단어장", img: "images/header-words.jpg",   min: 6 },
    { id: "label",    file: "label.html",    title: "라벨 읽는 법",       desc: "병 앞면에 적힌 글자들이 무슨 뜻인지 하나씩 풀어봐요", img: "images/label-closeup.jpg",  min: 8 },
    { id: "buying",   file: "buying.html",   title: "고르고, 사고, 가져가기", desc: "가격대별 고르는 법, 모임에 가져갈 한 병, 와인바에서 주문하기", img: "images/header-buying.jpg", min: 10 },
    { id: "pairing",  file: "pairing.html",  title: "음식과 와인 궁합",   desc: "스테이크부터 치킨, 삼겹살, 떡볶이까지 어울리는 와인 찾기", img: "images/header-pairing.jpg", min: 8 }
  ];
  window.WINE_CHAPTERS = CHAPTERS;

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

  /* ---------- Header ---------- */
  var headerSlot = document.getElementById("site-header");
  if (headerSlot) {
    var links = [
      { href: "index.html#chapters", label: "배우기", id: "home" },
      { href: "words.html", label: "용어 사전", id: "words" },
      { href: "helper.html", label: "맛 표현 도우미", id: "helper" },
      { href: "quiz.html", label: "복습 퀴즈", id: "quiz" }
    ];
    var nav = links.map(function (l) {
      return '<a href="' + l.href + '"' + (l.id === page ? ' class="active"' : "") + ">" + l.label + "</a>";
    }).join("");
    var drawerCh = CHAPTERS.map(function (c, i) {
      return '<a href="' + c.file + '"' + (c.id === page ? ' class="active"' : "") + '><span class="num">' + (i + 1) + "</span>" + c.title + "</a>";
    }).join("");
    headerSlot.outerHTML =
      '<header class="site-header"><div class="wrap">' +
      '<a class="brand" href="index.html">' + logo + "<span>와인, 처음이라도</span></a>" +
      '<nav class="nav" aria-label="주요 메뉴">' + nav + "</nav>" +
      '<button class="menu-btn" aria-expanded="false" aria-controls="drawer" aria-label="메뉴 열기">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      "</div>" +
      '<div class="drawer" id="drawer"><div class="wrap">' +
      "<h4>단원</h4>" + drawerCh +
      "<h4>도구</h4>" +
      '<a href="words.html">용어 사전</a><a href="helper.html">맛 표현 도우미</a><a href="quiz.html">복습 퀴즈</a><a href="index.html">처음으로</a>' +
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
      '<div><a class="brand" href="index.html">' + logo + "<span>와인, 처음이라도</span></a>" +
      "<p>와인을 하나도 몰라도 동호회에서 즐겁게 어울릴 수 있도록 만든 개인 학습용 안내서예요. 정답보다 내 입맛이 먼저입니다.</p></div>" +
      '<div class="foot-links"><a href="index.html#chapters">단원 목록</a><a href="words.html">용어 사전</a><a href="helper.html">맛 표현 도우미</a><a href="quiz.html">복습 퀴즈</a><a href="credits.html">사진 출처</a></div>' +
      "</div></footer>";
  }

  /* ---------- Chapter end: 다 읽었어요 + 이전/다음 ---------- */
  var idx = -1;
  CHAPTERS.forEach(function (c, i) { if (c.id === page) idx = i; });
  var endSlot = document.getElementById("chapter-end");
  if (endSlot && idx > -1) {
    var prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
    var done = readDone().indexOf(page) > -1;
    endSlot.innerHTML =
      '<div class="chapter-end">' +
      "<h3>" + (idx + 1) + "단원을 다 읽으셨나요?</h3>" +
      '<p class="muted">퀴즈로 한 번 더 확인하면 모임에서 훨씬 자연스럽게 떠올라요.</p>' +
      '<div class="btn-row">' +
      '<button class="btn btn-ghost mark-done' + (done ? " is-done" : "") + '" type="button">' + (done ? "✓ 읽음 표시됨" : "다 읽었어요") + "</button>" +
      '<a class="btn btn-primary" href="quiz.html?ch=' + page + '">이 단원 퀴즈 풀기</a>' +
      "</div></div>" +
      '<nav class="pager" aria-label="단원 이동">' +
      (prev ? '<a class="prev" href="' + prev.file + '"><small>← 이전 단원</small><b>' + prev.title + "</b></a>" : "<span></span>") +
      (next ? '<a class="next" href="' + next.file + '"><small>다음 단원 →</small><b>' + next.title + "</b></a>"
            : '<a class="next" href="quiz.html"><small>마지막 단원이에요 →</small><b>전체 복습 퀴즈</b></a>') +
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

  /* ---------- Home: chapter cards + progress ---------- */
  var grid = document.getElementById("chapter-grid");
  if (grid) {
    var doneList = readDone();
    grid.innerHTML = CHAPTERS.map(function (c, i) {
      var isDone = doneList.indexOf(c.id) > -1;
      return '<a class="ch-card reveal' + (isDone ? " is-done" : "") + '" href="' + c.file + '">' +
        '<div class="img"><img src="' + c.img + '" alt="" loading="lazy"></div>' +
        '<div class="body"><span class="num">' + String(i + 1).padStart(2, "0") + "</span>" +
        "<h3>" + c.title + "</h3><p>" + c.desc + "</p>" +
        '<div class="meta"><span>약 ' + c.min + '분</span><span class="done-badge">✓ 읽음</span></div></div></a>';
    }).join("");
    var count = CHAPTERS.filter(function (c) { return doneList.indexOf(c.id) > -1; }).length;
    var pl = document.getElementById("progress-line");
    if (pl) {
      pl.innerHTML = '<span>읽은 단원 <b>' + count + " / " + CHAPTERS.length + '</b></span><div class="progress-bar"><i style="width:' + (count / CHAPTERS.length * 100) + '%"></i></div>';
    }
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
