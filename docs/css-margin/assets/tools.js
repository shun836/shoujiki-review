KTOOL("hagaki", {
  fields: [{ id: "d", label: "はがきが届く日", type: "date", value: "2027-08-01" }],
  run: function (v, f) { return v.d < f.risshu ? "暑中見舞い" : "残暑見舞い"; },
  tests: [[{ d: "2027-08-07" }, "暑中見舞い"], [{ d: "2027-08-08" }, "残暑見舞い"]]
});
