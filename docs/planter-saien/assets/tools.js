/* 計算の式は rules.py と同じ。tests は rules.py が読んで解き直す */
(function () {
  function r1(x) { return String(Math.round(x * 10) / 10); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }

  KTOOL("tsuchi", {
    fields: [{ id: "s", label: "鉢の形", type: "select", options: [["k", "長方形"], ["m", "丸鉢"]], value: "k" },
      { id: "a", label: "内側の長さ、丸鉢は直径 (cm)", value: "60" }, { id: "b", label: "内側の幅 (cm・丸鉢は使いません)", value: "20" },
      { id: "d", label: "内側の深さ (cm)", value: "25" }, { id: "u", label: "上の空き (cm)", value: "3" }, { id: "g", label: "鉢底石の厚さ (cm)", value: "0" }],
    run: function (v) {
      if (!ok(v.a, 1, 300) || !ok(v.d, 1, 200) || !ok(v.u, 0, 50) || !ok(v.g, 0, 50)) return "寸法は正の数で入れてください。";
      if (v.s !== "m" && !ok(v.b, 1, 300)) return "幅を入れてください。";
      var h = v.d - v.u - v.g;
      if (h <= 0) return "空きと石の厚さが深さ以上です。";
      var area = v.s === "m" ? 3.14 * v.a * v.a / 4 : v.a * v.b;
      return [["培養土", r1(area * h / 1000) + "L"], ["鉢底石", r1(area * v.g / 1000) + "L"], ["培養土の乾いた重さ", r1(area * h / 1000 * 0.4) + "～" + r1(area * h / 1000 * 0.6) + "kg"]];
    },
    tests: [[{"s":"k","a":60,"b":20,"d":25,"u":3,"g":0}, "培養土 26.4L"], [{"s":"k","a":60,"b":20,"d":30,"u":3,"g":5}, "鉢底石 6L"], [{"s":"m","a":30,"b":0,"d":30,"u":3,"g":0}, "培養土 19.1L"], [{"s":"k","a":60,"b":20,"d":25,"u":3,"g":0}, "10.6～15.8kg"]]
  });

  KTOOL("gou", {
    fields: [{ id: "n", label: "号数", value: "8" }, { id: "u", label: "上の空き (cm)", value: "3" }],
    run: function (v) {
      if (!ok(v.n, 2, 30) || !ok(v.u, 0, 20)) return "号数は2～30で入れてください。";
      var d = v.n * 3, h = d - v.u;
      if (h <= 0) return "空きが大きすぎます。";
      return [["直径の目安", r1(d) + "cm"], ["深さを直径と同じにした筒の土の量", r1(3.14 * d * d / 4 * h / 1000) + "L"]];
    },
    tests: [[{"n":8,"u":3}, "直径の目安 24cm"], [{"n":8,"u":3}, "土の量 9.5L"], [{"n":10,"u":3}, "土の量 19.1L"], [{"n":5,"u":2}, "土の量 2.3L"]]
  });

  KTOOL("kabusu", {
    fields: [{ id: "l", label: "鉢の内側の長さ (cm)", value: "65" }, { id: "k", label: "株の間 (cm)", value: "10" }, { id: "e", label: "端の余白 (cm)", value: "5" }, { id: "n", label: "列の数", value: "1" }],
    run: function (v) {
      if (!ok(v.l, 1, 500) || !ok(v.k, 1, 200) || !ok(v.e, 0, 100) || !ok(v.n, 1, 10) || v.n !== Math.floor(v.n)) return "正の数を入れてください。";
      var s = v.l - 2 * v.e;
      if (s < 0) return "端の余白が長さより大きいです。";
      var one = Math.floor(s / v.k) + 1;
      return [["1列の株数", one + "株"], ["合計", one * v.n + "株"]];
    },
    tests: [[{"l":65,"k":10,"e":5,"n":1}, "1列の株数 6株"], [{"l":65,"k":5,"e":5,"n":2}, "合計 24株"], [{"l":65,"k":20,"e":5,"n":1}, "1列の株数 3株"]]
  });

  KTOOL("netto", {
    fields: [{ id: "l", label: "鉢の長さ (cm)", value: "65" }, { id: "w", label: "鉢の幅 (cm)", value: "22" }, { id: "h", label: "アーチの高さ (cm)", value: "30" }, { id: "s", label: "すそ (cm)", value: "10" }],
    run: function (v) {
      if (!ok(v.l, 1, 500) || !ok(v.w, 1, 300) || !ok(v.h, 1, 300) || !ok(v.s, 0, 100)) return "寸法は正の数で入れてください。";
      var add = 2 * v.h + 2 * v.s;
      return [["ネットの長さ", r1(v.l + add) + "cm以上"], ["ネットの幅", r1(v.w + add) + "cm以上"]];
    },
    tests: [[{"l":65,"w":22,"h":30,"s":10}, "ネットの長さ 145cm以上"], [{"l":65,"w":22,"h":30,"s":10}, "ネットの幅 102cm以上"], [{"l":40,"w":20,"h":25,"s":10}, "ネットの幅 90cm以上"]]
  });
})();
