KTOOL("sugoroku", {
  fields: [{ id: "n", label: "ゴールまでのマス数 (10〜100)", type: "number", value: "30" },
    { id: "p", label: "人数", type: "number", value: "4" },
    { id: "s", label: "1回にかかる秒数", type: "number", value: "15" }],
  run: function (v) {
    var n = Math.floor(+v.n), p = Math.floor(+v.p), s = +v.s;
    if (!(n >= 10 && n <= 100 && p >= 1 && p <= 10 && s >= 1 && s <= 120)) return "マス数は10〜100、人数は1〜10、秒数は1〜120で入れてください。";
    var e = [], i, d, t;
    for (i = n; i >= 0; i--) {
      t = 1;
      if (i < n) for (d = 1; d <= 6; d++) t += (i + d >= n ? 0 : e[i + d]) / 6;
      e[i] = i < n ? t : 0;
    }
    return "1人あたり平均 " + e[0].toFixed(1) + " 回。全員が上がるまで およそ " + Math.ceil(e[0] * p * s / 60) + " 分です。";
  },
  tests: [[{ n: "30", p: "4", s: "15" }, "1人あたり平均 9.0 回。全員が上がるまで およそ 10 分です。"], [{ n: "20", p: "1", s: "15" }, "1人あたり平均 6.2 回。全員が上がるまで およそ 2 分です。"]]
});
