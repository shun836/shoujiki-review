/* 計算の式は rules.py と同じ。tests は1行の JSON (rules.py が読んで解き直す)。MIN は気象庁の平年値 (日最低気温、1991〜2020年、1月から12月) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return (Math.round(x * p + 1e-7) / p).toFixed(d); }
  var NG = "数字を入れてください。";
  var MIN = {"sapporo": [-6.4, -6.2, -2.4, 3.4, 9.0, 13.4, 17.9, 19.1, 14.8, 8.0, 1.6, -4.0], "sendai": [-1.3, -1.1, 1.4, 6.3, 11.7, 16.1, 20.2, 21.6, 18.0, 11.9, 5.6, 0.9], "niigata": [0.1, -0.1, 2.4, 7.0, 12.7, 17.7, 21.8, 23.3, 19.0, 12.8, 6.9, 2.4], "nagano": [-3.9, -3.7, -0.5, 4.9, 10.9, 16.1, 20.5, 21.5, 17.2, 10.3, 3.4, -1.5], "tokyo": [1.2, 2.1, 5.0, 9.8, 14.6, 18.5, 22.4, 23.5, 20.3, 14.8, 8.8, 3.8], "nagoya": [1.1, 1.4, 4.6, 9.7, 14.9, 19.4, 23.5, 24.7, 21.0, 14.8, 8.6, 3.4], "osaka": [3.0, 3.2, 6.0, 10.9, 16.0, 20.3, 24.6, 25.8, 21.9, 16.0, 10.2, 5.3], "hiroshima": [2.0, 2.4, 5.1, 10.1, 15.1, 19.8, 24.1, 25.1, 21.1, 14.9, 8.9, 4.0], "kochi": [2.1, 3.1, 6.4, 10.9, 15.5, 19.7, 23.9, 24.5, 21.4, 15.6, 9.7, 4.2], "fukuoka": [3.9, 4.4, 7.2, 11.5, 16.1, 20.3, 24.6, 25.4, 21.6, 16.0, 10.6, 5.8], "kagoshima": [4.9, 5.8, 8.7, 12.9, 17.3, 21.3, 25.3, 26.0, 23.2, 18.0, 12.2, 6.9], "naha": [14.9, 15.1, 16.7, 19.1, 22.1, 25.2, 27.0, 26.8, 25.8, 23.5, 20.4, 16.8]};
  var SIZES = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0];
  KTOOL("tsuchi", {
    fields: [
      { id: "k", label: "鉢の形", type: "select", value: "round", options: [["round", "丸い鉢"], ["rect", "四角い鉢"]] },
      { id: "a", label: "上の内側の直径または幅 (cm)", value: 9 },
      { id: "b", label: "上の内側の奥行き (丸い鉢は使わない) (cm)", value: 9 },
      { id: "c", label: "底の内側の直径または幅 (cm)", value: 7 },
      { id: "d", label: "底の内側の奥行き (丸い鉢は使わない) (cm)", value: 7 },
      { id: "h", label: "土を入れる深さ (cm)", value: 7 }
    ],
    run: function (v) {
      var rect = v.k === "rect";
      if (!ok(v.a, 1, 100) || !ok(v.c, 1, 100) || !ok(v.h, 0.5, 100) || (rect && (!ok(v.b, 1, 100) || !ok(v.d, 1, 100)))) return NG;
      var A = rect ? v.a * v.b : Math.PI * v.a * v.a / 4, B = rect ? v.c * v.d : Math.PI * v.c * v.c / 4;
      var L = v.h / 3 * (A + B + Math.sqrt(A * B)) / 1000;
      return "土の量は約" + r(L, 2) + "L(約" + Math.round(L * 1000) + "mL)です。こぼれる分を見て少し多めに用意します。";
    },
    tests: [[{"k":"round","a":9,"b":9,"c":7,"d":7,"h":7}, "約0.35L(約354mL)"], [{"k":"rect","a":17.7,"b":12,"c":14.8,"d":9.1,"h":5.4}, "約0.93L"], [{"k":"round","a":6,"b":6,"c":6,"d":6,"h":5}, "約0.14L"]]
  });
  KTOOL("haigou", {
    fields: [
      { id: "t", label: "作りたい土の量 (L)", value: 2 },
      { id: "a", label: "材料1の割合 (例: 赤玉土)", value: 6 },
      { id: "b", label: "材料2の割合 (例: 腐葉土)", value: 2 },
      { id: "c", label: "材料3の割合 (例: 川砂)", value: 2 },
      { id: "d", label: "材料4の割合 (なければ0)", value: 0 }
    ],
    run: function (v) {
      if (!ok(v.t, 0.1, 100) || !ok(v.a, 0, 100) || !ok(v.b, 0, 100) || !ok(v.c, 0, 100) || !ok(v.d, 0, 100) || v.a + v.b + v.c + v.d <= 0) return NG;
      var s = v.a + v.b + v.c + v.d;
      return [v.a, v.b, v.c, v.d].map(function (x, i) { return x > 0 ? "材料" + (i + 1) + " " + r(v.t * x / s, 2) + "L" : ""; }).filter(Boolean).join("、") + "です。";
    },
    tests: [[{"t":1,"a":6,"b":2,"c":2,"d":0}, "材料1 0.60L、材料2 0.20L、材料3 0.20L"], [{"t":2,"a":5,"b":3,"c":2,"d":0}, "材料1 1.00L、材料2 0.60L、材料3 0.40L"], [{"t":5,"a":4,"b":2,"c":2,"d":2}, "材料4 1.00L"]]
  });
  KTOOL("harigane", {
    fields: [
      { id: "d", label: "曲げる枝の太さ (mm)", value: 6 },
      { id: "l", label: "針金を巻く枝の長さ (cm)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.d, 1, 15) || !ok(v.l, 1, 100)) return NG;
      var x = v.d / 3, n = SIZES[0];
      SIZES.forEach(function (s) { if (Math.abs(s - x) < Math.abs(n - x) - 1e-9 || (Math.abs(Math.abs(s - x) - Math.abs(n - x)) < 1e-9 && s > n)) n = s; });
      var note = x > 4.2 ? "4mmを超える枝は、無理に曲げず店の人に相談します。" : "";
      return "針金は" + r(n, 1) + "mm前後から試し、長さは約" + Math.round(v.l * 1.5) + "cmに切ります(当サイトの目安)。" + note;
    },
    tests: [[{"d":6,"l":10}, "針金は2.0mm前後から試し、長さは約15cm"], [{"d":3,"l":5}, "針金は1.0mm前後から試し、長さは約8cm"], [{"d":9,"l":20}, "針金は3.0mm前後から試し、長さは約30cm"]]
  });
  KTOOL("narabe", {
    fields: [
      { id: "w", label: "棚の幅 (cm)", value: 90 },
      { id: "p", label: "鉢の幅 (cm)", value: 15 },
      { id: "g", label: "鉢と鉢のすき間 (cm)", value: 3 },
      { id: "n", label: "奥の列の数", value: 1 },
      { id: "m", label: "ぬれた鉢1個の重さ (kg)", value: 0.8 },
      { id: "l", label: "棚板1枚の耐荷重 (kg)", value: 4.5 }
    ],
    run: function (v) {
      if (!ok(v.w, 5, 500) || !ok(v.p, 2, 200) || !ok(v.g, 0, 50) || !ok(v.n, 1, 10) || !ok(v.m, 0.05, 50) || !ok(v.l, 0.5, 500)) return NG;
      var fit = Math.floor((v.w + v.g) / (v.p + v.g) + 1e-9) * Math.floor(v.n);
      var byw = Math.floor(v.l / v.m + 1e-9), k = Math.min(fit, byw);
      return "幅では" + fit + "個、重さでは" + byw + "個までです。置けるのは" + k + "個(重さ約" + r(k * v.m, 1) + "kg)です。";
    },
    tests: [[{"w":90,"p":15,"g":3,"n":1,"m":0.8,"l":4.5}, "幅では5個、重さでは5個まで"], [{"w":90,"p":15,"g":3,"n":2,"m":0.8,"l":4.5}, "置けるのは5個(重さ約4.0kg)"], [{"w":60,"p":9,"g":2,"n":1,"m":0.3,"l":10}, "置けるのは5個"]]
  });
  KTOOL("kiroku", {
    fields: [
      { id: "a", label: "前の水やりの日", type: "date", value: "2027-04-01" },
      { id: "b", label: "今回の水やりの日", type: "date", value: "2027-04-11" }
    ],
    run: function (v) {
      var a = Date.parse(v.a + "T00:00:00Z"), b = Date.parse(v.b + "T00:00:00Z");
      if (isNaN(a) || isNaN(b) || b <= a) return "前の日より後の日付を入れてください。";
      var n = Math.round((b - a) / 86400000), d = new Date(b + n * 86400000);
      return "間隔は" + n + "日です。次は" + (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日ごろに土を確かめます(水をやる日ではありません)。";
    },
    tests: [[{"a":"2027-04-01","b":"2027-04-11"}, "間隔は10日です。次は4月21日"], [{"a":"2027-01-10","b":"2027-02-07"}, "間隔は28日です。次は3月7日"], [{"a":"2027-07-01","b":"2027-07-04"}, "次は7月7日"]]
  });
  KTOOL("fuyu", {
    fields: [
      { id: "c", label: "都市", type: "select", value: "tokyo", options: [["sapporo", "札幌"], ["sendai", "仙台"], ["niigata", "新潟"], ["nagano", "長野"], ["tokyo", "東京"], ["nagoya", "名古屋"], ["osaka", "大阪"], ["hiroshima", "広島"], ["kochi", "高知"], ["fukuoka", "福岡"], ["kagoshima", "鹿児島"], ["naha", "那覇"]] },
      { id: "t", label: "下回る温度", type: "select", value: "5", options: [["10", "10℃"], ["5", "5℃"], ["0", "0℃"]] }
    ],
    run: function (v) {
      var m = MIN[v.c];
      if (!m) return "都市を選んでください。";
      var t = Number(v.t), hit = [];
      [10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (i) { if (m[i - 1] < t) hit.push(i + "月"); });
      var low = Math.min.apply(null, m);
      return (hit.length ? "日最低気温の平年値が" + t + "℃を下回る月は" + hit.join("、") + "です。" : "日最低気温の平年値が" + t + "℃を下回る月はありません。") + "一番低い月は" + r(low, 1) + "℃です。寒い朝はこれより下がります。";
    },
    tests: [[{"c": "tokyo", "t": "5"}, "5℃を下回る月は12月、1月、2月です"], [{"c": "naha", "t": "5"}, "5℃を下回る月はありません"], [{"c": "sapporo", "t": "0"}, "0℃を下回る月は12月、1月、2月、3月です"], [{"c": "osaka", "t": "5"}, "5℃を下回る月は1月、2月です"]]
  });
})();
