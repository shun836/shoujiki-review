KTOOL("gokei", {
  fields: [{ id: "o", label: "オスの匹数", type: "number", value: "1" }, { id: "m", label: "メスの匹数", type: "number", value: "1" }],
  run: function (v, f) {
    var k = Object.keys(f), a = Number(f[k[0]]), b = Number(f[k[1]]), o = v.o, m = v.m;
    if (!(o >= 0 && m >= 0 && o % 1 === 0 && m % 1 === 0)) return "匹数は0以上の整数で入れてください。";
    return "上限の合計は " + (a * o + b * m).toLocaleString("ja-JP") + "円 です。手術費用が上限より低いときは費用まで。匹数の上限や予算は別に確かめてください。";
  },
  tests: [
    [{ o: 0, m: 0 }, "上限の合計は 0円 です。手術費用が上限より低いときは費用まで。匹数の上限や予算は別に確かめてください。"],
    [{ o: -1, m: 1 }, "匹数は0以上の整数で入れてください。"]
  ]
});
