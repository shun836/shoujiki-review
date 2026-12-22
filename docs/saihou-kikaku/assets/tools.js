/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  KTOOL("youjaku", {
    fields: [
      { id: "w", label: "部品の仕上がり幅(cm)", value: 30 },
      { id: "h", label: "部品の仕上がり高さ(cm)", value: 25 },
      { id: "a", label: "縫い代(cm)", value: 1 },
      { id: "n", label: "枚数", value: 8 },
      { id: "f", label: "布幅(cm)", value: 110 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 500) || !ok(v.h, 1, 500) || !ok(v.a, 0, 10) || !ok(v.n, 1, 500) || !ok(v.f, 30, 300)) return "数字を入れてください。";
      var cw = v.w + 2 * v.a, ch = v.h + 2 * v.a, per = Math.floor(v.f / cw);
      if (per < 1) return "部品の幅が布幅より大きく、横に入りません。向きや布幅を見直してください。";
      var rows = Math.ceil(Math.ceil(v.n) / per), len = Math.round(rows * ch * 10) / 10;
      return "横に" + per + "枚 × " + rows + "段。必要な長さ " + len + "cm(買う目安 " + Math.ceil(len / 10) * 10 + "cm)";
    },
    tests: [
      [{ "w": 30, "h": 25, "a": 1, "n": 8, "f": 110 }, "必要な長さ 81cm(買う目安 90cm)"],
      [{ "w": 40, "h": 40, "a": 1, "n": 4, "f": 90 }, "横に2枚 × 2段"],
      [{ "w": 120, "h": 30, "a": 1, "n": 1, "f": 110 }, "横に入りません"]
    ]
  });
  KTOOL("gauge", {
    fields: [
      { id: "s", label: "10cmの目数", value: 20 },
      { id: "r", label: "10cmの段数", value: 28 },
      { id: "w", label: "作りたい幅(cm)", value: 30 },
      { id: "l", label: "作りたい長さ(cm)", value: 150 }
    ],
    run: function (v) {
      if (!ok(v.s, 1, 100) || !ok(v.r, 1, 150) || !ok(v.w, 1, 300) || !ok(v.l, 1, 500)) return "数字を入れてください。";
      return "目数 " + Math.round(v.s * v.w / 10) + "目、段数 " + Math.round(v.r * v.l / 10) + "段";
    },
    tests: [
      [{ "s": 20, "r": 28, "w": 30, "l": 150 }, "目数 60目、段数 420段"],
      [{ "s": 15, "r": 20, "w": 18, "l": 110 }, "目数 27目、段数 220段"]
    ]
  });
  KTOOL("tamasu", {
    fields: [
      { id: "sw", label: "試し編みの幅(cm)", value: 15 },
      { id: "sh", label: "試し編みの高さ(cm)", value: 15 },
      { id: "sg", label: "試し編みの重さ(g)", value: 12 },
      { id: "w", label: "作品の幅(cm)", value: 30 },
      { id: "h", label: "作品の長さ(cm)", value: 150 },
      { id: "b", label: "1玉の重さ(g)", value: 40 },
      { id: "m", label: "余裕(%)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.sw, 5, 100) || !ok(v.sh, 5, 100) || !ok(v.sg, 0.5, 2000) || !ok(v.w, 1, 500) || !ok(v.h, 1, 500) || !ok(v.b, 5, 1000) || !ok(v.m, 0, 100)) return "数字を入れてください。";
      var g = v.sg * (v.w * v.h) / (v.sw * v.sh) * (100 + v.m) / 100;
      var balls = Math.ceil(Math.round(g / v.b * 1e6) / 1e6);
      return "必要な重さ 約" + Math.round(g) + "g、玉数 " + balls + "玉";
    },
    tests: [
      [{ "sw": 15, "sh": 15, "sg": 12, "w": 30, "h": 150, "b": 40, "m": 10 }, "約264g、玉数 7玉"],
      [{ "sw": 15, "sh": 15, "sg": 9, "w": 15, "h": 120, "b": 40, "m": 0 }, "約72g、玉数 2玉"]
    ]
  });
  KTOOL("bias", {
    fields: [
      { id: "l", label: "包む辺の長さの合計(cm)", value: 120 },
      { id: "o", label: "重ねるぶん(cm)", value: 5 },
      { id: "c", label: "テープの裁ち幅(cm)", value: 3.6 }
    ],
    run: function (v) {
      if (!ok(v.l, 1, 5000) || !ok(v.o, 0, 100) || !ok(v.c, 0.5, 20)) return "数字を入れてください。";
      var n = Math.round((v.l + v.o) * 10) / 10, side = Math.ceil(Math.sqrt(n * v.c * 1.3));
      return "必要な長さ " + n + "cm。布は一辺約" + side + "cmの正方形が出発点(目安)";
    },
    tests: [
      [{ "l": 120, "o": 5, "c": 3.6 }, "必要な長さ 125cm。布は一辺約25cm"],
      [{ "l": 300, "o": 5, "c": 4 }, "必要な長さ 305cm。布は一辺約40cm"]
    ]
  });
})();
