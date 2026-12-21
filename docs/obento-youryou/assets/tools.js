function ml(x) { return "約" + Math.round(x) + "mL"; }
function pos() { for (var i = 0; i < arguments.length; i++) if (!(arguments[i] > 0)) return false; return true; }
KTOOL("volume", {
  fields: [{ id: "s", label: "形", type: "select", options: [["k", "四角"], ["m", "丸"], ["d", "楕円"]] },
    { id: "a", label: "内側のたて (丸は直径) cm", value: 16 }, { id: "b", label: "内側のよこ cm (丸は使わない)", value: 9 }, { id: "h", label: "内側の深さ cm", value: 4 }],
  run: function (v) {
    if (!pos(v.a, v.h) || (v.s !== "m" && !pos(v.b))) return "寸法を入れてください。";
    var x = v.s === "k" ? v.a * v.b * v.h : v.s === "m" ? Math.PI / 4 * v.a * v.a * v.h : Math.PI / 4 * v.a * v.b * v.h;
    return [["計算上の容量", ml(x)], ["注意", "角の丸みやパッキンの分、実際は少し小さくなります"]];
  },
  tests: [[{ s: "k", a: 16, b: 9, h: 4 }, "約576mL"], [{ s: "m", a: 12, b: 0, h: 5 }, "約565mL"], [{ s: "d", a: 17, b: 10, h: 4 }, "約534mL"]]
});
KTOOL("split", {
  fields: [{ id: "c", label: "箱の容量 mL", value: 500 }, { id: "r", label: "ごはんの割合 %", value: 50 }, { id: "g", label: "ごはん100mLの重さ g (仮定)", value: 65 }],
  run: function (v) {
    if (!pos(v.c, v.g) || !(v.r >= 0 && v.r <= 100)) return "数字を入れてください。";
    var r = v.c * v.r / 100;
    return [["ごはんの場所", Math.round(r) + "mL"], ["ごはんの重さ", "約" + Math.round(r * v.g / 100) + "g"], ["おかずの場所", Math.round(v.c - r) + "mL"]];
  },
  tests: [[{ c: 500, r: 50, g: 65 }, "約163g"], [{ c: 700, r: 60, g: 65 }, "420mL"], [{ c: 900, r: 50, g: 65 }, "約293g"]]
});
KTOOL("tier", {
  fields: [{ id: "u", label: "上の段 mL", value: 350 }, { id: "d", label: "下の段 (ごはん) mL", value: 450 }],
  run: function (v) {
    if (!pos(v.u, v.d)) return "数字を入れてください。";
    return [["合計", v.u + v.d + "mL"], ["ごはんの段の割合", Math.round(v.d / (v.u + v.d) * 100) + "%"]];
  },
  tests: [[{ u: 350, d: 450 }, "800mL"], [{ u: 300, d: 300 }, "50%"]]
});
KTOOL("hashi", {
  fields: [{ id: "t", label: "親指と人差し指を直角に開いた長さ cm", value: 12 }],
  run: function (v) { return pos(v.t) ? [["箸の長さの目安", "約" + Math.round(v.t * 15) / 10 + "cm"]] : "長さを入れてください。"; },
  tests: [[{ t: 12 }, "約18cm"], [{ t: 14 }, "約21cm"]]
});
