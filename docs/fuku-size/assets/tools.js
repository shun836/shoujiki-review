/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-9) / p); }
  var NG = "数字を入れてください。";
  var W = ["A", "B", "C", "D", "E", "EE", "EEE", "EEEE", "F", "G"];

  KTOOL("inch", {
    fields: [{ id: "n", label: "数字", value: 30 }, { id: "u", label: "単位", type: "select", value: "インチ", options: [["インチ", "インチ"], ["cm", "cm"]] }],
    run: function (v) {
      if (!ok(v.n, 1, 300)) return NG;
      if (v.u === "cm") return r(v.n, 2) + "cmは約" + r(v.n / 2.54, 1) + "インチです。";
      return r(v.n, 2) + "インチは約" + r(v.n * 2.54, 1) + "cmです。";
    },
    tests: [
      [{ "n": 30, "u": "インチ" }, "30インチは約76.2cm"],
      [{ "n": 76, "u": "cm" }, "76cmは約29.9インチ"]
    ]
  });
  KTOOL("suso", {
    fields: [{ id: "now", label: "今の股下 (cm)", value: 85 }, { id: "want", label: "仕上げたい股下 (cm)", value: 72 },
      { id: "kind", label: "仕上げ", type: "select", value: "シングル", options: [["シングル", "シングル"], ["ダブル", "ダブル"]] },
      { id: "cuff", label: "折り返し幅 (cm、ダブルのみ)", value: 4 }, { id: "fold", label: "折り代 (cm)", value: 4 }],
    run: function (v) {
      if (!ok(v.now, 20, 120) || !ok(v.want, 20, 120) || !ok(v.cuff, 0, 10) || !ok(v.fold, 0, 10)) return NG;
      var need = v.want + v.fold + (v.kind === "ダブル" ? v.cuff * 2 : 0);
      var cut = Math.round((v.now - need) * 10) / 10;
      if (cut < 0) return "布が" + r(-cut, 1) + "cm足りません。仕上げや折り代を見直してください。";
      return "切る長さの目安は" + r(cut, 1) + "cmです(残す長さ" + r(need, 1) + "cm)。";
    },
    tests: [
      [{ "now": 85, "want": 72, "kind": "シングル", "cuff": 4, "fold": 4 }, "切る長さの目安は9cm"],
      [{ "now": 85, "want": 72, "kind": "ダブル", "cuff": 4, "fold": 4 }, "切る長さの目安は1cm"],
      [{ "now": 80, "want": 75, "kind": "ダブル", "cuff": 4, "fold": 4 }, "布が7cm足りません"]
    ]
  });
  KTOOL("wise", {
    fields: [{ id: "s", label: "表", type: "select", value: "男性", options: [["男性", "男性"], ["女性", "女性"]] },
      { id: "len", label: "足長 (cm、0.5きざみ)", value: 25 }, { id: "g", label: "足囲 (mm)", value: 249 }],
    run: function (v) {
      var lo = v.s === "女性" ? 19.5 : 20, hi = v.s === "女性" ? 27 : 30;
      if (!ok(v.len, lo, hi) || !ok(v.g, 150, 350)) return "この表の範囲の数字を入れてください。";
      var len = Math.round(v.len * 2) / 2;
      var base = (v.s === "女性" ? 183 - 195 * 0.6 : 189 - 200 * 0.6) + len * 10 * 0.6;
      var i = Math.floor((v.g - base) / 6 + 0.5);
      var last = v.s === "女性" ? 8 : 9;
      if (i < 0 || i > last) return "足囲が表の範囲の外です。お店で相談してください。";
      return v.s + "の表の足長" + r(len, 1) + "cmで、いちばん近いのは" + W[i] + " (" + r(base + i * 6, 0) + "mm) です。";
    },
    tests: [
      [{ "s": "男性", "len": 25, "g": 249 }, "足長25cmで、いちばん近いのはEE (249mm)"],
      [{ "s": "女性", "len": 23, "g": 228 }, "足長23cmで、いちばん近いのはE (228mm)"],
      [{ "s": "男性", "len": 27, "g": 262 }, "いちばん近いのはEE (261mm)"]
    ]
  });
  KTOOL("shaku", {
    fields: [{ id: "n", label: "数字", value: 4 }, { id: "u", label: "単位", type: "select", value: "鯨尺の尺", options: [["鯨尺の尺", "鯨尺の尺"], ["曲尺の尺", "曲尺の尺"], ["cm", "cm"]] }],
    run: function (v) {
      if (!ok(v.n, 0, 1000)) return NG;
      var k = 1000 / 33, q = k * 1.25;
      if (v.u === "cm") return r(v.n, 2) + "cmは鯨尺で約" + r(v.n / q, 2) + "尺、曲尺で約" + r(v.n / k, 2) + "尺です。";
      return r(v.n, 2) + "尺(" + v.u.slice(0, 2) + ")は約" + r(v.n * (v.u === "鯨尺の尺" ? q : k), 1) + "cmです。";
    },
    tests: [
      [{ "n": 4, "u": "鯨尺の尺" }, "4尺(鯨尺)は約151.5cm"],
      [{ "n": 1, "u": "曲尺の尺" }, "1尺(曲尺)は約30.3cm"],
      [{ "n": 100, "u": "cm" }, "100cmは鯨尺で約2.64尺、曲尺で約3.3尺"]
    ]
  });
  KTOOL("himo", {
    fields: [{ id: "n", label: "穴の段の数 (片側)", value: 6 }, { id: "w", label: "左右の穴の間隔 (cm)", value: 4 },
      { id: "h", label: "上下の穴の間隔 (cm)", value: 2 }, { id: "t", label: "片側の結び分 (cm)", value: 25 }],
    run: function (v) {
      if (!ok(v.n, 2, 14) || !ok(v.w, 1, 10) || !ok(v.h, 0.5, 6) || !ok(v.t, 10, 50)) return NG;
      var len = v.w + 2 * (v.n - 1) * Math.sqrt(v.w * v.w + v.h * v.h) + 2 * v.t;
      return "ひもの長さの見積もりは約" + r(len, 0) + "cmです(交差して通す場合)。";
    },
    tests: [
      [{ "n": 4, "w": 4, "h": 2, "t": 25 }, "約81cm"],
      [{ "n": 6, "w": 4, "h": 2, "t": 25 }, "約99cm"]
    ]
  });
})();
