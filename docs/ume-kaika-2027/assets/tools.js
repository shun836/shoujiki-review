KTOOL("ume", {
  fields: [{ id: "d", label: "調べる日", type: "date", value: "2027-02-01" }],
  run: function (v, f) {
    var past = f.normals.split(";").map(function (s) { return s.split("|"); }).filter(function (r) { return r[1] <= v.d; });
    return "平年日を過ぎた地点は" + past.length + "。" + (past.length ? "直近: " + past.slice(-5).reverse().map(function (r) { return r[0]; }).join("、") : "まだ平年日の前です。");
  },
  tests: [[{ d: "2026-12-01" }, "平年日を過ぎた地点は0。まだ平年日の前です。"]]
});
