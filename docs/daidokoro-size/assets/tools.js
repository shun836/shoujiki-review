KTOOL("bairitsu", {
  fields: [{ id: "a", label: "レシピの丸型の直径(cm)", type: "number", value: "15" }, { id: "b", label: "使う丸型の直径(cm)", type: "number", value: "18" }],
  run: function (v) {
    var a = Number(v.a), b = Number(v.b);
    if (!(a > 0 && b > 0)) return "直径を0より大きい数で入れてください";
    return [["分量の倍率(高さが同じ場合)", (b * b / (a * a)).toFixed(2) + "倍"]];
  },
  tests: [[{"a":"15","b":"18"}, "1.44倍"], [{"a":"18","b":"15"}, "0.69倍"], [{"a":"0","b":"15"}, "0より大きい"]]
});
KTOOL("youseki", {
  fields: [{ id: "d", label: "丸型の直径(cm)", type: "number", value: "18" }, { id: "w", label: "角型の横(cm)", type: "number", value: "18" }, { id: "l", label: "角型の縦(cm)", type: "number", value: "18" }, { id: "h", label: "型の高さ(cm)", type: "number", value: "6" }],
  run: function (v) {
    var d = Number(v.d), w = Number(v.w), l = Number(v.l), h = Number(v.h);
    if (!(d > 0 && w > 0 && l > 0 && h > 0)) return "寸法を0より大きい数で入れてください";
    return [["丸型の容積", "約" + Math.round(Math.PI * d * d / 4 * h) + "mL"], ["角型の容積", "約" + Math.round(w * l * h) + "mL"]];
  },
  tests: [[{"d":"18","w":"18","l":"18","h":"6"}, "約1527mL"], [{"d":"15","w":"18","l":"9","h":"6"}, "約972mL"]]
});
KTOOL("shikigami", {
  fields: [{ id: "d", label: "丸型の直径(cm)", type: "number", value: "15" }, { id: "h", label: "型の高さ(cm)", type: "number", value: "6" }],
  run: function (v) {
    var d = Number(v.d), h = Number(v.h);
    if (!(d > 0 && h > 0)) return "寸法を0より大きい数で入れてください";
    return [["底の円の直径", d + "cm"], ["側面の帯", "長さ約" + (d * Math.PI + 2).toFixed(1) + "cm×幅" + h + "cm"]];
  },
  tests: [[{"d":"15","h":"6"}, "約49.1cm"], [{"d":"18","h":"6"}, "約58.5cm"]]
});
KTOOL("gou", {
  fields: [{ id: "g", label: "米の量(合)", type: "number", value: "2" }],
  run: function (v) {
    var g = Number(v.g);
    if (!(g > 0)) return "合数を0より大きい数で入れてください";
    return [["米の量", "約" + Math.round(g * 180) + "mL"], ["茶碗の数の目安", "約" + Math.round(g * 2) + "杯"]];
  },
  tests: [[{"g":"3"}, "約540mL"], [{"g":"3"}, "約6杯"]]
});
