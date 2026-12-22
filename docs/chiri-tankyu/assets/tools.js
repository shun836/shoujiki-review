(function () {
  "use strict";
  function num(s) { var x = parseFloat(String(s).replace(/[,，\s]/g, "")); return isFinite(x) ? x : NaN; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function pad(t) {
    var h = t.getUTCHours(), m = t.getUTCMinutes();
    return (t.getUTCMonth() + 1) + "月" + t.getUTCDate() + "日" + (h < 12 ? "午前" : "午後") + (h % 12) + "時" + (m ? m + "分" : "");
  }
  KTOOL("jisa", {
    fields: [
      { id: "src", label: "出発地の標準時のずれ (時間。西経側はマイナス。日本は9)", type: "number", value: 9 },
      { id: "dst", label: "知りたい地点のずれ (時間)", type: "number", value: -5 },
      { id: "m", label: "出発地の月", type: "number", value: 3 },
      { id: "d", label: "出発地の日", type: "number", value: 1 },
      { id: "h", label: "出発地の時刻 (0〜23時)", type: "number", value: 12 },
      { id: "fly", label: "飛行時間 (時間。時差だけなら0)", type: "number", value: 0 }
    ],
    run: function (v) {
      var a = num(v.src), b = num(v.dst), m = num(v.m), d = num(v.d), h = num(v.h), f = num(v.fly);
      if ([a, b, m, d, h, f].some(isNaN) || Math.abs(a) > 14 || Math.abs(b) > 14 || m < 1 || m > 12 || d < 1 || d > 31 || h < 0 || h > 23 || f < 0) return "値を確かめてください。";
      var t = new Date(Date.UTC(2027, m - 1, d) + (h - a + f + b) * 3600000);
      return "時差は" + r1(Math.abs(a - b)) + "時間。" + (f ? "到着地の時刻は" : "知りたい地点の時刻は") + pad(t) + "です。";
    },
    tests: [
      [{ src: 9, dst: -5, m: 3, d: 1, h: 12, fly: 0 }, "時差は14時間。知りたい地点の時刻は2月28日午後10時です。"],
      [{ src: 9, dst: -10, m: 4, d: 10, h: 18, fly: 7 }, "時差は19時間。到着地の時刻は4月10日午前6時です。"],
      [{ src: 9, dst: 5.5, m: 2, d: 1, h: 15, fly: 0 }, "時差は3.5時間。知りたい地点の時刻は2月1日午前11時30分です。"]
    ]
  });
  KTOOL("shukushaku", {
    fields: [
      { id: "s", label: "縮尺の分母 (2万5千分の1なら25000)", type: "number", value: 25000 },
      { id: "cm", label: "地図上の長さ (cm)", type: "number", value: 4 },
      { id: "h", label: "高低差 (m。勾配を出さないときは0)", type: "number", value: 100 }
    ],
    run: function (v) {
      var s = num(v.s), cm = num(v.cm), h = num(v.h);
      if (!(s > 0 && cm > 0) || isNaN(h) || h < 0) return "値を確かめてください。";
      var m = cm * s / 100, out = "実際の距離は" + r1(m) + "mです。";
      if (h > 0) out += "勾配は" + r1(h * 100 / m) + "% (" + r1(h * 1000 / m) + "‰) です。";
      return out;
    },
    tests: [
      [{ s: 25000, cm: 4, h: 100 }, "実際の距離は1000mです。勾配は10% (100‰) です。"],
      [{ s: 50000, cm: 3, h: 0 }, "実際の距離は1500mです。"]
    ]
  });
  function judge(t, p) {
    var hi = Math.max.apply(null, t), lo = Math.min.apply(null, t), yr = p.reduce(function (a, b) { return a + b; }, 0);
    var mean = t.reduce(function (a, b) { return a + b; }, 0) / 12;
    if (hi < 10) return { c: hi >= 0 ? "ET" : "EF", yr: yr, mean: mean, lim: null };
    var su = p.slice(3, 9), wi = p.slice(9).concat(p.slice(0, 3));
    var mx = function (a) { return Math.max.apply(null, a); }, mn = function (a) { return Math.min.apply(null, a); };
    var k = (mx(wi) >= 3 * mn(su) && mn(su) < 40) ? "s" : (mx(su) >= 10 * mn(wi) ? "w" : "f");
    var lim = 20 * (mean + { s: 0, f: 7, w: 14 }[k]), c;
    if (yr < lim) c = yr < lim / 2 ? "BW" : "BS";
    else if (lo >= 18) c = mn(p) >= 60 ? "Af" : (mn(p) >= 100 - yr / 25 ? "Am" : "Aw");
    else if (lo >= -3) c = k === "s" ? "Cs" : (k === "w" ? "Cw" : (hi >= 22 ? "Cfa" : "Cfb"));
    else c = k === "w" ? "Dw" : "Df";
    return { c: c, yr: yr, mean: mean, lim: lim, k: k };
  }
  function list(s) { return String(s).split(/[,，、\s]+/).filter(function (x) { return x !== ""; }).map(Number); }
  KTOOL("koppen", {
    fields: [
      { id: "t", label: "月平均気温 (℃) 1月から12月まで、区切って12個。北半球の地点", type: "text", value: "10,11,13,16,20,24,27,27,24,20,15,11" },
      { id: "p", label: "月降水量 (mm) 1月から12月まで12個", type: "text", value: "90,80,65,45,30,15,5,8,30,75,100,110" }
    ],
    run: function (v) {
      var t = list(v.t), p = list(v.p);
      if (t.length !== 12 || p.length !== 12 || t.concat(p).some(isNaN) || p.some(function (x) { return x < 0; })) return "気温と降水量をそれぞれ12個ずつ入れてください。";
      var r = judge(t, p), out = "区分は" + r.c + "。年降水量" + r1(r.yr) + "mm、年平均気温" + r1(r.mean) + "℃";
      if (r.lim !== null) out += "、乾燥限界" + Math.round(r.lim) + "mm (" + { s: "冬雨型", w: "夏雨型", f: "年中平均型" }[r.k] + ")";
      return out + "です。";
    },
    tests: [
      [{ t: "27,27,28,28,28,27,27,27,27,27,27,27", p: "240,200,210,190,170,130,140,150,160,210,260,270" }, "区分はAf"],
      [{ t: "10,11,13,16,20,24,27,27,24,20,15,11", p: "90,80,65,45,30,15,5,8,30,75,100,110" }, "区分はCs"],
      [{ t: "-12,-9,-2,7,14,18,21,19,13,5,-3,-10", p: "30,22,25,30,45,65,80,70,50,45,40,35" }, "区分はDf"],
      [{ t: "15,18,23,29,33,35,34,33,31,27,21,16", p: "8,6,5,3,2,1,4,6,3,2,5,7" }, "区分はBW"],
      [{ t: "5,6,8,10,13,16,18,18,16,12,8,6", p: "70,55,55,50,55,55,60,65,65,75,75,75" }, "区分はCfb"]
    ]
  });
  KTOOL("mitsudo", {
    fields: [
      { id: "pop", label: "人口 (人)", type: "number", value: 90000 },
      { id: "area", label: "面積 (km²)", type: "number", value: 450 },
      { id: "y", label: "年少人口 (0〜14歳。指数を出すとき)", type: "number", value: 1300 },
      { id: "w", label: "生産年齢人口 (15〜64歳)", type: "number", value: 6000 },
      { id: "o", label: "老年人口 (65歳以上)", type: "number", value: 3600 }
    ],
    run: function (v) {
      var pop = num(v.pop), a = num(v.area), y = num(v.y), w = num(v.w), o = num(v.o), out = [];
      if (pop >= 0 && a > 0) out.push("人口密度は" + r1(pop / a) + "人/km²です。");
      if (y >= 0 && o >= 0 && w > 0) out.push("年少人口指数" + r1(y * 100 / w) + "、老年人口指数" + r1(o * 100 / w) + "、従属人口指数" + r1((y + o) * 100 / w) + "です。");
      return out.length ? out.join("") : "値を確かめてください。";
    },
    tests: [
      [{ pop: 90000, area: 450, y: 1300, w: 6000, o: 3600 }, "人口密度は200人/km²です。年少人口指数21.7、老年人口指数60、従属人口指数81.7です。"],
      [{ pop: 60000, area: 100, y: 0, w: 0, o: 0 }, "人口密度は600人/km²です。"]
    ]
  });
  KTOOL("zouka", {
    fields: [
      { id: "a", label: "変化前 (基準)", type: "number", value: 50000 },
      { id: "b", label: "変化後", type: "number", value: 50500 }
    ],
    run: function (v) {
      var a = num(v.a), b = num(v.b);
      if (!(a > 0) || !(b >= 0)) return "値を確かめてください。";
      return "増減率は" + r1((b - a) * 100 / a) + "%、基準を100とした指数は" + r1(b * 100 / a) + "、倍率は" + Math.round(b / a * 100) / 100 + "倍です。";
    },
    tests: [
      [{ a: 50000, b: 50500 }, "増減率は1%、基準を100とした指数は101、倍率は1.01倍です。"],
      [{ a: 80, b: 120 }, "増減率は50%、基準を100とした指数は150、倍率は1.5倍です。"]
    ]
  });
})();
