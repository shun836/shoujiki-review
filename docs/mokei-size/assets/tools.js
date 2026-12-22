/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  var NG = "数字を入れてください。";
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p) / p); }
  KTOOL("shukushaku", {
    fields: [
      { id: "n", label: "縮尺の分母(1/24なら24)", value: 24 },
      { id: "real", label: "実物の長さ(mm)", value: 4200 },
      { id: "model", label: "模型の長さ(mm)", value: 140 }
    ],
    run: function (v) {
      if (!ok(v.n, 1, 2000) || !ok(v.real, 1, 1000000) || !ok(v.model, 0.1, 100000)) return NG;
      return "実物" + v.real + "mmは模型で約" + r(v.real / v.n, 1) + "mm。模型" + v.model + "mmは実物で約" + r(v.model * v.n, 1) + "mm。";
    },
    tests: [
      [{ "n": 24, "real": 4200, "model": 140 }, "実物4200mmは模型で約175mm。模型140mmは実物で約3360mm。"],
      [{ "n": 700, "real": 200000, "model": 100 }, "実物200000mmは模型で約285.7mm。模型100mmは実物で約70000mm。"]
    ]
  });
  KTOOL("hiritsu", {
    fields: [
      { id: "a", label: "1つ目の縮尺の分母", value: 24 },
      { id: "b", label: "2つ目の縮尺の分母", value: 35 }
    ],
    run: function (v) {
      if (!ok(v.a, 1, 2000) || !ok(v.b, 1, 2000)) return NG;
      return "同じ実物なら、1/" + v.a + "の長さは1/" + v.b + "の約" + r(v.b / v.a, 2) + "倍。";
    },
    tests: [
      [{ "a": 24, "b": 35 }, "同じ実物なら、1/24の長さは1/35の約1.46倍。"],
      [{ "a": 150, "b": 144 }, "同じ実物なら、1/150の長さは1/144の約0.96倍。"]
    ]
  });
  KTOOL("puzzle", {
    fields: [
      { id: "w", label: "完成サイズの横(cm)", value: 75 },
      { id: "h", label: "完成サイズの縦(cm)", value: 50 },
      { id: "p", label: "ピース数", value: 1000 },
      { id: "m", label: "まわりの余白(cm)", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 300) || !ok(v.h, 1, 300) || !ok(v.p, 4, 100000) || !ok(v.m, 0, 100)) return NG;
      var a = v.w * v.h / v.p;
      return "1ピースは約" + r(a, 2) + "cm²(一辺約" + r(Math.sqrt(a) * 10, 0) + "mm)。机の目安は" + r(v.w + 2 * v.m, 1) + "×" + r(v.h + 2 * v.m, 1) + "cm。";
    },
    tests: [
      [{ "w": 75, "h": 50, "p": 1000, "m": 20 }, "1ピースは約3.75cm²(一辺約19mm)。机の目安は115×90cm。"],
      [{ "w": 38, "h": 26, "p": 108, "m": 20 }, "1ピースは約9.15cm²(一辺約30mm)。机の目安は78×66cm。"]
    ]
  });
  KTOOL("card", {
    fields: [
      { id: "n", label: "カードの枚数", value: 60 },
      { id: "t", label: "1枚の厚さ(mm)", value: 0.5 },
      { id: "p", label: "1ページのポケット数", value: 9 }
    ],
    run: function (v) {
      if (!ok(v.n, 1, 100000) || !ok(v.t, 0.01, 20) || !ok(v.p, 1, 100)) return NG;
      return "束の厚さは約" + r(v.n * v.t, 1) + "mm。ファイルは" + Math.ceil(v.n / v.p) + "ページ。";
    },
    tests: [
      [{ "n": 60, "t": 0.5, "p": 9 }, "束の厚さは約30mm。ファイルは7ページ。"],
      [{ "n": 120, "t": 0.3, "p": 9 }, "束の厚さは約36mm。ファイルは14ページ。"]
    ]
  });
  KTOOL("rail", {
    fields: [
      { id: "R", label: "曲線の半径(mm)", value: 280 },
      { id: "w", label: "線路(道床)の幅(mm)", value: 18.5 }
    ],
    run: function (v) {
      if (!ok(v.R, 10, 3000) || !ok(v.w, 1, 100)) return NG;
      return "中心の直径は" + r(2 * v.R, 1) + "mm、外まわりは約" + r(2 * v.R + v.w, 1) + "mm。";
    },
    tests: [
      [{ "R": 280, "w": 18.5 }, "中心の直径は560mm、外まわりは約578.5mm。"],
      [{ "R": 195, "w": 18.5 }, "中心の直径は390mm、外まわりは約408.5mm。"]
    ]
  });
})();
