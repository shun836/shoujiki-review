/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function num(x, d) { var p = Math.pow(10, d === undefined ? 1 : d); return String(Math.round(x * p + 1e-9) / p); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }

  KTOOL("sukima", {
    fields: [{ id: "w", label: "本体の幅 (cm)", value: "60" }, { id: "h", label: "本体の高さ (cm)", value: "185" }, { id: "d", label: "本体の奥行 (cm)", value: "60" },
      { id: "l", label: "左の空き (cm)", value: "0.5" }, { id: "r", label: "右の空き (cm)", value: "0.5" }, { id: "t", label: "上の空き (cm)", value: "5" }, { id: "b", label: "背面と前の空きの合計 (cm)", value: "0" },
      { id: "sw", label: "置き場の幅 (cm)", value: "64" }, { id: "sh", label: "置き場の高さ (cm)", value: "195" }, { id: "sd", label: "置き場の奥行 (cm)", value: "70" }],
    run: function (v) {
      if (!ok(v.w, 1, 1000) || !ok(v.h, 1, 1000) || !ok(v.d, 1, 1000) || !ok(v.l, 0, 200) || !ok(v.r, 0, 200) || !ok(v.t, 0, 200) || !ok(v.b, 0, 300) || !ok(v.sw, 1, 2000) || !ok(v.sh, 1, 2000) || !ok(v.sd, 1, 2000)) return "寸法は0以上の数で入れてください。";
      var w = v.w + v.l + v.r, h = v.h + v.t, d = v.d + v.b;
      var rw = v.sw - w, rh = v.sh - h, rd = v.sd - d;
      return [["必要な幅", num(w) + "cm (残り " + num(rw) + "cm)"], ["必要な高さ", num(h) + "cm (残り " + num(rh) + "cm)"], ["必要な奥行", num(d) + "cm (残り " + num(rd) + "cm)"],
        ["判定の目安", rw >= 0 && rh >= 0 && rd >= 0 ? "寸法の上では収まる" : "どこかが足りない"]];
    },
    tests: [[{"w":60,"h":185,"d":60,"l":0.5,"r":0.5,"t":5,"b":0,"sw":64,"sh":195,"sd":70}, "必要な幅 61cm (残り 3cm)"], [{"w":46,"h":27,"d":35,"l":10,"r":4.5,"t":10,"b":10,"sw":60,"sh":45,"sd":45}, "必要な幅 60.5cm (残り -0.5cm)"], [{"w":46,"h":27,"d":35,"l":10,"r":4.5,"t":10,"b":10,"sw":60,"sh":45,"sd":45}, "判定の目安 どこかが足りない"]]
  });

  KTOOL("tv", {
    fields: [{ id: "n", label: "テレビの型 (画面の対角線のインチ)", value: "55" }, { id: "f", label: "左右と上下の枠の幅 (cm、分からなければ1)", value: "1" }],
    run: function (v) {
      if (!ok(v.n, 10, 120) || !ok(v.f, 0, 20)) return "型は10〜120、枠は0〜20で入れてください。";
      var dg = v.n * 2.54, w = dg * 16 / Math.sqrt(337), h = dg * 9 / Math.sqrt(337);
      return [["対角線", "約" + num(dg) + "cm"], ["画面の幅", "約" + num(w) + "cm"], ["画面の高さ", "約" + num(h) + "cm"], ["枠を足した本体の目安", "約" + num(w + 2 * v.f) + "×" + num(h + 2 * v.f) + "cm"]];
    },
    tests: [[{"n":55,"f":1}, "画面の幅 約121.8cm"], [{"n":55,"f":1}, "枠を足した本体の目安 約123.8×70.5cm"], [{"n":43,"f":0}, "画面の高さ 約53.5cm"]]
  });

  KTOOL("magaru", {
    fields: [{ id: "a", label: "手前の廊下の幅 (cm)", value: "80" }, { id: "b", label: "曲がった先の廊下の幅 (cm)", value: "80" }, { id: "d", label: "物の奥行 (水平の幅、cm)", value: "40" }, { id: "L", label: "物の長さ (cm)", value: "140" }],
    run: function (v) {
      if (!ok(v.a, 10, 1000) || !ok(v.b, 10, 1000) || !ok(v.d, 0, 1000) || !ok(v.L, 1, 2000)) return "寸法は正の数で入れてください。";
      if (v.d > Math.min(v.a, v.b)) return "奥行が廊下の幅より大きいので、この向きでは通れません。";
      var m = Infinity, i, t;
      for (i = 1; i < 9000; i++) { t = i * Math.PI / 18000; m = Math.min(m, (v.a * Math.sin(t) + v.b * Math.cos(t) - v.d) / (Math.sin(t) * Math.cos(t))); }
      m = Math.max(m, v.a, v.b);
      return [["通れる長さの上限", "約" + num(m) + "cm"], ["判定の目安", v.L <= m ? "長さは上限以内" : "長さが上限を超える"]];
    },
    tests: [[{"a":80,"b":80,"d":40,"L":140}, "通れる長さの上限 約146.3cm"], [{"a":90,"b":75,"d":30,"L":200}, "通れる長さの上限 約172.9cm"], [{"a":90,"b":75,"d":30,"L":200}, "判定の目安 長さが上限を超える"]]
  });

  KTOOL("taikaku", {
    fields: [{ id: "w", label: "かごの幅 (cm)", value: "140" }, { id: "d", label: "かごの奥行 (cm)", value: "135" }, { id: "h", label: "かごの高さ (cm)", value: "230" }, { id: "L", label: "入れたい物の長さ (cm)", value: "250" }],
    run: function (v) {
      if (!ok(v.w, 1, 1000) || !ok(v.d, 1, 1000) || !ok(v.h, 1, 1000) || !ok(v.L, 1, 2000)) return "寸法は正の数で入れてください。";
      var f = Math.sqrt(v.w * v.w + v.d * v.d), s = Math.sqrt(f * f + v.h * v.h);
      return [["床の対角線", "約" + num(f) + "cm"], ["空間の対角線", "約" + num(s) + "cm"], ["細い棒としての判定", v.L <= s ? "対角線の中に収まる長さ" : "対角線より長い"]];
    },
    tests: [[{"w":140,"d":135,"h":230,"L":250}, "床の対角線 約194.5cm"], [{"w":140,"d":135,"h":230,"L":250}, "空間の対角線 約301.2cm"], [{"w":100,"d":100,"h":200,"L":260}, "細い棒としての判定 対角線より長い"]]
  });

  KTOOL("okosu", {
    fields: [{ id: "H", label: "立てたときの高さ (cm)", value: "185" }, { id: "S", label: "回す向きの短い辺 (cm)", value: "60" }, { id: "c", label: "起こす場所の天井か梁の高さ (cm)", value: "240" }],
    run: function (v) {
      if (!ok(v.H, 1, 1000) || !ok(v.S, 0, 1000) || !ok(v.c, 1, 1000)) return "寸法は正の数で入れてください。";
      var g = Math.sqrt(v.H * v.H + v.S * v.S);
      return [["起こす途中のいちばん高い点", "約" + num(g) + "cm"], ["天井との差", num(v.c - g) + "cm"], ["判定の目安", g < v.c ? "起こせる寸法" : "当たる"]];
    },
    tests: [[{"H":185,"S":60,"c":240}, "起こす途中のいちばん高い点 約194.5cm"], [{"H":185,"S":60,"c":190}, "判定の目安 当たる"], [{"H":135,"S":49.7,"c":200}, "判定の目安 起こせる寸法"]]
  });
})();
