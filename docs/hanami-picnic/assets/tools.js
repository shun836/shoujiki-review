/* 広さ・量・重さはすべて当サイトの仮定 (rules.py と同じ式)。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  var PERSON = { suwaru: [60, 60], shokuji: [70, 80], yuttari: [80, 100] };
  var LUG = { sukuna: 30, oome: 50 };
  var TABLE = { nashi: null, shou: [60, 40], dai: [90, 60] };
  var SHEETS = [[90, 180], [180, 180], [180, 270], [270, 270], [270, 360]];
  function intIn(x, lo, hi) { x = Number(x); return x === Math.floor(x) && x >= lo && x <= hi; }
  function seats(s, p, l, t) {
    var a = PERSON[p][0], b = PERSON[p][1], tb = TABLE[t], best = 0;
    [[s[0], s[1]], [s[1], s[0]]].forEach(function (o) {
      var W = o[0], H = o[1];
      if (tb && W < tb[0]) return;
      var rest = H - (LUG[l] || 0) - (tb ? tb[1] : 0);
      [[a, b], [b, a]].forEach(function (q) {
        best = Math.max(best, Math.floor(W / q[0]) * Math.max(0, Math.floor(rest / q[1])));
      });
    });
    return best;
  }
  function ceil100(n) { return Math.ceil(n / 100) * 100; }
  function drink(a, c, h, hot) { var m = hot ? 1.5 : 1; return ceil100(200 * h * m) * a + ceil100(150 * h * m) * c; }
  function bag(d, n) {
    var need = (d / 1000 + 0.8 * n) * 1.3;
    var v = Math.ceil(Math.round(need * 1000000) / 1000000 / 5) * 5;
    return [v, Math.ceil(v / 10) * 500];
  }
  KTOOL("shiito", {
    fields: [{ id: "n", label: "座る人数", type: "number", value: "4" },
      { id: "p", label: "座り方", type: "select", options: [["shokuji", "食事をする"], ["suwaru", "座るだけ"], ["yuttari", "足を伸ばしてゆったり"]] },
      { id: "l", label: "敷物に置く荷物", type: "select", options: [["sukuna", "少なめ"], ["oome", "多め"]] },
      { id: "t", label: "低いテーブル", type: "select", options: [["nashi", "置かない"], ["shou", "小 (60×40cm)"], ["dai", "大 (90×60cm)"]] }],
    run: function (v) {
      if (!intIn(v.n, 1, 20)) return "人数は1〜20の整数で入れてください。";
      var hit = SHEETS.filter(function (s) { return seats(s, v.p, v.l, v.t) >= Number(v.n); })[0];
      return [["目安の大きさ", hit ? hit[0] + "×" + hit[1] + "cm" : "270×360cmでも足りないので2枚に分ける"]];
    },
    tests: [[{"n":4,"p":"shokuji","l":"sukuna","t":"shou"}, "180×270cm"], [{"n":4,"p":"shokuji","l":"sukuna","t":"nashi"}, "180×180cm"], [{"n":6,"p":"shokuji","l":"oome","t":"dai"}, "270×270cm"], [{"n":20,"p":"yuttari","l":"oome","t":"dai"}, "2枚に分ける"]]
  });
  KTOOL("nomimono", {
    fields: [{ id: "a", label: "大人の人数", type: "number", value: "2" }, { id: "c", label: "子どもの人数", type: "number", value: "2" },
      { id: "h", label: "外にいる時間 (時間)", type: "number", value: "3" },
      { id: "w", label: "気温", type: "select", options: [["normal", "25℃未満の予報"], ["hot", "25℃以上の予報"]] }],
    run: function (v) {
      var h = Number(v.h);
      if (!intIn(v.a, 0, 50) || !intIn(v.c, 0, 50) || !(h > 0 && h <= 12)) return "人数は0〜50の整数、時間は12以下の数で入れてください。";
      var x = drink(Number(v.a), Number(v.c), h, v.w === "hot");
      return [["飲み物の合計", x + "mL"], ["2Lのボトルにすると", Math.ceil(x / 2000) + "本分"]];
    },
    tests: [[{"a":2,"c":2,"h":3,"w":"normal"}, "2200mL"], [{"a":2,"c":2,"h":3,"w":"hot"}, "3200mL"], [{"a":4,"c":0,"h":3,"w":"normal"}, "2400mL"]]
  });
  KTOOL("kazu", {
    fields: [{ id: "n", label: "人数", type: "number", value: "4" }],
    run: function (v) {
      var n = Number(v.n);
      if (!intIn(n, 1, 100)) return "人数は1〜100の整数で入れてください。";
      return [["紙皿", Math.ceil(n * 24 / 10) + "枚"], ["コップ", Math.ceil(n * 24 / 10) + "個"], ["箸", Math.ceil(n * 12 / 10) + "膳"], ["ごみ袋", 2 * Math.ceil(n / 4) + "枚"]];
    },
    tests: [[{"n":4}, "紙皿 10枚"], [{"n":5}, "箸 6膳"], [{"n":10}, "コップ 24個"], [{"n":9}, "ごみ袋 6枚"]]
  });
  KTOOL("horei", {
    fields: [{ id: "n", label: "食べる人数", type: "number", value: "4" }, { id: "d", label: "冷やして運ぶ飲み物 (mL)", type: "number", value: "2400" }],
    run: function (v) {
      var n = Number(v.n), d = Number(v.d);
      if (!intIn(n, 1, 50) || !(d >= 0 && d <= 100000) || d !== Math.floor(d)) return "人数は1〜50、飲み物は0以上の整数で入れてください。";
      var b = bag(d, n);
      return [["保冷バッグの容量", b[0] + "L以上"], ["保冷剤", b[1] + "g以上"]];
    },
    tests: [[{"n":4,"d":2400}, "10L以上"], [{"n":2,"d":1200}, "5L以上"], [{"n":6,"d":4800}, "15L以上"]]
  });
  KTOOL("omosa", {
    fields: [{ id: "n", label: "食べる人数", type: "number", value: "4" }, { id: "d", label: "飲み物の合計 (mL)", type: "number", value: "2200" },
      { id: "t", label: "テーブル", type: "select", options: [["y", "持って行く"], ["n", "持たない"]] }, { id: "c", label: "いすの数", type: "number", value: "0" }],
    run: function (v) {
      var n = Number(v.n), d = Number(v.d), c = Number(v.c);
      if (!intIn(n, 1, 50) || !intIn(d, 0, 100000) || !intIn(c, 0, 20)) return "0以上の整数で入れてください (人数は1以上)。";
      var g = Math.floor(d * 11 / 10) + 500 * n + 1000 + (v.t === "y" ? 2500 : 0) + 2500 * c + bag(d, n)[1];
      return [["合計の重さの目安", (g / 1000).toFixed(1) + "kg"], ["分けて持つ人数の目安", Math.ceil(g / 7000) + "人"]];
    },
    tests: [[{"n":4,"d":2200,"t":"y","c":0}, "8.4kg"], [{"n":2,"d":1200,"t":"n","c":0}, "3.8kg"], [{"n":4,"d":2400,"t":"y","c":4}, "18.6kg"]]
  });
})();
(function () {
  KTOOL("fuku", {
    fields: [{ id: "t", label: "帰る時刻の予報の気温 (℃)", type: "number", value: "11" }],
    run: function (v) {
      if (v.t === "" || !(Number(v.t) >= -10 && Number(v.t) <= 40)) return "-10〜40の数で入れてください。";
      var t = Number(v.t);
      return [["足す物の目安", t < 10 ? "厚めの上着、ひざ掛け、カイロ" : t < 15 ? "風を通しにくい上着とひざ掛け" : "薄手の羽織る物"]];
    },
    tests: [[{"t":9}, "厚めの上着"], [{"t":10}, "風を通しにくい上着"], [{"t":15}, "薄手の羽織る物"]]
  });
})();
