/* 式は rules.py と同じ。tests は rules.py が読んで解き直す */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function r2(x) { return Math.round(x * 100) / 100; }
  var SH = [["maru", "丸型 (直径・高さ)"], ["kaku", "角型 (一辺・高さ)"], ["naga", "長方形 (長さ・幅・高さ)"]];
  function vol(s, a, b, h) { return s === "maru" ? 3.14 * a * a / 4 * h : s === "kaku" ? a * a * h : a * b * h; }

  KTOOL("kata", {
    fields: [{ id: "s1", label: "レシピの型の形", type: "select", value: "maru", options: SH },
      { id: "a1", label: "レシピの型: 直径・一辺・長さ (cm)", value: "15" }, { id: "b1", label: "レシピの型: 幅 (長方形だけ cm)", value: "8" }, { id: "h1", label: "レシピの型: 生地の高さ (cm)", value: "6" },
      { id: "s2", label: "使う型の形", type: "select", value: "maru", options: SH },
      { id: "a2", label: "使う型: 直径・一辺・長さ (cm)", value: "18" }, { id: "b2", label: "使う型: 幅 (長方形だけ cm)", value: "8" }, { id: "h2", label: "使う型: 生地の高さ (cm)", value: "6" },
      { id: "g", label: "元のレシピの材料 (g)", value: "100" }],
    run: function (v) {
      if (!ok(v.a1, 1, 60) || !ok(v.b1, 1, 60) || !ok(v.h1, 0.5, 30) || !ok(v.a2, 1, 60) || !ok(v.b2, 1, 60) || !ok(v.h2, 0.5, 30) || !ok(v.g, 0, 10000)) return "寸法は1〜60cm、高さは0.5〜30cm、材料は0〜10000gで入れてください。";
      var x = vol(v.s1, v.a1, v.b1, v.h1), y = vol(v.s2, v.a2, v.b2, v.h2), k = y / x;
      return [["レシピの型の容量", Math.round(x) + "mL"], ["使う型の容量", Math.round(y) + "mL"], ["倍率", r2(k) + "倍"], ["材料の量", r1(v.g * k) + "g"]];
    },
    tests: [[{"s1":"maru","a1":15,"b1":8,"h1":6,"s2":"maru","a2":18,"b2":8,"h2":6,"g":100}, "倍率 1.44倍"], [{"s1":"kaku","a1":15,"b1":8,"h1":6,"s2":"maru","a2":15,"b2":8,"h2":6,"g":100}, "倍率 0.79倍"], [{"s1":"naga","a1":18,"b1":8,"h1":6,"s2":"maru","a2":15,"b2":8,"h2":6,"g":100}, "材料の量 122.7g"], [{"s1":"naga","a1":18,"b1":8,"h1":6,"s2":"naga","a2":21,"b2":9,"h2":6.5,"g":100}, "倍率 1.42倍"]]
  });

  KTOOL("tamago", {
    fields: [{ id: "n", label: "卵の個数 (個)", value: "2" }, { id: "s", label: "サイズ", type: "select", value: "M", options: [["LL", "LL"], ["L", "L"], ["M", "M"], ["MS", "MS"], ["S", "S"], ["SS", "SS"]] }],
    run: function (v) {
      var w = { LL: 73, L: 67, M: 61, MS: 55, S: 49, SS: 43 }[v.s];
      if (!ok(v.n, 0.5, 100) || !w) return "個数は0.5〜100で入れてください。";
      var in1 = Math.round(w * 0.85), all = in1 * v.n;
      return [["殻を含む重さ(平均)", r1(w * v.n) + "g"], ["中身の目安", r1(all) + "g"], ["卵黄の目安", Math.round(all / 3) + "g"], ["卵白の目安", Math.round(all * 2 / 3) + "g"]];
    },
    tests: [[{"n":2,"s":"M"}, "中身の目安 104g"], [{"n":1,"s":"M"}, "卵黄の目安 17g"], [{"n":3,"s":"L"}, "殻を含む重さ(平均) 201g"], [{"n":2,"s":"M"}, "卵白の目安 69g"]]
  });

  KTOOL("ninzu", {
    fields: [{ id: "a", label: "レシピの個数", value: "6" }, { id: "b", label: "作りたい個数", value: "16" }, { id: "f", label: "レシピの薄力粉 (g)", value: "100" }, { id: "s", label: "レシピの砂糖 (g)", value: "60" }, { id: "e", label: "レシピの卵 (個)", value: "2" }],
    run: function (v) {
      if (!ok(v.a, 1, 500) || !ok(v.b, 1, 2000) || !ok(v.f, 0, 5000) || !ok(v.s, 0, 5000) || !ok(v.e, 0, 50)) return "個数は1以上、材料は0以上の数で入れてください。";
      var k = v.b / v.a;
      return [["倍率", r2(k) + "倍"], ["薄力粉", r1(v.f * k) + "g"], ["砂糖", r1(v.s * k) + "g"], ["卵の中身(M換算)", Math.round(v.e * k * 52) + "g"]];
    },
    tests: [[{"a":6,"b":16,"f":100,"s":60,"e":2}, "倍率 2.67倍"], [{"a":6,"b":16,"f":100,"s":60,"e":2}, "薄力粉 266.7g"], [{"a":6,"b":9,"f":100,"s":60,"e":2}, "卵の中身(M換算) 156g"], [{"a":4,"b":10,"f":80,"s":40,"e":1}, "砂糖 100g"]]
  });

  KTOOL("bakers", {
    fields: [{ id: "f", label: "粉の量 (g)", value: "250" }, { id: "w", label: "水 (%)", value: "65" }, { id: "s", label: "砂糖 (%)", value: "6" }, { id: "n", label: "塩 (%)", value: "2" }, { id: "b", label: "バター (%)", value: "5" }, { id: "y", label: "インスタントドライイースト (%)", value: "1.2" }],
    run: function (v) {
      if (!ok(v.f, 1, 5000) || !ok(v.w, 0, 150) || !ok(v.s, 0, 60) || !ok(v.n, 0, 10) || !ok(v.b, 0, 60) || !ok(v.y, 0, 10)) return "粉は1〜5000g、割合は0以上の数で入れてください。";
      var g = function (p) { return r1(v.f * p / 100) + "g"; };
      return [["水", g(v.w)], ["砂糖", g(v.s)], ["塩", g(v.n)], ["バター", g(v.b)], ["イースト", g(v.y)], ["生地の合計", g(100 + v.w + v.s + v.n + v.b + v.y)]];
    },
    tests: [[{"f":250,"w":65,"s":6,"n":2,"b":5,"y":1.2}, "水 162.5g"], [{"f":250,"w":65,"s":6,"n":2,"b":5,"y":1.2}, "生地の合計 448g"], [{"f":300,"w":65,"s":6,"n":2,"b":5,"y":1.2}, "塩 6g"], [{"f":300,"w":70,"s":0,"n":2,"b":0,"y":1}, "生地の合計 519g"]]
  });

  KTOOL("shokupan", {
    fields: [{ id: "l", label: "型の内側の長さ (cm)", value: "20" }, { id: "w", label: "内側の幅 (cm)", value: "9.5" }, { id: "h", label: "内側の高さ (cm)", value: "9" }, { id: "v", label: "比容積", value: "3.8" }, { id: "p", label: "配合の割合の合計 (%)", value: "179.2" }],
    run: function (v) {
      if (!ok(v.l, 5, 50) || !ok(v.w, 3, 30) || !ok(v.h, 3, 30) || !ok(v.v, 2.5, 6) || !ok(v.p, 100, 300)) return "寸法は内側の長さ5〜50cm、比容積2.5〜6、割合の合計100〜300%で入れてください。";
      var ml = v.l * v.w * v.h, d = ml / v.v;
      return [["型の容積", Math.round(ml) + "mL"], ["生地の量", Math.round(d) + "g"], ["粉の量", Math.round(d / (v.p / 100)) + "g"]];
    },
    tests: [[{"l":20,"w":9.5,"h":9,"v":3.8,"p":179.2}, "型の容積 1710mL"], [{"l":20,"w":9.5,"h":9,"v":3.8,"p":179.2}, "生地の量 450g"], [{"l":20,"w":9.5,"h":9,"v":3.8,"p":179.2}, "粉の量 251g"], [{"l":10,"w":10,"h":17,"v":4.2,"p":179.2}, "生地の量 405g"]]
  });
})();
