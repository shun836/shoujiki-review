/* 日付の逆算。計算は rules.py でも別に解いて tests を確かめる */
(function () {
  var WD = "日月火水木金土", DAY = 86400000;
  function fmt(t) { var x = new Date(t); return (x.getUTCMonth() + 1) + "月" + x.getUTCDate() + "日(" + WD[x.getUTCDay()] + ")"; }
  function nth(y, m, n, w) { var f = Date.UTC(y, m - 1, 1); return f + ((w - new Date(f).getUTCDay() + 7) % 7 + 7 * (n - 1)) * DAY; }
  var RULE = { haha: [5, 2, 0], chichi: [6, 3, 0], keiro: [9, 3, 1] };
  function ok(x, lo, hi) { return x === Math.floor(x) && x >= lo && x <= hi; }

  KTOOL("gyakusan", {
    fields: [
      { id: "day", label: "どの日に合わせる", type: "select", value: "haha", options: [["haha", "母の日"], ["chichi", "父の日"], ["keiro", "敬老の日"]] },
      { id: "y", label: "年", value: "2027" },
      { id: "ship", label: "配送にかかる日数 (調べて入れる)", value: "3" },
      { id: "wrap", label: "包みと手紙に使う日数", value: "2" },
      { id: "get", label: "品の取り寄せに見る日数", value: "7" }],
    run: function (v) {
      if (!RULE[v.day] || !ok(v.y, 2027, 2099)) return "年は2027〜2099の整数で入れてください。";
      if (![v.ship, v.wrap, v.get].every(function (x) { return ok(x, 0, 90); })) return "日数は0〜90の整数で入れてください。";
      var d = nth(v.y, RULE[v.day][0], RULE[v.day][1], RULE[v.day][2]), s = d - v.ship * DAY, w = s - v.wrap * DAY;
      return [["当日", fmt(d)], ["発送する日まで", fmt(s)], ["品を手元にそろえる日まで", fmt(w)], ["注文する日まで", fmt(w - v.get * DAY)]];
    },
    tests: [[{"day":"haha","y":2027,"ship":3,"wrap":2,"get":7}, "注文する日まで 4月27日(火)"], [{"day":"haha","y":2027,"ship":3,"wrap":2,"get":7}, "発送する日まで 5月6日(木)"],
      [{"day":"chichi","y":2027,"ship":0,"wrap":0,"get":0}, "当日 6月20日(日)"], [{"day":"keiro","y":2028,"ship":2,"wrap":1,"get":0}, "当日 9月18日(月)"]]
  });
})();
