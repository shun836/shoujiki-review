/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。";
  KTOOL("kosu", {
    fields: [
      { id: "w", label: "置き場の内側の幅 (cm)", value: 80 },
      { id: "d", label: "置き場の内側の奥行き (cm)", value: 55 },
      { id: "h", label: "置き場の内側の高さ (cm)", value: 75 },
      { id: "bw", label: "箱の外寸の幅 (cm)", value: 39 },
      { id: "bd", label: "箱の外寸の奥行き (cm)", value: 53 },
      { id: "bh", label: "箱の外寸の高さ (cm)", value: 23 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 1000) || !ok(v.d, 1, 1000) || !ok(v.h, 1, 1000) || !ok(v.bw, 1, 500) || !ok(v.bd, 1, 500) || !ok(v.bh, 1, 500)) return NG;
      var a = Math.floor(v.w / v.bw + 1e-9), b = Math.floor(v.d / v.bd + 1e-9), c = Math.floor(v.h / v.bh + 1e-9);
      return "幅に" + a + "個、奥行きに" + b + "個、高さに" + c + "段で、合わせて" + (a * b * c) + "個です(向きは変えず、すき間を見ていない計算です)。";
    },
    tests: [
      [{ "w": 80, "d": 55, "h": 75, "bw": 39, "bd": 53, "bh": 23 }, "合わせて6個"],
      [{ "w": 170, "d": 75, "h": 80, "bw": 39, "bd": 74, "bh": 23 }, "合わせて12個"],
      [{ "w": 73.5, "d": 33.5, "h": 30, "bw": 25, "bd": 33, "bh": 20 }, "合わせて2個"]
    ]
  });
  KTOOL("dan", {
    fields: [
      { id: "H", label: "使える高さ (cm)", value: 170 },
      { id: "s", label: "先に引く長さ (服の丈など、cm)", value: 110 },
      { id: "y", label: "余裕 (cm)", value: 5 },
      { id: "b", label: "1段に要る高さ (cm)", value: 23 }
    ],
    run: function (v) {
      if (!ok(v.H, 1, 1000) || !ok(v.s, 0, 1000) || !ok(v.y, 0, 200) || !ok(v.b, 1, 300)) return NG;
      var rest = v.H - v.s - v.y;
      if (rest < v.b) return "残りの高さは" + r(Math.max(rest, 0), 1) + "cmで、1段も入りません。";
      var n = Math.floor(rest / v.b + 1e-9);
      return "残りの高さは" + r(rest, 1) + "cmで、" + n + "段入ります(余りは" + r(rest - n * v.b, 1) + "cm)。";
    },
    tests: [
      [{ "H": 170, "s": 110, "y": 5, "b": 23 }, "残りの高さは55cmで、2段"],
      [{ "H": 170, "s": 80, "y": 5, "b": 23 }, "3段"],
      [{ "H": 170, "s": 0, "y": 0, "b": 28 }, "6段"],
      [{ "H": 50, "s": 40, "y": 5, "b": 23 }, "1段も入りません"]
    ]
  });
  KTOOL("kajuu", {
    fields: [
      { id: "a", label: "1段目に載せる重さ (kg)", value: 40 },
      { id: "b", label: "2段目に載せる重さ (kg)", value: 30 },
      { id: "c", label: "3段目に載せる重さ (kg)", value: 20 },
      { id: "d", label: "4段目に載せる重さ (kg)", value: 10 },
      { id: "p", label: "棚板1枚の耐荷重 (kg)", value: 75 },
      { id: "t", label: "全体の耐荷重 (kg)", value: 300 }
    ],
    run: function (v) {
      if (!ok(v.a, 0, 2000) || !ok(v.b, 0, 2000) || !ok(v.c, 0, 2000) || !ok(v.d, 0, 2000) || !ok(v.p, 1, 2000) || !ok(v.t, 1, 5000)) return NG;
      var sum = v.a + v.b + v.c + v.d, max = Math.max(v.a, v.b, v.c, v.d);
      var one = max > v.p ? "棚板1枚の値を超える段があります" : "どの段も棚板1枚の値の範囲内です";
      var all = sum > v.t ? "全体の値を超えます" : "全体の値まであと" + r(v.t - sum, 1) + "kgです";
      return "合計は" + r(sum, 1) + "kgです。" + one + "。" + all + "。";
    },
    tests: [
      [{ "a": 40, "b": 30, "c": 20, "d": 10, "p": 75, "t": 300 }, "合計は100kgです。どの段も棚板1枚の値の範囲内です。全体の値まであと200kg"],
      [{ "a": 120, "b": 120, "c": 120, "d": 120, "p": 125, "t": 375 }, "全体の値を超えます"],
      [{ "a": 90, "b": 10, "c": 10, "d": 10, "p": 75, "t": 300 }, "超える段があります"]
    ]
  });
  KTOOL("hon", {
    fields: [
      { id: "w", label: "紙の横 (mm)", value: 210 },
      { id: "h", label: "紙の縦 (mm)", value: 297 },
      { id: "p", label: "ページ数", value: 200 },
      { id: "g", label: "紙の坪量 (g/m2)", value: 64 },
      { id: "n", label: "冊数", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.w, 50, 600) || !ok(v.h, 50, 600) || !ok(v.p, 2, 3000) || !ok(v.g, 20, 400) || !ok(v.n, 1, 10000)) return NG;
      var one = v.w / 1000 * v.h / 1000 * v.g * (v.p / 2);
      return "本文の紙は1冊約" + r(one, 0) + "g、" + r(v.n, 0) + "冊で約" + r(one * v.n / 1000, 1) + "kgです(表紙は含みません)。";
    },
    tests: [
      [{ "w": 210, "h": 297, "p": 200, "g": 64, "n": 1 }, "1冊約399g"],
      [{ "w": 182, "h": 257, "p": 300, "g": 64, "n": 20 }, "20冊で約9kg"],
      [{ "w": 105, "h": 148, "p": 320, "g": 60, "n": 40 }, "40冊で約6kg"]
    ]
  });
  KTOOL("kome", {
    fields: [
      { id: "g", label: "1日に炊く合数", value: 3 },
      { id: "d", label: "日数", value: 14 }
    ],
    run: function (v) {
      if (!ok(v.g, 0.5, 30) || !ok(v.d, 1, 366)) return NG;
      return "約" + r(v.g * 150 * v.d / 1000, 1) + "kgです(1合を約150gとした計算)。";
    },
    tests: [
      [{ "g": 3, "d": 14 }, "約6.3kg"],
      [{ "g": 2, "d": 30 }, "約9kg"],
      [{ "g": 1, "d": 30 }, "約4.5kg"]
    ]
  });
  KTOOL("youseki", {
    fields: [
      { id: "w", label: "幅 (cm)", value: 30 },
      { id: "d", label: "奥行き (cm)", value: 40 },
      { id: "h", label: "高さ (cm)", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 500) || !ok(v.d, 1, 500) || !ok(v.h, 1, 500)) return NG;
      return "約" + r(v.w * v.d * v.h / 1000, 1) + "Lです。";
    },
    tests: [
      [{ "w": 30, "d": 40, "h": 20 }, "約24L"],
      [{ "w": 44.3, "d": 32.5, "h": 26.4 }, "約38L"],
      [{ "w": 44.3, "d": 32.5, "h": 39.3 }, "約56.6L"]
    ]
  });
})();
