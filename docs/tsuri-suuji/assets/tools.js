/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  var LB = 0.45359237, OZ = 28.349523, GOU = 3.75, SHAKU = 0.3;
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p) / p); }
  var NG = "数字を入れてください。";
  KTOOL("lbkg", {
    fields: [
      { id: "lb", label: "lb(ポンド)", value: 8 },
      { id: "kg", label: "kg", value: 5 }
    ],
    run: function (v) {
      if (!ok(v.lb, 0.1, 2000) || !ok(v.kg, 0.1, 1000)) return NG;
      return v.lb + "lbは約" + r(v.lb * LB, 2) + "kg。" + v.kg + "kgは約" + r(v.kg / LB, 1) + "lb。";
    },
    tests: [
      [{ "lb": 8, "kg": 5 }, "8lbは約3.63kg。5kgは約11lb。"],
      [{ "lb": 20, "kg": 9 }, "20lbは約9.07kg。9kgは約19.8lb。"]
    ]
  });
  KTOOL("omori", {
    fields: [
      { id: "gou", label: "おもりの号数", value: 10 },
      { id: "g", label: "重さ(g)", value: 30 },
      { id: "oz", label: "オンス(oz)。1/4なら0.25", value: 0.25 }
    ],
    run: function (v) {
      if (!ok(v.gou, 0.1, 1000) || !ok(v.g, 0.1, 5000) || !ok(v.oz, 0.01, 200)) return NG;
      return v.gou + "号は約" + r(v.gou * GOU, 2) + "g。" + v.g + "gは約" + r(v.g / GOU, 1) + "号、約" + r(v.g / OZ, 2) + "oz。" + v.oz + "ozは約" + r(v.oz * OZ, 1) + "g。";
    },
    tests: [
      [{ "gou": 10, "g": 30, "oz": 0.25 }, "10号は約37.5g。30gは約8号、約1.06oz。0.25ozは約7.1g。"],
      [{ "gou": 3, "g": 14, "oz": 0.5 }, "3号は約11.25g。14gは約3.7号、約0.49oz。0.5ozは約14.2g。"]
    ]
  });
  KTOOL("itomaki", {
    fields: [
      { id: "a", label: "表示の号数", value: 2 },
      { id: "len", label: "表示の長さ(m)", value: 100 },
      { id: "b", label: "巻きたい号数", value: 3 }
    ],
    run: function (v) {
      if (!ok(v.a, 0.1, 100) || !ok(v.len, 1, 5000) || !ok(v.b, 0.1, 100)) return NG;
      return v.b + "号なら約" + r(v.a * v.len / v.b, 0) + "m(同じ素材の場合の目安)。";
    },
    tests: [
      [{ "a": 2, "len": 100, "b": 3 }, "3号なら約67m"],
      [{ "a": 2, "len": 100, "b": 1.5 }, "1.5号なら約133m"],
      [{ "a": 3, "len": 150, "b": 2 }, "2号なら約225m"]
    ]
  });
  KTOOL("shaku", {
    fields: [
      { id: "s", label: "尺", value: 13 },
      { id: "m", label: "m", value: 3.6 }
    ],
    run: function (v) {
      if (!ok(v.s, 1, 100) || !ok(v.m, 0.1, 30)) return NG;
      return v.s + "尺は約" + r(v.s * SHAKU, 1) + "m。" + v.m + "mは約" + r(v.m / SHAKU, 1) + "尺。";
    },
    tests: [
      [{ "s": 13, "m": 3.6 }, "13尺は約3.9m。3.6mは約12尺。"],
      [{ "s": 8, "m": 4.5 }, "8尺は約2.4m。4.5mは約15尺。"]
    ]
  });
})();
