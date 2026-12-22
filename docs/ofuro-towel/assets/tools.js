/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。";
  KTOOL("yuryo", {
    fields: [
      { id: "a", label: "内側の長さ (cm)", value: 110 },
      { id: "b", label: "内側の幅 (cm)", value: 60 },
      { id: "c", label: "湯の深さ (cm)", value: 35 }
    ],
    run: function (v) {
      if (!ok(v.a, 30, 250) || !ok(v.b, 20, 150) || !ok(v.c, 5, 80)) return NG;
      return "箱として計算した湯の量は約" + r(v.a * v.b * v.c / 1000, 0) + "Lです。丸い浴槽はこれより少なくなります。";
    },
    tests: [
      [{ "a": 110, "b": 60, "c": 35 }, "約231L"],
      [{ "a": 100, "b": 60, "c": 30 }, "約180L"],
      [{ "a": 120, "b": 70, "c": 40 }, "約336L"]
    ]
  });
  KTOOL("jikan", {
    fields: [
      { id: "v", label: "ためたい湯の量 (L)", value: 180 },
      { id: "q", label: "1分間の流量 (L)", value: 15 }
    ],
    run: function (v) {
      if (!ok(v.v, 10, 1000) || !ok(v.q, 1, 60)) return NG;
      return "たまるまで約" + r(v.v / v.q, 1) + "分です。";
    },
    tests: [
      [{ "v": 180, "q": 15 }, "約12分"],
      [{ "v": 200, "q": 12 }, "約16.7分"],
      [{ "v": 180, "q": 20 }, "約9分"]
    ]
  });
  KTOOL("shower", {
    fields: [
      { id: "q", label: "1分間の流量 (L)", value: 12 },
      { id: "m", label: "1人が流す分数", value: 5 },
      { id: "n", label: "人数", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.q, 1, 40) || !ok(v.m, 0.5, 120) || !ok(v.n, 1, 20)) return NG;
      var x = v.q * v.m * v.n;
      return "使う水は約" + r(x, 0) + "Lで、180Lの浴槽の約" + r(x / 180, 1) + "杯分です。";
    },
    tests: [
      [{ "q": 12, "m": 5, "n": 1 }, "約60Lで、180Lの浴槽の約0.3杯分"],
      [{ "q": 12, "m": 18, "n": 1 }, "約216Lで、180Lの浴槽の約1.2杯分"],
      [{ "q": 10, "m": 6, "n": 4 }, "約240Lで、180Lの浴槽の約1.3杯分"]
    ]
  });
  KTOOL("nedan", {
    fields: [
      { id: "v", label: "水の量 (L)", value: 180 },
      { id: "p", label: "1立方メートルの単価 (円)", value: 262.02 },
      { id: "d", label: "使う日数", value: 30 }
    ],
    run: function (v) {
      if (!ok(v.v, 1, 2000) || !ok(v.p, 1, 2000) || !ok(v.d, 1, 366)) return NG;
      var one = v.v / 1000 * v.p;
      return "1回の水道代は約" + r(one, 1) + "円、" + r(v.d, 0) + "日で約" + r(one * v.d, 0) + "円です(基本料金を除く)。";
    },
    tests: [
      [{ "v": 180, "p": 262.02, "d": 30 }, "約47.2円、30日で約1415円"],
      [{ "v": 200, "p": 240, "d": 30 }, "約48円、30日で約1440円"],
      [{ "v": 90, "p": 262.02, "d": 365 }, "約23.6円、365日で約8607円"]
    ]
  });
  KTOOL("netsu", {
    fields: [
      { id: "v", label: "沸かす水の量 (L)", value: 180 },
      { id: "a", label: "もとの水の温度 (℃)", value: 20 },
      { id: "b", label: "お湯の温度 (℃)", value: 40 },
      { id: "e", label: "給湯の熱効率 (%)", value: 91.7 },
      { id: "p", label: "ガスの単価 (円/㎥)", value: 161.55 },
      { id: "h", label: "ガスの熱量 (MJ/㎥)", value: 45 }
    ],
    run: function (v) {
      if (!ok(v.v, 1, 2000) || !ok(v.a, 0, 60) || !ok(v.b, 1, 80) || v.b <= v.a || !ok(v.e, 30, 100) || !ok(v.p, 1, 2000) || !ok(v.h, 20, 130)) return NG;
      var mj = v.v * (v.b - v.a) * 4.186 / 1000, m3 = mj / (v.e / 100) / v.h;
      return "熱量は約" + r(mj, 1) + "MJ、ガスは約" + r(m3, 2) + "㎥で約" + r(m3 * v.p, 0) + "円です。";
    },
    tests: [
      [{ "v": 180, "a": 20, "b": 40, "e": 91.7, "p": 161.55, "h": 45 }, "約15.1MJ、ガスは約0.37㎥で約59円"],
      [{ "v": 180, "a": 10, "b": 40, "e": 91.7, "p": 161.55, "h": 45 }, "約22.6MJ、ガスは約0.55㎥で約88円"],
      [{ "v": 200, "a": 15, "b": 40, "e": 80, "p": 161.55, "h": 45 }, "約20.9MJ、ガスは約0.58㎥で約94円"]
    ]
  });
  KTOOL("momme", {
    fields: [
      { id: "m", label: "12枚分の匁の数", value: 200 }
    ],
    run: function (v) {
      if (!ok(v.m, 20, 3000)) return NG;
      return "1枚の重さは約" + r(v.m * 3.75 / 12, 1) + "g、12枚で約" + r(v.m * 3.75, 0) + "gです。";
    },
    tests: [
      [{ "m": 200 }, "約62.5g、12枚で約750g"],
      [{ "m": 240 }, "約75g、12枚で約900g"],
      [{ "m": 1000 }, "約312.5g、12枚で約3750g"]
    ]
  });
  KTOOL("gsm", {
    fields: [
      { id: "g", label: "1枚の重さ (g)", value: 120 },
      { id: "a", label: "幅 (cm)", value: 34 },
      { id: "b", label: "長さ (cm)", value: 80 }
    ],
    run: function (v) {
      if (!ok(v.g, 5, 5000) || !ok(v.a, 5, 300) || !ok(v.b, 5, 300)) return NG;
      return "約" + r(v.g / (v.a * v.b / 10000), 0) + "g/㎡です。";
    },
    tests: [
      [{ "g": 120, "a": 34, "b": 80 }, "約441g/㎡"],
      [{ "g": 80, "a": 34, "b": 85 }, "約277g/㎡"],
      [{ "g": 500, "a": 70, "b": 135 }, "約529g/㎡"]
    ]
  });
  KTOOL("maisu", {
    fields: [
      { id: "n", label: "家族の人数", value: 4 },
      { id: "k", label: "1人が1日に使う枚数", value: 1 },
      { id: "s", label: "洗濯する間隔 (日)", value: 1 },
      { id: "d", label: "乾くまでの日数", value: 1 },
      { id: "y", label: "予備の枚数", value: 2 }
    ],
    run: function (v) {
      if (!ok(v.n, 1, 20) || !ok(v.k, 0.1, 10) || !ok(v.s, 1, 14) || !ok(v.d, 0, 7) || !ok(v.y, 0, 50)) return NG;
      return "目安は" + r(Math.ceil(v.n * v.k * (v.s + v.d) - 1e-9) + v.y, 0) + "枚です。";
    },
    tests: [
      [{ "n": 4, "k": 1, "s": 1, "d": 1, "y": 2 }, "10枚"],
      [{ "n": 4, "k": 1, "s": 2, "d": 1, "y": 2 }, "14枚"],
      [{ "n": 3, "k": 1, "s": 1, "d": 1, "y": 0 }, "6枚"]
    ]
  });
})();
