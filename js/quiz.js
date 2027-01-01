/* 복습 퀴즈 */
(function () {
  "use strict";
  var ALL = window.WINE_QUIZ || [];
  var CH = window.WINE_CHAPTERS || [];
  var filters = document.getElementById("quiz-filters");
  var card = document.getElementById("quiz-card");
  var KEYS = ["A", "B", "C", "D"];

  var current = "all", list = [], idx = 0, score = 0, wrong = [];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function chTitle(id) {
    for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return CH[i].code + " · " + CH[i].title;
    return "";
  }

  // 범위: 전체 / 레벨 전체 / 단원별 (레벨마다 한 줄씩)
  var LV = window.WINE_LEVELS || [];
  function chLevel(id) { for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return CH[i].level; return 0; }
  function inScope(q, scope) {
    if (scope === "all") return true;
    if (scope.indexOf("lv") === 0) return chLevel(q.ch) === +scope.slice(2);
    return q.ch === scope;
  }
  function btn(id, label) { return '<button type="button" data-ch="' + id + '" aria-pressed="false">' + label + "</button>"; }
  var html = '<div class="filter-row">' + btn("all", "전체 (" + ALL.length + "문제)") + "</div>";
  LV.forEach(function (lv) {
    var chs = CH.filter(function (c) { return c.level === lv.id && ALL.some(function (q) { return q.ch === c.id; }); });
    if (!chs.length) return;
    var n = ALL.filter(function (q) { return inScope(q, "lv" + lv.id); }).length;
    html += '<div class="filter-row"><span class="lv-badge lv' + lv.id + '">' + lv.name + "</span>" +
      btn("lv" + lv.id, lv.name + " 전체 (" + n + ")") +
      chs.map(function (c) { return btn(c.id, String(c.no).padStart(2, "0") + " " + c.title); }).join("") + "</div>";
  });
  filters.innerHTML = html;
  filters.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) start(b.getAttribute("data-ch"));
  });

  function start(ch, questions) {
    current = ch;
    filters.querySelectorAll("button").forEach(function (b) {
      var on = b.getAttribute("data-ch") === ch;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var pool = questions || ALL.filter(function (q) { return inScope(q, ch); });
    // 보기 순서도 섞기
    list = shuffle(pool).map(function (q) {
      var order = shuffle([0, 1, 2, 3].slice(0, q.c.length));
      return { src: q, choices: order.map(function (i) { return q.c[i]; }), answer: order.indexOf(q.a) };
    });
    idx = 0; score = 0; wrong = [];
    show();
  }

  function show() {
    var item = list[idx];
    var pct = (idx / list.length) * 100;
    card.innerHTML =
      '<div class="quiz-top"><span>' + esc(chTitle(item.src.ch)) + "</span><span>" + (idx + 1) + " / " + list.length + "</span></div>" +
      '<div class="quiz-bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="quiz-q">' + esc(item.src.q) + "</p>" +
      '<div class="choices">' + item.choices.map(function (c, i) {
        return '<button type="button" class="choice" data-i="' + i + '"><span class="k">' + KEYS[i] + "</span><span>" + esc(c) + "</span></button>";
      }).join("") + "</div>" +
      '<div id="after"></div>';
    card.querySelector(".choices").addEventListener("click", onPick);
  }

  function onPick(e) {
    var b = e.target.closest(".choice");
    if (!b) return;
    var item = list[idx];
    var pick = +b.getAttribute("data-i");
    var ok = pick === item.answer;
    if (ok) score++; else wrong.push(item.src);
    card.querySelectorAll(".choice").forEach(function (x, i) {
      x.disabled = true;
      if (i === item.answer) x.classList.add("correct");
      else if (i === pick) x.classList.add("wrong");
    });
    var last = idx === list.length - 1;
    document.getElementById("after").innerHTML =
      '<div class="explain">' + (ok ? '<b class="ok">정답이에요!</b> ' : '<b class="no">아쉬워요.</b> 정답은 <b>' + esc(item.choices[item.answer]) + "</b>. ") + esc(item.src.e) + "</div>" +
      '<div class="quiz-actions"><button type="button" class="btn btn-primary" id="next">' + (last ? "결과 보기" : "다음 문제 →") + "</button></div>";
    var next = document.getElementById("next");
    next.focus();
    next.addEventListener("click", function () {
      if (last) result(); else { idx++; show(); window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 140, behavior: "smooth" }); }
    });
  }

  function result() {
    var total = list.length;
    var ratio = score / total;
    var msg = ratio === 1 ? "완벽해요! 이 범위는 확실히 내 것이 됐어요. 다음 단원으로 넘어가도 좋아요."
      : ratio >= 0.75 ? "훌륭해요! 틀린 문제의 해설만 확인하면 충분해요."
      : ratio >= 0.5 ? "좋아요! 틀린 문제의 해설을 읽고 한 번 더 풀어보세요."
      : "괜찮아요. 단원을 한 번 더 훑어본 뒤 다시 풀면 훨씬 잘 기억나요.";
    var review = wrong.length ? '<div class="review-list"><h3 style="font-size:1.1rem">다시 볼 문제</h3>' + wrong.map(function (q) {
      return "<div><b>" + esc(q.q) + "</b>정답: " + esc(q.c[q.a]) + " · " + esc(q.e) + "</div>";
    }).join("") + "</div>" : "";
    var chLink = "";
    if (current !== "all") {
      var c = CH.filter(function (x) { return x.id === current; })[0];
      if (c) chLink = '<a class="btn btn-ghost" href="' + c.file + '">단원 다시 읽기</a>';
    }
    card.innerHTML =
      '<div class="center">' +
      '<p class="eyebrow">결과</p>' +
      '<div class="score-big">' + score + " / " + total + "</div>" +
      "<p>" + msg + "</p>" +
      '<div class="btn-row" style="justify-content:center">' +
      (wrong.length ? '<button type="button" class="btn btn-primary" id="retry-wrong">틀린 문제만 다시</button>' : "") +
      '<button type="button" class="btn btn-ghost" id="retry">처음부터 다시</button>' + chLink +
      "</div></div>" + review;
    var rw = document.getElementById("retry-wrong");
    if (rw) { var w = wrong.slice(); rw.addEventListener("click", function () { start(current, w); }); }
    document.getElementById("retry").addEventListener("click", function () { start(current); });
  }

  var initial = "all";
  try {
    var p = new URLSearchParams(location.search).get("ch");
    if (p && (CH.some(function (c) { return c.id === p; }) || /^lv\d$/.test(p))) initial = p;
  } catch (e) { /* 무시 */ }
  start(initial);
})();
