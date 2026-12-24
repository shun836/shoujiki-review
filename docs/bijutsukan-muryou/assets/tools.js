// 年間券が何回目から得か
[["nk_fukushima",3200,360],["nk_gunma",4300,300],["nk_saitama",1200,200],["nk_nagano",2000,700],["nk_shiga",2500,570],["nk_shimane",3600,400],["nk_kochi",2620,400]].forEach(function (a) {
  var run = function (v) {
    var p = Number(v.p), f = Number(v.f);
    if (!(p > 0 && f > 0)) return "金額を入れてください。";
    var n = Math.floor(p / f) + 1;
    return n + "回目から年間券のほうが安くなります (1回ずつ払うと" + n * f + "円)。";
  };
  var n0 = Math.floor(a[1] / a[2]) + 1;
  KTOOL(a[0], {
    fields: [{ id: "p", label: "年間券の値段(円)", type: "number", value: String(a[1]) }, { id: "f", label: "1回の観覧料(円)", type: "number", value: String(a[2]) }],
    run: run,
    tests: [[{ p: String(a[1]), f: String(a[2]) }, n0 + "回目から年間券のほうが安くなります (1回ずつ払うと" + n0 * a[2] + "円)。"], [{ p: "1000", f: "500" }, "3回目から年間券のほうが安くなります (1回ずつ払うと1500円)。"]]
  });
});
