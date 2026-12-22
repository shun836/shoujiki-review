/* 飲み物・敷物・荷物の重さの計算。数値は当サイトの仮定 (rules.py と同じ) */
var DRINK = { enji: 150, tei: 200, kou: 250, chu: 300, otona: 250 };
function ceil100(n) { return Math.ceil(n / 100) * 100; }
KTOOL("nomimono", {
  fields: [{ id: "a", label: "飲む人", type: "select", options: [["tei", "小学校低学年"], ["enji", "園児"], ["kou", "小学校高学年"], ["chu", "中学生"], ["otona", "大人"]] },
    { id: "h", label: "屋外にいる時間(時間)", type: "number", value: "5" },
    { id: "w", label: "暑さ", type: "select", options: [["1", "普通の日"], ["1.5", "暑い日"]] }],
  run: function (v) {
    var h = Number(v.h);
    if (!(h > 0 && h <= 12)) return "時間は1〜12の数字で入れてください。";
    return "目安は " + ceil100(DRINK[v.a] * h * Number(v.w)) + "mL です(当サイトの仮定)。";
  },
  tests: [[{ a: "tei", h: "5", w: "1" }, "1000mL"], [{ a: "enji", h: "5", w: "1" }, "800mL"], [{ a: "chu", h: "5", w: "1.5" }, "2300mL"], [{ a: "kou", h: "5", w: "1.5" }, "1900mL"], [{ a: "tei", h: "0", w: "1" }, "1〜12"]]
});
function seats(L, W, a, b) { return Math.max(Math.floor(L / a) * Math.floor(W / b), Math.floor(L / b) * Math.floor(W / a)); }
KTOOL("shiito", {
  fields: [{ id: "l", label: "縦(cm)", type: "number", value: "180" }, { id: "w", label: "横(cm)", type: "number", value: "180" }],
  run: function (v) {
    var L = Number(v.l), W = Number(v.w);
    if (!(L >= 30 && W >= 30 && L <= 1000 && W <= 1000)) return "30〜1000cmで入れてください。";
    return "座るだけなら " + seats(L, W, 60, 60) + "人、お弁当を食べるなら " + seats(L, W, 70, 80) + "人です(当サイトの仮定)。";
  },
  tests: [[{ l: "180", w: "180" }, "9人、お弁当を食べるなら 4人"], [{ l: "90", w: "180" }, "3人、お弁当を食べるなら 2人"], [{ l: "200", w: "300" }, "15人、お弁当を食べるなら 8人"], [{ l: "10", w: "300" }, "30〜1000"]]
});
KTOOL("omosa", {
  fields: [{ id: "m", label: "水筒の中身(mL)", type: "number", value: "800" }, { id: "b", label: "水筒の容器(g)", type: "number", value: "300" },
    { id: "o", label: "弁当(g)", type: "number", value: "500" }, { id: "s", label: "敷物とほかの物(g)", type: "number", value: "700" }],
  run: function (v) {
    var t = Number(v.m) + Number(v.b) + Number(v.o) + Number(v.s);
    if (!(t > 0) || [v.m, v.b, v.o, v.s].some(function (x) { return Number(x) < 0; })) return "0以上の数字で入れてください。";
    return "合計は約 " + (Math.round(t / 100) / 10).toFixed(1) + "kg です。";
  },
  tests: [[{ m: "800", b: "300", o: "500", s: "700" }, "2.3kg"], [{ m: "500", b: "200", o: "400", s: "400" }, "1.5kg"], [{ m: "1000", b: "300", o: "800", s: "800" }, "2.9kg"]]
});
