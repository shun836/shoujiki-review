/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  var WD = "日月火水木金土", DAY = 86400000;
  function day(y, m, d) { return Date.UTC(y, m - 1, d); }
  function fmt(t) { var x = new Date(t); return (x.getUTCMonth() + 1) + "月" + x.getUTCDate() + "日(" + WD[x.getUTCDay()] + ")"; }
  function wd(t) { return new Date(t).getUTCDay(); }
  function satBefore(t) { var s = t - DAY; while (wd(s) !== 6 || s + DAY >= t) s -= DAY; return s; }
  function okYear(y) { return y === Math.floor(y) && y >= 2027 && y <= 2099; }
  function num(x) { return String(Math.round(x * 100) / 100); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }

  KTOOL("gyakusan", {
    fields: [{ id: "y", label: "ひな祭りを迎える年", value: "2027" }],
    run: function (v) {
      if (!okYear(v.y)) return "2027〜2099の年を整数で入れてください。";
      var h = day(v.y, 3, 3), late = h - 7 * DAY, s = late; while (wd(s) !== 6) s -= DAY;
      var a = h + DAY; while (wd(a) !== 6) a += DAY;
      var z = day(v.y, 4, 10); while (wd(z) !== 6) z -= DAY;
      return [["飾り始めの目安", "立春の頃(2月4日ごろ)から"], ["遅くとも飾る日", fmt(late)], ["その前の最後の土曜", fmt(s)],
        ["宵節句", fmt(h - DAY)], ["ひな祭り", fmt(h)], ["しまう候補の最初の土曜", fmt(a)], ["4月10日までの最後の土曜", fmt(z)]];
    },
    tests: [[{"y":2027}, "遅くとも飾る日 2月24日(水)"], [{"y":2028}, "遅くとも飾る日 2月25日(金)"], [{"y":2027}, "しまう候補の最初の土曜 3月6日(土)"], [{"y":2027}, "4月10日までの最後の土曜 4月10日(土)"]]
  });

  KTOOL("youbi", {
    fields: [{ id: "y", label: "調べたい年", value: "2027" }],
    run: function (v) {
      if (!okYear(v.y)) return "2027〜2099の年を整数で入れてください。";
      var h = day(v.y, 3, 3), s = satBefore(h);
      return [["3月3日", WD[wd(h)] + "曜日"], ["直前の土日", fmt(s) + "・" + fmt(s + DAY)]];
    },
    tests: [[{"y":2027}, "3月3日 水曜日"], [{"y":2029}, "3月3日 土曜日"], [{"y":2029}, "直前の土日 2月24日(土)・2月25日(日)"]]
  });

  KTOOL("sumeshi", {
    fields: [{ id: "a", label: "大人の人数", value: "4" }, { id: "c", label: "子どもの人数 (大人の半分で計算)", value: "0" }],
    run: function (v) {
      if (!ok(v.a, 0, 100) || !ok(v.c, 0, 100) || v.a !== Math.floor(v.a) || v.c !== Math.floor(v.c) || v.a + v.c === 0) return "人数は0以上の整数で、合わせて1人以上にしてください。";
      var go = (v.a + v.c * 0.5) * 0.75;
      return [["米", num(go) + "合 (約" + Math.round(go * 150) + "g)"], ["米酢", "大さじ" + num(go * 4 / 3) + " (約" + Math.round(go * 20) + "mL)"],
        ["砂糖", "大さじ" + num(go)], ["塩", "小さじ" + num(go / 3)]];
    },
    tests: [[{"a":4,"c":0}, "米 3合 (約450g)"], [{"a":4,"c":0}, "米酢 大さじ4 (約60mL)"], [{"a":7,"c":0}, "米 5.25合"], [{"a":2,"c":2}, "米 2.25合"]]
  });

  KTOOL("sunpou", {
    fields: [{ id: "w", label: "飾りの幅 (cm)", value: "57" }, { id: "d", label: "飾りの奥行 (cm)", value: "30" }, { id: "h", label: "飾りの高さ (cm)", value: "35" },
      { id: "sw", label: "置き場所の幅 (cm)", value: "60" }, { id: "sd", label: "置き場所の奥行 (cm)", value: "40" }, { id: "sh", label: "置き場所の高さ (cm)", value: "45" }],
    run: function (v) {
      var keys = ["w", "d", "h", "sw", "sd", "sh"];
      for (var i = 0; i < keys.length; i++) if (!ok(v[keys[i]], 1, 1000)) return "寸法は1〜1000cmの数で入れてください。";
      var f = function (need, have) { return "必要" + num(need) + "cm: " + (have >= need ? "入ります" : "あと" + num(need - have) + "cm足りません"); };
      return [["幅", f(v.w + 6, v.sw)], ["奥行", f(v.d + 3, v.sd)], ["高さ", f(v.h + 5, v.sh)]];
    },
    tests: [[{"w":57,"d":30,"h":35,"sw":60,"sd":40,"sh":45}, "幅 必要63cm: あと3cm足りません"], [{"w":57,"d":30,"h":35,"sw":63,"sd":33,"sh":40}, "高さ 必要40cm: 入ります"], [{"w":40,"d":30,"h":35,"sw":50,"sd":30,"sh":45}, "奥行 必要33cm: あと3cm足りません"]]
  });
})();
