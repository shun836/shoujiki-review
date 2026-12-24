function r1(x) { return (Math.round(x * 10 + 1e-7) / 10).toFixed(1); }
function r2(x) { return (Math.round(x * 100 + 1e-7) / 100).toFixed(2); }
function pos() { for (var i = 0; i < arguments.length; i++) { if (!(arguments[i] > 0)) return false; } return true; }
var NG = "0より大きい数を入れてください";
KTOOL("kwl", {
  fields: [{ id: "k", label: "暖房出力(kW)", type: "number", value: "3.6" }],
  run: function (v) { var k = +v.k; return pos(k) ? "1時間に約" + r2(k / 10.3) + "L(目安)" : NG; },
  tests: [[{ k: "3.6" }, "1時間に約0.35L(目安)"], [{ k: "6.59" }, "1時間に約0.64L(目安)"]]
});
KTOOL("tank", {
  fields: [{ id: "l", label: "タンクに入っている量(L)", type: "number", value: "9" }, { id: "c", label: "燃料消費量(L/h)", type: "number", value: "0.35" }],
  run: function (v) { var l = +v.l, c = +v.c; return pos(l, c) ? "約" + r1(l / c) + "時間" : NG; },
  tests: [[{ l: "9", c: "0.35" }, "約25.7時間"], [{ l: "3.6", c: "0.243" }, "約14.8時間"]]
});
KTOOL("days", {
  fields: [{ id: "l", label: "手元の灯油(L)", type: "number", value: "18" }, { id: "c", label: "燃料消費量(L/h)", type: "number", value: "0.35" }, { id: "h", label: "1日の使用時間(時間)", type: "number", value: "8" }],
  run: function (v) { var l = +v.l, c = +v.c, h = +v.h; return pos(l, c, h) ? "1日に約" + r2(c * h) + "L、約" + r1(l / (c * h)) + "日分" : NG; },
  tests: [[{ l: "18", c: "0.35", h: "8" }, "1日に約2.80L、約6.4日分"], [{ l: "18", c: "0.072", h: "8" }, "1日に約0.58L、約31.3日分"]]
});
KTOOL("cost", {
  fields: [{ id: "c", label: "燃料消費量(L/h)", type: "number", value: "0.35" }, { id: "h", label: "1日の使用時間(時間)", type: "number", value: "8" }, { id: "p", label: "灯油1Lの値段(円)", type: "number", value: "130" }],
  run: function (v) { var c = +v.c, h = +v.h, p = +v.p; return pos(c, h, p) ? "1日約" + Math.round(c * h * p + 1e-7) + "円(30日で約" + Math.round(c * h * p * 30 + 1e-7) + "円)" : NG; },
  tests: [[{ c: "0.35", h: "8", p: "130" }, "1日約364円(30日で約10920円)"]]
});
