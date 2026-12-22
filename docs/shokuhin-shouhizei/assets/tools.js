/* 金額は円の整数で計算し、税の1円未満は切り捨て。rules.py が分数で解き直す */
(function () {
  var NG = "数字を入れてください。";
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi && x === Math.floor(x); }
  function tax(x, r) { return Math.floor(x * r / 100); }
  function rd(n, d) { return Math.floor((2 * n + d) / (2 * d)); }
  KTOOL("zeikomi", {
    fields: [{ id: "p", label: "税抜の金額 (円)", value: 298 }],
    run: function (v) {
      if (!ok(v.p, 1, 10000000)) return NG;
      var a = v.p + tax(v.p, 1), b = v.p + tax(v.p, 8);
      return "1%の税込は" + a + "円、8%の税込は" + b + "円、差は" + (b - a) + "円です(端数は切り捨て)。";
    },
    tests: [
      [{ "p": 298 }, "1%の税込は300円、8%の税込は321円、差は21円"],
      [{ "p": 1000 }, "1%の税込は1010円、8%の税込は1080円、差は70円"],
      [{ "p": 99 }, "1%の税込は99円、8%の税込は106円、差は7円"]
    ]
  });
  KTOOL("zeinuki", {
    fields: [{ id: "p", label: "8%の税込価格 (円)", value: 216 }],
    run: function (v) {
      if (!ok(v.p, 1, 10000000)) return NG;
      var b = v.p - Math.floor(v.p * 8 / 108);
      return "本体は" + b + "円、同じ本体の1%の税込は" + (b + tax(b, 1)) + "円です(端数は切り捨て)。";
    },
    tests: [
      [{ "p": 216 }, "本体は200円、同じ本体の1%の税込は202円"],
      [{ "p": 108 }, "本体は100円、同じ本体の1%の税込は101円"],
      [{ "p": 100 }, "本体は93円、同じ本体の1%の税込は93円"]
    ]
  });
  KTOOL("tsuki", {
    fields: [{ id: "m", label: "1か月の食品代 (8%の税込・円)", value: 30000 }],
    run: function (v) {
      if (!ok(v.m, 100, 10000000)) return NG;
      var d = rd(v.m * 7, 108);
      return "本体が同じなら月の差は約" + d + "円、12か月で約" + (d * 12) + "円です(計算の例)。";
    },
    tests: [
      [{ "m": 30000 }, "月の差は約1944円、12か月で約23328円"],
      [{ "m": 20000 }, "月の差は約1296円、12か月で約15552円"],
      [{ "m": 50000 }, "月の差は約3241円、12か月で約38892円"]
    ]
  });
  KTOOL("gaishoku", {
    fields: [{ id: "p", label: "税抜価格 (円)", value: 500 }],
    run: function (v) {
      if (!ok(v.p, 1, 10000000)) return NG;
      var a = v.p + tax(v.p, 1), b = v.p + tax(v.p, 10);
      return "持ち帰りは" + a + "円、店内は" + b + "円、差は" + (b - a) + "円です(端数は切り捨て)。";
    },
    tests: [
      [{ "p": 500 }, "持ち帰りは505円、店内は550円、差は45円"],
      [{ "p": 300 }, "持ち帰りは303円、店内は330円、差は27円"],
      [{ "p": 800 }, "持ち帰りは808円、店内は880円、差は72円"]
    ]
  });
  KTOOL("kaimono", {
    fields: [
      { id: "f", label: "食品の税抜の合計 (円)", value: 2000 },
      { id: "o", label: "日用品などの税抜の合計 (円)", value: 500 }
    ],
    run: function (v) {
      if (!ok(v.f, 0, 10000000) || !ok(v.o, 0, 10000000)) return NG;
      var a = v.f + tax(v.f, 1), b = v.o + tax(v.o, 10);
      return "食品は" + a + "円、そのほかは" + b + "円、合計は" + (a + b) + "円です(税率ごとに端数を切り捨て)。";
    },
    tests: [
      [{ "f": 2000, "o": 500 }, "食品は2020円、そのほかは550円、合計は2570円"],
      [{ "f": 1500, "o": 0 }, "食品は1515円、そのほかは0円、合計は1515円"],
      [{ "f": 298, "o": 198 }, "食品は300円、そのほかは217円、合計は517円"]
    ]
  });
  KTOOL("zaiko", {
    fields: [
      { id: "n", label: "手元の数 (個や袋)", value: 6 },
      { id: "u", label: "1週間に使う数", value: 2 }
    ],
    run: function (v) {
      if (!ok(v.n, 0, 100000) || !ok(v.u, 1, 100000)) return NG;
      var w = rd(v.n * 10, v.u);
      return "約" + (Math.floor(w / 10)) + (w % 10 ? "." + (w % 10) : "") + "週分です。表示の期限より先に使い切れるかを確かめます。";
    },
    tests: [
      [{ "n": 6, "u": 2 }, "約3週分"],
      [{ "n": 10, "u": 4 }, "約2.5週分"],
      [{ "n": 7, "u": 3 }, "約2.3週分"]
    ]
  });
})();
