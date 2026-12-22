function kkInt(x) { return Number.isFinite(x) && x >= 0 && Math.floor(x) === x; }
function kkNum(x) { return Number.isFinite(x) ? Number(x.toFixed(2)).toLocaleString("en-US") : "-"; }
KTOOL("donto", {
  fields: [{ id: "n", label: "定数 (1〜30)", value: 6 }, { id: "a", label: "A党の得票", value: 1200 }, { id: "b", label: "B党の得票", value: 900 }, { id: "c", label: "C党の得票", value: 480 }],
  run: function (v) {
    var votes = [v.a, v.b, v.c], n = v.n, i, k, q = [];
    if (!kkInt(n) || n < 1 || n > 30 || !votes.every(kkInt) || votes.every(function (x) { return x === 0; })) return "定数は1〜30、得票は0以上の整数で入れてください。";
    for (i = 0; i < 3; i++) for (k = 1; k <= n; k++) q.push([votes[i] / k, i]);
    q.sort(function (x, y) { return y[0] - x[0]; });
    if (q.length > n && q[n - 1][0] === q[n][0]) return "最後の議席で値が同じになります。実際の選挙ではくじなどで決めます。得票を変えてください。";
    var s = [0, 0, 0];
    for (i = 0; i < n; i++) s[q[i][1]]++;
    return [["A党", s[0] + "議席"], ["B党", s[1] + "議席"], ["C党", s[2] + "議席"]];
  },
  tests: [[{ n: 6, a: 1200, b: 900, c: 480 }, "A党 3議席\nB党 2議席\nC党 1議席"], [{ n: 5, a: 1000, b: 800, c: 400 }, "B党 2議席"], [{ n: 1, a: 5, b: 5, c: 1 }, "くじ"]]
});
KTOOL("tohyo", {
  fields: [{ id: "x", label: "希望順 A→C→B の人数", value: 8 }, { id: "y", label: "希望順 B→C→A の人数", value: 7 }, { id: "z", label: "希望順 C→B→A の人数", value: 4 }],
  run: function (v) {
    var n = [v.x, v.y, v.z], orders = [[0, 2, 1], [1, 2, 0], [2, 1, 0]], name = ["A案", "B案", "C案"];
    if (!n.every(kkInt) || n[0] + n[1] + n[2] === 0) return "0以上の整数を入れてください。";
    var first = [0, 0, 0], point = [0, 0, 0];
    orders.forEach(function (o, g) { first[o[0]] += n[g]; o.forEach(function (c, r) { point[c] += (3 - r) * n[g]; }); });
    function best(a) { var m = Math.max.apply(null, a), w = []; a.forEach(function (x, i) { if (x === m) w.push(name[i]); }); return w.join("・") + (w.length > 1 ? " (同点)" : ""); }
    var total = n[0] + n[1] + n[2], run;
    var top = [0, 1, 2].sort(function (a, b) { return first[b] - first[a]; });
    if (first[top[0]] * 2 > total) run = name[top[0]] + " (1回目で過半数)";
    else if (first[top[1]] === first[top[2]]) run = "2位が同点のため決まりません";
    else {
      var s = [0, 0, 0];
      orders.forEach(function (o, g) { s[o.filter(function (c) { return c === top[0] || c === top[1]; })[0]] += n[g]; });
      run = best([0, 1, 2].map(function (c) { return c === top[0] || c === top[1] ? s[c] : -1; }));
    }
    return [["1番目の票が多い案", best(first)], ["決選投票", run], ["点数式 (3・2・1点)", best(point) + " / 合計 " + point.join("・")]];
  },
  tests: [[{ x: 8, y: 7, z: 4 }, "1番目の票が多い案 A案\n決選投票 B案\n点数式 (3・2・1点) C案 / 合計 35・37・42"], [{ x: 10, y: 2, z: 1 }, "1回目で過半数"]]
});
KTOOL("kinko", {
  fields: [{ id: "a", label: "需要量 = a − b×価格 の a", value: 120 }, { id: "b", label: "b", value: 1 }, { id: "c", label: "供給量 = c×価格 ＋ d の c", value: 2 }, { id: "d", label: "d", value: -30 }],
  run: function (v) {
    if (![v.a, v.b, v.c, v.d].every(Number.isFinite) || v.b <= 0 || v.c <= 0) return "b と c は正の数を入れてください。";
    var p = (v.a - v.d) / (v.b + v.c), q = v.a - v.b * p;
    if (p < 0 || q < 0) return "価格と数量が0以上で交わりません。数を変えてください。";
    return [["均衡価格", kkNum(p) + "円"], ["均衡取引量", kkNum(q) + "個"]];
  },
  tests: [[{ a: 120, b: 1, c: 2, d: -30 }, "50円"], [{ a: 120, b: 1, c: 2, d: -30 }, "70個"], [{ a: 200, b: 2, c: 3, d: 0 }, "40円"], [{ a: 10, b: 1, c: 1, d: 30 }, "交わりません"]]
});
KTOOL("jisshitsu", {
  fields: [{ id: "n", label: "名目の値 (兆円など)", value: 525 }, { id: "d", label: "物価の指数 (基準=100)", value: 105 }, { id: "p", label: "前年の実質の値", value: 490 }],
  run: function (v) {
    if (!(v.n > 0 && v.d > 0 && v.p > 0)) return "3つとも正の数を入れてください。";
    var r = v.n / (v.d / 100);
    return [["実質の値", kkNum(r)], ["実質の増加率", "約" + ((r / v.p - 1) * 100).toFixed(1) + "%"]];
  },
  tests: [[{ n: 525, d: 105, p: 490 }, "実質の値 500"], [{ n: 525, d: 105, p: 490 }, "約2.0%"], [{ n: 440, d: 88, p: 500 }, "約0.0%"]]
});
KTOOL("shinyo", {
  fields: [{ id: "m", label: "本源預金 (万円)", value: 100 }, { id: "r", label: "支払準備率 (%)", value: 10 }],
  run: function (v) {
    if (!(v.m > 0 && v.r > 0 && v.r <= 100)) return "預金は正の数、準備率は0より大きく100以下で入れてください。";
    var t = v.m * 100 / v.r;
    return [["預金の合計 (最大)", kkNum(t) + "万円"], ["信用創造額", kkNum(t - v.m) + "万円"]];
  },
  tests: [[{ m: 100, r: 10 }, "1,000万円"], [{ m: 100, r: 10 }, "900万円"], [{ m: 200, r: 20 }, "800万円"]]
});
