/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function int(x, lo, hi) { return ok(x, lo, hi) && Math.floor(x) === x; }
  function split(q, r, k) {
    return r ? (q + 1) + "目×" + r + "回と" + q + "目×" + (k - r) + "回" : q + "目×" + k + "回";
  }
  KTOOL("herashi", {
    fields: [{ id: "n", label: "今の目数", value: 90 }, { id: "k", label: "減らす目数", value: 10 }],
    run: function (v) {
      if (!int(v.n, 2, 1000) || !int(v.k, 1, 500)) return "整数を入れてください。";
      if (v.k * 2 > v.n) return "1段で減らせるのは目数の半分までです。段を分けてください。";
      return "区切り " + split(Math.floor(v.n / v.k), v.n % v.k, v.k) + "(各区切りの最後で2目一度)。残り " + (v.n - v.k) + "目";
    },
    tests: [
      [{ "n": 90, "k": 10 }, "区切り 9目×10回(各区切りの最後で2目一度)。残り 80目"],
      [{ "n": 70, "k": 8 }, "9目×6回と8目×2回"],
      [{ "n": 10, "k": 6 }, "段を分けてください"]
    ]
  });
  KTOOL("mashi", {
    fields: [{ id: "n", label: "今の目数", value: 60 }, { id: "k", label: "増やす目数", value: 12 }],
    run: function (v) {
      if (!int(v.n, 2, 1000) || !int(v.k, 1, 500)) return "整数を入れてください。";
      if (v.k > v.n) return "1段で増やす数が目数を超えています。段を分けてください。";
      return "区切り " + split(Math.floor(v.n / v.k), v.n % v.k, v.k) + "(各区切りのあとで1目増やす)。完成 " + (v.n + v.k) + "目";
    },
    tests: [
      [{ "n": 60, "k": 12 }, "区切り 5目×12回(各区切りのあとで1目増やす)。完成 72目"],
      [{ "n": 96, "k": 20 }, "5目×16回と4目×4回"],
      [{ "n": 5, "k": 8 }, "段を分けてください"]
    ]
  });
  KTOOL("naoshi", {
    fields: [{ id: "c", label: "指定の作り目", value: 60 }, { id: "p", label: "指定の10cmの目数", value: 20 }, { id: "m", label: "自分の10cmの目数", value: 22 }],
    run: function (v) {
      if (!ok(v.c, 1, 1000) || !ok(v.p, 1, 100) || !ok(v.m, 1, 100)) return "数字を入れてください。";
      var n = Math.round(v.c * v.m / v.p);
      return "作り目 " + n + "目(指定どおりの幅は約" + Math.round(v.c / v.p * 100) / 10 + "cm)";
    },
    tests: [
      [{ "c": 60, "p": 20, "m": 22 }, "作り目 66目(指定どおりの幅は約30cm)"],
      [{ "c": 100, "p": 20, "m": 18 }, "作り目 90目"]
    ]
  });
  KTOOL("kaetama", {
    fields: [{ id: "b", label: "指定の玉数", value: 8 }, { id: "a", label: "指定の糸の1玉の長さ(m)", value: 110 }, { id: "m", label: "自分の糸の1玉の長さ(m)", value: 90 }],
    run: function (v) {
      if (!ok(v.b, 1, 200) || !ok(v.a, 1, 2000) || !ok(v.m, 1, 2000)) return "数字を入れてください。";
      var total = v.b * v.a;
      return "合計 " + Math.round(total) + "m → " + Math.ceil(Math.round(total / v.m * 1000) / 1000) + "玉(余裕の1玉は別)";
    },
    tests: [
      [{ "b": 8, "a": 110, "m": 90 }, "合計 880m → 10玉"],
      [{ "b": 8, "a": 110, "m": 110 }, "→ 8玉"],
      [{ "b": 8, "a": 110, "m": 50 }, "→ 18玉"]
    ]
  });
  KTOOL("nokori", {
    fields: [{ id: "w", label: "残りの重さ(g)", value: 20 }, { id: "g", label: "1玉の重さ(g)", value: 40 }, { id: "l", label: "1玉の長さ(m)", value: 110 }],
    run: function (v) {
      if (!ok(v.w, 0, 5000) || !ok(v.g, 1, 1000) || !ok(v.l, 1, 2000)) return "数字を入れてください。";
      return "残りは約" + Math.round(v.w * v.l / v.g) + "m";
    },
    tests: [
      [{ "w": 20, "g": 40, "l": 110 }, "約55m"],
      [{ "w": 10, "g": 40, "l": 110 }, "約28m"]
    ]
  });
  KTOOL("baisuu", {
    fields: [{ id: "t", label: "目標の作り目", value: 65 }, { id: "m", label: "模様1回の目数", value: 6 }, { id: "e", label: "端の目数(左右の合計)", value: 2 }],
    run: function (v) {
      if (!int(v.t, 1, 1000) || !int(v.m, 1, 100) || !int(v.e, 0, 100) || v.t <= v.e) return "整数を入れてください(目標は端の目より多く)。";
      var k = Math.floor((v.t - v.e) / v.m), lo = k * v.m + v.e, hi = lo + v.m;
      if (lo === v.t) return "ちょうど: 模様" + k + "回で" + lo + "目";
      if (k < 1) return "少ないほう: 模様が入りません。多いほう: 模様1回で" + hi + "目";
      return "少ないほう: 模様" + k + "回で" + lo + "目。多いほう: 模様" + (k + 1) + "回で" + hi + "目";
    },
    tests: [
      [{ "t": 62, "m": 6, "e": 2 }, "ちょうど: 模様10回で62目"],
      [{ "t": 65, "m": 6, "e": 2 }, "少ないほう: 模様10回で62目。多いほう: 模様11回で68目"]
    ]
  });
  KTOOL("motif", {
    fields: [{ id: "w", label: "作りたい幅(cm)", value: 70 }, { id: "h", label: "作りたい長さ(cm)", value: 100 }, { id: "s", label: "モチーフ1辺(cm)", value: 10 }],
    run: function (v) {
      if (!ok(v.w, 1, 500) || !ok(v.h, 1, 500) || !ok(v.s, 1, 100)) return "数字を入れてください。";
      var a = Math.ceil(Math.round(v.w / v.s * 1000) / 1000), b = Math.ceil(Math.round(v.h / v.s * 1000) / 1000);
      return "横" + a + "枚×縦" + b + "枚＝" + a * b + "枚、つなぐ辺 " + (b * (a - 1) + a * (b - 1)) + "か所";
    },
    tests: [
      [{ "w": 70, "h": 100, "s": 10 }, "横7枚×縦10枚＝70枚、つなぐ辺 123か所"],
      [{ "w": 40, "h": 40, "s": 10 }, "16枚、つなぐ辺 24か所"]
    ]
  });
})();
