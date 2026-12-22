/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-9) / p); }
  var NG = "数字を入れてください。";
  var CHA = { sencha: ["煎茶", 2, 100], gyokuro: ["玉露", 3, 50], houji: ["ほうじ茶・玄米茶", 2, 100], koucha: ["紅茶", 2.5, 155] };
  KTOOL("ninzu", {
    fields: [{ id: "n", label: "人数", value: 2 }, { id: "c", label: "1人の杯数", value: 1 }],
    run: function (v) {
      if (!ok(v.n, 1, 50) || !ok(v.c, 1, 5)) return NG;
      var cups = v.n * v.c;
      var t = { 1: [10, 12], 2: [20, 20], 3: [25, 30], 4: [35, 40] }[cups] || [cups * 9, cups * 10];
      var g = t[0] === t[1] ? t[0] + "g前後" : t[0] + "〜" + t[1] + "g";
      return cups + "杯分は、豆" + g + "、湯" + r(cups * 160, 0) + "mLが目安です(5杯以上の豆は当サイトの計算)。";
    },
    tests: [
      [{ "n": 2, "c": 1 }, "2杯分は、豆20g前後、湯320mL"],
      [{ "n": 4, "c": 1 }, "4杯分は、豆35〜40g、湯640mL"],
      [{ "n": 5, "c": 2 }, "10杯分は、豆90〜100g、湯1600mL"]
    ]
  });
  KTOOL("mame", {
    fields: [{ id: "g", label: "袋の量 (g)", value: 200 }, { id: "p", label: "1杯に使う量 (g)", value: 10 }, { id: "d", label: "1日の杯数", value: 2 }],
    run: function (v) {
      if (!ok(v.g, 1, 5000) || !ok(v.p, 3, 30) || !ok(v.d, 1, 20)) return NG;
      var cups = Math.floor(v.g / v.p + 1e-9);
      return "約" + cups + "杯分。1日" + v.d + "杯なら約" + r(cups / v.d, 1) + "日で使いきります。";
    },
    tests: [
      [{ "g": 200, "p": 10, "d": 2 }, "約20杯分。1日2杯なら約10日"],
      [{ "g": 200, "p": 12, "d": 1 }, "約16杯分。1日1杯なら約16日"],
      [{ "g": 100, "p": 10, "d": 4 }, "約10杯分。1日4杯なら約2.5日"]
    ]
  });
  KTOOL("mizudashi", {
    fields: [{ id: "w", label: "水の量 (mL)", value: 600 }],
    run: function (v) {
      if (!ok(v.w, 50, 5000)) return NG;
      return "豆は約" + r(v.w / 10, 1) + "g(豆10gに水100mLの割合)。";
    },
    tests: [
      [{ "w": 600 }, "豆は約60g"],
      [{ "w": 1000 }, "豆は約100g"],
      [{ "w": 250 }, "豆は約25g"]
    ]
  });
  KTOOL("chaba", {
    fields: [{ id: "k", label: "お茶の種類", type: "select", value: "sencha", options: [["sencha", "煎茶"], ["gyokuro", "玉露"], ["houji", "ほうじ茶・玄米茶"], ["koucha", "紅茶"]] }, { id: "n", label: "人数", value: 2 }],
    run: function (v) {
      if (!CHA[v.k] || !ok(v.n, 1, 30)) return NG;
      var c = CHA[v.k];
      return c[0] + v.n + "人分は、葉" + r(c[1] * v.n, 1) + "g、湯" + r(c[2] * v.n, 0) + "mLが目安です。";
    },
    tests: [
      [{ "k": "sencha", "n": 2 }, "煎茶2人分は、葉4g、湯200mL"],
      [{ "k": "gyokuro", "n": 2 }, "玉露2人分は、葉6g、湯100mL"],
      [{ "k": "houji", "n": 4 }, "ほうじ茶・玄米茶4人分は、葉8g、湯400mL"],
      [{ "k": "koucha", "n": 4 }, "紅茶4人分は、葉10g、湯620mL"]
    ]
  });
  KTOOL("mazeru", {
    fields: [{ id: "a", label: "熱い湯の量 (mL)", value: 160 }, { id: "ta", label: "熱い湯の温度 (℃)", value: 95 }, { id: "b", label: "混ぜる水の量 (mL)", value: 40 }, { id: "tb", label: "水の温度 (℃)", value: 20 }],
    run: function (v) {
      if (!ok(v.a, 1, 5000) || !ok(v.b, 0, 5000) || !ok(v.ta, 0, 100) || !ok(v.tb, 0, 100)) return NG;
      return "混ぜた後は約" + r((v.a * v.ta + v.b * v.tb) / (v.a + v.b), 0) + "℃(熱の逃げは考えない目安)。";
    },
    tests: [
      [{ "a": 160, "ta": 95, "b": 40, "tb": 20 }, "約80℃"],
      [{ "a": 100, "ta": 100, "b": 100, "tb": 20 }, "約60℃"],
      [{ "a": 150, "ta": 90, "b": 50, "tb": 10 }, "約70℃"]
    ]
  });
})();
