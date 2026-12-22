function ksInt(x) { return Number.isFinite(x) && x >= 0 && Math.floor(x) === x; }
function ksNum(x) { return Number.isFinite(x) ? Number(x.toFixed(2)).toLocaleString("en-US") : "-"; }
KTOOL("donto", {
  fields: [{ id: "n", label: "定数 (1〜30)", value: 8 }, { id: "a", label: "A党の得票", value: 4800 }, { id: "b", label: "B党の得票", value: 3000 }, { id: "c", label: "C党の得票", value: 1800 }, { id: "d", label: "D党の得票", value: 900 }],
  run: function (v) {
    var votes = [v.a, v.b, v.c, v.d], n = v.n, i, k, q = [];
    if (!ksInt(n) || n < 1 || n > 30 || !votes.every(ksInt) || votes.every(function (x) { return x === 0; })) return "定数は1〜30、得票は0以上の整数で入れてください。";
    for (i = 0; i < 4; i++) for (k = 1; k <= n; k++) q.push([votes[i] / k, i]);
    q.sort(function (x, y) { return y[0] - x[0]; });
    if (q.length > n && q[n - 1][0] === q[n][0]) return "最後の議席で値が同じになります。実際の選挙ではくじで決めます。定数か得票を変えてください。";
    var s = [0, 0, 0, 0];
    for (i = 0; i < n; i++) s[q[i][1]]++;
    return [["A党", s[0] + "議席"], ["B党", s[1] + "議席"], ["C党", s[2] + "議席"], ["D党", s[3] + "議席"], ["最後に配った値", ksNum(q[n - 1][0])]];
  },
  tests: [[{ n: 8, a: 4800, b: 3000, c: 1800, d: 900 }, "A党 4議席\nB党 3議席\nC党 1議席\nD党 0議席"], [{ n: 5, a: 4800, b: 3000, c: 1800, d: 900 }, "A党 3議席"], [{ n: 1, a: 5, b: 5, c: 1, d: 0 }, "くじ"]]
});
KTOOL("gdp", {
  fields: [{ id: "n0", label: "前年の名目GDP (兆円)", value: 500 }, { id: "d0", label: "前年のデフレーター", value: 100 }, { id: "n1", label: "今年の名目GDP (兆円)", value: 520 }, { id: "d1", label: "今年のデフレーター", value: 102 }],
  run: function (v) {
    if (![v.n0, v.d0, v.n1, v.d1].every(function (x) { return Number.isFinite(x) && x > 0; })) return "0より大きい数を入れてください。";
    var r0 = v.n0 / v.d0 * 100, r1 = v.n1 / v.d1 * 100;
    return [["前年の実質GDP", ksNum(r0) + "兆円"], ["今年の実質GDP", ksNum(r1) + "兆円"], ["名目成長率", ksNum((v.n1 / v.n0 - 1) * 100) + "%"], ["実質成長率", ksNum((r1 / r0 - 1) * 100) + "%"], ["デフレーターの変化率", ksNum((v.d1 / v.d0 - 1) * 100) + "%"]];
  },
  tests: [[{ n0: 500, d0: 100, n1: 520, d1: 102 }, "名目成長率 4%"], [{ n0: 500, d0: 100, n1: 520, d1: 102 }, "実質成長率 1.96%"], [{ n0: 0, d0: 100, n1: 1, d1: 1 }, "0より大きい"]]
});
KTOOL("shinyo", {
  fields: [{ id: "m", label: "最初の預金 (万円)", value: 100 }, { id: "r", label: "預金準備率 (%)", value: 10 }],
  run: function (v) {
    if (!(v.m > 0) || !(v.r > 0) || v.r > 100) return "預金は0より大きい数、準備率は0より大きく100以下で入れてください。";
    var t = v.m * 100 / v.r;
    return [["預金の総額", ksNum(t) + "万円"], ["信用創造で増える預金", ksNum(t - v.m) + "万円"], ["倍率 (1÷準備率)", ksNum(100 / v.r) + "倍"]];
  },
  tests: [[{ m: 100, r: 10 }, "預金の総額 1,000万円"], [{ m: 100, r: 10 }, "増える預金 900万円"], [{ m: 100, r: 0 }, "準備率は0より大きく"]]
});
KTOOL("hikaku", {
  fields: [{ id: "xa", label: "X国: 毛織物1単位の人数", value: 60 }, { id: "xb", label: "X国: ぶどう酒1単位の人数", value: 120 }, { id: "ya", label: "Y国: 毛織物1単位の人数", value: 50 }, { id: "yb", label: "Y国: ぶどう酒1単位の人数", value: 40 }],
  run: function (v) {
    if (![v.xa, v.xb, v.ya, v.yb].every(function (x) { return Number.isFinite(x) && x > 0; })) return "0より大きい数を入れてください。";
    var ox = v.xa / v.xb, oy = v.ya / v.yb;
    if (Math.abs(ox - oy) < 1e-9) return "2国の機会費用が同じなので、比較優位の差はありません。";
    var xw = ox < oy, wool = xw ? "X国" : "Y国", wine = xw ? "Y国" : "X国";
    var nw = xw ? (v.xa + v.xb) / v.xa : (v.ya + v.yb) / v.ya;
    var nn = xw ? (v.ya + v.yb) / v.yb : (v.xa + v.xb) / v.xb;
    return [["X国の毛織物の機会費用", "ぶどう酒" + ksNum(ox) + "単位"], ["Y国の毛織物の機会費用", "ぶどう酒" + ksNum(oy) + "単位"], ["毛織物に比較優位", wool], ["ぶどう酒に比較優位", wine], ["特化後の毛織物の合計", ksNum(nw) + "単位 (特化前2)"], ["特化後のぶどう酒の合計", ksNum(nn) + "単位 (特化前2)"]];
  },
  tests: [[{ xa: 60, xb: 120, ya: 50, yb: 40 }, "毛織物に比較優位 X国"], [{ xa: 60, xb: 120, ya: 50, yb: 40 }, "特化後のぶどう酒の合計 2.25単位"], [{ xa: 10, xb: 20, ya: 30, yb: 60 }, "差はありません"]]
});
KTOOL("kawase", {
  fields: [{ id: "r0", label: "もとのレート (1ドル何円)", value: 100 }, { id: "r1", label: "新しいレート (1ドル何円)", value: 125 }, { id: "y", label: "円の金額", value: 2000000 }, { id: "d", label: "ドルの金額", value: 40 }],
  run: function (v) {
    if (![v.r0, v.r1].every(function (x) { return Number.isFinite(x) && x > 0; }) || !(v.y >= 0) || !(v.d >= 0)) return "レートは0より大きい数、金額は0以上で入れてください。";
    var k = v.r1 > v.r0 ? "円安" : v.r1 < v.r0 ? "円高" : "変化なし";
    return [["向き", k], ["円をドルにする (新レート)", ksNum(v.y / v.r1) + "ドル"], ["ドルを円にする (新レート)", ksNum(v.d * v.r1) + "円"], ["円の値打ちの変化", ksNum((v.r0 / v.r1 - 1) * 100) + "%"]];
  },
  tests: [[{ r0: 100, r1: 125, y: 2000000, d: 40 }, "向き 円安"], [{ r0: 100, r1: 125, y: 2000000, d: 40 }, "16,000ドル"], [{ r0: 150, r1: 120, y: 0, d: 1 }, "向き 円高"]]
});
