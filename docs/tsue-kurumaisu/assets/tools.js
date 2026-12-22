/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください(範囲の外の値も計算できません)。";
  KTOOL("tsue", {
    fields: [
      { id: "w", label: "靴を履いて腕を下ろした手首の高さ (cm)", value: 80 },
      { id: "lo", label: "杖の最短の長さ (cm)", value: 72 },
      { id: "hi", label: "杖の最長の長さ (cm)", value: 94 },
      { id: "p", label: "段の刻み (cm)", value: 2.5 }
    ],
    run: function (v) {
      if (!ok(v.w, 40, 130) || !ok(v.lo, 40, 130) || !ok(v.hi, 40, 130) || !ok(v.p, 0.5, 10) || v.lo >= v.hi) return NG;
      if (v.w < v.lo) return "手首の高さは最短より" + r(v.lo - v.w, 1) + "cm低く、この範囲には入りません。";
      if (v.w > v.hi) return "手首の高さは最長より" + r(v.w - v.hi, 1) + "cm高く、この範囲には入りません。";
      var n = Math.round((v.w - v.lo) / v.p + 1e-7);
      var s = v.lo + n * v.p;
      if (s > v.hi + 1e-7) s = v.lo + (n - 1) * v.p;
      var edge = (v.w - v.lo < v.p || v.hi - v.w < v.p) ? "範囲の端に近いので、ほかの範囲の品も見てください。" : "範囲の中に入ります。";
      return "一番近い段は約" + r(s, 1) + "cmです。" + edge;
    },
    tests: [
      [{ "w": 80, "lo": 72, "hi": 94, "p": 2.5 }, "約79.5cm"],
      [{ "w": 70, "lo": 72, "hi": 94, "p": 2.5 }, "最短より2cm低く"],
      [{ "w": 93, "lo": 72, "hi": 94, "p": 2.5 }, "端に近い"],
      [{ "w": 96, "lo": 72, "hi": 94, "p": 2.5 }, "最長より2cm高く"]
    ]
  });
  KTOOL("toori", {
    fields: [
      { id: "c", label: "車いすの全幅 (cm)", value: 60 },
      { id: "p", label: "通り道のいちばん狭い幅 (cm)", value: 75 },
      { id: "m", label: "左右それぞれの余裕 (cm、当サイトの目安は5)", value: 5 }
    ],
    run: function (v) {
      if (!ok(v.c, 30, 90) || !ok(v.p, 30, 300) || !ok(v.m, 0, 30)) return NG;
      var need = v.c + 2 * v.m, d = v.p - need;
      if (d >= 0) return "必要な幅は" + r(need, 1) + "cmで、" + r(d, 1) + "cmの余りがあります。曲がり角は実物で確かめてください。";
      return "必要な幅は" + r(need, 1) + "cmで、" + r(-d, 1) + "cm足りません。";
    },
    tests: [
      [{ "c": 60, "p": 75, "m": 5 }, "70cmで、5cmの余り"],
      [{ "c": 65, "p": 70, "m": 5 }, "75cmで、5cm足りません"],
      [{ "c": 56, "p": 66, "m": 5 }, "66cmで、0cmの余り"]
    ]
  });
  KTOOL("kaiten", {
    fields: [
      { id: "w", label: "向きを変える場所の幅 (cm)", value: 140 },
      { id: "d", label: "向きを変える場所の奥行き (cm)", value: 140 }
    ],
    run: function (v) {
      if (!ok(v.w, 30, 1000) || !ok(v.d, 30, 1000)) return NG;
      var s = Math.min(v.w, v.d);
      if (s >= 140) return "短い方の辺は" + r(s, 1) + "cmで、公共の建物の目安140cm角が入ります。";
      return "短い方の辺は" + r(s, 1) + "cmで、140cm角には" + r(140 - s, 1) + "cm足りません。実物で向きを変えられるか確かめてください。";
    },
    tests: [
      [{ "w": 140, "d": 140 }, "140cm角が入ります"],
      [{ "w": 180, "d": 90 }, "50cm足りません"],
      [{ "w": 160, "d": 150 }, "150cmで"]
    ]
  });
  KTOOL("slope", {
    fields: [
      { id: "h", label: "段の高さ (cm)", value: 10 },
      { id: "n", label: "勾配", type: "select", value: "12", options: [["12", "1/12 (自力で登れる目安)"], ["15", "1/15 (望ましい)"], ["8", "1/8 (16cm以下の段に限る)"]] }
    ],
    run: function (v) {
      var n = Number(v.n);
      if (!ok(v.h, 0.5, 100) || (n !== 12 && n !== 15 && n !== 8)) return NG;
      if (n === 8 && v.h > 16) return "1/8は高さ16cm以下の段の扱いです。1/12か1/15で考えてください。";
      return "水平の長さは約" + r(v.h * n, 1) + "cm必要です(勾配1/" + n + ")。";
    },
    tests: [
      [{ "h": 10, "n": "12" }, "約120cm"],
      [{ "h": 16, "n": "8" }, "約128cm"],
      [{ "h": 20, "n": "8" }, "16cm以下"],
      [{ "h": 12, "n": "15" }, "約180cm"]
    ]
  });
  KTOOL("tesuri", {
    fields: [
      { id: "t", label: "大転子の高さ (cm)", value: 80 }
    ],
    run: function (v) {
      if (!ok(v.t, 40, 120)) return NG;
      var a = v.t + 2, b = v.t + 3;
      var note = (b < 75 || a > 85) ? "公共の建物の目安75〜85cmから外れるので、専門の人と確かめてください。" : "公共の建物の目安75〜85cmと重なります。";
      return "大転子に2〜3cmを足すと約" + r(a, 1) + "〜" + r(b, 1) + "cmです。" + note;
    },
    tests: [
      [{ "t": 78 }, "約80〜81cm"],
      [{ "t": 90 }, "約92〜93cm"],
      [{ "t": 68 }, "外れる"]
    ]
  });
})();
