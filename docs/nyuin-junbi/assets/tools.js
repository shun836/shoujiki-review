/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。";
  KTOOL("maisuu", {
    fields: [
      { id: "d", label: "入院の日数", value: 10 },
      { id: "w", label: "洗って戻るまでの日数 (持ち帰らないなら0)", value: 4 },
      { id: "c", label: "何日ごとに着替えるか", value: 1 },
      { id: "s", label: "予備の枚数", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.d, 1, 365) || !ok(v.w, 0, 60) || !ok(v.c, 1, 14) || !ok(v.s, 0, 20)) return NG;
      var span = v.w > 0 ? Math.min(v.d, v.w) : v.d;
      return "用意する枚数の目安は" + (Math.ceil(span / v.c) + v.s) + "枚です。";
    },
    tests: [
      [{ "d": 10, "w": 4, "c": 1, "s": 1 }, "目安は5枚"],
      [{ "d": 7, "w": 0, "c": 1, "s": 1 }, "目安は8枚"],
      [{ "d": 14, "w": 3, "c": 2, "s": 1 }, "目安は3枚"]
    ]
  });
  KTOOL("youryou", {
    fields: [
      { id: "p", label: "寝間着の上下の組数", value: 2 },
      { id: "u", label: "下着と靴下の組数", value: 4 },
      { id: "f", label: "フェイスタオルの枚数", value: 3 },
      { id: "b", label: "バスタオルの枚数", value: 1 },
      { id: "h", label: "かばんに入れる室内履きの足数", value: 1 },
      { id: "m", label: "洗面道具と小物の組", value: 1 }
    ],
    run: function (v) {
      var a = [v.p, v.u, v.f, v.b, v.h, v.m];
      if (!a.every(function (x) { return ok(x, 0, 30); })) return NG;
      var s = 3 * v.p + 0.7 * v.u + 0.8 * v.f + 3 * v.b + 4 * v.h + 3 * v.m;
      return "かさの合計は約" + r(s, 1) + "L、2割の余裕を足すと約" + r(s * 1.2, 0) + "Lです。";
    },
    tests: [
      [{ "p": 2, "u": 4, "f": 3, "b": 1, "h": 1, "m": 1 }, "合計は約21.2L、2割の余裕を足すと約25L"],
      [{ "p": 0, "u": 3, "f": 0, "b": 0, "h": 1, "m": 1 }, "合計は約9.1L、2割の余裕を足すと約11L"],
      [{ "p": 3, "u": 8, "f": 6, "b": 2, "h": 1, "m": 1 }, "合計は約32.4L、2割の余裕を足すと約39L"]
    ]
  });
  KTOOL("nagasa", {
    fields: [
      { id: "a", label: "横に回る長さ (cm)", value: 60 },
      { id: "b", label: "縦に上がる長さ (cm)", value: 50 },
      { id: "s", label: "足す余裕 (cm)", value: 30 }
    ],
    run: function (v) {
      if (!ok(v.a, 0, 1000) || !ok(v.b, 0, 1000) || !ok(v.s, 0, 200)) return NG;
      var t = v.a + v.b + v.s;
      var m = t <= 100 ? "1m" : t <= 200 ? "2m" : t <= 300 ? "3m" : "3mより長い物 (置き場所の見直しも考えてください)";
      return "道のりは約" + r(t, 0) + "cmです。目安の長さは" + m + "です。";
    },
    tests: [
      [{ "a": 60, "b": 50, "s": 30 }, "約140cmです。目安の長さは2m"],
      [{ "a": 150, "b": 60, "s": 30 }, "約240cmです。目安の長さは3m"],
      [{ "a": 40, "b": 30, "s": 30 }, "約100cmです。目安の長さは1m"]
    ]
  });
  KTOOL("rental", {
    fields: [
      { id: "r", label: "レンタルの1日の料金 (円)", value: 500 },
      { id: "d", label: "日数", value: 10 },
      { id: "k", label: "持参のために買う費用 (円)", value: 4000 },
      { id: "s", label: "洗濯1回の費用 (円)", value: 300 },
      { id: "n", label: "洗濯の回数", value: 3 }
    ],
    run: function (v) {
      var a = [v.r, v.d, v.k, v.s, v.n];
      if (!a.every(function (x) { return ok(x, 0, 1000000); })) return NG;
      var x = v.r * v.d, y = v.k + v.s * v.n;
      return "レンタルは" + r(x, 0) + "円、持参は" + r(y, 0) + "円です。" + (x === y ? "同じです。" : (x < y ? "レンタル" : "持参") + "の方が" + r(Math.abs(x - y), 0) + "円少なくなります。");
    },
    tests: [
      [{ "r": 500, "d": 10, "k": 4000, "s": 300, "n": 3 }, "レンタルは5000円、持参は4900円です。持参の方が100円"],
      [{ "r": 400, "d": 7, "k": 5000, "s": 200, "n": 2 }, "レンタルは2800円、持参は5400円です。レンタルの方が2600円"],
      [{ "r": 300, "d": 20, "k": 4500, "s": 300, "n": 5 }, "レンタルは6000円、持参は6000円です。同じ"]
    ]
  });
  KTOOL("gyakusan", {
    fields: [{ id: "d", label: "入院する日", type: "date", value: "2027-04-12" }],
    run: function (v) {
      var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v.d || "");
      if (!m) return "日付を入れてください。";
      var base = Date.UTC(+m[1], +m[2] - 1, +m[3]);
      function f(n) { var x = new Date(base - n * 86400000); return (x.getUTCMonth() + 1) + "月" + x.getUTCDate() + "日(" + "日月火水木金土".charAt(x.getUTCDay()) + ")"; }
      return "1週間前は" + f(7) + "、3日前は" + f(3) + "、前日は" + f(1) + "です。";
    },
    tests: [
      [{ "d": "2027-04-12" }, "1週間前は4月5日(月)、3日前は4月9日(金)、前日は4月11日(日)"],
      [{ "d": "2027-03-05" }, "1週間前は2月26日(金)、3日前は3月2日(火)、前日は3月4日(木)"],
      [{ "d": "2028-03-03" }, "1週間前は2月25日(金)、3日前は2月29日(火)、前日は3月2日(木)"]
    ]
  });
})();
