/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。";
  function gou(d) {
    var n = Math.round((d - 13) * 3 + 1 + 1e-7);
    if (n < 1 || n > 35) return "JISの表(1〜35号)の範囲の外です。測り直してください。";
    return "内径約" + r(d, 2) + "mmは、" + n + "号(表の内径" + r(13 + (n - 1) / 3, 2) + "mm)に最も近い値です。";
  }
  KTOOL("chokkei", {
    fields: [{ id: "d", label: "指輪の内側の直径 (mm)", value: 16.3 }],
    run: function (v) { return ok(v.d, 10, 30) ? gou(v.d) : NG; },
    tests: [
      [{ "d": 16.3 }, "11号"],
      [{ "d": 13 }, "1号"],
      [{ "d": 17.7 }, "15号"]
    ]
  });
  KTOOL("gousuu", {
    fields: [{ id: "c", label: "紙で測った指の周り (mm)", value: 52 }],
    run: function (v) { return ok(v.c, 30, 90) ? gou(v.c / Math.PI) : NG; },
    tests: [
      [{ "c": 52 }, "12号"],
      [{ "c": 47.1 }, "7号"],
      [{ "c": 53.4 }, "13号"]
    ]
  });
  KTOOL("kaigai", {
    fields: [{ id: "n", label: "日本の号数", value: 11 }],
    run: function (v) {
      if (!ok(v.n, 1, 35) || v.n !== Math.floor(v.n)) return "1〜35の整数を入れてください。";
      var d = 13 + (v.n - 1) / 3, circ = d * Math.PI;
      var us = Math.round((d - 11.63) / 0.8128 * 4) / 4;
      var k = Math.round((circ - 40) / 1.25);
      var uk = k >= -2 && k <= 23 ? "約" + "ABCDEFGHIJKLMNOPQRSTUVWXYZ".charAt(k + 2) : "Zより大きい";
      return "内径約" + r(d, 2) + "mm。US 約" + us + "、EU 約" + r(circ, 0) + "、UK " + uk + " (出典やメーカーで1段ほど違うことがあります)。";
    },
    tests: [
      [{ "n": 11 }, "US 約5.75、EU 約51、UK 約L"],
      [{ "n": 9 }, "US 約5、EU 約49、UK 約J"],
      [{ "n": 13 }, "US 約6.5、EU 約53、UK 約N"]
    ]
  });
  KTOOL("tekubi", {
    fields: [{ id: "w", label: "手首まわり (cm)", value: 15 }],
    run: function (v) {
      if (!ok(v.w, 10, 25)) return NG;
      return "ブレスレットの内周の目安は" + r(v.w + 1, 1) + "〜" + r(v.w + 2, 1) + "cm、腕時計のベルトは指1本のゆとりで" + r(v.w + 0.5, 1) + "〜" + r(v.w + 1, 1) + "cmです(当サイトの目安)。";
    },
    tests: [
      [{ "w": 15 }, "内周の目安は16〜17cm"],
      [{ "w": 16.5 }, "内周の目安は17.5〜18.5cm"],
      [{ "w": 14 }, "14.5〜15cm"]
    ]
  });
  KTOOL("carat", {
    fields: [
      { id: "m", label: "換算の向き", type: "select", value: "ct", options: [["ct", "カラット(ct)からグラム"], ["g", "グラムからカラット(ct)"]] },
      { id: "x", label: "数字", value: 0.5 }
    ],
    run: function (v) {
      if (!ok(v.x, 0, 10000)) return NG;
      return v.m === "g" ? r(v.x, 3) + "gは" + r(v.x / 0.2, 3) + "ctです。" : r(v.x, 3) + "ctは" + r(v.x * 0.2, 3) + "gです。";
    },
    tests: [
      [{ "m": "ct", "x": 0.5 }, "0.5ctは0.1g"],
      [{ "m": "g", "x": 1 }, "1gは5ct"],
      [{ "m": "ct", "x": 1.25 }, "1.25ctは0.25g"]
    ]
  });
  KTOOL("megane", {
    fields: [
      { id: "a", label: "レンズ幅 (□の前)", value: 52 },
      { id: "b", label: "ブリッジ幅 (□の後)", value: 18 },
      { id: "t", label: "テンプルの長さ", value: 140 }
    ],
    run: function (v) {
      if (!ok(v.a, 30, 80) || !ok(v.b, 10, 30) || !ok(v.t, 100, 180)) return NG;
      return "表示は" + v.a + "□" + v.b + "-" + v.t + "。前の幅の目安(レンズ幅×2+ブリッジ)は" + r(v.a * 2 + v.b, 0) + "mm、つるは" + r(v.t / 10, 1) + "cmです。";
    },
    tests: [
      [{ "a": 52, "b": 18, "t": 140 }, "は122mm、つるは14cm"],
      [{ "a": 50, "b": 17, "t": 135 }, "は117mm、つるは13.5cm"],
      [{ "a": 54, "b": 16, "t": 145 }, "は124mm"]
    ]
  });
})();
