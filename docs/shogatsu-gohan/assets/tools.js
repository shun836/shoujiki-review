/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function r1(x) { return (Math.floor(x * 10 + 0.5) / 10).toFixed(1); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function int(x, lo, hi) { return ok(x, lo, hi) && Math.floor(x) === x; }
  KTOOL("kome", {
    fields: [{ id: "g", label: "もち米の量 (g)。1合は150g", value: "1500" }, { id: "s", label: "丸める1個の重さ (g)", value: "50" }],
    run: function (v) {
      if (!ok(v.g, 150, 10000) || !ok(v.s, 10, 200)) return "もち米は150〜10000g、1個は10〜200gで入れてください。";
      var m = Math.floor(v.g * 14 / 10 + 0.5);
      return [["できる餅の目安", m + "g"], ["丸める数", Math.floor(m / v.s) + "個"]];
    },
    tests: [[{"g":1500,"s":50}, "42個"], [{"g":1000,"s":50}, "28個"], [{"g":450,"s":33}, "19個"]]
  });
  KTOOL("mochi", {
    fields: [{ id: "a", label: "大人の人数", value: "2" }, { id: "b", label: "子どもの人数", value: "2" }, { id: "x", label: "大人1回の個数", value: "2" }, { id: "y", label: "子ども1回の個数", value: "1" }, { id: "n", label: "食べる回数", value: "3" }],
    run: function (v) {
      if (!int(v.a, 0, 30) || !int(v.b, 0, 30) || !int(v.x, 0, 6) || !int(v.y, 0, 6) || !int(v.n, 1, 30)) return "人数は0〜30、個数は0〜6、回数は1〜30の整数で入れてください。";
      var c = (v.a * v.x + v.b * v.y) * v.n;
      return [["餅の数", c + "個"], ["切り餅(1個50g)なら", c * 50 + "g"]];
    },
    tests: [[{"a":2,"b":2,"x":2,"y":1,"n":3}, "18個"], [{"a":2,"b":1,"x":2,"y":1,"n":3}, "15個"], [{"a":4,"b":0,"x":2,"y":1,"n":1}, "8個"]]
  });
  KTOOL("zoni", {
    fields: [{ id: "n", label: "人数", value: "4" }, { id: "d", label: "1人分のだし (ml)", value: "200" }, { id: "m", label: "1人分の餅 (個)", value: "2" }],
    run: function (v) {
      if (!int(v.n, 1, 50) || !ok(v.d, 100, 400) || !int(v.m, 0, 6)) return "人数は1〜50、だしは100〜400ml、餅は0〜6個で入れてください。";
      return [["だしの量", v.n * v.d + "ml"], ["餅の数", v.n * v.m + "個"]];
    },
    tests: [[{"n":4,"d":200,"m":2}, "800ml"], [{"n":6,"d":200,"m":1}, "1200ml"], [{"n":2,"d":300,"m":1}, "600ml"]]
  });
  KTOOL("jubako", {
    fields: [{ id: "s", label: "大きさ (寸)", value: "6" }, { id: "h", label: "1段の深さ (cm)", value: "5" }, { id: "d", label: "段の数", value: "3" }],
    run: function (v) {
      if (!ok(v.s, 3, 10) || !ok(v.h, 2, 10) || !int(v.d, 1, 5)) return "寸は3〜10、深さは2〜10cm、段は1〜5で入れてください。";
      var a = v.s * 3.03;
      return [["一辺の目安", "約" + r1(a) + "cm"], ["計算上の容積 (外寸)", "約" + r1(a * a * v.h * v.d / 1000) + "L"]];
    },
    tests: [[{"s":6,"h":5,"d":3}, "約5.0L"], [{"s":5,"h":5,"d":3}, "約3.4L"], [{"s":6.5,"h":5,"d":3}, "約5.8L"]]
  });
  KTOOL("soba", {
    fields: [{ id: "n", label: "人数", value: "4" }, { id: "g", label: "1人分の乾麺 (g)", value: "100" }, { id: "k", label: "食べ方", type: "select", options: [["kake", "かけそば"], ["mori", "つけて食べる"]] }],
    run: function (v) {
      if (!int(v.n, 1, 50) || !ok(v.g, 40, 200)) return "人数は1〜50、乾麺は40〜200gで入れてください。";
      var m = v.n * v.g, u = v.k === "mori" ? 120 : 300;
      return [["乾麺", m + "g"], ["ゆでる湯 (100gに1L)", r1(m / 100) + "L"], ["つゆ", v.n * u + "ml"]];
    },
    tests: [[{"n":4,"g":100,"k":"kake"}, "1200ml"], [{"n":4,"g":100,"k":"mori"}, "480ml"], [{"n":2,"g":80,"k":"kake"}, "1.6L"]]
  });
  KTOOL("kayu", {
    fields: [{ id: "n", label: "人数", value: "4" }, { id: "k", label: "おかゆのかたさ", type: "select", options: [["5", "全がゆ (1:5)"], ["7", "七分がゆ (1:7)"], ["10", "五分がゆ (1:10)"]] }],
    run: function (v) {
      if (!int(v.n, 1, 30)) return "人数は1〜30で入れてください。";
      var w = v.n * 250;
      return [["米", Math.floor(w / Number(v.k) + 0.5) + "ml"], ["水", w + "ml"]];
    },
    tests: [[{"n":4,"k":"5"}, "200ml"], [{"n":4,"k":"10"}, "100ml"], [{"n":2,"k":"7"}, "71ml"]]
  });
})();
