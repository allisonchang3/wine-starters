/* 용어 사전: 검색 + 분류 필터 */
(function () {
  "use strict";
  var TERMS = window.WINE_TERMS || [];
  var CATS = window.WINE_TERM_CATS || {};
  var input = document.getElementById("q");
  var list = document.getElementById("terms");
  var count = document.getElementById("count");
  var filters = document.getElementById("filters");
  var cat = "all";

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function norm(s) { return String(s || "").toLowerCase().replace(/\s+/g, ""); }
  function highlight(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    // 띄어쓰기 무시하고 맞춘 경우는 강조하지 않고, 그대로 포함된 경우만 강조
    var i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return safe;
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }

  filters.innerHTML = Object.keys(CATS).map(function (k) {
    return '<button type="button" data-cat="' + k + '"' + (k === "all" ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + ">" + CATS[k] + "</button>";
  }).join("");
  filters.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    cat = b.getAttribute("data-cat");
    filters.querySelectorAll("button").forEach(function (x) {
      var on = x === b;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", on ? "true" : "false");
    });
    render();
  });

  // 중급·심화 용어에는 레벨 표시 (데이터에 lv: 2 또는 3)
  function lvBadge(t) {
    if (!t.lv || t.lv < 2) return "";
    var L = (window.WINE_LEVELS || []).filter(function (x) { return x.id === t.lv; })[0];
    return L ? '<span class="lv-badge lv' + L.id + '">' + L.name + "</span>" : "";
  }

  function render() {
    var raw = input.value.trim();
    var q = norm(raw);
    var shown = TERMS.filter(function (t) {
      if (cat !== "all" && t.cat !== cat) return false;
      if (!q) return true;
      return norm(t.t + t.o + (t.alias || "") + t.d + t.ex).indexOf(q) > -1;
    });
    // 제목에 직접 맞는 것을 위로
    if (q) {
      shown.sort(function (a, b) {
        var A = norm(a.t + a.o + a.alias).indexOf(q) > -1 ? 0 : 1;
        var B = norm(b.t + b.o + b.alias).indexOf(q) > -1 ? 0 : 1;
        return A - B;
      });
    }
    count.textContent = raw ? "'" + raw + "' 검색 결과 " + shown.length + "개" : "용어 " + shown.length + "개";
    if (!shown.length) {
      list.innerHTML = '<div class="empty" style="grid-column:1/-1">찾는 단어가 없어요. 다른 말로 검색해 보거나, 아래 팁을 참고하세요.</div>';
      return;
    }
    list.innerHTML = shown.map(function (t) {
      return '<article class="term">' +
        '<div class="t-head"><h3>' + highlight(t.t, raw) + '</h3><span class="orig">' + esc(t.o) + '</span><span class="cat">' + esc(CATS[t.cat]) + "</span>" + lvBadge(t) + "</div>" +
        "<p>" + highlight(t.d, raw) + "</p>" +
        '<div class="ex">💬 ' + esc(t.ex) + "</div></article>";
    }).join("");
  }

  input.addEventListener("input", render);

  // 주소에 ?q=단어 가 있으면 바로 검색
  try {
    var p = new URLSearchParams(location.search).get("q");
    if (p) input.value = p;
  } catch (e) { /* 무시 */ }
  render();
})();
