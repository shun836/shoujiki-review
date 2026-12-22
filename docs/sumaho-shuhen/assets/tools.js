/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r1(x) { return (Math.floor(x * 10 + 0.5 + 1e-7) / 10).toFixed(1); }
  var NG = "数字を確かめてください。";
  KTOOL("gamen", {
    fields: [{ id: "i", label: "画面のインチ (対角線)", value: "6.3" }, { id: "a", label: "縦横比の横 (長いほう)", value: "19.5" }, { id: "b", label: "縦横比の縦 (短いほう)", value: "9" }],
    run: function (v) {
      if (!ok(v.i, 3, 30) || !ok(v.a, 1, 30) || !ok(v.b, 1, 30)) return NG;
      var d = v.i * 2.54, h = Math.sqrt(v.a * v.a + v.b * v.b);
      return [["対角線", r1(d) + "cm"], ["長いほうの辺", r1(d * v.a / h) + "cm"], ["短いほうの辺", r1(d * v.b / h) + "cm"]];
    },
    tests: [[{"i":6,"a":4,"b":3}, "長いほうの辺 12.2cm"], [{"i":6,"a":16,"b":9}, "短いほうの辺 7.5cm"], [{"i":6,"a":19.5,"b":9}, "長いほうの辺 13.8cm"]]
  });
  KTOOL("juden", {
    fields: [{ id: "m", label: "電池の容量 (mAh)", value: "4000" }, { id: "u", label: "電池の電圧 (V・仮定3.8)", value: "3.8" }, { id: "w", label: "端末が受ける電力 (W)", value: "18" }, { id: "e", label: "効率 (仮定0.8)", value: "0.8" }],
    run: function (v) {
      if (!ok(v.m, 100, 30000) || !ok(v.u, 3, 5) || !ok(v.w, 1, 240) || !ok(v.e, 0.3, 1)) return NG;
      var wh = v.m * v.u / 1000, h = wh / (v.w * v.e);
      return [["電池の量", r1(wh) + "Wh"], ["時間の目安", "約" + r1(h) + "時間"]];
    },
    tests: [[{"m":4000,"u":3.8,"w":18,"e":0.8}, "約1.1時間"], [{"m":4000,"u":3.8,"w":5,"e":0.8}, "約3.8時間"], [{"m":8000,"u":3.8,"w":20,"e":0.8}, "約1.9時間"]]
  });
  KTOOL("nikuchi", {
    fields: [{ id: "l", label: "充電器の2口使用時の合計 (W)", value: "95" }, { id: "a", label: "機器Aに必要なW", value: "65" }, { id: "b", label: "機器Bに必要なW", value: "30" }],
    run: function (v) {
      if (!ok(v.l, 1, 300) || !ok(v.a, 0, 240) || !ok(v.b, 0, 240)) return NG;
      var s = v.a + v.b;
      return [["必要な合計", r1(s) + "W"], ["判定", s <= v.l ? "合計の枠に収まります (余り" + r1(v.l - s) + "W)" : "枠を超えます (不足" + r1(s - v.l) + "W)"]];
    },
    tests: [[{"l":95,"a":65,"b":30}, "収まります (余り0.0W)"], [{"l":95,"a":100,"b":30}, "不足35.0W"], [{"l":67,"a":45,"b":20}, "余り2.0W"]]
  });
  KTOOL("maisuu", {
    fields: [{ id: "g", label: "空き容量 (GB)", value: "64" }, { id: "p", label: "写真1枚の大きさ (MB)", value: "3" }, { id: "m", label: "動画1分の大きさ (MB)", value: "350" }],
    run: function (v) {
      if (!ok(v.g, 0.1, 4000) || !ok(v.p, 0.1, 200) || !ok(v.m, 1, 10000)) return NG;
      return [["写真", "約" + Math.floor(v.g * 1000 / v.p) + "枚"], ["動画", "約" + Math.floor(v.g * 1000 / v.m) + "分"]];
    },
    tests: [[{"g":64,"p":3,"m":350}, "約21333枚"], [{"g":128,"p":3,"m":350}, "約365分"], [{"g":16,"p":3,"m":350}, "約5333枚"]]
  });
  KTOOL("data", {
    fields: [{ id: "q", label: "画質 (Netflixの案内の上限)", type: "select", options: [["0.3", "低 0.3GB/時"], ["0.7", "中 0.7GB/時"], ["1", "標準 1GB/時"], ["3", "HD 3GB/時"], ["7", "4K 7GB/時"]], value: "3" }, { id: "h", label: "1日に見る時間", value: "1" }, { id: "d", label: "日数", value: "30" }],
    run: function (v) {
      var q = Number(v.q);
      if (!ok(q, 0.3, 7) || !ok(v.h, 0, 24) || !ok(v.d, 1, 31)) return NG;
      return [["データ量の上限の目安", "約" + r1(q * v.h * v.d) + "GB"]];
    },
    tests: [[{"q":"3","h":1,"d":30}, "約90.0GB"], [{"q":"1","h":2,"d":30}, "約60.0GB"], [{"q":"0.3","h":1,"d":10}, "約3.0GB"]]
  });
})();
