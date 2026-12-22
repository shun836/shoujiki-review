/* 式は rules.py と同じ。tests は rules.py が読んで解き直す */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function soil(n) {
    var d = 3 * n, ws = n <= 4 ? 1 : n <= 6 ? 2 : 3, h = 0.85 * d - ws, b = 0.7 * d;
    return r1(Math.PI * h * (d * d + d * b + b * b) / 12 / 1000);
  }
  var sizes = [["3", "3号"], ["4", "4号"], ["5", "5号"], ["6", "6号"], ["7", "7号"], ["8", "8号"], ["9", "9号"], ["10", "10号"]];
  var months = [["1", "寒さと乾きを確かめ、水は控えめにする"], ["2", "日当たりを見直し、葉のほこりを落とす"], ["3", "植え替えの土と鉢をそろえ、虫を確かめる"],
    ["4", "植え替えと肥料を始める"], ["5", "日差しが強くなる前に遮光を確かめる"], ["6", "風通しをよくし、根腐れに気をつける"], ["7", "直射と暑さを避け、土の乾きを確かめる"],
    ["8", "水切れと虫を確かめる"], ["9", "植え替えは早めにすませ、肥料を減らす"], ["10", "外に出した株を室内へ入れる"], ["11", "水を控えめにし、暖房の風を避ける"], ["12", "窓辺の冷えを防ぎ、肥料は止める"]];

  KTOOL("hachi", {
    fields: [{ id: "n", label: "鉢の号数", type: "select", value: "5", options: sizes }],
    run: function (v) {
      var n = Number(v.n);
      if (!ok(n, 3, 10)) return "3号から10号で選んでください。";
      return [["直径の目安", "約" + 3 * n + "cm"], ["土の量の目安", "約" + soil(n) + "L"], ["鉢カバーの内径の目安", (3 * n + 2) + "〜" + (3 * n + 3) + "cm"]];
    },
    tests: [[{"n":"5"}, "直径の目安 約15cm"], [{"n":"5"}, "土の量の目安 約1.4L"], [{"n":"10"}, "土の量の目安 約11.6L"], [{"n":"8"}, "鉢カバーの内径の目安 26〜27cm"]]
  });

  KTOOL("uekae", {
    fields: [{ id: "n", label: "今の鉢の号数", type: "select", value: "5", options: sizes.slice(0, 6) },
      { id: "s", label: "植物の伸び方", type: "select", value: "1", options: [["1", "ふつう"], ["2", "勢いよく伸びる"]] }],
    run: function (v) {
      var n = Number(v.n), s = Number(v.s);
      if (!ok(n, 3, 8) || !ok(s, 1, 2)) return "今の鉢は3号から8号で選んでください。";
      return [["行き先の目安", (n + s) + "号"], ["直径の差", 3 * s + "cm"], ["足す土の目安", "約" + r1(soil(n + s) - soil(n)) + "L"]];
    },
    tests: [[{"n":"5","s":"1"}, "行き先の目安 6号"], [{"n":"5","s":"1"}, "足す土の目安 約1.1L"], [{"n":"6","s":"2"}, "行き先の目安 8号"], [{"n":"6","s":"2"}, "直径の差 6cm"]]
  });

  KTOOL("omosa", {
    fields: [{ id: "l", label: "土の量 (L)", value: "3.8" }, { id: "k", label: "ぬれた土1Lの重さ (kg)", value: "0.7" },
      { id: "p", label: "鉢の重さ (kg)", value: "1.5" }, { id: "t", label: "株の重さ (kg)", value: "0.5" }, { id: "s", label: "受け皿の重さ (kg)", value: "0.2" }],
    run: function (v) {
      if (!ok(v.l, 0.1, 100) || !ok(v.k, 0.1, 2) || !ok(v.p, 0, 50) || !ok(v.t, 0, 50) || !ok(v.s, 0, 20)) return "土は0.1〜100L、1Lの重さは0.1〜2kgで入れてください。";
      var soilKg = v.l * v.k;
      return [["ぬれた土の重さ", "約" + r1(soilKg) + "kg"], ["鉢全体の重さ", "約" + r1(soilKg + v.p + v.t + v.s) + "kg"]];
    },
    tests: [[{"l":3.8,"k":0.7,"p":1.5,"t":0.5,"s":0.2}, "鉢全体の重さ 約4.9kg"], [{"l":11.6,"k":0.7,"p":3,"t":2,"s":0.5}, "ぬれた土の重さ 約8.1kg"]]
  });

  KTOOL("tsuki", {
    fields: [{ id: "m", label: "月", type: "select", value: "4", options: months.map(function (x) { return [x[0], x[0] + "月"]; }) }],
    run: function (v) {
      var m = Number(v.m);
      if (!ok(m, 1, 12)) return "1月から12月で選んでください。";
      return [["この月の手入れ", months[m - 1][1]]];
    },
    tests: [[{"m":"4"}, "この月の手入れ 植え替えと肥料を始める"], [{"m":"10"}, "この月の手入れ 外に出した株を室内へ入れる"]]
  });

  KTOOL("mizu", {
    fields: [{ id: "w", label: "水やり直後の重さ (kg)", value: "2.6" }, { id: "d", label: "乾いたと感じた時の重さ (kg)", value: "1.6" }, { id: "n", label: "今の重さ (kg)", value: "2.1" }],
    run: function (v) {
      if (!ok(v.w, 0.1, 100) || !ok(v.d, 0.05, 100) || !ok(v.n, 0.05, 100) || v.w <= v.d) return "水やり直後の重さは、乾いた時より重い数字で入れてください。";
      var r = Math.round((v.n - v.d) / (v.w - v.d) * 100);
      r = Math.max(0, Math.min(100, r));
      return [["残りの水の割合", r + "%"], ["判断の目安", r === 0 ? "水やりのころ" : r <= 25 ? "そろそろ。土を指で確かめる" : "まだ待つ"]];
    },
    tests: [[{"w":2.6,"d":1.6,"n":2.1}, "残りの水の割合 50%"], [{"w":2.6,"d":1.6,"n":1.6}, "判断の目安 水やりのころ"], [{"w":2.6,"d":1.6,"n":1.8}, "判断の目安 そろそろ。土を指で確かめる"]]
  });
})();
