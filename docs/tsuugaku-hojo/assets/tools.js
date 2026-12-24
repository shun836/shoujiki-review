function KTOOL_CITY(name, t) {
  var yen = function (n) { return Math.round(n).toLocaleString("ja-JP") + "円"; };
  var fl = function (n, u) { return Math.floor(n / u + 1e-9) * u; };
  var num = function (id, label, value) { return { id: id, label: label, type: "number", value: value }; };
  var fields, run;
  var monthly = [num("p", "定期券1枚の値段 (円)", 30000), num("m", "その定期の有効期間 (か月)", 3), num("u", "今年度に使う月数 (か月)", 3)];
  var sel = function (opts) { return { id: "s", label: "区分", type: "select", options: opts, value: opts[0][0] }; };
  var one = {
    month: function (v, m) {
      var th = t.th3 && v.m >= 3 ? t.th3 : t.th;
      var x = Math.max(0, m - th) * t.num / t.den;
      x = t.round ? Math.round(x) : fl(x, t.unit);
      return t.mcap ? Math.min(x, t.mcap) : x;
    },
    kobe: function (v, m) { return v.s === "in" ? Math.floor(m) : Math.floor(m / 2); },
    shimanto: function (v, m) {
      var lim = v.s === "in" ? 6000 : 10000, cut = v.s === "in" ? 3000 : 5000;
      return fl(m > lim ? m - cut : m / 2, 100);
    },
    echizen: function (v, m) {
      var x = v.s === "rail" ? Math.max(0, m - 5000) * 0.5 : v.s === "bus" ? (m <= 25000 ? m * 0.5 : 12500 + (m - 25000)) : v.s === "in" ? m : m * 0.3;
      return v.s === "in" ? Math.floor(x) : fl(x, 100);
    },
    daisen: function (v, m) { return m > 7000 ? 3500 + fl(m - 7000, 100) : fl(m / 2, 100); }
  };
  if (t.t === "total") {
    fields = [num("p", t.label || "定期券の購入額 (円)", 30000)];
    run = function (v) {
      if (!(v.p >= 0)) return "金額を入れてください。";
      var x = fl(Math.max(0, v.p - t.th) * t.num / t.den, t.unit);
      if (t.ycap) x = Math.min(x, t.ycap);
      return "受け取り額の目安 " + yen(x);
    };
  } else if (t.t === "joetsu") {
    fields = monthly;
    run = function (v) {
      if (!(v.p >= 0 && v.m > 0 && v.u >= 0)) return "数字を入れてください。";
      var m = v.p / v.m, x = v.u >= 6 && m > 20000 ? 20000 : v.u >= 6 && m > 10000 ? 10000 : 0;
      return "月あたり " + yen(Math.floor(m)) + "。年額の目安 " + yen(x) + " (鉄道とバスの両方を使う人は合計額で判定されます)";
    };
  } else {
    var opts = { kobe: [["in", "市内の学校"], ["out", "市外の学校"]], shimanto: [["in", "町内から通学"], ["out", "町外から通学"]],
      echizen: [["rail", "丹生高校以外・電車定期だけ"], ["bus", "丹生高校以外・バスを含む"], ["in", "丹生高校・町内在住"], ["out", "丹生高校・町外在住"]] }[t.t];
    fields = opts ? [sel(opts)].concat(monthly) : monthly;
    run = function (v) {
      if (!(v.p >= 0 && v.m > 0 && v.u >= 0)) return "数字を入れてください。";
      var m = v.p / v.m; if (t.t === "month" && !t.round) m = Math.floor(m); if (t.round) m = Math.round(m);
      var s = one[t.t](v, m);
      if (s === null) return "月7,000円を超える場合は、町に計算を確かめてください。";
      return "月あたりの補助 " + yen(s) + "、使う月数分の目安 " + yen(s * v.u);
    };
  }
  var tests = (t.tests || []).map(function (a) {
    if (t.t === "total") return [{ p: a[0] }, yen(a[1])];
    var v = { p: a[0], m: a[1], u: a[2] };
    if (t.t === "kobe" || t.t === "shimanto") v.s = "in";
    if (t.t === "echizen") v.s = "rail";
    return [v, yen(a[3])];
  });
  KTOOL(name, { fields: fields, run: run, tests: tests });
}
// src/gen.py が作る
KTOOL_CITY("sapporo",{"t": "month", "th": 14000, "num": 1, "den": 2, "unit": 1, "round": "half", "tests": [[16000, 1, 1, 1000]]});
KTOOL_CITY("tobetsu",{"t": "month", "th": 10000, "num": 2, "den": 3, "unit": 1, "tests": [[34400, 3, 1, 977]]});
KTOOL_CITY("mutsu",{"t": "total", "th": 0, "num": 1, "den": 2, "unit": 1, "tests": [[30001, 15000]]});
KTOOL_CITY("tsuruoka",{"t": "month", "th": 5000, "th3": 4500, "num": 1, "den": 1, "unit": 1, "tests": [[30000, 3, 3, 16500]]});
KTOOL_CITY("aizubange",{"t": "month", "th": 0, "num": 1, "den": 2, "unit": 100, "mcap": 3500, "tests": [[9000, 1, 1, 3500]]});
KTOOL_CITY("taiwa",{"t": "month", "th": 10000, "num": 1, "den": 2, "unit": 100, "mcap": 10000, "tests": [[17000, 1, 1, 3500]]});
KTOOL_CITY("chichibu",{"t": "total", "th": 0, "num": 1, "den": 2, "unit": 1000, "label": "地域内の学校へ通う場合の定期券の購入額 (円)", "tests": [[25500, 12000]]});
KTOOL_CITY("ogano",{"t": "month", "th": 0, "num": 1, "den": 2, "unit": 100, "mcap": 5000, "tests": [[12000, 1, 1, 5000]]});
KTOOL_CITY("hanno",{"t": "total", "th": 80000, "num": 1, "den": 1, "unit": 1, "label": "年間通学定期券の購入額 (円)", "tests": [[100000, 20000]]});
KTOOL_CITY("shioya",{"t": "month", "th": 0, "num": 1, "den": 2, "unit": 100, "mcap": 10000, "tests": [[16100, 1, 1, 8000]]});
KTOOL_CITY("joetsu",{"t": "joetsu", "tests": [[67640, 6, 6, 10000]]});
KTOOL_CITY("nagano",{"t": "month", "th": 18000, "num": 1, "den": 1, "unit": 1, "mcap": 10000, "tests": [[25000, 1, 1, 7000]]});
KTOOL_CITY("yamanouchi",{"t": "total", "th": 0, "num": 1, "den": 5, "unit": 100, "tests": [[30000, 6000]]});
KTOOL_CITY("takayama",{"t": "total", "th": 0, "num": 1, "den": 3, "unit": 1, "ycap": 80000, "label": "年度内の通学定期券の購入額 (円)", "tests": [[300000, 80000]]});
KTOOL_CITY("ono-gifu",{"t": "total", "th": 0, "num": 1, "den": 3, "unit": 100, "tests": [[30000, 10000]]});
KTOOL_CITY("echizen",{"t": "echizen", "tests": [[12000, 1, 1, 3500]]});
KTOOL_CITY("iga",{"t": "total", "th": 0, "num": 1, "den": 2, "unit": 100, "tests": [[30150, 15000]]});
KTOOL_CITY("shima",{"t": "total", "th": 0, "num": 1, "den": 10, "unit": 100, "label": "定期券の販売価格 (円)", "tests": [[57460, 5700]]});
KTOOL_CITY("toba",{"t": "month", "th": 0, "num": 1, "den": 2, "unit": 1, "mcap": 25000, "tests": [[18000, 1, 1, 9000]]});
KTOOL_CITY("kobe",{"t": "kobe", "tests": [[12000, 1, 6, 72000]]});
KTOOL_CITY("toyooka",{"t": "month", "th": 15000, "num": 1, "den": 1, "unit": 1, "tests": [[21000, 1, 1, 6000]]});
KTOOL_CITY("shimoichi",{"t": "total", "th": 0, "num": 1, "den": 1, "unit": 100, "ycap": 60000, "label": "年度内の定期券などの購入額 (円)", "tests": [[75000, 60000]]});
KTOOL_CITY("tottori-shi",{"t": "month", "th": 7000, "num": 1, "den": 1, "unit": 1, "tests": [[8000, 1, 1, 1000]]});
KTOOL_CITY("daisen",{"t": "daisen", "tests": [[6000, 1, 1, 3000], [9000, 1, 1, 5500]]});
KTOOL_CITY("tobe",{"t": "month", "th": 0, "num": 1, "den": 3, "unit": 1000, "mcap": 10000, "tests": [[12000, 1, 1, 4000]]});
KTOOL_CITY("shimanto",{"t": "shimanto", "tests": [[10320, 1, 1, 7300]]});
KTOOL_CITY("ashiya",{"t": "total", "th": 0, "num": 1, "den": 2, "unit": 1, "tests": [[40000, 20000]]});
KTOOL_CITY("hisayama",{"t": "total", "th": 0, "num": 1, "den": 1, "unit": 100, "ycap": 10000, "label": "年度内の定期券の購入額の合計 (円)", "tests": [[8550, 8500]]});
KTOOL_CITY("fukuchi",{"t": "total", "th": 0, "num": 1, "den": 2, "unit": 100, "ycap": 30900, "tests": [[80000, 30900]]});
KTOOL_CITY("kosa",{"t": "total", "th": 0, "num": 1, "den": 2, "unit": 1000, "tests": [[25800, 12000]]});
KTOOL_CITY("iki",{"t": "total", "th": 0, "num": 1, "den": 1, "unit": 1, "ycap": 500000, "label": "年間の対象区間の定期券等の購入額 (円)", "tests": [[600000, 500000]]});
