/* 맛 표현 도우미: 고른 항목을 자연스러운 한국어 문장으로 */
(function () {
  "use strict";

  // 향 (모두 '향'으로 끝나서 조사 '이/과'가 일정해요)
  var AROMAS = {
    red: [
      { k: "redfruit", label: "빨간 과일 (체리·딸기)", say: "체리나 딸기 같은 빨간 과일 향", short: "빨간 과일 향" },
      { k: "blackfruit", label: "검은 과일 (블랙베리·자두)", say: "블랙베리랑 자두 같은 검은 과일 향", short: "검은 과일 향" },
      { k: "jam", label: "잼처럼 진한 과일", say: "잼처럼 진하게 졸인 과일 향", short: "진한 과일 향" },
      { k: "flower", label: "꽃 (제비꽃·장미)", say: "제비꽃 같은 은은한 꽃 향", short: "꽃 향" },
      { k: "spice", label: "후추·향신료", say: "후추 같은 스파이시한 향", short: "스파이시한 향" },
      { k: "oak", label: "바닐라·오크", say: "바닐라랑 오크 향", short: "바닐라 향" },
      { k: "earth", label: "흙·버섯", say: "흙이나 버섯 같은 얼씨한 향", short: "얼씨한 향" },
      { k: "leather", label: "가죽·담배", say: "가죽이나 담배 같은 숙성된 향", short: "숙성 향" },
      { k: "herb", label: "허브·피망", say: "피망이나 허브 같은 풋풋한 향", short: "허브 향" }
    ],
    white: [
      { k: "citrus", label: "레몬·라임", say: "레몬이나 라임 같은 상큼한 시트러스 향", short: "시트러스 향" },
      { k: "apple", label: "사과·배", say: "풋사과나 배 같은 산뜻한 과일 향", short: "사과 향" },
      { k: "peach", label: "복숭아·살구", say: "잘 익은 복숭아나 살구 향", short: "복숭아 향" },
      { k: "tropical", label: "열대과일", say: "파인애플이나 망고 같은 열대과일 향", short: "열대과일 향" },
      { k: "flower", label: "흰 꽃", say: "하얀 꽃 같은 화사한 향", short: "꽃 향" },
      { k: "grass", label: "풀·허브", say: "막 깎은 풀 같은 싱그러운 향", short: "풀 향" },
      { k: "butter", label: "버터·바닐라", say: "버터랑 바닐라 같은 고소한 향", short: "고소한 버터 향" },
      { k: "mineral", label: "젖은 돌 (미네랄)", say: "젖은 돌 같은 미네랄 향", short: "미네랄 향" },
      { k: "honey", label: "꿀", say: "은은한 꿀 향", short: "꿀 향" }
    ],
    rose: [
      { k: "strawberry", label: "딸기", say: "상큼한 딸기 향", short: "딸기 향" },
      { k: "watermelon", label: "수박", say: "시원한 수박 같은 향", short: "수박 향" },
      { k: "grapefruit", label: "자몽", say: "쌉싸름한 자몽 향", short: "자몽 향" },
      { k: "cherry", label: "체리", say: "새콤한 체리 향", short: "체리 향" },
      { k: "flower", label: "장미·꽃", say: "장미 같은 은은한 꽃 향", short: "꽃 향" },
      { k: "herb", label: "허브", say: "가벼운 허브 향", short: "허브 향" }
    ],
    sparkling: [
      { k: "citrus", label: "레몬·사과", say: "레몬이랑 청사과 같은 상큼한 향", short: "상큼한 과일 향" },
      { k: "bread", label: "빵·브리오슈", say: "갓 구운 빵 같은 고소한 향", short: "빵 향" },
      { k: "nut", label: "견과류", say: "아몬드 같은 견과류 향", short: "견과류 향" },
      { k: "peach", label: "복숭아·배", say: "복숭아나 배 같은 부드러운 과일 향", short: "복숭아 향" },
      { k: "flower", label: "흰 꽃", say: "하얀 꽃 같은 화사한 향", short: "꽃 향" },
      { k: "honey", label: "꿀", say: "은은한 꿀 향", short: "꿀 향" }
    ]
  };

  var Q = [
    { id: "type", title: "어떤 와인인가요?", hint: "색을 보고 골라주세요.", opts: [["red", "레드"], ["white", "화이트"], ["rose", "로제"], ["sparkling", "스파클링"]] },
    { id: "aroma", title: "어떤 향이 느껴지나요?", hint: "잔을 돌리고 코를 대보세요. 최대 3개, 먼저 고른 것이 주인공이에요.", multi: 3 },
    { id: "sweet", title: "단맛은 어때요?", hint: "혀끝에서 느껴지는 단맛이에요.", opts: [["dry", "거의 안 달아요"], ["off", "살짝 달아요"], ["sweet", "꽤 달콤해요"]] },
    { id: "acid", title: "신맛(산미)은요?", hint: "삼킨 뒤 침이 고이면 산미가 높은 거예요.", opts: [["low", "부드러워요"], ["mid", "적당해요"], ["high", "상큼·쨍해요"]] },
    { id: "texture", title: "", hint: "", opts: [] }, // 종류에 따라 바뀜 (타닌 / 기포)
    { id: "body", title: "무게감(바디)은요?", hint: "물처럼 가벼운지, 우유처럼 묵직한지.", opts: [["light", "가벼워요"], ["medium", "중간이에요"], ["full", "묵직해요"]] },
    { id: "finish", title: "삼킨 뒤 여운은요?", hint: "맛과 향이 얼마나 오래 남는지.", opts: [["short", "깔끔하게 끝나요"], ["mid", "적당히 남아요"], ["long", "길게 남아요"]] },
    { id: "overall", title: "전체적으로 어때요?", hint: "솔직한 느낌을 골라주세요.", opts: [["love", "정말 맛있어요"], ["easy", "편하게 마시기 좋아요"], ["food", "음식이랑 먹고 싶어요"], ["notmine", "제 취향은 아니에요"]] }
  ];
  var TEXTURE = {
    red: { title: "떫은맛(타닌)은요?", hint: "잇몸과 혀가 마르는 듯한 느낌이에요.", opts: [["soft", "부드러워요"], ["mid", "적당해요"], ["firm", "힘 있고 떫어요"]] },
    sparkling: { title: "기포는 어때요?", hint: "입안에서 톡톡 터지는 느낌이에요.", opts: [["fine", "섬세하고 부드러워요"], ["lively", "활기차게 톡톡 튀어요"]] }
  };

  var state = { aroma: [] };
  var box = document.getElementById("questions");
  var longEl = document.getElementById("say-long");
  var shortWrap = document.getElementById("say-short-wrap");
  var shortEl = document.getElementById("say-short");
  var askWrap = document.getElementById("say-ask-wrap");
  var askEl = document.getElementById("say-ask");

  function optsFor(q) {
    if (q.id === "aroma") {
      return (AROMAS[state.type] || []).map(function (a) { return [a.k, a.label]; });
    }
    if (q.id === "texture") return (TEXTURE[state.type] || {}).opts || [];
    return q.opts;
  }

  function renderQuestions() {
    var n = 0;
    box.innerHTML = Q.map(function (q) {
      var title = q.title, hint = q.hint;
      if (q.id === "texture") {
        var t = TEXTURE[state.type];
        if (!t) return "";
        title = t.title; hint = t.hint;
      }
      n++;
      var disabled = q.id !== "type" && !state.type;
      var opts = optsFor(q);
      var buttons = opts.length ? opts.map(function (o) {
        var on = q.multi ? state.aroma.indexOf(o[0]) > -1 : state[q.id] === o[0];
        var order = q.multi && on ? " (" + (state.aroma.indexOf(o[0]) + 1) + ")" : "";
        return '<button type="button" class="opt" data-q="' + q.id + '" data-v="' + o[0] + '" aria-pressed="' + (on ? "true" : "false") + '">' + o[1] + order + "</button>";
      }).join("") : '<span class="small muted">먼저 와인 종류를 골라주세요.</span>';
      return '<div class="q-block' + (disabled ? " disabled" : "") + '"><h3><span class="n">' + n + "</span>" + title + '</h3><p class="hint">' + hint + '</p><div class="opts">' + buttons + "</div></div>";
    }).join("");
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest(".opt");
    if (!b) return;
    var q = b.getAttribute("data-q"), v = b.getAttribute("data-v");
    if (q === "aroma") {
      var i = state.aroma.indexOf(v);
      if (i > -1) state.aroma.splice(i, 1);
      else if (state.aroma.length < 3) state.aroma.push(v);
    } else if (q === "type") {
      if (state.type !== v) { state = { type: v, aroma: [] }; }
    } else {
      state[q] = state[q] === v ? undefined : v; // 한 번 더 누르면 선택 해제
    }
    renderQuestions();
    renderOutput();
  });

  function aromaObj(k) {
    return (AROMAS[state.type] || []).filter(function (a) { return a.k === k; })[0];
  }

  function build() {
    var t = state.type;
    if (!t) return null;
    var parts = [];
    var ar = state.aroma.map(aromaObj).filter(Boolean);

    // 1) 향
    if (ar.length === 1) parts.push(ar[0].say + "이 먼저 올라오네요.");
    else if (ar.length === 2) parts.push(ar[0].say + "이 먼저 올라오고, " + ar[1].say + "도 은은하게 느껴져요.");
    else if (ar.length === 3) parts.push(ar[0].say + "이 먼저 올라오고, " + ar[1].say + "과 " + ar[2].say + "도 은은하게 느껴져요.");

    // 2) 단맛 + 산미
    var SW = { dry: "맛은 드라이해서 깔끔하고", off: "살짝 단맛이 있어서 부드럽고", sweet: "달콤해서 디저트처럼 즐기기 좋고" };
    var SW_END = { dry: "맛은 드라이해서 깔끔해요.", off: "살짝 단맛이 있어서 부드러워요.", sweet: "달콤해서 디저트처럼 즐기기 좋아요." };
    var AC = { low: "산미는 부드러운 편이에요.", mid: "산미가 적당해서 균형이 좋아요.", high: "산미가 상큼해서 입안에 침이 고이네요." };
    if (state.sweet && state.acid) parts.push(SW[state.sweet] + ", " + AC[state.acid]);
    else if (state.sweet) parts.push(SW_END[state.sweet]);
    else if (state.acid) parts.push(AC[state.acid]);

    // 3) 타닌/기포 + 바디
    var TX = { soft: "타닌이 실키하게 부드럽고", mid: "타닌은 적당히 느껴지고", firm: "타닌이 힘 있게 잡혀 있고", fine: "기포가 섬세하게 올라오고", lively: "기포가 활기차게 톡톡 터지고" };
    var TX_END = { soft: "타닌이 실키하게 부드러워요.", mid: "타닌은 적당히 느껴져요.", firm: "타닌이 힘 있게 잡혀 있어요.", fine: "기포가 섬세하게 올라와요.", lively: "기포가 활기차게 톡톡 터져요." };
    var BD = { light: "가볍게 술술 넘어가요.", medium: "바디감은 중간 정도예요.", full: "입안을 묵직하게 채워 줘요." };
    var BD_ALONE = { light: "바디는 가벼운 편이라 술술 넘어가요.", medium: "바디감은 중간 정도로 적당해요.", full: "바디가 묵직해서 입안을 꽉 채워 줘요." };
    var tx = TEXTURE[t] ? state.texture : undefined;
    if (tx && state.body) parts.push(TX[tx] + ", " + BD[state.body]);
    else if (tx) parts.push(TX_END[tx]);
    else if (state.body) parts.push(BD_ALONE[state.body]);

    // 4) 여운
    var FN = { short: "끝맛은 깔끔하게 떨어지고요.", mid: "여운도 적당히 남아요.", long: "삼키고 나서도 여운이 꽤 길게 남네요." };
    if (state.finish) parts.push(FN[state.finish]);

    // 5) 전체
    var food = t === "red" ? (state.body === "light" ? "버섯 요리나 연어랑" : "고기랑")
      : t === "white" ? (state.aroma.indexOf("butter") > -1 ? "크림 파스타나 치킨이랑" : "해산물이랑")
      : t === "rose" ? "샐러드나 가벼운 안주랑" : "튀김이랑";
    if (state.sweet === "sweet") food = "디저트랑";
    var OV = {
      love: "전체적으로 균형이 좋아서 정말 맛있어요!",
      easy: "부담 없이 편하게 마시기 좋은 와인 같아요.",
      food: food + " 같이 먹으면 정말 잘 어울릴 것 같아요.",
      notmine: "제 취향과는 조금 다르지만, 개성이 확실해서 기억에 남을 것 같아요."
    };
    if (state.overall) parts.push(OV[state.overall]);

    // 짧은 한마디
    var hl;
    if (state.acid === "high") hl = "산미가 상큼하네요";
    else if (tx === "soft") hl = "타닌이 정말 부드럽네요";
    else if (tx === "lively") hl = "기포가 경쾌하네요";
    else if (state.body === "full") hl = "묵직한 바디감이 좋네요";
    else if (state.finish === "long") hl = "여운이 길게 남네요";
    else if (state.body === "light") hl = "가볍게 마시기 좋네요";
    else hl = "밸런스가 좋네요";
    var short = ar.length ? ar[0].short + "이 매력적이고, " + hl + "!" : hl.replace(/네요$/, "네요") + "!";

    // 이어가는 질문
    var ask;
    if (state.aroma.indexOf("oak") > -1 || state.aroma.indexOf("butter") > -1) ask = "혹시 이 와인은 오크통에서 숙성한 건가요?";
    else if (state.aroma.indexOf("leather") > -1 || state.aroma.indexOf("earth") > -1) ask = "숙성이 좀 된 와인 같은데, 빈티지가 몇 년이에요?";
    else if (state.aroma.indexOf("bread") > -1) ask = "빵 향이 나는 걸 보니 샴페인 방식으로 만든 건가요?";
    else if (state.overall === "food") ask = "이 와인은 어떤 음식이랑 드셔보셨어요?";
    else if (state.overall === "notmine") ask = "이 와인은 어떤 점이 좋으세요? 저도 그 부분을 다시 느껴보고 싶어요.";
    else ask = "이 와인은 어떤 품종이에요? 어디서 사셨어요?";

    return { long: parts.join(" "), short: short, ask: ask, count: parts.length };
  }

  function renderOutput() {
    var r = build();
    if (!r || r.count === 0) {
      longEl.innerHTML = '<span class="placeholder">' + (state.type ? "향이나 맛을 하나씩 골라보세요. 고를 때마다 문장이 이어져요." : "먼저 와인 종류를 골라주세요. 고를 때마다 문장이 완성돼요.") + "</span>";
      shortWrap.hidden = true; askWrap.hidden = true;
      return;
    }
    longEl.textContent = r.long;
    shortEl.textContent = r.short;
    askEl.textContent = r.ask;
    shortWrap.hidden = false; askWrap.hidden = false;
  }

  document.getElementById("reset").addEventListener("click", function () {
    state = { aroma: [] };
    renderQuestions(); renderOutput();
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  var copyBtn = document.getElementById("copy");
  copyBtn.addEventListener("click", function () {
    var r = build();
    if (!r || !r.count) return;
    var text = r.long + "\n\n" + r.short;
    function done() { copyBtn.textContent = "복사됐어요 ✓"; setTimeout(function () { copyBtn.textContent = "문장 복사"; }, 1600); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* 무시 */ }
      document.body.removeChild(ta);
    }
  });

  renderQuestions();
  renderOutput();
})();
