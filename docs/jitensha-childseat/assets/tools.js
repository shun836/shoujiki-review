KTOOL("hojo", {
  fields: [{ id: "p", label: "購入金額 (円・対象になる費用)", type: "number", value: "30000" }],
  run: function (v, f) {
    var t = f[Object.keys(f)[0]], p = Number(v.p);
    if (!(p > 0)) return "金額を入れてください";
    var x = Math.min(Math.floor(p * t[0] / t[2]) * t[2], t[1]);
    return "目安は " + x.toLocaleString("ja-JP") + "円です。実際の額は市町村の審査で決まります。";
  },
  tests: []
});
