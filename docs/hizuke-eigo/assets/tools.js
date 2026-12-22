(function () {
  var M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var W = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  var TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  var ORD = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };
  function sfx(n) { var h = n % 100; if (h >= 11 && h <= 13) return "th"; return ["th", "st", "nd", "rd"][n % 10] || "th"; }
  function word(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""); }
  function ordWord(n) {
    var w = word(n), i = w.lastIndexOf("-"), head = i < 0 ? "" : w.slice(0, i + 1), last = w.slice(i + 1);
    if (ORD[last]) return head + ORD[last];
    return head + (/y$/.test(last) ? last.slice(0, -1) + "ieth" : last + "th");
  }
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d : null;
  }
  function us(d) { return M[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear(); }
  function uk(d) { return d.getUTCDate() + " " + M[d.getUTCMonth()] + " " + d.getUTCFullYear(); }

  KTOOL("eigo", {
    fields: [{ id: "d", label: "日付", type: "date", value: "2027-05-03" }],
    run: function (v) {
      var d = parse(v.d);
      if (!d) return "日付を選んでください。";
      var n = (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000 + 1;
      return "米: " + W[d.getUTCDay()] + ", " + us(d) + " / 英: " + W[d.getUTCDay()] + " " + uk(d) + " / 読み: " + M[d.getUTCMonth()] + " " + ordWord(d.getUTCDate()) + " / " + n + sfx(n) + " day of the year";
    },
    tests: [
      [{ "d": "2027-05-03" }, "米: Monday, May 3, 2027 / 英: Monday 3 May 2027 / 読み: May third / 123rd day of the year"],
      [{ "d": "2028-02-29" }, "米: Tuesday, February 29, 2028 / 英: Tuesday 29 February 2028 / 読み: February twenty-ninth / 60th day of the year"],
      [{ "d": "2027-12-31" }, "米: Friday, December 31, 2027 / 英: Friday 31 December 2027 / 読み: December thirty-first / 365th day of the year"]
    ]
  });

  KTOOL("suuji", {
    fields: [{ id: "a", label: "1つ目の数", type: "number", value: "5" }, { id: "b", label: "2つ目の数", type: "number", value: "3" }, { id: "y", label: "西暦", type: "number", value: "2027" }],
    run: function (v) {
      var a = +v.a, b = +v.b, y = +v.y;
      function read(m, d) {
        var x = new Date(Date.UTC(y, m - 1, d));
        return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? m + "月" + d + "日" : "無い日付";
      }
      return "米国式(月/日): " + read(a, b) + " / 日が先(日/月): " + read(b, a);
    },
    tests: [
      [{ "a": "5", "b": "3", "y": "2027" }, "米国式(月/日): 5月3日 / 日が先(日/月): 3月5日"],
      [{ "a": "13", "b": "5", "y": "2027" }, "米国式(月/日): 無い日付 / 日が先(日/月): 5月13日"]
    ]
  });

  KTOOL("josuu", {
    fields: [{ id: "n", label: "1から99の数", type: "number", value: "21" }],
    run: function (v) {
      var n = +v.n;
      if (!(n >= 1 && n <= 99 && n === Math.floor(n))) return "1から99の整数を入れてください。";
      return n + sfx(n) + " (" + ordWord(n) + ")";
    },
    tests: [
      [{ "n": "21" }, "21st (twenty-first)"],
      [{ "n": "12" }, "12th (twelfth)"],
      [{ "n": "40" }, "40th (fortieth)"]
    ]
  });

  KTOOL("toshi", {
    fields: [{ id: "y", label: "西暦(1100から2099)", type: "number", value: "2027" }],
    run: function (v) {
      var y = +v.y;
      if (!(y >= 1100 && y <= 2099 && y === Math.floor(y))) return "1100から2099の整数を入れてください。";
      var h = Math.floor(y / 100), l = y % 100;
      if (y >= 2000 && y <= 2009) return "two thousand" + (l ? " and " + word(l) : "");
      return word(h) + " " + (l === 0 ? "hundred" : l < 10 ? "oh " + word(l) : word(l));
    },
    tests: [
      [{ "y": "2027" }, "twenty twenty-seven"],
      [{ "y": "1905" }, "nineteen oh five"],
      [{ "y": "2005" }, "two thousand and five"],
      [{ "y": "1900" }, "nineteen hundred"]
    ]
  });

  KTOOL("kikan", {
    fields: [{ id: "a", label: "始まりの日", type: "date", value: "2027-05-03" }, { id: "b", label: "終わりの日", type: "date", value: "2027-05-07" }],
    run: function (v) {
      var a = parse(v.a), b = parse(v.b);
      if (!a || !b || b < a) return "始まりと終わりの日を順に選んでください。";
      var n = (b - a) / 86400000 + 1;
      return "from " + M[a.getUTCMonth()] + " " + a.getUTCDate() + " to " + M[b.getUTCMonth()] + " " + b.getUTCDate() + " (両端を含めて" + n + "日間)";
    },
    tests: [
      [{ "a": "2027-05-03", "b": "2027-05-07" }, "from May 3 to May 7 (両端を含めて5日間)"],
      [{ "a": "2027-12-30", "b": "2028-01-02" }, "from December 30 to January 2 (両端を含めて4日間)"]
    ]
  });
})();
