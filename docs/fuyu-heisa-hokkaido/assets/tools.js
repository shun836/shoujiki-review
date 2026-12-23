KTOOL("heisa", {
  fields: [{ id: "d", label: "通る予定の日", type: "date", value: "2027-04-29" }],
  run: function (v, f) {
    var rows = f.seg.split(";").map(function (s) { return s.split("|"); });
    var closed = rows.filter(function (r) { return v.d >= r[2] && r[3] && v.d < r[3]; });
    var open = rows.filter(function (r) { return v.d >= r[2] && !r[3]; });
    var edge = rows.filter(function (r) { return v.d === r[3]; });
    var names = closed.map(function (r) { return r[0] + "(" + r[1] + ")"; });
    return "解除予定日より前の区間は" + closed.length + "、解除日が日付で載っていない区間は" + open.length + "、解除予定の当日は" + edge.length + "。" + (names.length ? "通行止め: " + names.slice(0, 12).join("、") + (names.length > 12 ? " ほか" : "") : "");
  },
  tests: [[{ d: "2026-09-01" }, "解除予定日より前の区間は0、解除日が日付で載っていない区間は0、解除予定の当日は0。"]]
});
