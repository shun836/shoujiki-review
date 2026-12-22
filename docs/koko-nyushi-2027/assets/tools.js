(function () {
  function parse(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }
  function label(t) { var d = new Date(t); return d.getUTCFullYear() + "年" + (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日(" + "日月火水木金土".charAt(d.getUTCDay()) + ")"; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  KTOOL("nokori", {
    fields: [{ id: "a", label: "今日の日付", type: "date", value: today() }, { id: "b", label: "検査日(自分の県のページで確かめた日)", type: "date" }],
    run: function (v) {
      var a = parse(v.a), b = parse(v.b);
      if (isNaN(a) || isNaN(b)) return "2つの日付を入れてください。";
      var n = Math.round((b - a) / 86400000);
      if (n < 0) return "検査日が今日より前になっています。";
      return label(b) + "まで、あと" + n + "日(" + Math.floor(n / 7) + "週と" + (n % 7) + "日)です。";
    },
    tests: [[{ a: "2026-12-22", b: "2027-03-03" }, "あと71日(10週と1日)"], [{ a: "2027-02-21", b: "2027-02-21" }, "あと0日"], [{ a: "2027-03-01", b: "2027-02-01" }, "前になっています"]]
  });
  KTOOL("mae", {
    fields: [{ id: "d", label: "締切の日", type: "date" }, { id: "w", label: "何週間前に始めるか", type: "number", value: 2 }],
    run: function (v) {
      var d = parse(v.d);
      if (isNaN(d) || !(v.w >= 0 && v.w <= 52) || v.w % 1) return "締切の日と、0から52までの整数の週数を入れてください。";
      return label(d - v.w * 7 * 86400000) + "が、" + v.w + "週間前の日です。";
    },
    tests: [[{ d: "2027-02-09", w: 2 }, "1月26日(火)"], [{ d: "2027-01-04", w: 1 }, "2026年12月28日(月)"], [{ d: "", w: 1 }, "入れてください"]]
  });
})();
