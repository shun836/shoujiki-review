/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。";
  var W = 2.54 * 16 / Math.sqrt(337), H = 2.54 * 9 / Math.sqrt(337);
  KTOOL("gamen", {
    fields: [ { id: "i", label: "型 (インチ)", value: 55 } ],
    run: function (v) {
      if (!ok(v.i, 10, 150)) return NG;
      return "16対9の画面は幅約" + r(v.i * W, 1) + "cm×高さ約" + r(v.i * H, 1) + "cmです(計算値)。";
    },
    tests: [
      [{ "i": 55 }, "幅約121.8cm×高さ約68.5cm"],
      [{ "i": 32 }, "幅約70.8cm×高さ約39.8cm"],
      [{ "i": 65 }, "幅約143.9cm×高さ約80.9cm"]
    ]
  });
  KTOOL("kyori", {
    fields: [
      { id: "i", label: "型 (インチ)", value: 55 },
      { id: "k", label: "映像の種類", value: "1.5", options: [["1.5", "4K (高さの約1.5倍)"], ["3", "2K・フルハイビジョン (高さの約3倍)"]] }
    ],
    run: function (v) {
      var k = Number(v.k);
      if (!ok(v.i, 10, 150) || (k !== 1.5 && k !== 3)) return NG;
      return "画面の高さは約" + r(v.i * H, 1) + "cm、見る距離の目安は約" + r(v.i * H * k / 100, 2) + "mです(個人差があります)。";
    },
    tests: [
      [{ "i": 55, "k": "1.5" }, "約68.5cm、見る距離の目安は約1.03m"],
      [{ "i": 55, "k": "3" }, "見る距離の目安は約2.05m"],
      [{ "i": 43, "k": "1.5" }, "見る距離の目安は約0.8m"]
    ]
  });
  KTOOL("takasa", {
    fields: [
      { id: "e", label: "座ったときの目の高さ (cm)", value: 110 },
      { id: "d", label: "画面までの距離 (cm)", value: 200 },
      { id: "a", label: "視線を下げる角度 (度)", value: 10 },
      { id: "i", label: "型 (インチ)", value: 55 },
      { id: "s", label: "画面の下の枠と脚の高さ (cm)", value: 8 }
    ],
    run: function (v) {
      if (!ok(v.e, 30, 220) || !ok(v.d, 30, 1000) || !ok(v.a, 0, 30) || !ok(v.i, 10, 150) || !ok(v.s, 0, 40)) return NG;
      var c = v.e - v.d * Math.tan(v.a * Math.PI / 180), t = c - v.i * H / 2 - v.s;
      return "画面の中心は床から約" + r(c, 0) + "cm。" + (t >= 0 ? "台の天板の高さは約" + r(t, 0) + "cmが目安です。" : "この条件では台がない高さより下になります。");
    },
    tests: [
      [{ "e": 110, "d": 200, "a": 10, "i": 55, "s": 8 }, "約75cm。台の天板の高さは約32cm"],
      [{ "e": 100, "d": 150, "a": 15, "i": 43, "s": 7 }, "約60cm。台の天板の高さは約26cm"],
      [{ "e": 80, "d": 200, "a": 15, "i": 65, "s": 8 }, "台がない高さより下"]
    ]
  });
  KTOOL("rokuga", {
    fields: [
      { id: "t", label: "HDDの容量 (TB)", value: 2 },
      { id: "k", label: "放送の種類", value: "17", options: [["17", "地上デジタルHD (約17Mbps)"], ["24", "BS・110度CS HD (約24Mbps)"], ["12", "標準SD (約12Mbps)"]] }
    ],
    run: function (v) {
      var k = Number(v.k), per = { 17: 120, 24: 87, 12: 173 }[k];
      if (!ok(v.t, 0.1, 100) || !per) return NG;
      return "理論値は約" + r(v.t * 1e12 * 8 / (k * 1e6) / 3600, 0) + "時間、メーカーの表の1TBあたりの値で比例させると約" + r(v.t * per, 0) + "時間です。";
    },
    tests: [
      [{ "t": 2, "k": "17" }, "理論値は約261時間、メーカーの表の1TBあたりの値で比例させると約240時間"],
      [{ "t": 1, "k": "24" }, "約93時間、メーカーの表の1TBあたりの値で比例させると約87時間"],
      [{ "t": 4, "k": "12" }, "約692時間"]
    ]
  });
  KTOOL("denki", {
    fields: [
      { id: "k", label: "年間消費電力量 (kWh)", value: 180 },
      { id: "p", label: "1kWhの単価 (円)", value: 31 }
    ],
    run: function (v) {
      if (!ok(v.k, 0, 3000) || !ok(v.p, 1, 200)) return NG;
      return "年間約" + r(v.k * v.p, 0) + "円、1か月の平均は約" + r(v.k * v.p / 12, 0) + "円です。";
    },
    tests: [
      [{ "k": 180, "p": 31 }, "年間約5580円、1か月の平均は約465円"],
      [{ "k": 161, "p": 31 }, "年間約4991円"],
      [{ "k": 100, "p": 27 }, "年間約2700円、1か月の平均は約225円"]
    ]
  });
  KTOOL("tousha", {
    fields: [
      { id: "d", label: "投写距離 (cm)", value: 265 },
      { id: "r", label: "投写比", value: 1.2 }
    ],
    run: function (v) {
      if (!ok(v.d, 10, 2000) || !ok(v.r, 0.15, 5)) return NG;
      var w = v.d / v.r;
      return "画面の幅は約" + r(w, 0) + "cm、16対9なら約" + r(w / W, 0) + "型です。";
    },
    tests: [
      [{ "d": 265, "r": 1.2 }, "幅は約221cm、16対9なら約100型"],
      [{ "d": 58, "r": 0.26 }, "約223cm"],
      [{ "d": 300, "r": 1.5 }, "幅は約200cm、16対9なら約90型"]
    ]
  });
  KTOOL("lux", {
    fields: [
      { id: "l", label: "明るさ (ルーメン)", value: 3000 },
      { id: "i", label: "画面の型 (インチ)", value: 100 }
    ],
    run: function (v) {
      if (!ok(v.l, 50, 20000) || !ok(v.i, 20, 300)) return NG;
      var a = v.i * W * v.i * H / 10000;
      return "画面の面積は約" + r(a, 2) + "m²、損失を考えない照度は約" + r(v.l / a, 0) + "ルクスです。";
    },
    tests: [
      [{ "l": 3000, "i": 100 }, "約2.76m²、損失を考えない照度は約1088ルクス"],
      [{ "l": 1000, "i": 80 }, "約567ルクス"],
      [{ "l": 1000, "i": 100 }, "約363ルクス"]
    ]
  });
})();
