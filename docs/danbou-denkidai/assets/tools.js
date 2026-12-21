(function () {
  "use strict";
  var NG = "0以上の数を入れてください。";
  function num() { return [].every.call(arguments, function (x) { return x !== "" && isFinite(+x) && +x >= 0; }); }
  function yen(x) { return (x < 10 ? (Math.round(x * 10) / 10).toFixed(1) : Math.round(x).toLocaleString("en-US")) + "円"; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function n(id, label, value) { return { id: id, label: label, type: "number", value: value }; }
  KTOOL("cost", {
    fields: [n("w", "ワット数(W)", "1000"), n("h", "1日の時間(時間)", "1"), n("d", "日数", "1"), n("p", "1kWhの単価(円)", "31")],
    run: function (v) {
      if (!num(v.w, v.h, v.d, v.p) || +v.h > 24) return NG + "1日の時間は24までです。";
      var k = +v.w / 1000 * +v.h * +v.d;
      return "使用量は" + r3(k) + "kWh、金額は約" + yen(k * +v.p) + "です。";
    },
    tests: [[{ w: "1000", h: "1", d: "1", p: "31" }, "約31円"], [{ w: "50", h: "8", d: "30", p: "31" }, "約372円"], [{ w: "1", h: "25", d: "1", p: "31" }, "24まで"]]
  });
  KTOOL("tanka", {
    fields: [n("k", "使用量(kWh)", "300"), n("y", "請求額(円)", "9900")],
    run: function (v) {
      if (!num(v.k, v.y) || +v.k === 0) return "使用量は0より大きい数を入れてください。";
      return "ならした単価は1kWhあたり約" + (Math.round(+v.y / +v.k * 10) / 10) + "円です。";
    },
    tests: [[{ k: "300", y: "9900" }, "約33円"], [{ k: "0", y: "1" }, "0より大きい"]]
  });
  KTOOL("compare", {
    fields: [n("a", "器具Aのワット(W)", "150"), n("b", "器具Bのワット(W)", "400"), n("c", "器具Cのワット(W)", "1200"), n("h", "1日の時間(時間)", "4"), n("d", "日数", "30"), n("p", "単価(円)", "31")],
    run: function (v) {
      if (!num(v.a, v.b, v.c, v.h, v.d, v.p) || +v.h > 24) return NG;
      return ["a", "b", "c"].map(function (k) { return "器具" + k.toUpperCase() + ": 約" + yen(+v[k] / 1000 * +v.h * +v.d * +v.p); }).join(" / ");
    },
    tests: [[{ a: "150", b: "400", c: "1200", h: "4", d: "30", p: "31" }, "器具A: 約558円"], [{ a: "150", b: "400", c: "1200", h: "4", d: "30", p: "31" }, "器具C: 約4,464円"]]
  });
  KTOOL("annual", {
    fields: [n("k", "期間・年間の消費電力量(kWh)", "800"), n("p", "単価(円)", "31")],
    run: function (v) {
      if (!num(v.k, v.p)) return NG;
      return "条件どおりなら約" + yen(+v.k * +v.p) + "、12で割ると月平均約" + yen(+v.k * +v.p / 12) + "です。";
    },
    tests: [[{ k: "800", p: "31" }, "約24,800円"], [{ k: "-1", p: "31" }, "0以上"]]
  });
  KTOOL("ampere", {
    fields: [n("a", "器具1(W)", "1200"), n("b", "器具2(W)", "1200"), n("c", "器具3(W)", "0"), n("m", "契約などの上限(A)", "30")],
    run: function (v) {
      if (!num(v.a, v.b, v.c, v.m)) return NG;
      var s = (+v.a + +v.b + +v.c) / 100;
      return "合計は約" + r3(s) + "A。" + (s > +v.m ? "上限を超えます。同時に使わないようにします。" : "この計算では上限以内です。ほかに使っている機器も足してください。");
    },
    tests: [[{ a: "1200", b: "1200", c: "0", m: "30" }, "約24A"], [{ a: "1200", b: "1200", c: "1000", m: "30" }, "超えます"]]
  });
  KTOOL("tap", {
    fields: [n("m", "タップの定格(W)", "1500"), n("a", "器具1(W)", "1200"), n("b", "器具2(W)", "600")],
    run: function (v) {
      if (!num(v.m, v.a, v.b)) return NG;
      var s = +v.a + +v.b;
      return "合計は" + s + "W。" + (s > +v.m ? "定格を超えています。分けてください。" : "定格以内です。熱を持つ器具は壁のコンセントが安心です。");
    },
    tests: [[{ m: "1500", a: "1200", b: "600" }, "超えて"], [{ m: "1500", a: "300", b: "600" }, "以内"]]
  });
})();
