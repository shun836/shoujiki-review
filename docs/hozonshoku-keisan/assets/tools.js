/* 計算の式は rules.py でも別に解き直す。tests は JSON の書き方にそろえる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を範囲の中で入れてください。";
  KTOOL("miso", {
    fields: [
      { id: "d", label: "乾いた大豆 (kg)", value: 1 },
      { id: "k", label: "こうじ歩合 (割)", value: 10 },
      { id: "p", label: "塩分 (%)", value: 12 },
      { id: "w", label: "足す煮汁・種水 (kg)", value: 0.2 }
    ],
    run: function (v) {
      if (!ok(v.d, 0.1, 20) || !ok(v.k, 3, 30) || !ok(v.p, 5, 20) || !ok(v.w, 0, 10)) return NG;
      var koji = v.d * v.k / 10, rest = v.d * 2.5 + koji + v.w, salt = rest * v.p / (100 - v.p), all = rest + salt;
      return "こうじ約" + r(koji, 2) + "kg、塩約" + r(salt * 1000, 0) + "g、出来上がり約" + r(all, 1) + "kg、容器は約" + r(all * 1.5, 1) + "Lが目安です。";
    },
    tests: [
      [{ "d": 1, "k": 10, "p": 12, "w": 0.2 }, "塩約505g、出来上がり約4.2kg"],
      [{ "d": 0.5, "k": 10, "p": 12, "w": 0.1 }, "こうじ約0.5kg、塩約252g"],
      [{ "d": 1, "k": 12, "p": 13, "w": 0.2 }, "出来上がり約4.5kg"]
    ]
  });
  KTOOL("shio", {
    fields: [
      { id: "g", label: "材料の重さ (g)", value: 500 },
      { id: "p", label: "塩の割合 (%)", value: 3 }
    ],
    run: function (v) {
      if (!ok(v.g, 1, 100000) || !ok(v.p, 0.5, 30)) return NG;
      return "塩は約" + r(v.g * v.p / 100, 1) + "gです。";
    },
    tests: [
      [{ "g": 500, "p": 3 }, "塩は約15g"],
      [{ "g": 2000, "p": 4 }, "塩は約80g"],
      [{ "g": 600, "p": 2.5 }, "塩は約15g"]
    ]
  });
  KTOOL("ume", {
    fields: [
      { id: "u", label: "梅の重さ (kg)", value: 1 },
      { id: "p", label: "塩の割合 (%)", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.u, 0.1, 30) || !ok(v.p, 5, 30)) return NG;
      return "塩は約" + r(v.u * v.p * 10, 0) + "g、重しは約" + r(v.u, 1) + "〜" + r(v.u * 2, 1) + "kg、容器は約" + r(v.u * 5, 1) + "Lが目安です。" + (v.p < 15 ? "15%を下回るのでカビが出やすくなります。" : "");
    },
    tests: [
      [{ "u": 1, "p": 20 }, "塩は約200g、重しは約1〜2kg、容器は約5Lが目安"],
      [{ "u": 2, "p": 18 }, "塩は約360g"],
      [{ "u": 1, "p": 10 }, "カビが出やすく"]
    ]
  });
  KTOOL("shiomizu", {
    fields: [
      { id: "w", label: "水の量 (mL)", value: 1000 },
      { id: "p", label: "塩水の濃度 (%)", value: 3 }
    ],
    run: function (v) {
      if (!ok(v.w, 10, 50000) || !ok(v.p, 0.5, 26)) return NG;
      return "塩は約" + r(v.w * v.p / (100 - v.p), 1) + "gです。";
    },
    tests: [
      [{ "w": 1000, "p": 3 }, "塩は約30.9g"],
      [{ "w": 1000, "p": 20 }, "塩は約250g"],
      [{ "w": 500, "p": 10 }, "塩は約55.6g"]
    ]
  });
  KTOOL("youseki", {
    fields: [
      { id: "s", label: "形", type: "select", options: [["maru", "丸い容器"], ["kaku", "角い容器"]], value: "maru" },
      { id: "a", label: "内側の直径、または横の長さ (cm)", value: 20 },
      { id: "b", label: "角の場合の奥行き (cm)", value: 20 },
      { id: "h", label: "内側の高さ (cm)", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.a, 1, 200) || !ok(v.b, 1, 200) || !ok(v.h, 1, 200)) return NG;
      var L = (v.s === "kaku" ? v.a * v.b : Math.PI * v.a * v.a / 4) * v.h / 1000;
      return "内側の容量は約" + r(L, 1) + "Lです。みそなら約" + r(L / 1.5, 1) + "kgまでが目安です。";
    },
    tests: [
      [{ "s": "maru", "a": 20, "b": 20, "h": 20 }, "約6.3L"],
      [{ "s": "kaku", "a": 30, "b": 20, "h": 15 }, "約9L"],
      [{ "s": "maru", "a": 24, "b": 1, "h": 22 }, "約10L"]
    ]
  });
  KTOOL("kawaki", {
    fields: [
      { id: "g", label: "干す前の重さ (g)", value: 1000 },
      { id: "a", label: "干す前の水分 (%)", value: 94.6 },
      { id: "b", label: "干した後の水分 (%)", value: 8.4 }
    ],
    run: function (v) {
      if (!ok(v.g, 1, 100000) || !ok(v.a, 1, 99) || !ok(v.b, 0, 98) || v.b >= v.a) return NG;
      var x = v.g * (100 - v.a) / (100 - v.b);
      return "干した後は約" + r(x, 0) + "g (干す前の約" + r(x / v.g * 100, 1) + "%) です。";
    },
    tests: [
      [{ "g": 1000, "a": 94.6, "b": 8.4 }, "約59g"],
      [{ "g": 1000, "a": 83.1, "b": 24 }, "約222g"],
      [{ "g": 500, "a": 90, "b": 10 }, "約56g"]
    ]
  });
})();
