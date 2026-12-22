(function () {
  "use strict";
  var DAY = 86400000, H = 3600000;
  function fmt(t) {
    var h = t.getUTCHours(), m = t.getUTCMinutes(), s;
    if (h === 12 && !m) s = "正午";
    else s = (h < 12 ? "午前" : "午後") + (h % 12) + "時" + (m ? m + "分" : "");
    return (t.getUTCMonth() + 1) + "月" + t.getUTCDate() + "日" + s;
  }
  var lon = function (v) { return isFinite(v) && v >= -180 && v <= 180; };
  var round = function (v) { return Math.round(v * 100) / 100; };

  KTOOL("jisa", {
    fields: [{ id: "d", label: "もとの地点の日付 (年は2027年)", type: "date", value: "2027-01-01" },
      { id: "h", label: "もとの地点の時刻 (0～23時)", value: 9 },
      { id: "a", label: "もとの地点の経度 (東経はプラス、西経はマイナス)", value: 135 },
      { id: "b", label: "調べる地点の経度", value: -75 }],
    run: function (v) {
      if (!v.d || !(v.h >= 0 && v.h <= 23) || v.h % 1 || !lon(v.a) || !lon(v.b)) return "日付、0～23の時刻、-180～180の経度を入れてください。";
      var p = v.d.split("-").map(Number);
      var t = new Date(Date.UTC(p[0], p[1] - 1, p[2], v.h) + (v.b - v.a) / 15 * H);
      return [["経度の差", round(Math.abs(v.a - v.b)) + "度"], ["時差", round(Math.abs(v.a - v.b) / 15) + "時間"], ["調べる地点の日時", fmt(t)],
        ["注意", "経度どおりの標準時として計算しています。サマータイムは考えていません。"]];
    },
    tests: [[{ d: "2027-01-01", h: 9, a: 135, b: -75 }, "12月31日午後7時"], [{ d: "2027-01-01", h: 9, a: 135, b: 0 }, "1月1日午前0時"]]
  });

  KTOOL("shukushaku", {
    fields: [{ id: "s", label: "縮尺の分母", type: "select", options: [["25000", "2万5千分の1"], ["50000", "5万分の1"], ["200000", "20万分の1"]] },
      { id: "c", label: "地図上の長さ (cm)", value: 4 },
      { id: "q", label: "地図上の面積 (cm²)", value: 4 }],
    run: function (v) {
      var s = Number(v.s);
      if (!(v.c >= 0) || !(v.q >= 0)) return "0以上の数を入れてください。";
      var m = v.c * s / 100, a = v.q * s * s / 10000;
      return [["実際の距離", round(m) + "m (" + round(m / 1000) + "km)"], ["実際の面積", round(a) + "m² (" + Math.round(a / 1e6 * 10000) / 10000 + "km²)"]];
    },
    tests: [[{ s: "25000", c: 4, q: 4 }, "1000m"], [{ s: "25000", c: 4, q: 4 }, "250000m²"]]
  });

  KTOOL("mitsudo", {
    fields: [{ id: "p", label: "人口 (人)", value: 600000 }, { id: "a", label: "面積 (km²)", value: 1200 }],
    run: function (v) {
      if (!(v.p >= 0) || !(v.a > 0)) return "人口と、0より大きい面積を入れてください。";
      return [["人口密度", "1km²あたり約" + Math.round(v.p / v.a) + "人"], ["式", v.p + "÷" + v.a]];
    },
    tests: [[{ p: 600000, a: 1200 }, "約500人"]]
  });

  KTOOL("wariai", {
    fields: [{ id: "x", label: "部分の量", value: 45 }, { id: "w", label: "全体の量", value: 180 },
      { id: "o", label: "もとの年の値", value: 80 }, { id: "n", label: "あとの年の値", value: 100 }],
    run: function (v) {
      if (!(v.w > 0) || !(v.o > 0) || !(v.x >= 0) || !(v.n >= 0)) return "全体ともとの年の値は0より大きい数を入れてください。";
      return [["全体に占める割合", round(v.x / v.w * 100) + "%"], ["増減率", round((v.n - v.o) / v.o * 100) + "%"], ["もとの年を100とした指数", round(v.n / v.o * 100)]];
    },
    tests: [[{ x: 45, w: 180, o: 80, n: 100 }, "25%"], [{ x: 45, w: 180, o: 80, n: 100 }, "125"]]
  });
})();
