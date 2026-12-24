KTOOL("gear", {
  fields: [{ id: "f", label: "前の歯数", type: "number", value: "48" }, { id: "r", label: "後ろの歯数", type: "number", value: "16" }, { id: "c", label: "タイヤの周(mm)", type: "number", value: "2100" }],
  run: function (v) {
    var f = Number(v.f), r = Number(v.r), c = Number(v.c);
    if (!(f > 0 && r > 0 && c > 0)) return "3つとも0より大きい数を入れてください。";
    return "ギア比 " + (f / r).toFixed(2) + "、ペダル1回転で約" + (f / r * c / 1000).toFixed(2) + "m";
  },
  tests: [[{ f: "48", r: "16", c: "2100" }, "6.30m"], [{ f: "34", r: "17", c: "2100" }, "4.20m"]]
});
