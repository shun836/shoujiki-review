/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。";
  KTOOL("chikyu", {
    fields: [{ id: "d", label: "地球儀の球の直径 (cm)", value: 32 }],
    run: function (v) {
      if (!ok(v.d, 3, 200)) return NG;
      var s = 1275627400 / v.d;
      return "縮尺は約" + r(s / 10000, 0) + "万分の1、球の上の1cmは約" + r(s / 100000, 0) + "kmです。";
    },
    tests: [[{ "d": 32 }, "約3986万分の1"], [{ "d": 32 }, "約399km"], [{ "d": 20 }, "約6378万分の1"]]
  });
  KTOOL("hako", {
    fields: [
      { id: "s", label: "1個の体積 (cm³。4cm角なら64)", value: 64 },
      { id: "n", label: "個数", value: 100 },
      { id: "w", label: "箱の内側の幅 (cm)", value: 40 },
      { id: "d", label: "箱の内側の奥行き (cm)", value: 28 },
      { id: "h", label: "箱の内側の深さ (cm)", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.s, 0.1, 10000) || !ok(v.n, 1, 10000) || !ok(v.w, 1, 300) || !ok(v.d, 1, 300) || !ok(v.h, 1, 300)) return NG;
      var need = v.s * v.n * 1.5 / 1000, box = v.w * v.d * v.h / 1000;
      return "必要な容量の目安は約" + r(need, 1) + "L、箱の内側は約" + r(box, 1) + "Lで、" + (box >= need ? "入る見込みです。" : "足りない見込みです。");
    },
    tests: [
      [{ "s": 64, "n": 100, "w": 40, "d": 28, "h": 20 }, "約9.6L、箱の内側は約22.4Lで、入る"],
      [{ "s": 64, "n": 200, "w": 30, "d": 20, "h": 10 }, "約19.2L、箱の内側は約6Lで、足りない"]
    ]
  });
  KTOOL("domino", {
    fields: [
      { id: "l", label: "道の長さ (cm)", value: 200 },
      { id: "t", label: "ドミノの厚み (mm)", value: 8 },
      { id: "g", label: "すき間 (mm)", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.l, 1, 10000) || !ok(v.t, 1, 100) || !ok(v.g, 1, 200)) return NG;
      var n = Math.floor((v.l * 10 + v.g) / (v.t + v.g) + 1e-9);
      return "並ぶ数は" + n + "個です。予備を1割足すと" + Math.ceil(n * 1.1 - 1e-9) + "個です。";
    },
    tests: [[{ "l": 200, "t": 8, "g": 20 }, "並ぶ数は72個"], [{ "l": 100, "t": 10, "g": 15 }, "並ぶ数は40個"]]
  });
  KTOOL("piece", {
    fields: [
      { id: "w", label: "完成の横 (cm)", value: 38 },
      { id: "h", label: "完成の縦 (cm)", value: 26 },
      { id: "n", label: "ピース数", value: 108 }
    ],
    run: function (v) {
      if (!ok(v.w, 5, 300) || !ok(v.h, 5, 300) || !ok(v.n, 2, 50000)) return NG;
      return "1枚の目安は約" + r(Math.sqrt(v.w * v.h * 100 / v.n), 0) + "mm角です。";
    },
    tests: [[{ "w": 38, "h": 26, "n": 108 }, "約30mm角"], [{ "w": 38, "h": 26, "n": 300 }, "約18mm角"], [{ "w": 75, "h": 50, "n": 1000 }, "約19mm角"]]
  });
  KTOOL("denchi", {
    fields: [
      { id: "k", label: "1台に使う本数", value: 4 },
      { id: "n", label: "同じ型の電池を使う台数", value: 2 },
      { id: "y", label: "予備 (何台分の交換を持つか)", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.k, 1, 20) || !ok(v.n, 1, 50) || !ok(v.y, 0, 20)) return NG;
      var sum = v.k * (v.n + v.y);
      return "必要な本数は" + sum + "本です。4本入りなら" + Math.ceil(sum / 4) + "パックです。";
    },
    tests: [[{ "k": 4, "n": 2, "y": 1 }, "必要な本数は12本です。4本入りなら3パック"], [{ "k": 2, "n": 3, "y": 0 }, "必要な本数は6本です。4本入りなら2パック"]]
  });
})();
