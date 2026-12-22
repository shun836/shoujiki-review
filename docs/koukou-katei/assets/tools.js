(function () {
  var r = function (x, n) { var p = Math.pow(10, n || 0); return Math.round(x * p + 1e-9) / p; };
  var bad = function (a) { return a.some(function (x) { return !(x >= 0 && isFinite(x)); }); };
  var yen = function (x) { return Math.round(x).toLocaleString("ja-JP") + "円"; };

  KTOOL("energy", {
    fields: [{ id: "p", label: "たんぱく質(g)", value: 20 }, { id: "f", label: "脂質(g)", value: 15 }, { id: "c", label: "炭水化物(g)", value: 90 }],
    run: function (v) {
      if (bad([v.p, v.f, v.c])) return "0以上の数を入れてください。";
      var t = v.p * 4 + v.f * 9 + v.c * 4;
      return [["エネルギー量", r(t, 1) + "kcal"], ["脂質からの割合", t ? "約" + r(v.f * 9 / t * 100) + "%" : "0%"]];
    },
    tests: [[{ p: 20, f: 15, c: 90 }, "575kcal"], [{ p: 0, f: 8, c: 0 }, "72kcal"], [{ p: 12, f: 10, c: 50 }, "338kcal"]]
  });

  KTOOL("haiki", {
    fields: [{ id: "n", label: "料理に使う量(g)", value: 340 }, { id: "w", label: "廃棄率(%)", value: 15 }, { id: "b", label: "買った量(g)", value: 400 }],
    run: function (v) {
      if (bad([v.n, v.w, v.b]) || v.w >= 100) return "量は0以上、廃棄率は0以上100未満で入れてください。";
      return [["必要な購入量", r(v.n * 100 / (100 - v.w), 1) + "g"], ["買った量のうち食べる部分", r(v.b * (100 - v.w) / 100, 1) + "g"]];
    },
    tests: [[{ n: 340, w: 15, b: 400 }, "必要な購入量 400g"], [{ n: 270, w: 10, b: 500 }, "300g"], [{ n: 100, w: 20, b: 500 }, "食べる部分 400g"]]
  });

  KTOOL("amino", {
    fields: [{ id: "s", label: "基準の値(mg)をカンマで区切る", type: "text", value: "50,40,20" }, { id: "f", label: "食品の値(mg)を同じ順に", type: "text", value: "60,30,18" }],
    run: function (v) {
      var sp = function (x) { return String(x).split(/[,、\s]+/).filter(Boolean).map(Number); };
      var s = sp(v.s), f = sp(v.f);
      if (!s.length || s.length !== f.length || bad(s.concat(f)) || s.indexOf(0) >= 0) return "同じ個数の正の数をカンマで区切って入れてください。";
      var q = f.map(function (x, i) { return x / s[i] * 100; }), m = Math.min.apply(null, q);
      return [["比べた値", q.map(function (x) { return r(x, 1); }).join(" / ")], ["アミノ酸価", String(r(Math.min(m, 100), 1))],
        ["第一制限アミノ酸", m < 100 ? (q.indexOf(m) + 1) + "番目" : "なし(すべて100以上)"]];
    },
    tests: [[{ s: "50,40,20", f: "60,30,18" }, "アミノ酸価 75"], [{ s: "40", f: "22" }, "アミノ酸価 55"], [{ s: "20,30", f: "25,45" }, "なし"]]
  });

  KTOOL("fukuri", {
    fields: [{ id: "m", label: "元本(円)", value: 100000 }, { id: "i", label: "年利率(%)", value: 3 }, { id: "n", label: "年数(0〜50)", value: 5 }],
    run: function (v) {
      if (bad([v.m, v.i, v.n]) || v.n > 50 || v.n % 1 !== 0) return "年数は0〜50の整数、ほかは0以上で入れてください。";
      var t = v.m * (1 + v.i / 100 * v.n), f = v.m * Math.pow(1 + v.i / 100, v.n);
      return [["単利の合計", yen(t)], ["複利の合計", yen(f)], ["差", yen(Math.round(f) - Math.round(t))]];
    },
    tests: [[{ m: 100000, i: 3, n: 5 }, "単利の合計 115,000円"], [{ m: 100000, i: 3, n: 5 }, "115,927円"], [{ m: 100000, i: 10, n: 2 }, "121,000円"]]
  });

  KTOOL("kashobun", {
    fields: [{ id: "j", label: "実収入(円)", value: 400000 }, { id: "h", label: "非消費支出(円)", value: 70000 }, { id: "c", label: "消費支出(円)", value: 247500 }, { id: "s", label: "食料費(円)", value: 66000 }],
    run: function (v) {
      if (bad([v.j, v.h, v.c, v.s]) || v.j <= v.h) return "実収入は非消費支出より大きい数にしてください。";
      var k = v.j - v.h;
      return [["可処分所得", yen(k)], ["平均消費性向", r(v.c / k * 100, 1) + "%"], ["黒字(マイナスは赤字)", yen(k - v.c)], ["エンゲル係数", v.c ? r(v.s / v.c * 100, 1) + "%" : "-"]];
    },
    tests: [[{ j: 400000, h: 70000, c: 247500, s: 66000 }, "可処分所得 330,000円"], [{ j: 400000, h: 70000, c: 247500, s: 66000 }, "75%"], [{ j: 350000, h: 50000, c: 300000, s: 60000 }, "100%"]]
  });
})();
