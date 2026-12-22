/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-9) / p); }
  var NG = "範囲内の数字を入れてください。";
  var AREA = [{ id: "w", label: "幅 (m)", value: 2 }, { id: "l", label: "奥行 (m)", value: 5 }, { id: "c", label: "雪の深さ (cm)", value: 10 }];
  var RHO = { id: "rho", label: "1立方mの重さの仮定 (kg)", value: 200 };
  function vol(v) { return v.w * v.l * v.c / 100; }
  function area(v) { return ok(v.w, 0.1, 100) && ok(v.l, 0.1, 100) && ok(v.c, 1, 300); }

  KTOOL("ryou", {
    fields: AREA.concat([RHO]),
    run: function (v) {
      if (!area(v) || !ok(v.rho, 30, 900)) return NG;
      return "雪の量は" + r(vol(v), 2) + "立方m。重さは約" + r(vol(v) * v.rho, 1) + "kg(仮定による目安)。";
    },
    tests: [
      [{ "w": 2, "l": 5, "c": 10, "rho": 200 }, "雪の量は1立方m。重さは約200kg"],
      [{ "w": 2.5, "l": 5, "c": 10, "rho": 400 }, "雪の量は1.25立方m。重さは約500kg"],
      [{ "w": 1, "l": 10, "c": 5, "rho": 200 }, "雪の量は0.5立方m。重さは約100kg"]
    ]
  });
  KTOOL("sukuu", {
    fields: AREA.concat([{ id: "s", label: "1杯の量 (L)", value: 10 }, RHO]),
    run: function (v) {
      if (!area(v) || !ok(v.s, 1, 100) || !ok(v.rho, 30, 900)) return NG;
      var n = Math.ceil(vol(v) * 1000 / v.s - 1e-9);
      return "すくう回数は約" + n + "回。1回の雪の重さは約" + r(v.s * v.rho / 1000, 2) + "kgです。";
    },
    tests: [
      [{ "w": 2, "l": 5, "c": 10, "s": 10, "rho": 200 }, "約100回。1回の雪の重さは約2kg"],
      [{ "w": 2, "l": 5, "c": 10, "s": 20, "rho": 200 }, "約50回。1回の雪の重さは約4kg"],
      [{ "w": 1, "l": 1, "c": 10, "s": 30, "rho": 100 }, "約4回。1回の雪の重さは約3kg"]
    ]
  });
  KTOOL("jikan", {
    fields: [{ id: "m", label: "雪の量 (立方m)", value: 1 }, { id: "s", label: "1杯の量 (L)", value: 10 }, { id: "t", label: "1回の秒数", value: 8 },
      { id: "work", label: "続けて作業する分", value: 10 }, { id: "rest", label: "休む分", value: 3 }],
    run: function (v) {
      if (!ok(v.m, 0.01, 1000) || !ok(v.s, 1, 100) || !ok(v.t, 1, 120) || !ok(v.work, 1, 120) || !ok(v.rest, 0, 120)) return NG;
      var n = Math.ceil(v.m * 1000 / v.s - 1e-9), min = n * v.t / 60, k = Math.max(0, Math.ceil(min / v.work - 1e-9) - 1);
      return "回数は約" + n + "回。休みを入れて約" + r(min + k * v.rest, 0) + "分(休み" + k + "回)。";
    },
    tests: [
      [{ "m": 1, "s": 10, "t": 8, "work": 10, "rest": 3 }, "約100回。休みを入れて約16分(休み1回)"],
      [{ "m": 0.5, "s": 10, "t": 8, "work": 10, "rest": 3 }, "約50回。休みを入れて約7分(休み0回)"],
      [{ "m": 2, "s": 10, "t": 8, "work": 10, "rest": 5 }, "約200回。休みを入れて約37分(休み2回)"]
    ]
  });
  KTOOL("yuuzai", {
    fields: [{ id: "a", label: "広さ (平方m)", value: 20 }, { id: "g", label: "袋の表示の量 (g/平方m)", value: 50 }, { id: "b", label: "1袋の重さ (kg)", value: 5 }],
    run: function (v) {
      if (!ok(v.a, 0.1, 10000) || !ok(v.g, 1, 1000) || !ok(v.b, 0.1, 50)) return NG;
      var g = v.a * v.g;
      return "まく量は約" + r(g / 1000, 2) + "kg。" + r(v.b, 1) + "kg袋なら" + Math.ceil(g / 1000 / v.b - 1e-9) + "袋です。";
    },
    tests: [
      [{ "a": 20, "g": 50, "b": 5 }, "約1kg。5kg袋なら1袋"],
      [{ "a": 120, "g": 50, "b": 5 }, "約6kg。5kg袋なら2袋"],
      [{ "a": 3, "g": 50, "b": 5 }, "約0.15kg。5kg袋なら1袋"]
    ]
  });
  KTOOL("mm", {
    fields: [{ id: "p", label: "降水量 (mm)", value: 5 }, { id: "k", label: "降水量1mmで何cm (仮定)", value: 1 }, { id: "a", label: "広さ (平方m)", value: 10 }],
    run: function (v) {
      if (!ok(v.p, 0.1, 500) || !ok(v.k, 0.1, 5) || !ok(v.a, 0.1, 10000)) return NG;
      return "降雪の深さは約" + r(v.p * v.k, 1) + "cm(仮定による試算)。水の量は約" + r(v.p * v.a, 1) + "Lです。";
    },
    tests: [
      [{ "p": 5, "k": 1, "a": 10 }, "約5cm(仮定による試算)。水の量は約50L"],
      [{ "p": 10, "k": 0.5, "a": 1 }, "約5cm(仮定による試算)。水の量は約10L"],
      [{ "p": 1, "k": 2, "a": 20 }, "約2cm(仮定による試算)。水の量は約20L"]
    ]
  });
})();
