KTOOL("fukurodai", {
  fields: [{ id: "p", label: "1組の値段 (円)", type: "number", value: "400" }, { id: "n", label: "1組の枚数", type: "number", value: "10" }, { id: "k", label: "1週間に出す枚数", type: "number", value: "2" }],
  run: function (v) {
    var p = Number(v.p), n = Number(v.n), k = Number(v.k);
    if (!(p > 0 && n > 0 && k > 0)) return "値段・枚数・出す数を0より大きい数で入れてください";
    var m = Math.round(p / n * k * 52 / 12);
    return "1か月の袋代の目安は約" + m.toLocaleString("ja-JP") + "円、1年で約" + Math.round(p / n * k * 52).toLocaleString("ja-JP") + "円です。";
  },
  tests: [[{ p: "400", n: "10", k: "2" }, "約347円"], [{ p: "800", n: "10", k: "2" }, "約693円"], [{ p: "400", n: "5", k: "1" }, "4,160円"]]
});
