(function () {
  var DAY = 86400000, WD = "日月火水木金土";
  var NENKI = [[1, "一周忌"], [3, "三回忌"], [7, "七回忌"], [13, "十三回忌"], [17, "十七回忌"], [23, "二十三回忌"], [25, "二十五回忌"], [27, "二十七回忌"], [33, "三十三回忌"], [37, "三十七回忌"], [50, "五十回忌"]];
  function parse(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); return m && +m[1] > 1900 ? Date.UTC(+m[1], m[2] - 1, +m[3]) : NaN; }
  function fmt(t) { var d = new Date(t); return d.getUTCFullYear() + "年" + (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日(" + WD[d.getUTCDay()] + ")"; }
  KTOOL("hoyo", {
    fields: [{ id: "d", label: "命日(亡くなった日)", type: "date", value: "2027-01-15" }],
    run: function (v) {
      var t = parse(v.d);
      if (isNaN(t)) return "命日を入れてください。";
      var out = [["法要", "亡くなった日を1日目 / 前日から数える地域"]];
      [["初七日", 7], ["三十五日", 35], ["四十九日", 49], ["百か日", 100]].forEach(function (x) {
        out.push([x[0], fmt(t + (x[1] - 1) * DAY) + " / " + fmt(t + (x[1] - 2) * DAY)]);
      });
      var d = new Date(t), leap = d.getUTCMonth() === 1 && d.getUTCDate() === 29;
      NENKI.forEach(function (x) {
        var y = d.getUTCFullYear() + (x[0] === 1 ? 1 : x[0] - 1);
        var a = Date.UTC(y, d.getUTCMonth(), d.getUTCDate());
        if (new Date(a).getUTCMonth() !== d.getUTCMonth()) a = Date.UTC(y, 1, 28);
        var sun = a - new Date(a).getUTCDay() * DAY;
        out.push([x[1], fmt(a) + (sun === a ? "" : " / 直前の日曜 " + fmt(sun)) + (leap ? " (2月29日の扱いはお寺に確認)" : "")]);
      });
      out.push(["注意", "数え方や営む年忌は地域・宗派で違います。お寺に確認してください。"]);
      return out;
    },
    tests: [[{ d: "2027-01-15" }, "初七日 2027年1月21日"], [{ d: "2027-01-15" }, "四十九日 2027年3月4日"], [{ d: "2027-01-15" }, "百か日 2027年4月24日"],
      [{ d: "2027-01-15" }, "一周忌 2028年1月15日"], [{ d: "2025-12-31" }, "三回忌 2027年12月31日"], [{ d: "2027-12-20" }, "四十九日 2028年2月6日"]]
  });
  KTOOL("kaiki", {
    fields: [{ id: "d", label: "亡くなった年(西暦)", value: 2021 }, { id: "y", label: "調べる年(西暦)", value: 2027 }],
    run: function (v) {
      var n = v.y - v.d;
      if (!(n >= 1) || n % 1) return "亡くなった年より後の年を入れてください。";
      var hit = NENKI.filter(function (x) { return (x[0] === 1 ? 1 : x[0] - 1) === n; })[0];
      return v.y + "年は亡くなって満" + n + "年。" + (hit ? hit[1] + "にあたります。" : "一覧の年忌にはあたりません。");
    },
    tests: [[{ d: 2025, y: 2027 }, "三回忌"], [{ d: 2026, y: 2027 }, "一周忌"], [{ d: 2021, y: 2027 }, "七回忌"], [{ d: 2024, y: 2027 }, "あたりません"]]
  });
})();
