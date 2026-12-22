/* 計算の式は rules.py でも別に解き直す。tests は JSON の書き方にそろえる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r1(x) { return Math.round(x * 10) / 10; }
  KTOOL("itadori", {
    fields: [
      { id: "w", label: "板の幅(mm)", value: 910 },
      { id: "l", label: "板の長さ(mm)", value: 1820 },
      { id: "a", label: "部材の幅(mm)", value: 300 },
      { id: "b", label: "部材の長さ(mm)", value: 200 },
      { id: "k", label: "切り代=刃の切り幅(mm)", value: 3 },
      { id: "n", label: "必要な枚数", value: 30 }
    ],
    run: function (v) {
      if (!ok(v.w, 10, 5000) || !ok(v.l, 10, 5000) || !ok(v.a, 5, 5000) || !ok(v.b, 5, 5000) || !ok(v.k, 0, 20) || !ok(v.n, 1, 10000)) return "数字を入れてください。";
      function fit(x, y) { return Math.floor((v.w + v.k) / (x + v.k)) * Math.floor((v.l + v.k) / (y + v.k)); }
      var p = fit(v.a, v.b), q = fit(v.b, v.a), per = Math.max(p, q);
      if (per < 1) return "部材が板より大きくなっています。";
      return "1枚から " + per + "個 (向きそのまま " + p + "個・90度回す " + q + "個) / 板は " + Math.ceil(v.n / per) + "枚";
    },
    tests: [
      [{ "w": 910, "l": 1820, "a": 300, "b": 200, "k": 3, "n": 30 }, "1枚から 24個 (向きそのまま 24個・90度回す 24個) / 板は 2枚"],
      [{ "w": 910, "l": 1820, "a": 450, "b": 600, "k": 3, "n": 7 }, "1枚から 6個 (向きそのまま 6個・90度回す 4個) / 板は 2枚"],
      [{ "w": 910, "l": 1820, "a": 1000, "b": 2000, "k": 3, "n": 1 }, "部材が板より大きくなっています。"]
    ]
  });
  KTOOL("omosa", {
    fields: [
      { id: "w", label: "幅(mm)", value: 910 },
      { id: "l", label: "長さ(mm)", value: 1820 },
      { id: "t", label: "厚さ(mm)", value: 12 },
      { id: "g", label: "比重 (例: 杉0.38、合板は0.5前後で試す)", value: 0.5 },
      { id: "n", label: "枚数", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 10000) || !ok(v.l, 1, 10000) || !ok(v.t, 0.5, 500) || !ok(v.g, 0.01, 2) || !ok(v.n, 1, 1000)) return "数字を入れてください。";
      var one = v.w * v.l * v.t * v.g / 1000000;
      return "1枚 約" + r1(one) + "kg / 合計 約" + r1(one * v.n) + "kg";
    },
    tests: [
      [{ "w": 910, "l": 1820, "t": 12, "g": 0.5, "n": 1 }, "1枚 約9.9kg / 合計 約9.9kg"],
      [{ "w": 910, "l": 1820, "t": 12, "g": 0.38, "n": 2 }, "1枚 約7.6kg / 合計 約15.1kg"],
      [{ "w": 600, "l": 900, "t": 18, "g": 0.5, "n": 1 }, "1枚 約4.9kg"]
    ]
  });
  KTOOL("nejinaga", {
    fields: [
      { id: "t", label: "ねじを打つ側の板の厚さ(mm)", value: 15 },
      { id: "b", label: "受ける側の木の、ねじが進む向きの厚さ(mm)", value: 38 }
    ],
    run: function (v) {
      if (!ok(v.t, 2, 100) || !ok(v.b, 2, 300)) return "数字を入れてください。";
      var list = [16, 20, 25, 32, 35, 38, 41, 45, 51, 57, 65, 75, 90];
      var lo = v.t * 2, hi = v.t * 3, lim = v.t + v.b;
      var hit = list.filter(function (x) { return x >= lo && x <= hi && x < lim; });
      var head = "目安 " + lo + "〜" + hi + "mm、裏に出ない条件は" + lim + "mm未満 / ";
      return head + (hit.length ? "候補 " + hit.join("・") + "mm" : "条件に合う長さがありません。板か組み方を見直してください");
    },
    tests: [
      [{ "t": 15, "b": 38 }, "目安 30〜45mm、裏に出ない条件は53mm未満 / 候補 32・35・38・41・45mm"],
      [{ "t": 12, "b": 12 }, "条件に合う長さがありません"],
      [{ "t": 19, "b": 38 }, "候補 38・41・45・51mm"]
    ]
  });
  KTOOL("tanakankaku", {
    fields: [
      { id: "h", label: "本棚の内側の高さ(mm)", value: 900 },
      { id: "t", label: "棚板の厚さ(mm)", value: 15 },
      { id: "n", label: "段の数", value: 3 },
      { id: "b", label: "置きたい本の高さ(mm)", value: 210 }
    ],
    run: function (v) {
      if (!ok(v.h, 50, 5000) || !ok(v.t, 1, 100) || !ok(v.n, 1, 20) || !ok(v.b, 10, 1000)) return "数字を入れてください。";
      var gap = (v.h - v.t * (v.n - 1)) / v.n;
      var rest = gap - v.b;
      return "1段の空き 約" + r1(gap) + "mm / " + (rest >= 0 ? "本の上の余裕 約" + r1(rest) + "mm" : "本が約" + r1(-rest) + "mm高くて入りません");
    },
    tests: [
      [{ "h": 900, "t": 15, "n": 3, "b": 210 }, "1段の空き 約290mm / 本の上の余裕 約80mm"],
      [{ "h": 600, "t": 15, "n": 3, "b": 210 }, "本が約20mm高くて入りません"],
      [{ "h": 1200, "t": 18, "n": 4, "b": 297 }, "約286.5mm"]
    ]
  });
  KTOOL("wh", {
    fields: [
      { id: "v", label: "電圧(V)", value: 18 },
      { id: "a", label: "容量(Ah)", value: 3 }
    ],
    run: function (v) {
      if (!ok(v.v, 1, 100) || !ok(v.a, 0.1, 100)) return "数字を入れてください。";
      return r1(v.v * v.a) + "Wh";
    },
    tests: [
      [{ "v": 18, "a": 3 }, "54Wh"],
      [{ "v": 10.8, "a": 1.5 }, "16.2Wh"],
      [{ "v": 14.4, "a": 3 }, "43.2Wh"]
    ]
  });
  KTOOL("shaku", {
    fields: [
      { id: "s", label: "尺", value: 6 },
      { id: "u", label: "寸", value: 0 },
      { id: "m", label: "逆に直すmm (使わないときは0)", value: 0 }
    ],
    run: function (v) {
      if (!ok(v.s, 0, 1000) || !ok(v.u, 0, 1000) || !ok(v.m, 0, 1000000)) return "数字を入れてください。";
      var mm = (v.s + v.u / 10) * 10000 / 33;
      var out = v.s + "尺" + v.u + "寸 = 約" + r1(mm) + "mm";
      if (v.m > 0) out += " / " + v.m + "mm = 約" + (Math.round(v.m * 33 / 10000 * 100) / 100) + "尺";
      return out;
    },
    tests: [
      [{ "s": 6, "u": 0, "m": 0 }, "6尺0寸 = 約1818.2mm"],
      [{ "s": 1, "u": 5, "m": 910 }, "1尺5寸 = 約454.5mm / 910mm = 約3尺"],
      [{ "s": 0, "u": 1, "m": 0 }, "約30.3mm"]
    ]
  });
})();
