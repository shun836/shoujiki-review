/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  function md(t) { var d = new Date(t); return (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日"; }
  var NG = "数字を入れてください。";
  KTOOL("kishaku", {
    fields: [
      { id: "w", label: "水の量 (L)", value: 2 },
      { id: "n", label: "倍率 (500倍なら500)", value: 500 }
    ],
    run: function (v) {
      if (!ok(v.w, 0.05, 200) || !ok(v.n, 10, 10000)) return NG;
      return "液肥は" + r(v.w * 1000 / v.n, 2) + "mLです。2液タイプはA液もB液もこの量ずつ入れます。";
    },
    tests: [
      [{ "w": 2, "n": 500 }, "液肥は4mL"],
      [{ "w": 1, "n": 1000 }, "液肥は1mL"],
      [{ "w": 5, "n": 2000 }, "液肥は2.5mL"]
    ]
  });
  KTOOL("bairitsu", {
    fields: [
      { id: "w", label: "水の量 (L)", value: 1 },
      { id: "a", label: "入れた液肥の量 (mL)", value: 2 }
    ],
    run: function (v) {
      if (!ok(v.w, 0.05, 200) || !ok(v.a, 0.05, 1000)) return NG;
      return "倍率は約" + r(v.w * 1000 / v.a, 0) + "倍です。";
    },
    tests: [
      [{ "w": 1, "a": 2 }, "約500倍"],
      [{ "w": 2, "a": 2 }, "約1000倍"],
      [{ "w": 3, "a": 4 }, "約750倍"]
    ]
  });
  KTOOL("youki", {
    fields: [
      { id: "a", label: "内側の幅 (cm)", value: 30 },
      { id: "b", label: "内側の奥行き (cm)", value: 20 },
      { id: "h", label: "水の深さ (cm)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.a, 1, 300) || !ok(v.b, 1, 300) || !ok(v.h, 0.5, 100)) return NG;
      return "水の量は約" + r(v.a * v.b * v.h / 1000, 1) + "Lです(角の丸みは考えない計算)。";
    },
    tests: [
      [{ "a": 30, "b": 20, "h": 10 }, "約6L"],
      [{ "a": 20, "b": 15, "h": 5 }, "約1.5L"],
      [{ "a": 40, "b": 30, "h": 10 }, "約12L"]
    ]
  });
  KTOOL("kabu", {
    fields: [
      { id: "a", label: "内側の長さ (cm)", value: 30 },
      { id: "b", label: "内側の幅 (cm)", value: 20 },
      { id: "g", label: "株の間隔 (cm)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.a, 1, 300) || !ok(v.b, 1, 300) || !ok(v.g, 1, 60)) return NG;
      var n = Math.floor(v.a / v.g + 1e-9) * Math.floor(v.b / v.g + 1e-9);
      return n ? "並ぶ株数は" + n + "株です。" : "間隔が容器より広いので、1株だけ中央に置きます。";
    },
    tests: [
      [{ "a": 30, "b": 20, "g": 10 }, "並ぶ株数は6株"],
      [{ "a": 40, "b": 30, "g": 5 }, "並ぶ株数は48株"],
      [{ "a": 60, "b": 30, "g": 15 }, "並ぶ株数は8株"]
    ]
  });
  KTOOL("denki", {
    fields: [
      { id: "w", label: "消費電力 (W)", value: 20 },
      { id: "h", label: "1日の使用時間", value: 16 },
      { id: "d", label: "日数", value: 30 },
      { id: "p", label: "1kWhの単価 (円)", value: 31 }
    ],
    run: function (v) {
      if (!ok(v.w, 0.1, 3000) || !ok(v.h, 0.1, 24) || !ok(v.d, 1, 366) || !ok(v.p, 1, 200)) return NG;
      var kwh = v.w / 1000 * v.h * v.d;
      return "使う電力量は" + r(kwh, 1) + "kWh、電気代は約" + r(kwh * v.p, 0) + "円です。";
    },
    tests: [
      [{ "w": 20, "h": 16, "d": 30, "p": 31 }, "約298円"],
      [{ "w": 10, "h": 16, "d": 30, "p": 31 }, "約149円"],
      [{ "w": 8, "h": 24, "d": 30, "p": 31 }, "約179円"]
    ]
  });
  KTOOL("shuukaku", {
    fields: [
      { id: "s", label: "まいた日", type: "date", value: "2027-01-10" },
      { id: "a", label: "日数の短い方", value: 30 },
      { id: "b", label: "日数の長い方", value: 40 }
    ],
    run: function (v) {
      var t = Date.parse(v.s);
      if (isNaN(t) || !ok(v.a, 1, 400) || !ok(v.b, v.a, 400)) return "日付と日数を入れてください。";
      return "収穫の見込みは" + md(t + v.a * 864e5) + "から" + md(t + v.b * 864e5) + "の間です。";
    },
    tests: [
      [{ "s": "2027-01-10", "a": 30, "b": 40 }, "2月9日から2月19日"],
      [{ "s": "2027-03-01", "a": 7, "b": 10 }, "3月8日から3月11日"],
      [{ "s": "2027-02-20", "a": 50, "b": 60 }, "4月11日から4月21日"]
    ]
  });
})();
