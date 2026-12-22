/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  var NG = "数字を入れてください。";
  KTOOL("takasa", {
    fields: [{ id: "h", label: "花瓶の高さ (cm)", value: 20 }],
    run: function (v) {
      if (!ok(v.h, 3, 100)) return NG;
      return "花束の高さは約" + Math.round(v.h / 0.6) + "〜" + Math.round(v.h / 0.4) + "cmが目安です。";
    },
    tests: [
      [{ "h": 20 }, "約33〜50cm"],
      [{ "h": 30 }, "約50〜75cm"],
      [{ "h": 12 }, "約20〜30cm"]
    ]
  });
  KTOOL("honsu", {
    fields: [{ id: "d", label: "口の内側の直径 (cm)", value: 6 }],
    run: function (v) {
      if (!ok(v.d, 1, 40)) return NG;
      var n = v.d < 3 ? "1本" : v.d < 5 ? "1〜2本" : v.d < 8 ? "3〜5本" : v.d <= 12 ? "7〜12本" : "12本より多め";
      return "本数の目安は" + n + "です(当サイトの目安)。";
    },
    tests: [
      [{ "d": 6 }, "3〜5本"],
      [{ "d": 10 }, "7〜12本"],
      [{ "d": 3.5 }, "1〜2本"]
    ]
  });
  KTOOL("mizu", {
    fields: [
      { id: "d", label: "内側の直径 (cm)", value: 8 },
      { id: "h", label: "水の深さ (cm)", value: 15 }
    ],
    run: function (v) {
      if (!ok(v.d, 1, 60) || !ok(v.h, 1, 100)) return NG;
      return "水の量は約" + Math.round(v.d * v.d / 4 * 3.14 * v.h) + "mLです(円い筒の計算)。";
    },
    tests: [
      [{ "d": 8, "h": 15 }, "約754mL"],
      [{ "d": 6, "h": 10 }, "約283mL"],
      [{ "d": 10, "h": 20 }, "約1570mL"]
    ]
  });
  KTOOL("kishaku", {
    fields: [
      { id: "w", label: "でき上がりの量 (mL)", value: 500 },
      { id: "n", label: "希釈の倍率 (倍)", value: 50 }
    ],
    run: function (v) {
      if (!ok(v.w, 10, 20000) || !ok(v.n, 2, 2000)) return NG;
      var a = Math.round(v.w / v.n * 10) / 10;
      return "液は約" + a + "mL、水は約" + Math.round((v.w - a) * 10) / 10 + "mLです。";
    },
    tests: [
      [{ "w": 500, "n": 50 }, "液は約10mL、水は約490mL"],
      [{ "w": 250, "n": 50 }, "液は約5mL"],
      [{ "w": 1000, "n": 50 }, "液は約20mL"]
    ]
  });
  KTOOL("kaubi", {
    fields: [
      { id: "d", label: "花を渡す日", type: "date", value: "2027-05-09" },
      { id: "o", label: "開くまでの日数 (花屋に聞いた数)", value: 2 },
      { id: "s", label: "余裕の日数", value: 1 }
    ],
    run: function (v) {
      var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v.d);
      if (!m || !ok(v.o, 0, 30) || !ok(v.s, 0, 14)) return "渡す日と日数を入れてください。";
      var t = new Date(Date.UTC(+m[1], m[2] - 1, +m[3] - Math.round(v.o) - Math.round(v.s)));
      return "買う日の目安は" + (t.getUTCMonth() + 1) + "月" + t.getUTCDate() + "日です。";
    },
    tests: [
      [{ "d": "2027-05-09", "o": 2, "s": 1 }, "5月6日"],
      [{ "d": "2027-03-01", "o": 1, "s": 0 }, "2月28日"],
      [{ "d": "2027-01-02", "o": 3, "s": 1 }, "12月29日"]
    ]
  });
})();
