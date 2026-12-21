function cm(x) { return (Math.round(x * 10) / 10) + "cm"; }
function pos() { for (var i = 0; i < arguments.length; i++) if (!(arguments[i] > 0)) return false; return true; }
function nn() { for (var i = 0; i < arguments.length; i++) if (!(arguments[i] >= 0)) return false; return true; }
KTOOL("bag", {
  fields: [{ id: "w", label: "できあがりの幅 (cm)", value: 30 }, { id: "h", label: "できあがりの高さ (cm)", value: 36 },
    { id: "d", label: "マチ (cm・なければ0)", value: 8 }, { id: "s", label: "脇の縫い代 (cm)", value: 1 },
    { id: "u", label: "裏地", type: "select", options: [["n", "なし (口は三つ折り3cm)"], ["y", "あり (口の縫い代1cm)"]] }],
  run: function (v) {
    if (!pos(v.w, v.h) || !nn(v.d, v.s)) return "寸法を入れてください。";
    var t = v.u === "y" ? 1 : 3, w = v.w + v.d + 2 * v.s, h = 2 * v.h + v.d + 2 * t, size = cm(w) + " × " + cm(h);
    var r = [["表布 (底はわ)", size]];
    if (v.u === "y") r.push(["裏布", size]);
    if (v.d > 0) r.push(["角の正方形 (切る場合)", "1辺 " + cm(v.d / 2)]);
    return r;
  },
  tests: [[{ w: 30, h: 36, d: 8, s: 1, u: "n" }, "40cm × 86cm"], [{ w: 40, h: 30, d: 0, s: 1, u: "n" }, "42cm × 66cm"], [{ w: 40, h: 30, d: 0, s: 1, u: "y" }, "裏布 42cm × 62cm"], [{ w: 20, h: 27, d: 6, s: 1, u: "y" }, "28cm × 62cm"]]
});
KTOOL("cord", {
  fields: [{ id: "w", label: "できあがりの幅 (cm)", value: 30 }, { id: "d", label: "マチ (cm)", value: 8 }, { id: "k", label: "結び代 (cm)", value: 20 },
    { id: "n", label: "通し方", type: "select", options: [["2", "両側通し (2本)"], ["1", "片側通し (1本)"]] }],
  run: function (v) {
    if (!pos(v.w) || !nn(v.d, v.k)) return "寸法を入れてください。";
    var l = 2 * (v.w + v.d) + v.k, n = Number(v.n);
    return [["1本の長さ", cm(l)], ["本数", n + "本"], ["合計", cm(l * n)]];
  },
  tests: [[{ w: 30, d: 8, k: 20, n: "2" }, "1本の長さ 96cm"], [{ w: 30, d: 8, k: 20, n: "2" }, "合計 192cm"], [{ w: 14, d: 6, k: 20, n: "1" }, "合計 60cm"]]
});
KTOOL("layout", {
  fields: [{ id: "f", label: "使える布幅 (cm)", value: 106 }, { id: "w", label: "裁つ幅 (cm)", value: 42 }, { id: "h", label: "裁つ高さ (cm)", value: 66 }, { id: "n", label: "必要な枚数", value: 3 }],
  run: function (v) {
    if (!pos(v.f, v.w, v.h, v.n) || v.n % 1) return "寸法と枚数 (整数) を入れてください。";
    var a = Math.floor(v.f / v.w);
    if (a < 1) return "裁つ幅が布幅より大きいので、この向きでは取れません。";
    var rows = Math.ceil(v.n / a);
    return [["横に並ぶ枚数", a + "枚"], ["段の数", rows + "段"], ["必要な長さ", cm(rows * v.h) + " (縮みの分は別に足す)"]];
  },
  tests: [[{ f: 106, w: 42, h: 66, n: 3 }, "必要な長さ 132cm"], [{ f: 110, w: 22, h: 44, n: 5 }, "横に並ぶ枚数 5枚"], [{ f: 30, w: 42, h: 66, n: 1 }, "取れません"]]
});
KTOOL("handle", {
  fields: [{ id: "v", label: "見える長さ (cm)", value: 32 }, { id: "a", label: "片端の縫い込み (cm)", value: 3 }, { id: "n", label: "本数", value: 2 }],
  run: function (v) {
    if (!pos(v.v, v.n) || !nn(v.a)) return "長さと本数を入れてください。";
    var l = v.v + 2 * v.a;
    return [["1本の長さ", cm(l)], [v.n + "本の合計", cm(l * v.n)]];
  },
  tests: [[{ v: 32, a: 3, n: 2 }, "1本の長さ 38cm"], [{ v: 32, a: 3, n: 2 }, "2本の合計 76cm"]]
});
KTOOL("flat", {
  fields: [{ id: "a", label: "できあがりの幅 (cm)", value: 40 }, { id: "b", label: "できあがりの高さ (cm)", value: 30 },
    { id: "s", label: "仕上げ方", type: "select", options: [["2", "1枚で三つ折り (縫い代2cm)"], ["1", "2枚合わせ (縫い代1cm)"]] }],
  run: function (v) {
    if (!pos(v.a, v.b)) return "寸法を入れてください。";
    var s = Number(v.s);
    return [["裁つ大きさ", cm(v.a + 2 * s) + " × " + cm(v.b + 2 * s)], ["枚数", s === 1 ? "表と裏で2枚" : "1枚"]];
  },
  tests: [[{ a: 40, b: 30, s: "2" }, "44cm × 34cm"], [{ a: 40, b: 30, s: "1" }, "42cm × 32cm"]]
});
