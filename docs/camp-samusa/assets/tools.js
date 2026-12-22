/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function r1(x) { var y = Math.floor(x * 10 + 0.5) / 10; return (y === 0 ? 0 : y).toFixed(1); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  KTOOL("hyoko", {
    fields: [{ id: "t", label: "予報を出している地点の気温 (℃)", value: "10" }, { id: "h0", label: "その地点の標高 (m)", value: "100" }, { id: "h1", label: "泊まる場所の標高 (m)", value: "1100" }],
    run: function (v) {
      if (!ok(v.t, -40, 45) || !ok(v.h0, -10, 3800) || !ok(v.h1, -10, 3800)) return "気温は-40〜45℃、標高は3800mまでの数で入れてください。";
      var f = function (rate) { return v.t - rate * (v.h1 - v.h0) / 100; };
      return [["キャンプ場の気温の目安", r1(f(0.6)) + "℃"], ["下がり方の幅", r1(Math.min(f(1.0), f(0.5))) + "℃〜" + r1(Math.max(f(1.0), f(0.5))) + "℃"]];
    },
    tests: [[{"t":15,"h0":0,"h1":1000}, "9.0℃"], [{"t":10,"h0":100,"h1":1100}, "4.0℃"], [{"t":8,"h0":200,"h1":1400}, "0.8℃"]]
  });
  KTOOL("taikan", {
    fields: [{ id: "t", label: "気温 (℃)", value: "0" }, { id: "v", label: "風速 (m/s)", value: "5" }],
    run: function (v) {
      if (!ok(v.t, -50, 45) || !ok(v.v, 0, 60)) return "気温は-50〜45℃、風速は0〜60m/sで入れてください。";
      var f = v.t * 9 / 5 + 32, mph = v.v * 3600 / 1609.344;
      if (f > 50 || mph <= 3) return [["体感の目安", "計算の範囲外 (気温10℃以下で、風速が約1.4m/sより強いときの式です)"]];
      var p = Math.pow(mph, 0.16), w = 35.74 + 0.6215 * f - 35.75 * p + 0.4275 * f * p;
      return [["体感の目安", r1((w - 32) * 5 / 9) + "℃"]];
    },
    tests: [[{"t":0,"v":5}, "-4.9℃"], [{"t":15,"v":5}, "計算の範囲外"], [{"t":5,"v":1}, "計算の範囲外"]]
  });
  var MARGIN = { atsu: 0, futsu: 3, samu: 5 };
  KTOOL("nebukuro", {
    fields: [{ id: "t", label: "泊まる夜の予想最低気温 (℃)", value: "5" }, { id: "k", label: "自分の感じ方", type: "select", options: [["futsu", "ふつう"], ["samu", "寒がり"], ["atsu", "暑がり"]] }],
    run: function (v) {
      if (!ok(v.t, -40, 40)) return "-40〜40℃の数で入れてください。";
      return [["快適温度の目安", r1(v.t - MARGIN[v.k]) + "℃以下の表示を選ぶ"]];
    },
    tests: [[{"t":5,"k":"futsu"}, "2.0℃"], [{"t":0,"k":"samu"}, "-5.0℃"], [{"t":10,"k":"atsu"}, "10.0℃"]]
  });
  KTOOL("rsum", {
    fields: [{ id: "a", label: "1枚目のR値", value: "2.0" }, { id: "b", label: "2枚目のR値 (なければ0)", value: "3.5" },
      { id: "u", label: "表示の単位", type: "select", options: [["imp", "英米の単位 (ft²°Fh/BTU)"], ["si", "メートル法 (m²K/W)"]] }],
    run: function (v) {
      if (!ok(v.a, 0, 100) || !ok(v.b, 0, 100)) return "0以上の数で入れてください。";
      var s = v.a + v.b, si = v.u === "si" ? s : s / 5.678, imp = v.u === "si" ? s * 5.678 : s;
      return [["合計 (m²K/W)", si.toFixed(2)], ["合計 (ft²°Fh/BTU)", imp.toFixed(1)]];
    },
    tests: [[{"a":2.0,"b":3.5,"u":"imp"}, "0.97"], [{"a":2.0,"b":3.5,"u":"imp"}, "5.5"], [{"a":1.0,"b":0,"u":"si"}, "5.7"]]
  });
  KTOOL("roten", {
    fields: [{ id: "t", label: "テントや車内の気温 (℃)", value: "10" }, { id: "h", label: "湿度 (%)", value: "80" }],
    run: function (v) {
      if (!ok(v.t, -30, 50) || !ok(v.h, 1, 100)) return "気温は-30〜50℃、湿度は1〜100%で入れてください。";
      var g = Math.log(v.h / 100) + 17.62 * v.t / (243.12 + v.t);
      return [["露点の目安", r1(243.12 * g / (17.62 - g)) + "℃"]];
    },
    tests: [[{"t":10,"h":80}, "6.7℃"], [{"t":5,"h":90}, "3.5℃"], [{"t":20,"h":100}, "20.0℃"]]
  });
  KTOOL("denki", {
    fields: [{ id: "w", label: "道具1の消費電力 (W)", value: "40" }, { id: "h", label: "道具1を使う時間 (時間)", value: "8" },
      { id: "w2", label: "道具2の消費電力 (W・なければ0)", value: "0" }, { id: "h2", label: "道具2を使う時間 (時間)", value: "0" }],
    run: function (v) {
      if (!ok(v.w, 0, 3000) || !ok(v.h, 0, 240) || !ok(v.w2, 0, 3000) || !ok(v.h2, 0, 240)) return "0以上の数で入れてください (電力は3000Wまで)。";
      var used = v.w * v.h + v.w2 * v.h2;
      return [["使う電力量", r1(used) + "Wh"], ["必要な容量の目安", Math.ceil(used / 0.8 - 1e-9) + "Wh以上"]];
    },
    tests: [[{"w":40,"h":8,"w2":0,"h2":0}, "400Wh"], [{"w":40,"h":8,"w2":10,"h2":3}, "438Wh"], [{"w":20,"h":4,"w2":0,"h2":0}, "100Wh"]]
  });
})();
