/* 計算ツール。コンソールで KTOOL.test() を実行すると tests を確かめる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。", SUN = 10 / 330 * 100; /* 1寸 = 10/330 m = 約3.03cm */

  KTOOL("sun", {
    fields: [
      { id: "v", label: "数字", value: 6 },
      { id: "u", label: "単位", type: "select", value: "sun", options: [["sun", "寸"], ["go", "号(1号=約3cm)"], ["cm", "cm"]] }
    ],
    run: function (v) {
      if (!ok(v.v, 0.1, 200)) return NG;
      if (v.u === "sun") return v.v + "寸は約" + r(v.v * SUN, 1) + "cmです。";
      if (v.u === "go") return v.v + "号は約" + r(v.v * 3, 1) + "cmの目安です(呼び方は店で違います)。";
      return r(v.v, 1) + "cmは約" + r(v.v / SUN, 1) + "寸です。";
    },
    tests: [
      [{ v: 5, u: "sun" }, "約15.2cm"],
      [{ v: 6, u: "sun" }, "約18.2cm"],
      [{ v: 10, u: "go" }, "約30cm"],
      [{ v: 22, u: "cm" }, "約7.3寸"]
    ]
  });

  KTOOL("menseki", {
    fields: [
      { id: "a", label: "今の皿の直径 (cm)", value: 22 },
      { id: "b", label: "比べる皿の直径 (cm)", value: 26 }
    ],
    run: function (v) {
      if (!ok(v.a, 3, 100) || !ok(v.b, 3, 100)) return NG;
      var k = (v.b / v.a) * (v.b / v.a), A = Math.PI * v.a * v.a / 4, B = Math.PI * v.b * v.b / 4;
      return "面積は約" + r(A, 0) + "cm²と約" + r(B, 0) + "cm²で、比べる皿は約" + r(k, 2) + "倍です(ふちを含む外径の計算)。";
    },
    tests: [
      [{ a: 22, b: 29 }, "約1.74倍"],
      [{ a: 13, b: 26 }, "約4倍"],
      [{ a: 22, b: 22 }, "約1倍"]
    ]
  });

  KTOOL("youryou", {
    fields: [
      { id: "m", label: "表示の容量 (mL)", value: 350 },
      { id: "p", label: "注ぐ割合 (%)", value: 75 }
    ],
    run: function (v) {
      if (!ok(v.m, 10, 5000) || !ok(v.p, 10, 100)) return NG;
      var x = v.m * v.p / 100;
      return "注ぐ量は約" + r(x, 0) + "mL(米国式の約" + r(x / 29.5735, 1) + "oz)です。";
    },
    tests: [
      [{ m: 300, p: 70 }, "約210mL"],
      [{ m: 360, p: 80 }, "約288mL"],
      [{ m: 473, p: 100 }, "約16oz"]
    ]
  });

  KTOOL("kasane", {
    fields: [
      { id: "h", label: "1枚の高さ (cm)", value: 2 },
      { id: "s", label: "重ねるごとに増える高さ (cm)", value: 1 },
      { id: "n", label: "枚数", value: 6 },
      { id: "g", label: "1枚の重さ (g)", value: 500 },
      { id: "t", label: "棚の内側の高さ (cm)", value: 15 }
    ],
    run: function (v) {
      if (!ok(v.h, 0.3, 50) || !ok(v.s, 0.1, 50) || !ok(v.n, 1, 100) || !ok(v.g, 1, 10000) || !ok(v.t, 1, 100)) return NG;
      var n = Math.floor(v.n), H = v.h + v.s * (n - 1), room = v.t - 4;
      var max = room >= v.h ? Math.floor((room - v.h) / v.s + 1e-9) + 1 : 0;
      return [["重ねた高さ", "約" + r(H, 1) + "cm"], ["重さの合計", "約" + r(v.g * n / 1000, 2) + "kg"],
        ["手の余り4cmを残して入る枚数", max + "枚"]];
    },
    tests: [
      [{ h: 2, s: 1, n: 6, g: 500, t: 15 }, "重ねた高さ 約7cm"],
      [{ h: 2, s: 1, n: 6, g: 500, t: 15 }, "重さの合計 約3kg"],
      [{ h: 2, s: 1, n: 6, g: 500, t: 15 }, "10枚"],
      [{ h: 8, s: 3, n: 3, g: 360, t: 10 }, "0枚"]
    ]
  });

  KTOOL("ninzu", {
    fields: [
      { id: "l", label: "テーブルの長辺 (cm)", value: 150 },
      { id: "d", label: "奥行き (cm)", value: 80 },
      { id: "w", label: "1人分の幅 (cm)", value: 60 }
    ],
    run: function (v) {
      if (!ok(v.l, 30, 600) || !ok(v.d, 30, 300) || !ok(v.w, 30, 120)) return NG;
      var side = Math.floor(v.l / v.w), two = v.d >= 80 ? side * 2 : side;
      return "片側に約" + side + "人、" + (v.d >= 80 ? "向かい合わせで約" + two + "人" : "奥行きが80cm未満なので向かい合わせは窮屈です") + "。中央の空きは約" + r(Math.max(v.d - 80, 0), 0) + "cmです。";
    },
    tests: [
      [{ l: 120, d: 80, w: 60 }, "向かい合わせで約4人"],
      [{ l: 180, d: 90, w: 60 }, "向かい合わせで約6人"],
      [{ l: 150, d: 70, w: 60 }, "窮屈"]
    ]
  });

  KTOOL("maisu", {
    fields: [
      { id: "f", label: "ふだん食べる人数", value: 2 },
      { id: "g", label: "来客の人数", value: 4 }
    ],
    run: function (v) {
      if (!ok(v.f, 1, 20) || !ok(v.g, 0, 30)) return NG;
      var f = Math.floor(v.f), a = f + Math.floor(v.g);
      return [["飯茶碗・汁椀・主菜皿(ふだん)", "各" + f + "〜" + (f + 1) + "個"], ["取り皿(来客を含む)", a * 2 + "枚"], ["グラス(来客を含む)", a + 2 + "個"]];
    },
    tests: [
      [{ f: 2, g: 4 }, "取り皿(来客を含む) 12枚"],
      [{ f: 2, g: 4 }, "グラス(来客を含む) 8個"],
      [{ f: 4, g: 0 }, "各4〜5個"]
    ]
  });
})();
