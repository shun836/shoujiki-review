function okNum(a) { return a.every(function (x) { return isFinite(x) && x > 0; }); }
function r1(x) { return String(Math.round(x * 10) / 10); }

KTOOL("kubiwa", {
  fields: [{ id: "n", label: "首まわり (cm)", value: 32 }],
  run: function (v) {
    if (!okNum([v.n])) return "首まわりを入力してください。";
    return [[21, 25, 34], [24, 30, 39], [30, 35, 44]].map(function (s) {
      var t = v.n < s[1] ? "下の端より" + r1(s[1] - v.n) + "cm短い" : v.n > s[2] ? "上の端より" + r1(v.n - s[2]) + "cm長い" : "範囲内。締める側" + r1(v.n - s[1]) + "cm、緩める側" + r1(s[2] - v.n) + "cm";
      return [s[0] + "mm幅", t];
    });
  },
  tests: [[{ "n": 32 }, "21mm幅 範囲内。締める側7cm、緩める側2cm"], [{ "n": 36 }, "30mm幅 範囲内。締める側1cm、緩める側8cm"], [{ "n": 24 }, "21mm幅 下の端より1cm短い"]]
});

KTOOL("crate", {
  fields: [{ id: "l", label: "体の長さ 鼻先からおしり (cm)", value: 45 }, { id: "h", label: "立った時の頭の上まで (cm)", value: 35 }],
  run: function (v) {
    if (!okNum([v.l, v.h])) return "長さと高さを入力してください。";
    var d = v.l + 10, h = v.h + 5;
    var fit = [["キャリーS", 45.5, 26.5], ["キャリーM", 55, 32.5], ["キャリーL", 61.5, 48]].filter(function (c) { return c[1] >= d && c[2] >= h; }).map(function (c) { return c[0]; });
    return [["内寸の奥行の目安", r1(d) + "cm以上"], ["内寸の高さの目安", r1(h) + "cm以上"], ["ページの例で足りる型", fit.length ? fit.join("、") : "例の中にはありません"]];
  },
  tests: [[{ "l": 45, "h": 35 }, "ページの例で足りる型 キャリーL"], [{ "l": 30, "h": 20 }, "内寸の奥行の目安 40cm以上"], [{ "l": 60, "h": 50 }, "例の中にはありません"]]
});

KTOOL("suna", {
  fields: [{ id: "a", label: "内側の縦 (cm)", value: 30 }, { id: "b", label: "内側の横 (cm)", value: 40 }, { id: "d", label: "敷く深さ (cm)", value: 5 }, { id: "s", label: "1袋の量 (L)", value: 5 }],
  run: function (v) {
    if (!okNum([v.a, v.b, v.d, v.s])) return "4つの数を入力してください。";
    var l = v.a * v.b * v.d / 1000;
    return [["砂の量", r1(l) + "L"], ["袋の数", Math.ceil(l / v.s - 1e-9) + "袋"]];
  },
  tests: [[{ "a": 30, "b": 40, "d": 5, "s": 5 }, "砂の量 6L"], [{ "a": 30, "b": 40, "d": 5, "s": 5 }, "袋の数 2袋"], [{ "a": 35, "b": 50, "d": 6, "s": 4 }, "砂の量 10.5L"]]
});

KTOOL("food", {
  fields: [{ id: "g", label: "内容量 (g)", value: 2000 }, { id: "p", label: "1日の量の合計 (g)", value: 60 }, { id: "d", label: "開ける日", type: "date", value: "2027-01-10" }, { id: "m", label: "何日前に買うか", value: 5 }],
  run: function (v) {
    if (!okNum([v.g, v.p]) || !(v.m >= 0) || !v.d) return "内容量と1日の量と日付を入力してください。";
    var n = Math.floor(v.g / v.p + 1e-9);
    if (n < 1) return "1日の量が内容量より多くなっています。";
    var day = function (k) { var x = new Date(Date.parse(v.d + "T00:00:00Z") + k * 86400000); return (x.getUTCMonth() + 1) + "月" + x.getUTCDate() + "日"; };
    return [["もつ日数", "約" + n + "日"], ["食べ終わる日の目安", day(n - 1)], ["買う日の目安", day(n - v.m)]];
  },
  tests: [[{ "g": 2000, "p": 60, "d": "2027-01-10", "m": 5 }, "もつ日数 約33日"], [{ "g": 2000, "p": 60, "d": "2027-01-10", "m": 5 }, "食べ終わる日の目安 2月11日"], [{ "g": 2000, "p": 60, "d": "2027-01-10", "m": 5 }, "買う日の目安 2月7日"]]
});

KTOOL("bichiku", {
  fields: [{ id: "f", label: "1日のフード (g)", value: 60 }, { id: "w", label: "1日の水 (mL)", value: 300 }, { id: "s", label: "1日のシーツ (枚)", value: 3 }, { id: "n", label: "備える日数", value: 7 }],
  run: function (v) {
    if (![v.f, v.w, v.s].every(function (x) { return x >= 0; }) || !okNum([v.n])) return "数を入力してください。";
    return [["フード", r1(v.f * v.n) + "g"], ["水", r1(v.w * v.n / 1000) + "L"], ["シーツ", Math.ceil(v.s * v.n - 1e-9) + "枚"]];
  },
  tests: [[{ "f": 60, "w": 300, "s": 3, "n": 7 }, "フード 420g"], [{ "f": 60, "w": 300, "s": 3, "n": 7 }, "水 2.1L"], [{ "f": 60, "w": 300, "s": 3, "n": 5 }, "シーツ 15枚"]]
});
