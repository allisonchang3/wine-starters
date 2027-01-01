/* 산지 지도: <div data-map="france"></div> 자리에 지도 + 산지 목록 + '위치 맞히기'를 그려요.
   데이터는 js/maps-data.js (WINE_MAPS) 에 있어요. */
(function () {
  var MAPS = window.WINE_MAPS;
  if (!MAPS) return;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function xy(m, lat, lon) {
    var b = m.bounds;
    return "left:" + ((lon - b[0]) / (b[1] - b[0]) * 100).toFixed(2) + "%;top:" + ((b[3] - lat) / (b[3] - b[2]) * 100).toFixed(2) + "%";
  }
  function ratio(m) {
    var b = m.bounds;
    var k = m.k != null ? m.k : Math.cos((b[2] + b[3]) / 2 * Math.PI / 180);
    return (b[1] - b[0]) * k / (b[3] - b[2]);
  }
  // 받침이 있으면 true (조사 고르기: 은/는, 이에요/예요)
  function batchim(word) {
    var c = word.charCodeAt(word.length - 1) - 0xac00;
    return c >= 0 && c <= 11171 && c % 28 !== 0;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function figure(id, m) {
    var world = m.type === "world";
    var h = '<figure class="map' + (world ? " map-world" : "") + '" style="--ar:' + ratio(m).toFixed(4) + '">';
    h += '<img src="images/maps/' + id + '.svg" alt="' + esc(m.alt) + '" width="1000" height="' + Math.round(1000 / ratio(m)) + '">';
    (m.notes || []).forEach(function (n) {
      h += '<span class="map-note ' + esc(n.cls || "") + '" style="' + xy(m, n.lat, n.lon) + '" aria-hidden="true">' + esc(n.n) + "</span>";
    });
    (m.cities || []).forEach(function (c) {
      h += '<span class="map-city pos-' + (c.pos || "r") + '" style="' + xy(m, c.lat, c.lon) + '" aria-hidden="true"><i></i><em>' + esc(c.n) + "</em></span>";
    });
    m.spots.forEach(function (s, i) {
      if (world) {
        h += '<span class="pin is-plain pos-' + (s.pos || "r") + '" style="' + xy(m, s.lat, s.lon) + '" aria-hidden="true"><span class="pin-dot"></span><span class="pin-label">' + esc(s.n) + "</span></span>";
      } else {
        h += '<button type="button" class="pin pos-' + (s.pos || "r") + '" data-i="' + i + '" style="' + xy(m, s.lat, s.lon) + '" aria-label="' + (i + 1) + "번 " + esc(s.n) + '">' +
          '<span class="pin-dot"><b>' + (i + 1) + '</b></span><span class="pin-label">' + esc(s.n) + "</span></button>";
      }
    });
    return h + "</figure>";
  }

  function legend(m) {
    var h = '<ol class="map-legend">';
    m.spots.forEach(function (s, i) {
      h += '<li data-i="' + i + '" tabindex="0"><span class="n">' + (i + 1) + "</span><div>" +
        '<p class="nm"><b>' + esc(s.n) + "</b> <small>" + esc(s.o) + "</small></p>" +
        '<p class="where">' + esc(s.hint) + "</p>" +
        '<p class="meta"><span>품종</span>' + esc(s.grapes) + " <span>와인</span>" + esc(s.wine) + "</p></div></li>";
    });
    return h + "</ol>";
  }

  function build(el) {
    var id = el.getAttribute("data-map");
    var m = MAPS[id];
    if (!m) return;
    if (m.type === "world") { el.innerHTML = figure(id, m); return; }

    el.classList.add("map-block");
    el.innerHTML =
      '<div class="map-col">' + figure(id, m) +
        '<p class="map-hint">번호를 누르면 설명이 표시돼요. 회색 점은 위치를 가늠할 도시예요.</p>' +
      "</div>" +
      '<div class="map-side">' +
        '<div class="map-tools">' +
          '<span class="map-count">산지 ' + m.spots.length + "곳</span>" +
          '<button type="button" class="btn btn-ghost btn-sm map-quiz-btn">위치 맞히기</button>' +
        "</div>" +
        '<div class="map-quiz" hidden aria-live="polite"></div>' +
        legend(m) +
      "</div>";

    var pins = el.querySelectorAll(".pin");
    var items = el.querySelectorAll(".map-legend li");
    var quizBox = el.querySelector(".map-quiz");
    var quizBtn = el.querySelector(".map-quiz-btn");
    var quiz = null;

    function mark(i, on) {
      if (pins[i]) pins[i].classList.toggle("is-on", on);
      if (items[i]) items[i].classList.toggle("is-on", on);
    }
    function select(i) {
      for (var k = 0; k < pins.length; k++) mark(k, k === i);
      if (items[i]) items[i].scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    Array.prototype.forEach.call(items, function (li) {
      var i = +li.getAttribute("data-i");
      li.addEventListener("mouseenter", function () { if (!quiz) mark(i, true); });
      li.addEventListener("mouseleave", function () { if (!quiz && !li.classList.contains("is-picked")) mark(i, false); });
      li.addEventListener("click", function () { for (var k = 0; k < pins.length; k++) { mark(k, k === i); items[k].classList.toggle("is-picked", k === i); } });
      li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); li.click(); } });
    });

    Array.prototype.forEach.call(pins, function (p) {
      var i = +p.getAttribute("data-i");
      p.addEventListener("mouseenter", function () { if (!quiz) mark(i, true); });
      p.addEventListener("mouseleave", function () { if (!quiz && !items[i].classList.contains("is-picked")) mark(i, false); });
      p.addEventListener("click", function () {
        if (quiz) return answer(i);
        for (var k = 0; k < items.length; k++) items[k].classList.toggle("is-picked", k === i);
        select(i);
      });
    });

    // ---------- 위치 맞히기 ----------
    function start() {
      quiz = { order: shuffle(m.spots.map(function (_, i) { return i; })), at: 0, first: 0, tried: false, busy: false };
      el.classList.add("is-quiz");
      for (var k = 0; k < pins.length; k++) { mark(k, false); pins[k].classList.remove("is-got", "is-wrong"); items[k].classList.remove("is-picked"); }
      quizBtn.textContent = "그만하기";
      quizBox.hidden = false;
      ask();
    }
    function stop() {
      quiz = null;
      el.classList.remove("is-quiz");
      for (var k = 0; k < pins.length; k++) pins[k].classList.remove("is-got", "is-wrong");
      quizBtn.textContent = "위치 맞히기";
      quizBox.hidden = true;
    }
    function ask() {
      var s = m.spots[quiz.order[quiz.at]];
      quiz.tried = false;
      quizBox.innerHTML = '<p class="q-step">' + (quiz.at + 1) + " / " + m.spots.length + "</p>" +
        '<p class="q-ask"><b>' + esc(s.n) + "</b>" + (batchim(s.n) ? "은" : "는") + " 어디일까요?</p>" +
        '<p class="q-msg">지도에서 점을 눌러 보세요.</p>';
    }
    function answer(i) {
      if (quiz.busy) return;
      var want = quiz.order[quiz.at];
      var msg = quizBox.querySelector(".q-msg");
      if (pins[i].classList.contains("is-got")) return;
      if (i === want) {
        if (!quiz.tried) quiz.first++;
        pins[i].classList.add("is-got");
        msg.className = "q-msg ok";
        msg.textContent = "정답이에요! " + m.spots[i].hint;
        quiz.busy = true;
        setTimeout(function () {
          if (!quiz) return;
          quiz.busy = false;
          quiz.at++;
          if (quiz.at < m.spots.length) ask(); else finish();
        }, 1600);
      } else {
        quiz.tried = true;
        pins[i].classList.add("is-wrong");
        msg.className = "q-msg no";
        msg.textContent = "거기는 '" + m.spots[i].n + "'" + (batchim(m.spots[i].n) ? "이에요" : "예요") + ". 다시 찾아보세요.";
        setTimeout(function () { pins[i].classList.remove("is-wrong"); }, 900);
      }
    }
    function finish() {
      var n = m.spots.length;
      quizBox.innerHTML = '<p class="q-ask"><b>' + n + "곳 중 " + quiz.first + "곳</b>을 한 번에 맞혔어요.</p>" +
        '<p class="q-msg">' + (quiz.first === n ? "완벽해요! 지도가 머릿속에 들어왔네요." : "헷갈린 곳은 목록의 위치 설명을 한 번 더 읽어 보세요.") + "</p>" +
        '<div class="btn-row"><button type="button" class="btn btn-primary btn-sm q-again">다시 하기</button> <button type="button" class="btn btn-ghost btn-sm q-end">목록 보기</button></div>';
      quizBox.querySelector(".q-again").addEventListener("click", start);
      quizBox.querySelector(".q-end").addEventListener("click", stop);
    }
    quizBtn.addEventListener("click", function () { if (quiz) stop(); else start(); });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-map]"), build);
})();
