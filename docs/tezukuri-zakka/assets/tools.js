/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-9) / p); }
  var NG = "数字を確かめてください。";
  KTOOL("youseki", {
    fields: [
      { id: "m", label: "材料", type: "select", value: "resin", options: [["resin", "レジン (密度1.1)"], ["wax", "ろう (密度0.9)"]] },
      { id: "s", label: "型の形", type: "select", value: "box", options: [["box", "四角"], ["cyl", "円柱"], ["ball", "球"]] },
      { id: "a", label: "縦 (球と円柱は直径) cm", value: 2 },
      { id: "b", label: "横 cm (四角だけ)", value: 3 },
      { id: "h", label: "深さ cm (球は使わない)", value: 1 }
    ],
    run: function (v) {
      var vol;
      if (!ok(v.a, 0.1, 100)) return NG;
      if (v.s === "ball") vol = 4 / 3 * Math.PI * Math.pow(v.a / 2, 3);
      else if (v.s === "cyl") { if (!ok(v.h, 0.1, 100)) return NG; vol = Math.PI * Math.pow(v.a / 2, 2) * v.h; }
      else { if (!ok(v.b, 0.1, 100) || !ok(v.h, 0.1, 100)) return NG; vol = v.a * v.b * v.h; }
      var d = v.m === "wax" ? 0.9 : 1.1;
      return "体積は約" + r(vol, 1) + "cm³。量の目安は約" + r(vol * d, 1) + "gです。";
    },
    tests: [
      [{ "m": "resin", "s": "box", "a": 2, "b": 3, "h": 1 }, "約6.6g"],
      [{ "m": "wax", "s": "cyl", "a": 6, "b": 0, "h": 7 }, "約178.1g"],
      [{ "m": "resin", "s": "ball", "a": 2, "b": 0, "h": 0 }, "約4.6g"]
    ]
  });
  KTOOL("nieki", {
    fields: [
      { id: "t", label: "作りたい合計の量 g", value: 30 },
      { id: "a", label: "主剤の割合", value: 2 },
      { id: "b", label: "硬化剤の割合", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.t, 0.1, 5000) || !ok(v.a, 0.1, 100) || !ok(v.b, 0.1, 100)) return NG;
      var u = v.t / (v.a + v.b);
      return "主剤 " + r(u * v.a, 1) + "g、硬化剤 " + r(u * v.b, 1) + "g です。";
    },
    tests: [
      [{ "t": 30, "a": 2, "b": 1 }, "主剤 20g、硬化剤 10g"],
      [{ "t": 30, "a": 3, "b": 1 }, "主剤 22.5g、硬化剤 7.5g"],
      [{ "t": 24, "a": 1, "b": 1 }, "主剤 12g、硬化剤 12g"]
    ]
  });
  KTOOL("beads", {
    fields: [
      { id: "l", label: "仕上がりの長さ cm", value: 16 },
      { id: "k", label: "金具の長さ cm", value: 1 },
      { id: "d", label: "ビーズの直径 mm", value: 6 }
    ],
    run: function (v) {
      if (!ok(v.l, 1, 500) || !ok(v.k, 0, 100) || !ok(v.d, 0.5, 100) || v.k >= v.l) return NG;
      var n = Math.round((v.l - v.k) * 10 / v.d);
      return "並ぶ数は約" + n + "個。予備を足して" + (n + 3) + "個を用意する目安です。";
    },
    tests: [
      [{ "l": 16, "k": 1, "d": 6 }, "約25個"],
      [{ "l": 15, "k": 0, "d": 4 }, "約38個"],
      [{ "l": 45, "k": 2, "d": 8 }, "約54個"]
    ]
  });
  KTOOL("sekko", {
    fields: [
      { id: "g", label: "石こうの粉 g", value: 100 },
      { id: "p", label: "混水量 % (製品の表示)", value: 60 }
    ],
    run: function (v) {
      if (!ok(v.g, 1, 20000) || !ok(v.p, 10, 150)) return NG;
      return "水は約" + r(v.g * v.p / 100, 1) + "gです。";
    },
    tests: [
      [{ "g": 100, "p": 60 }, "約60g"],
      [{ "g": 80, "p": 60 }, "約48g"],
      [{ "g": 250, "p": 40 }, "約100g"]
    ]
  });
  KTOOL("chijimi", {
    fields: [
      { id: "s", label: "仕上げたい大きさ mm", value: 30 },
      { id: "p", label: "収縮率 % (製品の表示)", value: 7 }
    ],
    run: function (v) {
      if (!ok(v.s, 1, 2000) || !ok(v.p, 0, 50)) return NG;
      return "作るときの大きさは約" + r(v.s / (1 - v.p / 100), 1) + "mmです。";
    },
    tests: [
      [{ "s": 30, "p": 7 }, "約32.3mm"],
      [{ "s": 30, "p": 4.6 }, "約31.4mm"],
      [{ "s": 50, "p": 0 }, "約50mm"]
    ]
  });
  KTOOL("cross", {
    fields: [
      { id: "w", label: "図案の横の目数", value: 60 },
      { id: "h", label: "図案の縦の目数", value: 40 },
      { id: "c", label: "布のカウント (1インチの目数)", value: 14 },
      { id: "n", label: "1目あたり布の何目で刺すか", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 2000) || !ok(v.h, 1, 2000) || !ok(v.c, 1, 60) || !ok(v.n, 1, 6)) return NG;
      var k = v.n * 2.54 / v.c;
      return "仕上がりは横約" + r(v.w * k, 1) + "cm、縦約" + r(v.h * k, 1) + "cmです。";
    },
    tests: [
      [{ "w": 60, "h": 40, "c": 14, "n": 1 }, "横約10.9cm、縦約7.3cm"],
      [{ "w": 60, "h": 40, "c": 6, "n": 1 }, "横約25.4cm、縦約16.9cm"],
      [{ "w": 70, "h": 70, "c": 14, "n": 2 }, "横約25.4cm、縦約25.4cm"]
    ]
  });
})();
