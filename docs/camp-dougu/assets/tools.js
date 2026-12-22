/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-9) / p); }
  var NG = "数字を入れてください。";
  KTOOL("yuka", {
    fields: [{ id: "w", label: "床の幅 (cm)", value: 200 }, { id: "n", label: "寝る人数", value: 3 }],
    run: function (v) {
      if (!ok(v.w, 50, 800) || !ok(v.n, 1, 20)) return NG;
      var x = v.w / v.n;
      var s = x >= 75 ? "枕元に小物を置く余裕がある幅" : x >= 60 ? "荷物を外に出せば並んで寝られる幅" : "寝返りで隣とぶつかりやすい幅";
      return "1人分は約" + r(x, 0) + "cm。当サイトの目安では" + s + "です。";
    },
    tests: [
      [{ "w": 200, "n": 3 }, "1人分は約67cm。当サイトの目安では荷物を外に出せば"],
      [{ "w": 270, "n": 6 }, "1人分は約45cm。当サイトの目安では寝返りで"],
      [{ "w": 300, "n": 4 }, "1人分は約75cm。当サイトの目安では枕元"]
    ]
  });
  KTOOL("saito", {
    fields: [{ id: "w", label: "テントの幅 (cm)", value: 270 }, { id: "d", label: "テントの奥行 (cm)", value: 270 }, { id: "m", label: "片側の張り出し (cm)", value: 100 }, { id: "sw", label: "区画の幅 (m)", value: 10 }, { id: "sd", label: "区画の奥行 (m)", value: 10 }],
    run: function (v) {
      if (!ok(v.w, 50, 1500) || !ok(v.d, 50, 1500) || !ok(v.m, 0, 500) || !ok(v.sw, 1, 50) || !ok(v.sd, 1, 50)) return NG;
      var a = v.w + v.m * 2, b = v.d + v.m * 2;
      var fit = a <= v.sw * 100 && b <= v.sd * 100 ? "区画に入ります" : "区画に入りきりません";
      return "必要な広さは" + r(a, 0) + "×" + r(b, 0) + "cm。" + fit + "(車や火の場所は別に数えます)。";
    },
    tests: [
      [{ "w": 270, "d": 270, "m": 100, "sw": 10, "sd": 10 }, "必要な広さは470×470cm。区画に入ります"],
      [{ "w": 320, "d": 540, "m": 100, "sw": 6, "sd": 6 }, "必要な広さは520×740cm。区画に入りきりません"]
    ]
  });
  KTOOL("cooler", {
    fields: [{ id: "n", label: "人数", value: 4 }, { id: "d", label: "日数", value: 1 }],
    run: function (v) {
      if (!ok(v.n, 1, 30) || !ok(v.d, 1, 7)) return NG;
      return "容量の目安は約" + r((3 + 2) * v.n * v.d * 1.25, 2) + "L(当サイトの目安)。";
    },
    tests: [
      [{ "n": 4, "d": 1 }, "容量の目安は約25L"],
      [{ "n": 2, "d": 2 }, "容量の目安は約25L"],
      [{ "n": 3, "d": 1 }, "容量の目安は約18.75L"]
    ]
  });
  KTOOL("jikan", {
    fields: [{ id: "wh", label: "電源の容量 (Wh)", value: 500 }, { id: "a", label: "道具1の消費電力 (W)", value: 40 }, { id: "b", label: "道具2の消費電力 (W・なければ0)", value: 0 }],
    run: function (v) {
      if (!ok(v.wh, 10, 20000) || !ok(v.a, 1, 3000) || !ok(v.b, 0, 3000)) return NG;
      return "使える時間の見積もりは約" + r(v.wh * 0.8 / (v.a + v.b), 1) + "時間。";
    },
    tests: [
      [{ "wh": 500, "a": 40, "b": 0 }, "約10時間"],
      [{ "wh": 500, "a": 10, "b": 10 }, "約20時間"],
      [{ "wh": 300, "a": 60, "b": 0 }, "約4時間"]
    ]
  });
  KTOOL("shokuzai", {
    fields: [{ id: "a", label: "大人の人数", value: 4 }, { id: "k", label: "子どもの人数", value: 2 }],
    run: function (v) {
      if (!ok(v.a, 0, 50) || !ok(v.k, 0, 50) || v.a + v.k < 1) return NG;
      return "肉は約" + r(v.a * 250 + v.k * 150, 0) + "g、野菜は約" + r(v.a * 150 + v.k * 100, 0) + "g(当サイトの目安)。";
    },
    tests: [
      [{ "a": 4, "k": 2 }, "肉は約1300g、野菜は約800g"],
      [{ "a": 2, "k": 0 }, "肉は約500g、野菜は約300g"]
    ]
  });
})();
