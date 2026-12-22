/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-9) / p); }
  var NG = "数字を入れてください。";
  function ymd(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || "");
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCMonth() === +m[2] - 1 ? { y: +m[1], m: +m[2], d: +m[3], t: d.getTime() } : null;
  }
  function addMonths(a, n) {
    var y = a.y + Math.floor((a.m - 1 + n) / 12), m = (a.m - 1 + n) % 12;
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return Date.UTC(y, m, Math.min(a.d, last));
  }
  KTOOL("omutsu", {
    fields: [{ id: "n", label: "1日の枚数", value: 8 }, { id: "days", label: "日数", value: 30 }, { id: "p", label: "1パックの枚数", value: 84 }],
    run: function (v) {
      if (!ok(v.n, 1, 30) || !ok(v.days, 1, 120) || !ok(v.p, 1, 500)) return NG;
      var a = v.n * v.days;
      return "必要な枚数は約" + r(a, 0) + "枚。" + r(v.p, 0) + "枚入りなら" + r(Math.ceil(a / v.p), 0) + "パックです。";
    },
    tests: [
      [{ "n": 8, "days": 30, "p": 84 }, "必要な枚数は約240枚。84枚入りなら3パック"],
      [{ "n": 10, "days": 30, "p": 70 }, "必要な枚数は約300枚。70枚入りなら5パック"],
      [{ "n": 6, "days": 14, "p": 84 }, "必要な枚数は約84枚。84枚入りなら1パック"]
    ]
  });
  KTOOL("kigae", {
    fields: [{ id: "a", label: "1日の着替えの回数", value: 3 }, { id: "d", label: "洗濯の間隔 (日)", value: 1 }, { id: "k", label: "乾くまでの日数", value: 1 }, { id: "y", label: "予備の組数", value: 2 }],
    run: function (v) {
      if (!ok(v.a, 1, 15) || !ok(v.d, 1, 7) || !ok(v.k, 0, 5) || !ok(v.y, 0, 10)) return NG;
      return "必要な着替えは約" + r(v.a * (v.d + v.k) + v.y, 0) + "組です。";
    },
    tests: [
      [{ "a": 3, "d": 1, "k": 1, "y": 2 }, "約8組"],
      [{ "a": 3, "d": 2, "k": 1, "y": 2 }, "約11組"],
      [{ "a": 4, "d": 1, "k": 2, "y": 0 }, "約12組"]
    ]
  });
  KTOOL("yu", {
    fields: [{ id: "w", label: "内側の幅 (cm)", value: 30 }, { id: "l", label: "内側の長さ (cm)", value: 50 }, { id: "h", label: "湯の深さ (cm)", value: 10 }],
    run: function (v) {
      if (!ok(v.w, 10, 100) || !ok(v.l, 10, 150) || !ok(v.h, 1, 40)) return NG;
      return "湯の量の目安は約" + r(v.w * v.l * v.h * 0.7 / 1000, 1) + "L(丸みを7割として計算)。MAX目盛りがあれば目盛りを優先してください。";
    },
    tests: [
      [{ "w": 30, "l": 50, "h": 10 }, "約10.5L"],
      [{ "w": 35, "l": 60, "h": 8 }, "約11.8L"],
      [{ "w": 25, "l": 40, "h": 10 }, "約7L"]
    ]
  });
  KTOOL("nimotsu", {
    fields: [{ id: "o", label: "おむつの枚数", value: 3 }, { id: "f", label: "着替えの組数", value: 1 }, { id: "b", label: "哺乳びんの本数 (粉の容器込み)", value: 1 }, { id: "t", label: "タオルの枚数", value: 1 }],
    run: function (v) {
      if (!ok(v.o, 0, 30) || !ok(v.f, 0, 10) || !ok(v.b, 0, 8) || !ok(v.t, 0, 10)) return NG;
      var s = v.o * 0.2 + v.f * 1 + v.b * 0.8 + v.t * 0.8 + 3;
      return "中身は約" + r(s, 1) + "L。2割の余裕を足すと約" + r(s * 1.2, 1) + "L以上のかばんが目安です。";
    },
    tests: [
      [{ "o": 3, "f": 1, "b": 1, "t": 1 }, "中身は約6.2L。2割の余裕を足すと約7.4L"],
      [{ "o": 5, "f": 2, "b": 0, "t": 2 }, "中身は約7.6L。2割の余裕を足すと約9.1L"],
      [{ "o": 0, "f": 0, "b": 0, "t": 0 }, "中身は約3L。2割の余裕を足すと約3.6L"]
    ]
  });
  KTOOL("nissu", {
    fields: [{ id: "b", label: "生まれた日", type: "date", value: "2027-04-01" }, { id: "c", label: "調べる日", type: "date", value: "2027-07-09" }],
    run: function (v) {
      var b = ymd(v.b), c = ymd(v.c);
      if (!b || !c || c.t < b.t) return "生まれた日と、それより後の調べる日を入れてください。";
      var n = Math.round((c.t - b.t) / 86400000);
      var m = (c.y - b.y) * 12 + c.m - b.m;
      if (addMonths(b, m) > c.t) m -= 1;
      var rest = Math.round((c.t - addMonths(b, m)) / 86400000);
      return "生まれた日を1日目とすると" + (n + 1) + "日目。満" + m + "か月と" + rest + "日です。";
    },
    tests: [
      [{ "b": "2027-04-01", "c": "2027-07-09" }, "100日目。満3か月と8日"],
      [{ "b": "2027-07-01", "c": "2027-08-01" }, "32日目。満1か月と0日"],
      [{ "b": "2027-01-31", "c": "2027-02-28" }, "29日目。満1か月と0日"]
    ]
  });
})();
