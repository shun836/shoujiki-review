KTOOL("heisa", {
  fields: [{ id: "d", label: "通る予定の日", type: "date", value: "2027-04-29" }],
  run: function (v, f) {
    var rows = f.seg.split(";").map(function (s) { return s.split("|"); });
    var closed = rows.filter(function (r) { return v.d >= r[2] && v.d < r[3]; });
    var edge = rows.filter(function (r) { return v.d === r[3]; });
    var names = closed.map(function (r) { return r[0] + "(" + r[1] + ")"; });
    return "閉鎖の予定の区間は" + closed.length + "、解除の当日は" + edge.length + "。" + (names.length ? "閉鎖: " + names.slice(0, 12).join("、") + (names.length > 12 ? " ほか" : "") : "この一覧の冬の閉鎖はありません。");
  },
  tests: [[{ d: "2026-10-01" }, "閉鎖の予定の区間は0、解除の当日は0。この一覧の冬の閉鎖はありません。"], [{ d: "2027-08-01" }, "閉鎖の予定の区間は0、解除の当日は0。この一覧の冬の閉鎖はありません。"]]
});
