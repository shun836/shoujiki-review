KTOOL("hensachi", {
  fields: [{ id: "x", label: "自分の点", type: "number", value: "73" }, { id: "m", label: "平均点", type: "number", value: "55" }, { id: "s", label: "標準偏差 (nで割る)", type: "number", value: "12" }],
  run: function (v) {
    var x = parseFloat(v.x), m = parseFloat(v.m), s = parseFloat(v.s);
    if (isNaN(x) || isNaN(m) || !(s > 0)) return "3つの数を入れてください。標準偏差は0より大きい値です。";
    return "偏差値は " + (50 + 10 * (x - m) / s).toFixed(1) + " です (z = " + ((x - m) / s).toFixed(2) + ")。";
  },
  tests: [[{ x: "73", m: "55", s: "12" }, "偏差値は 65.0"], [{ x: "55", m: "55", s: "3" }, "偏差値は 50.0"], [{ x: "1", m: "2", s: "0" }, "0より大きい"]]
});
KTOOL("juni", {
  fields: [{ id: "h", label: "偏差値", type: "number", value: "60" }, { id: "n", label: "人数", type: "number", value: "1000" }],
  run: function (v) {
    var h = parseFloat(v.h), n = parseFloat(v.n);
    if (isNaN(h) || !(n >= 1)) return "偏差値と人数を入れてください。";
    var z = (h - 50) / 10, a = 0, m = 2000, d = Math.abs(z) / m, i;
    for (i = 0; i < m; i++) { var t = (i + 0.5) * d; a += Math.exp(-t * t / 2) * d; }
    a = Math.min(a / Math.sqrt(2 * Math.PI), 0.5);
    var p = z >= 0 ? 0.5 - a : 0.5 + a;
    return "正規分布に近いと仮定した見当で、上位約" + (p * 100).toFixed(2) + "%、" + n + "人なら約" + Math.max(1, Math.round(p * n)) + "番目です。";
  },
  tests: [[{ h: "60", n: "1000" }, "15.87%"], [{ h: "50", n: "10" }, "50.00%"], [{ h: "70", n: "1000" }, "2.28%"]]
});
