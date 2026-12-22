KTOOL("owari", {
  fields: [
    { id: "d", label: "起点の日", type: "date", value: "2027-03-15" },
    { id: "n", label: "保存する年数", type: "number", value: "5" }
  ],
  run: function (v, f) {
    var p = String(v.d).split("-"), y = +p[0], m = +p[1], d = +p[2], n = Math.floor(+v.n);
    if (!y || !m || !d || !(n >= 1) || n > 100) return "起点の日と、1〜100の年数を入れてください。";
    var last = new Date(y + n, m, 0).getDate();
    return "起点の翌日から" + n + "年で、保存の終わりは" + (y + n) + "年" + m + "月" + Math.min(d, last) + "日です(当サイトの単純な数え方)。";
  },
  tests: [[{"d": "2027-03-15", "n": 5}, "2032年3月15日"], [{"d": "2027-03-15", "n": 7}, "2034年3月15日"], [{"d": "2028-02-29", "n": 5}, "2033年2月28日"]]
});
KTOOL("atsumi", {
  fields: [
    { id: "n", label: "紙の枚数", type: "number", value: "500" },
    { id: "t", label: "1枚の厚さ(mm)", type: "number", value: "0.09" }
  ],
  run: function (v, f) {
    var n = +v.n, t = +v.t;
    if (!(n > 0) || !(t > 0)) return "枚数と厚さを0より大きい数で入れてください。";
    return "束の厚さは約" + Math.round(n * t) / 10 + "cm、1cmに入るのは約" + Math.round(10 / t) + "枚です。";
  },
  tests: [[{"n": 500, "t": 0.09}, "約4.5cm"], [{"n": 1000, "t": 0.09}, "約111枚"]]
});
KTOOL("hako", {
  fields: [
    { id: "s", label: "束の厚さの合計(cm)", type: "number", value: "30" },
    { id: "w", label: "箱の内側の幅(cm)", type: "number", value: "9.8" },
    { id: "r", label: "詰める割合(%)", type: "number", value: "80" }
  ],
  run: function (v, f) {
    var s = +v.s, w = +v.w, r = +v.r;
    if (!(s > 0) || !(w > 0) || !(r > 0) || r > 100) return "厚さと幅は0より大きい数、割合は1〜100で入れてください。";
    var one = w * r / 100;
    return "1本に入れる厚さは約" + Math.round(one * 10) / 10 + "cm、必要なのは" + Math.ceil(s / one - 1e-9) + "本です。";
  },
  tests: [[{"s": 30, "w": 9.8, "r": 80}, "4本"], [{"s": 7, "w": 9.8, "r": 80}, "1本"]]
});
KTOOL("scan", {
  fields: [
    { id: "p", label: "読み取る面の数(A4)", type: "number", value: "100" },
    { id: "dpi", label: "解像度(dpi)", type: "number", value: "200" },
    { id: "c", label: "圧縮後の大きさ(元の何分の1)", type: "number", value: "10" }
  ],
  run: function (v, f) {
    var p = +v.p, dpi = +v.dpi, c = +v.c;
    if (!(p > 0) || !(dpi > 0) || !(c >= 1)) return "面の数と解像度は0より大きい数、圧縮は1以上で入れてください。";
    var w = Math.round(210 / 25.4 * dpi), h = Math.round(297 / 25.4 * dpi), one = w * h * 3 / 1e6;
    return "1面は" + w + "×" + h + "画素で、非圧縮のカラーは約" + Math.round(one * 10) / 10 + "MB。圧縮後の合計の目安は約" + Math.round(one * p / c) + "MBです。";
  },
  tests: [[{"p": 100, "dpi": 200, "c": 10}, "約116MB"], [{"p": 100, "dpi": 300, "c": 10}, "2480×3508"]]
});
KTOOL("pocket", {
  fields: [
    { id: "m", label: "1か月のレシートの枚数", type: "number", value: "60" },
    { id: "k", label: "残す月の数", type: "number", value: "12" },
    { id: "s", label: "1ポケットに入れる枚数", type: "number", value: "30" }
  ],
  run: function (v, f) {
    var m = +v.m, k = Math.floor(+v.k), s = +v.s;
    if (!(m > 0) || !(k >= 1) || !(s > 0)) return "枚数と月の数を0より大きい数で入れてください。";
    var each = Math.ceil(m / s - 1e-9);
    return "月ごとに分けると1か月" + each + "ポケット、" + k + "か月で" + each * k + "ポケットです。";
  },
  tests: [[{"m": 60, "k": 12, "s": 30}, "24ポケット"], [{"m": 25, "k": 12, "s": 30}, "12ポケット"]]
});
