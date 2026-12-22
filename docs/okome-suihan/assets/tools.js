/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function r(x, d) { var k = Math.pow(10, d || 0); return (Math.floor(x * k + 0.5 + 1e-9) / k).toFixed(d || 0); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  KTOOL("kansan", {
    fields: [{ id: "g", label: "米の合数", value: "2" }],
    run: function (v) {
      if (!ok(v.g, 0.5, 30)) return "合数は0.5〜30で入れてください。";
      return [["米の重さの目安", "約" + r(v.g * 150) + "g"], ["米の体積の目安", "約" + r(v.g * 180) + "mL"], ["鍋で炊く水の目安(1.2倍)", "約" + r(v.g * 216) + "mL"], ["ごはんの重さの目安", "約" + r(v.g * 340) + "g"]];
    },
    tests: [[{"g":1}, "約150g"], [{"g":2}, "約432mL"], [{"g":3}, "約1020g"]]
  });
  KTOOL("kazoku", {
    fields: [{ id: "n", label: "食べる人数", value: "3" }, { id: "s", label: "1日に家で食べる回数(1人あたり)", value: "2" }, { id: "p", label: "1食の量", type: "select", options: [["0.5", "0.5合"], ["0.75", "0.75合"], ["1", "1合"]] }],
    run: function (v) {
      var p = Number(v.p);
      if (!ok(v.n, 1, 20) || !ok(v.s, 0, 3) || !ok(p, 0.25, 2)) return "人数は1〜20人、回数は0〜3回で入れてください。";
      var d = v.n * v.s * p, m = d * 30;
      return [["1日の合数", r(d, 1) + "合"], ["30日の合数", r(m, 1) + "合"], ["30日の重さの目安", "約" + r(m * 150 / 1000, 1) + "kg"]];
    },
    tests: [[{"n":4,"s":2,"p":"0.5"}, "約18.0kg"], [{"n":1,"s":2,"p":"0.5"}, "約4.5kg"], [{"n":2,"s":1,"p":"1"}, "60.0合"]]
  });
  KTOOL("nakunaru", {
    fields: [{ id: "kg", label: "米の残り (kg)", value: "5" }, { id: "d", label: "1日に炊く合数", value: "2" }],
    run: function (v) {
      if (!ok(v.kg, 0.1, 60) || !ok(v.d, 0.25, 30)) return "残りは0.1〜60kg、1日は0.25〜30合で入れてください。";
      var g = v.kg * 1000 / 150, n = Math.floor(g / v.d + 1e-9);
      return [["残りの合数", "約" + r(g, 1) + "合"], ["もつ日数", "約" + n + "日"]];
    },
    tests: [[{"kg":5,"d":2}, "約16日"], [{"kg":2,"d":1}, "約13日"], [{"kg":10,"d":3}, "約22日"]]
  });
  KTOOL("onigiri", {
    fields: [{ id: "g", label: "炊く米の合数", value: "3" }, { id: "w", label: "おにぎり1個の重さ (g)", value: "100" }],
    run: function (v) {
      if (!ok(v.g, 0.5, 30) || !ok(v.w, 30, 300)) return "合数は0.5〜30、1個は30〜300gで入れてください。";
      var t = v.g * 340;
      return [["ごはんの重さ", "約" + r(t) + "g"], ["作れる個数", "約" + Math.floor(t / v.w + 1e-9) + "個"]];
    },
    tests: [[{"g":3,"w":100}, "約10個"], [{"g":1,"w":80}, "約4個"], [{"g":6,"w":100}, "約20個"]]
  });
  KTOOL("mizu", {
    fields: [{ id: "g", label: "米の合数", value: "2" }, { id: "k", label: "米の種類", type: "select", options: [["hakumai", "白米"], ["musen", "無洗米(普通の米用カップで量る)"]] }],
    run: function (v) {
      if (!ok(v.g, 0.5, 10)) return "合数は0.5〜10で入れてください。";
      var w = v.g * 216 + (v.k === "musen" ? v.g * 15 : 0);
      return [["鍋で炊くときの水の目安", "約" + r(w) + "mL"], ["炊飯器の場合", "内釜の線に合わせます"]];
    },
    tests: [[{"g":1,"k":"hakumai"}, "約216mL"], [{"g":3,"k":"musen"}, "約693mL"], [{"g":2,"k":"hakumai"}, "約432mL"]]
  });
  KTOOL("mizu_mugi", {
    fields: [{ id: "m", label: "足すもち麦の重さ (g)", value: "100" }],
    run: function (v) {
      if (!ok(v.m, 0, 500)) return "もち麦は0〜500gで入れてください。";
      return [["米の水加減に足す水", "約" + r(v.m * 2) + "mL"]];
    },
    tests: [[{"m":50}, "約100mL"], [{"m":100}, "約200mL"], [{"m":200}, "約400mL"]]
  });
  KTOOL("denki", {
    fields: [{ id: "w", label: "1回の炊飯の消費電力量 (Wh)", value: "139" }, { id: "n", label: "1か月の炊飯回数", value: "30" }, { id: "h", label: "1日の保温時間 (時間)", value: "0" }, { id: "k", label: "1時間の保温の消費電力量 (Wh)", value: "16.7" }],
    run: function (v) {
      if (!ok(v.w, 1, 1000) || !ok(v.n, 0, 200) || !ok(v.h, 0, 24) || !ok(v.k, 0, 100)) return "数値の範囲を確かめてください。";
      var one = v.w / 1000 * 31, month = one * v.n + v.k * v.h * 30 / 1000 * 31;
      return [["炊飯1回", "約" + r(one, 1) + "円"], ["1か月(30日)の合計", "約" + r(month) + "円"]];
    },
    tests: [[{"w":139,"n":30,"h":0,"k":16.7}, "約4.3円"], [{"w":139,"n":30,"h":0,"k":16.7}, "約129円"], [{"w":180,"n":30,"h":10,"k":22}, "約372円"]]
  });
})();
