KTOOL("gaikei", {
  fields: [{ id: "w", label: "幅 (ハイフンの前の数字・mm)", type: "number", value: 37 }, { id: "d", label: "リムに掛かる直径 (後ろの数字・mm)", type: "number", value: 590 }],
  run: function (v) {
    if (!(v.w > 0 && v.d > 0)) return "2つの数字を入れてください。";
    var g = v.d + v.w * 2;
    return "外径は約" + Math.round(g) + "mm、一周は約" + Math.round(g * Math.PI) + "mm (当サイトの仮定の式)";
  },
  tests: [[{ w: 37, d: 590 }, "外径は約664mm、一周は約2086mm (当サイトの仮定の式)"], [{ w: 28, d: 622 }, "外径は約678mm、一周は約2130mm (当サイトの仮定の式)"], [{ w: NaN, d: 590 }, "2つの数字を入れてください。"]]
});
KTOOL("atsu", {
  fields: [{ id: "v", label: "数値", type: "number", value: 300 }, { id: "u", label: "単位", type: "select", value: "k", options: [["k", "kPa"], ["b", "bar"], ["p", "PSI"]] }],
  run: function (v) {
    if (!(v.v >= 0)) return "数値を入れてください。";
    var k = v.v * { k: 1, b: 100, p: 6.894757 }[v.u];
    return Math.round(k) + " kPa = " + (k / 100).toFixed(2) + " bar = " + (k / 6.894757).toFixed(1) + " PSI";
  },
  tests: [[{ v: 300, u: "k" }, "300 kPa = 3.00 bar = 43.5 PSI"], [{ v: 4.5, u: "b" }, "450 kPa = 4.50 bar = 65.3 PSI"], [{ v: 100, u: "p" }, "689 kPa = 6.89 bar = 100.0 PSI"]]
});
