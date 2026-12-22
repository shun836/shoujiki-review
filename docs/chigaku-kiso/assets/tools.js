function chPos(x) { return Number.isFinite(x) && x > 0; }
function chSig(x, n) { return Number(x.toPrecision(n)).toLocaleString("en-US", { maximumFractionDigits: 6 }); }
KTOOL("erato", {
  fields: [{ id: "a", label: "中心角 (度)", value: 7.2 }, { id: "d", label: "南北の距離 (km)", value: 800 }],
  run: function (v) {
    if (!chPos(v.a) || !chPos(v.d) || v.a >= 180) return "中心角は0より大きく180より小さい値、距離は正の数を入れてください。";
    var c = v.d * 360 / v.a;
    return [["地球の周", "約" + chSig(c, 3) + " km"], ["地球の半径 (円周率3.14)", "約" + chSig(c / 6.28, 3) + " km"]];
  },
  tests: [[{ a: 7.2, d: 800 }, "約40,000 km"], [{ a: 7.2, d: 800 }, "約6,370 km"], [{ a: 9, d: 1000 }, "約40,000 km"], [{ a: 0, d: 800 }, "入れてください"]]
});
KTOOL("shoki", {
  fields: [{ id: "p", label: "P波の速さ (km/s)", value: 7 }, { id: "s", label: "S波の速さ (km/s)", value: 4 }, { id: "t", label: "初期微動継続時間 (秒)", value: 6 }],
  run: function (v) {
    if (!chPos(v.p) || !chPos(v.s) || !chPos(v.t) || v.p <= v.s) return "正の数を入れ、P波をS波より速くしてください。";
    var k = v.p * v.s / (v.p - v.s);
    return [["比例定数 k", chSig(k, 3) + " km/s"], ["震源距離", "約" + chSig(k * v.t, 2) + " km"]];
  },
  tests: [[{ p: 7, s: 4, t: 6 }, "9.33 km/s"], [{ p: 7, s: 4, t: 6 }, "約56 km"], [{ p: 6, s: 3.5, t: 10 }, "約84 km"], [{ p: 4, s: 7, t: 6 }, "速くしてください"]]
});
KTOOL("shitsudo", {
  fields: [{ id: "t", label: "気温 (℃、0〜40)", value: 25 }, { id: "a", label: "水蒸気量 (g/m³)", value: 11.6 }],
  run: function (v) {
    if (!(v.t >= 0 && v.t <= 40) || !(v.a >= 0)) return "気温は0〜40℃、水蒸気量は0以上で入れてください。";
    var e = 6.1078 * Math.pow(10, 7.5 * v.t / (v.t + 237.3)), m = Number((217 * e / (v.t + 273.15)).toFixed(1));
    var r = v.a / m * 100;
    if (r > 100) return [["飽和水蒸気量", m + " g/m³"], ["状態", "飽和を超える分 約" + (v.a - m).toFixed(1) + " g は水滴になります"]];
    return [["飽和水蒸気量", m + " g/m³"], ["相対湿度", "約" + Math.round(r) + "%"]];
  },
  tests: [[{ t: 25, a: 11.6 }, "23.1 g/m³"], [{ t: 25, a: 11.6 }, "約50%"], [{ t: 20, a: 8.65 }, "約50%"], [{ t: 10, a: 17.3 }, "約7.9 g"]]
});
KTOOL("shukushaku", {
  fields: [{ id: "s", label: "模型の太陽の直径 (m)", value: 1 }],
  run: function (v) {
    if (!chPos(v.s)) return "正の数を入れてください。";
    var k = v.s / 1392000, au = 149597870.7;
    var f = function (m) { return m >= 1000 ? chSig(m / 1000, 2) + " km" : m >= 1 ? chSig(m, 3) + " m" : m >= 0.01 ? chSig(m * 100, 2) + " cm" : chSig(m * 1000, 2) + " mm"; };
    return [["地球", "直径 約" + f(12756 * k) + "、距離 約" + f(au * k)],
      ["木星", "直径 約" + f(142984 * k) + "、距離 約" + f(5.2 * au * k)],
      ["海王星", "直径 約" + f(49528 * k) + "、距離 約" + f(30 * au * k)]];
  },
  tests: [[{ s: 1 }, "直径 約9.2 mm、距離 約107 m"], [{ s: 1 }, "直径 約10 cm、距離 約559 m"], [{ s: 1 }, "直径 約3.6 cm、距離 約3.2 km"], [{ s: 0 }, "入れてください"]]
});
