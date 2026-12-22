/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function r1(x) { return (Math.floor(x * 10 + 0.5) / 10).toFixed(1); }
  function r0(x) { return String(Math.floor(x + 0.5)); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  KTOOL("denki", {
    fields: [{ id: "w", label: "消費電力 (W)", value: "22" }, { id: "h", label: "1日に使う時間", value: "8" }, { id: "t", label: "単価 (円/kWh)", value: "31" }],
    run: function (v) {
      if (!ok(v.w, 0.1, 2000) || !ok(v.h, 0, 24) || !ok(v.t, 1, 100)) return "消費電力は0.1〜2000W、時間は0〜24、単価は1〜100円で入れてください。";
      var d = v.w / 1000 * v.h * v.t;
      return [["1日の電気代", "約" + r1(d) + "円"], ["30日分", "約" + r0(d * 30) + "円"]];
    },
    tests: [[{"w":22,"h":8,"t":31}, "約5.5円"], [{"w":40,"h":8,"t":31}, "約9.9円"], [{"w":1.5,"h":8,"t":31}, "約0.4円"]]
  });
  KTOOL("kasa", {
    fields: [{ id: "r", label: "親骨の長さ (cm)", value: "50" }, { id: "a", label: "傘の丸み", type: "select", options: [["40", "浅い"], ["60", "中くらい"], ["90", "深い"]], value: "60" }, { id: "s", label: "肩幅 (cm)", value: "40" }],
    run: function (v) {
      var a = Number(v.a);
      if (!ok(v.r, 30, 90) || !ok(v.s, 20, 70) || !(a === 40 || a === 60 || a === 90)) return "親骨は30〜90cm、肩幅は20〜70cmで入れてください。";
      var p = a * Math.PI / 180, w = 2 * v.r * Math.sin(p) / p;
      return [["開いた直径の計算値", "約" + r0(w) + "cm"], ["肩の左右の余り", "それぞれ約" + r0((w - v.s) / 2) + "cm"]];
    },
    tests: [[{"r":50,"a":"60","s":40}, "約83cm"], [{"r":60,"a":"60","s":40}, "約99cm"], [{"r":65,"a":"60","s":40}, "約108cm"]]
  });
  KTOOL("koori", {
    fields: [{ id: "d", label: "器の直径 (cm)", value: "12" }, { id: "h", label: "盛りの高さ (cm)", value: "8" }, { id: "n", label: "杯数", value: "4" }],
    run: function (v) {
      if (!ok(v.d, 5, 25) || !ok(v.h, 2, 20) || !ok(v.n, 1, 30)) return "直径は5〜25cm、高さは2〜20cm、杯数は1〜30で入れてください。";
      var g = Math.PI * v.d * v.d / 4 * v.h * 0.25;
      return [["1杯の氷の目安", "約" + r0(g / 10) * 10 + "g"], ["全部の目安", "約" + r1(g * v.n / 1000) + "kg"]];
    },
    tests: [[{"d":12,"h":8,"n":4}, "約230g"], [{"d":10,"h":6,"n":2}, "約120g"], [{"d":14,"h":9,"n":1}, "約350g"]]
  });
  KTOOL("sudare", {
    fields: [{ id: "w", label: "窓の幅 (cm)", value: "180" }, { id: "s", label: "すだれ1枚の幅 (cm)", value: "88" }, { id: "o", label: "重ねる幅 (cm)", value: "10" }],
    run: function (v) {
      if (!ok(v.w, 30, 600) || !ok(v.s, 30, 300) || !ok(v.o, 0, 29)) return "窓は30〜600cm、すだれは30〜300cm、重ねは0〜29cmで入れてください。";
      var n = v.w <= v.s ? 1 : Math.ceil((v.w - v.o) / (v.s - v.o));
      return [["必要な枚数", n + "枚"], ["並べた幅", (n * v.s - (n - 1) * v.o) + "cm"]];
    },
    tests: [[{"w":180,"s":88,"o":10}, "3枚"], [{"w":88,"s":88,"o":10}, "1枚"], [{"w":160,"s":88,"o":10}, "2枚"]]
  });
  KTOOL("mugicha", {
    fields: [{ id: "p", label: "人数", value: "4" }, { id: "c", label: "1人が1日に飲む杯数", value: "4" }, { id: "m", label: "1杯の量 (mL)", value: "200" }],
    run: function (v) {
      if (!ok(v.p, 1, 20) || !ok(v.c, 1, 20) || !ok(v.m, 50, 500)) return "人数と杯数は1〜20、1杯は50〜500mLで入れてください。";
      var L = v.p * v.c * v.m * 7 / 1000;
      return [["1週間の量", "約" + r1(L) + "L"], ["ティーバッグ (水1Lに1袋の例)", "約" + Math.ceil(L) + "袋"]];
    },
    tests: [[{"p":4,"c":4,"m":200}, "約22.4L"], [{"p":1,"c":4,"m":200}, "約5.6L"], [{"p":2,"c":4,"m":200}, "約12袋"]]
  });
})();
