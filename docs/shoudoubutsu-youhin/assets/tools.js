/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。";
  KTOOL("yukazai", {
    fields: [
      { id: "w", label: "ケージの内寸の幅 (cm)", value: 40 },
      { id: "d", label: "内寸の奥行き (cm)", value: 30 },
      { id: "h", label: "敷きたい深さ (cm)", value: 5 },
      { id: "b", label: "1袋の容量 (L)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 300) || !ok(v.d, 1, 300) || !ok(v.h, 0.5, 100) || !ok(v.b, 0.1, 500)) return NG;
      var lit = v.w * v.d * v.h / 1000;
      return "床材は約" + r(lit, 1) + "Lです。" + r(v.b, 1) + "Lの袋なら" + Math.ceil(lit / v.b - 1e-9) + "袋で足ります。";
    },
    tests: [
      [{ "w": 40, "d": 30, "h": 5, "b": 10 }, "約6Lです。10Lの袋なら1袋"],
      [{ "w": 60, "d": 45, "h": 10, "b": 10 }, "約27Lです。10Lの袋なら3袋"],
      [{ "w": 57, "d": 46.5, "h": 3, "b": 6.5 }, "約8Lです。6.5Lの袋なら2袋"]
    ]
  });
  KTOOL("nissuu", {
    fields: [
      { id: "g", label: "袋の内容量 (g)", value: 850 },
      { id: "a", label: "1匹の1日量 (g)", value: 20 },
      { id: "n", label: "匹数", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.g, 1, 100000) || !ok(v.a, 0.1, 2000) || !ok(v.n, 1, 30)) return NG;
      var day = v.a * v.n;
      return "1日に" + r(day, 1) + "g使うと、約" + Math.floor(v.g / day + 1e-9) + "日もちます。";
    },
    tests: [
      [{ "g": 850, "a": 20, "n": 1 }, "約42日"],
      [{ "g": 500, "a": 10, "n": 1 }, "約50日"],
      [{ "g": 1000, "a": 15, "n": 2 }, "1日に30g使うと、約33日"]
    ]
  });
  KTOOL("mawashi", {
    fields: [
      { id: "k", label: "種類", type: "select", value: "d", options: [["d", "ドワーフ (目安17cm)"], ["g", "ゴールデン (目安21cm)"]] },
      { id: "h", label: "ケージの内寸の高さ (cm)", value: 30 },
      { id: "f", label: "床材の深さ (cm)", value: 5 }
    ],
    run: function (v) {
      if ((v.k !== "d" && v.k !== "g") || !ok(v.h, 5, 200) || !ok(v.f, 0, 50)) return NG;
      var dia = v.k === "d" ? 17 : 21, need = dia + v.f, rest = v.h - need;
      return "直径" + dia + "cmと床材を足すと" + r(need, 1) + "cmです。" + (rest > 0 ? "高さに約" + r(rest, 1) + "cmの余りがあります。" : "高さが足りないので、回せません。");
    },
    tests: [
      [{ "k": "d", "h": 30, "f": 5 }, "直径17cmと床材を足すと22cmです。高さに約8cm"],
      [{ "k": "g", "h": 29.3, "f": 5 }, "直径21cmと床材を足すと26cmです。高さに約3.3cm"],
      [{ "k": "g", "h": 25, "f": 5 }, "足りない"]
    ]
  });
  KTOOL("tsukihi", {
    fields: [
      { id: "a", label: "えさと牧草 (円)", value: 0 },
      { id: "b", label: "床材・砂・シーツ (円)", value: 0 },
      { id: "c", label: "電気代の増える分 (円)", value: 0 },
      { id: "d", label: "通院の積み立て (円)", value: 0 }
    ],
    run: function (v) {
      var k = ["a", "b", "c", "d"], s = 0;
      for (var i = 0; i < 4; i++) { if (!ok(v[k[i]], 0, 1000000)) return NG; s += v[k[i]]; }
      return "月の合計は" + s + "円、1年分では" + (s * 12) + "円です。";
    },
    tests: [
      [{ "a": 1000, "b": 800, "c": 300, "d": 1000 }, "月の合計は3100円、1年分では37200円"],
      [{ "a": 0, "b": 0, "c": 0, "d": 0 }, "月の合計は0円"],
      [{ "a": 500, "b": 500, "c": 0, "d": 500 }, "1年分では18000円"]
    ]
  });
  KTOOL("oki", {
    fields: [
      { id: "pw", label: "置き場の幅 (cm)", value: 80 },
      { id: "pd", label: "置き場の奥行き (cm)", value: 60 },
      { id: "cw", label: "ケージの外寸の幅 (cm)", value: 62 },
      { id: "cd", label: "ケージの外寸の奥行き (cm)", value: 50.5 },
      { id: "f", label: "扉やトレイの分の前の空き (cm)", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.pw, 1, 1000) || !ok(v.pd, 1, 1000) || !ok(v.cw, 1, 500) || !ok(v.cd, 1, 500) || !ok(v.f, 0, 200)) return NG;
      var w = v.pw - v.cw, d = v.pd - v.cd - v.f;
      if (w >= 0 && d >= 0) return "置けます。幅の余りは約" + r(w, 1) + "cm、奥行きの余りは約" + r(d, 1) + "cmです。";
      return "このままでは入りません。" + (w < 0 ? "幅が約" + r(-w, 1) + "cm足りません。" : "") + (d < 0 ? "奥行きが約" + r(-d, 1) + "cm足りません。" : "");
    },
    tests: [
      [{ "pw": 80, "pd": 80, "cw": 62, "cd": 50.5, "f": 20 }, "幅の余りは約18cm、奥行きの余りは約9.5cm"],
      [{ "pw": 80, "pd": 60, "cw": 62, "cd": 50.5, "f": 20 }, "奥行きが約10.5cm足りません"],
      [{ "pw": 50, "pd": 90, "cw": 62, "cd": 50, "f": 20 }, "幅が約12cm足りません"]
    ]
  });
  KTOOL("menseki", {
    fields: [
      { id: "k", label: "動物", type: "select", value: "h", options: [["h", "ハムスター"], ["m", "モルモット"], ["u", "うさぎ (寝床ケージ)"]] },
      { id: "l", label: "頭胴長 (cm)", value: 7 }
    ],
    run: function (v) {
      if ((v.k !== "h" && v.k !== "m" && v.k !== "u") || !ok(v.l, 3, 60)) return NG;
      var area, hi;
      if (v.k === "u") { area = v.l * 2 * v.l * 1.5; hi = v.l * 1.7; }
      else if (v.k === "h") { area = v.l * v.l * 7.5; hi = v.l * 2; }
      else { area = v.l * v.l * 6; hi = v.l * 1.5; }
      return "事業者向け基準の式では、床面積" + r(area, 1) + "平方cm以上、高さ" + r(hi, 1) + "cm以上です。家で飼う目安ではなく下限の参考です。";
    },
    tests: [
      [{ "k": "h", "l": 7 }, "床面積367.5平方cm以上、高さ14cm以上"],
      [{ "k": "m", "l": 10 }, "床面積600平方cm以上、高さ15cm以上"],
      [{ "k": "u", "l": 30 }, "床面積2700平方cm以上、高さ51cm以上"]
    ]
  });
})();
