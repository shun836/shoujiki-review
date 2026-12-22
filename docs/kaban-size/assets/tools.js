/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-9) / p); }
  var NG = "数字を入れてください。";
  function dims(v) { return ok(v.h, 1, 300) && ok(v.w, 1, 300) && ok(v.d, 1, 300); }
  var DIMS = [{ id: "h", label: "高さ (cm)", value: 55 }, { id: "w", label: "幅 (cm)", value: 40 }, { id: "d", label: "奥行 (cm)", value: 25 }];

  KTOOL("sanpen", {
    fields: DIMS,
    run: function (v) {
      if (!dims(v)) return NG;
      var s = v.h + v.w + v.d;
      var a = s <= 115 ? "115cm以内" : "115cmを超える";
      var b = s <= 158 ? "158cm以内" : "158cmを超える";
      var c = s <= 160 ? "160cm以下" : s <= 250 ? "160cm超250cm以内(特大荷物)" : "250cm超";
      return "3辺の合計は" + r(s, 1) + "cm。機内の目安は" + a + "、預け荷物は" + b + "、新幹線は" + c + "。";
    },
    tests: [
      [{ "h": 55, "w": 40, "d": 20 }, "3辺の合計は115cm。機内の目安は115cm以内"],
      [{ "h": 55, "w": 40, "d": 25 }, "3辺の合計は120cm。機内の目安は115cmを超える"],
      [{ "h": 80, "w": 55, "d": 30 }, "預け荷物は158cmを超える、新幹線は160cm超250cm以内(特大荷物)"]
    ]
  });
  KTOOL("litre", {
    fields: [{ id: "h", label: "縦 (cm)", value: 45 }, { id: "w", label: "横 (cm)", value: 30 }, { id: "d", label: "奥行 (cm)", value: 15 }],
    run: function (v) {
      if (!dims(v)) return NG;
      return "容量は約" + r(v.h * v.w * v.d / 1000, 2) + "L(箱の形として計算)。";
    },
    tests: [
      [{ "h": 45, "w": 30, "d": 15 }, "容量は約20.25L"],
      [{ "h": 55, "w": 40, "d": 25 }, "容量は約55L"]
    ]
  });
  KTOOL("wh", {
    fields: [{ id: "mah", label: "容量 (mAh)", value: 10000 }, { id: "v", label: "定格電圧 (V)", value: 3.7 }],
    run: function (v) {
      if (!ok(v.mah, 100, 200000) || !ok(v.v, 1, 30)) return NG;
      var w = v.mah * v.v / 1000;
      var s = w <= 100 ? "100Wh以下" : w <= 160 ? "100Whを超え160Wh以下" : "160Whを超える(持ち込めない)";
      return "約" + r(w, 2) + "Wh。区分は" + s + "。";
    },
    tests: [
      [{ "mah": 10000, "v": 3.7 }, "約37Wh。区分は100Wh以下"],
      [{ "mah": 27000, "v": 3.7 }, "約99.9Wh。区分は100Wh以下"],
      [{ "mah": 30000, "v": 3.7 }, "約111Wh。区分は100Whを超え160Wh以下"]
    ]
  });
  KTOOL("inch", {
    fields: [{ id: "i", label: "画面のインチ", value: 14 }, { id: "a", label: "縦横比", type: "select", value: "16:9", options: [["16:9", "16:9"], ["16:10", "16:10"], ["3:2", "3:2"]] }],
    run: function (v) {
      if (!ok(v.i, 5, 100)) return NG;
      var p = String(v.a).split(":"), x = +p[0], y = +p[1], k = v.i * 2.54 / Math.sqrt(x * x + y * y);
      return "画面は幅約" + r(x * k, 1) + "cm、高さ約" + r(y * k, 1) + "cm。本体は外枠の分だけ大きくなります。";
    },
    tests: [
      [{ "i": 14, "a": "16:9" }, "画面は幅約31cm、高さ約17.4cm"],
      [{ "i": 15.6, "a": "16:9" }, "画面は幅約34.5cm、高さ約19.4cm"],
      [{ "i": 13.3, "a": "16:10" }, "画面は幅約28.6cm、高さ約17.9cm"]
    ]
  });
  KTOOL("omosa", {
    fields: [
      { id: "bag", label: "かばん本体 (kg)", value: 2.5 },
      { id: "a", label: "衣類 (kg)", value: 3 },
      { id: "b", label: "靴・洗面用品 (kg)", value: 1.5 },
      { id: "c", label: "電子機器 (kg)", value: 1 },
      { id: "d", label: "身の回り品のかばん全体 (kg)", value: 2 },
      { id: "lim", label: "上限 (kg)", value: 10 }
    ],
    run: function (v) {
      var ids = ["bag", "a", "b", "c", "d"], s = 0, i;
      for (i = 0; i < ids.length; i++) { if (!ok(v[ids[i]], 0, 100)) return NG; s += v[ids[i]]; }
      if (!ok(v.lim, 1, 100)) return NG;
      var rest = Math.round((v.lim - s) * 100) / 100;
      return "合計は" + r(s, 2) + "kg。" + (rest >= 0 ? "上限まであと" + r(rest, 2) + "kg。" : "上限を" + r(-rest, 2) + "kg超えています。");
    },
    tests: [
      [{ "bag": 2.5, "a": 3, "b": 1.5, "c": 1, "d": 2, "lim": 10 }, "合計は10kg。上限まであと0kg。"],
      [{ "bag": 3, "a": 4, "b": 1.5, "c": 1.5, "d": 2, "lim": 10 }, "合計は12kg。上限を2kg超えています。"]
    ]
  });
})();
