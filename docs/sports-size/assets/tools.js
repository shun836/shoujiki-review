/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  var NG = "数字を入れてください。";
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p) / p); }
  KTOOL("atsu", {
    fields: [{ id: "k", label: "圧力(kgf/cm²)", type: "number", value: 0.8 }],
    run: function (v) {
      if (!ok(v.k, 0.01, 20)) return NG;
      var kpa = v.k * 98.0665;
      return v.k + "kgf/cm²は約" + r(kpa, 1) + "kPa、約" + r(kpa / 6.894757, 1) + "psi。";
    },
    tests: [
      [{ "k": 0.8 }, "0.8kgf/cm²は約78.5kPa、約11.4psi。"],
      [{ "k": 0.3 }, "0.3kgf/cm²は約29.4kPa、約4.3psi。"]
    ]
  });
  KTOOL("omosa", {
    fields: [
      { id: "oz", label: "オンス(oz)", type: "number", value: 10 },
      { id: "lb", label: "ポンド(lb)", type: "number", value: 5 }
    ],
    run: function (v) {
      if (!ok(v.oz, 0.1, 1000) || !ok(v.lb, 0.1, 1000)) return NG;
      return v.oz + "ozは約" + r(v.oz * 28.349523, 1) + "g。" + v.lb + "lbは約" + r(v.lb * 0.45359237, 2) + "kg。";
    },
    tests: [
      [{ "oz": 10, "lb": 5 }, "10ozは約283.5g。5lbは約2.27kg。"],
      [{ "oz": 38, "lb": 20 }, "38ozは約1077.3g。20lbは約9.07kg。"]
    ]
  });
  KTOOL("menseki", {
    fields: [
      { id: "a", label: "縦(長さ)m", type: "number", value: 18 },
      { id: "b", label: "横(幅)m", type: "number", value: 9 }
    ],
    run: function (v) {
      if (!ok(v.a, 0.1, 1000) || !ok(v.b, 0.1, 1000)) return NG;
      return "面積は約" + r(v.a * v.b, 2) + "m²です。";
    },
    tests: [
      [{ "a": 18, "b": 9 }, "面積は約162m²です。"],
      [{ "a": 105, "b": 68 }, "面積は約7140m²です。"],
      [{ "a": 2.74, "b": 1.525 }, "面積は約4.18m²です。"]
    ]
  });
  KTOOL("yoryou", {
    fields: [
      { id: "w", label: "横幅(cm)", type: "number", value: 30 },
      { id: "h", label: "高さ(cm)", type: "number", value: 45 },
      { id: "d", label: "奥行き(cm)", type: "number", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 200) || !ok(v.h, 1, 200) || !ok(v.d, 1, 200)) return NG;
      return "箱形なら約" + r(v.w * v.h * v.d / 1000, 1) + "Lです。丸い形はこれより少なくなります。";
    },
    tests: [
      [{ "w": 30, "h": 45, "d": 20 }, "箱形なら約27L"],
      [{ "w": 25, "h": 40, "d": 16 }, "箱形なら約16L"]
    ]
  });
  KTOOL("nawa", {
    fields: [{ id: "w", label: "床から脇までの高さ(cm)", type: "number", value: 100 }],
    run: function (v) {
      if (!ok(v.w, 30, 200)) return NG;
      return "ロープの長さの出発点は約" + r(v.w * 2, 0) + "cmです。跳んで確かめて調整してください。";
    },
    tests: [
      [{ "w": 100 }, "約200cm"],
      [{ "w": 85 }, "約170cm"]
    ]
  });
})();
