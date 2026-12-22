(function () {
  var W = "日月火水木金土";
  function d(s) { var a = s.split("-"); return new Date(+a[0], a[1] - 1, +a[2]); }
  function f(x) { return (x.getMonth() + 1) + "月" + x.getDate() + "日(" + W.charAt(x.getDay()) + ")"; }
  KTOOL("gomi", {
    fields: [{ id: "d", label: "出発する日", type: "date", value: "2027-08-12" }, { id: "w", label: "ごみの曜日 (月火水木金土日で、例 火金)", type: "text", value: "火金" }],
    run: function (v) {
      var x = d(v.d), w = String(v.w);
      for (var i = 0; i < 7; i++, x.setDate(x.getDate() - 1)) {
        if (w.indexOf(W.charAt(x.getDay())) >= 0) {
          return "最後の収集日は" + f(x) + "です。" + (i ? "その後に出る生ごみは密閉か冷凍にします。" : "出発の朝に出せます。") + "お盆の収集の有無は市区町村で確かめてください。";
        }
      }
      return "曜日を月火水木金土日の文字で入れてください。";
    },
    tests: [[{ d: "2027-08-12", w: "火金" }, "最後の収集日は8月10日(火)"], [{ d: "2027-08-13", w: "金" }, "出発の朝に出せます"]]
  });
  KTOOL("mizu", {
    fields: [{ id: "a", label: "1鉢が1日に使う水 (mL)", type: "number", value: "200" }, { id: "n", label: "鉢の数", type: "number", value: "3" }, { id: "k", label: "留守の日数", type: "number", value: "4" }],
    run: function (v) {
      var t = +v.a * +v.n * +v.k;
      if (!(t > 0)) return "3つとも1以上の数を入れてください。";
      return "最低で" + t + "mL、2割の余裕を足すと" + Math.ceil(t * 12 / 10) + "mLが目安です。出発前に試して確かめてください。";
    },
    tests: [[{ a: 200, n: 3, k: 4 }, "最低で2400mL、2割の余裕を足すと2880mL"]]
  });
})();
