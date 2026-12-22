/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  function up(x) { return Math.ceil(x - 1e-7); }
  var NG = "数字を入れてください。";
  KTOOL("bousou", {
    fields: [
      { id: "w", label: "敷く場所の幅 (m)", value: 3 },
      { id: "l", label: "奥行き (m)", value: 5 },
      { id: "s", label: "シートの幅 (m)", value: 1 },
      { id: "o", label: "重ね幅 (cm)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.w, 0.1, 100) || !ok(v.l, 0.1, 100) || !ok(v.s, 0.3, 5) || !ok(v.o, 0, 25)) return NG;
      var o = v.o / 100, n = v.w <= v.s ? 1 : up((v.w - o) / (v.s - o));
      return n + "列で、シートは合計約" + r(n * v.l, 1) + "m必要です(端の折り込み分は別)。";
    },
    tests: [
      [{ "w": 3, "l": 5, "s": 1, "o": 10 }, "4列で、シートは合計約20m"],
      [{ "w": 3, "l": 5, "s": 2, "o": 10 }, "2列で、シートは合計約10m"],
      [{ "w": 0.8, "l": 4, "s": 1, "o": 10 }, "1列で、シートは合計約4m"]
    ]
  });
  KTOOL("pin", {
    fields: [
      { id: "a", label: "敷く面積 (m²)", value: 10 },
      { id: "n", label: "1m²あたりの本数 (砂利下1〜2、表に出す平面3、斜面5)", value: 2 }
    ],
    run: function (v) {
      if (!ok(v.a, 0.1, 1000) || !ok(v.n, 0.5, 10)) return NG;
      return "固定ピンは約" + up(v.a * v.n) + "本です。";
    },
    tests: [
      [{ "a": 10, "n": 2 }, "約20本"],
      [{ "a": 15, "n": 3 }, "約45本"],
      [{ "a": 7.5, "n": 5 }, "約38本"]
    ]
  });
  KTOOL("jari", {
    fields: [
      { id: "a", label: "敷く面積 (m²)", value: 10 },
      { id: "t", label: "厚さ (cm)", value: 3 },
      { id: "k", label: "1袋の重さ (kg)", value: 20 },
      { id: "d", label: "1Lあたりの重さ (kg、目安1.5)", value: 1.5 }
    ],
    run: function (v) {
      if (!ok(v.a, 0.1, 1000) || !ok(v.t, 0.5, 20) || !ok(v.k, 1, 1000) || !ok(v.d, 0.5, 3)) return NG;
      var l = v.a * v.t * 10, kg = l * v.d;
      return "体積は約" + r(l, 1) + "L、重さの目安は約" + r(kg, 0) + "kgで、" + up(kg / v.k) + "袋です。";
    },
    tests: [
      [{ "a": 10, "t": 3, "k": 20, "d": 1.5 }, "約300L、重さの目安は約450kgで、23袋"],
      [{ "a": 3, "t": 4, "k": 20, "d": 1.5 }, "約120L、重さの目安は約180kgで、9袋"],
      [{ "a": 1, "t": 1, "k": 15, "d": 1.5 }, "約10L、重さの目安は約15kgで、1袋"]
    ]
  });
  KTOOL("turf", {
    fields: [
      { id: "w", label: "敷く場所の幅 (m)", value: 3 },
      { id: "l", label: "奥行き (m、毛の向きの方向)", value: 4 },
      { id: "s", label: "ロールの幅 (m)", value: 1 },
      { id: "r", label: "ロール1本の長さ (m)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.w, 0.1, 100) || !ok(v.l, 0.1, 100) || !ok(v.s, 0.3, 5) || !ok(v.r, 0.5, 100)) return NG;
      var n = up(v.w / v.s), per = Math.floor(v.r / v.l + 1e-7);
      if (per < 1) return n + "列です。1本の長さが奥行きより短いので、継ぎ足しが必要です(合計約" + r(n * v.l, 1) + "m)。";
      return n + "列、1本から" + per + "列とれるので、" + up(n / per) + "本です。";
    },
    tests: [
      [{ "w": 3, "l": 4, "s": 1, "r": 10 }, "3列、1本から2列とれるので、2本"],
      [{ "w": 4, "l": 5, "s": 2, "r": 5 }, "2列、1本から1列とれるので、2本"],
      [{ "w": 2, "l": 6, "s": 1, "r": 5 }, "継ぎ足しが必要です(合計約12m)"]
    ]
  });
  KTOOL("medo", {
    fields: [
      { id: "a", label: "芝の面積 (m²)", value: 10 },
      { id: "t", label: "まく厚さ (mm)", value: 5 },
      { id: "b", label: "1袋の容量 (L)", value: 14 }
    ],
    run: function (v) {
      if (!ok(v.a, 0.1, 1000) || !ok(v.t, 1, 30) || !ok(v.b, 1, 100)) return NG;
      var l = v.a * v.t;
      return "目土は約" + r(l, 1) + "Lで、" + up(l / v.b) + "袋です。";
    },
    tests: [
      [{ "a": 10, "t": 5, "b": 14 }, "約50Lで、4袋"],
      [{ "a": 20, "t": 3, "b": 14 }, "約60Lで、5袋"],
      [{ "a": 5, "t": 5, "b": 25 }, "約25Lで、1袋"]
    ]
  });
  KTOOL("hose", {
    fields: [
      { id: "p", label: "蛇口から一番遠い所までの通り道 (m)", value: 7 },
      { id: "h", label: "高さの差 (m)", value: 1 },
      { id: "e", label: "余裕 (m)", value: 2 }
    ],
    run: function (v) {
      if (!ok(v.p, 0.5, 100) || !ok(v.h, 0, 30) || !ok(v.e, 0, 20)) return NG;
      return "必要な長さは約" + up(v.p + v.h + v.e) + "m以上です。";
    },
    tests: [
      [{ "p": 7, "h": 1, "e": 2 }, "約10m以上"],
      [{ "p": 12.5, "h": 0, "e": 2 }, "約15m以上"],
      [{ "p": 15, "h": 3, "e": 2 }, "約20m以上"]
    ]
  });
})();
