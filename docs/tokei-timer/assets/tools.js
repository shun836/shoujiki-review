/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function int(x, lo, hi) { return ok(x, lo, hi) && Math.floor(x) === x; }
  function hms(s) { s = Math.round(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), t = s % 60; return (h ? h + "時間" : "") + (h || m ? m + "分" : "") + t + "秒"; }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  var NG = "数字を入れてください。";
  KTOOL("mojidaka", {
    fields: [{ id: "d", label: "読む距離 (m)", value: 4 }],
    run: function (v) {
      if (!ok(v.d, 0.5, 30)) return "0.5mから30mの距離を入れてください。";
      var h = v.d <= 2 ? 9 : v.d <= 5 ? 20 : v.d <= 10 ? 40 : v.d <= 20 ? 80 : 120;
      return "国の案内サインの表では、和文の文字高" + h + "mm以上の区分です(時計の規格ではありません)。";
    },
    tests: [
      [{ "d": 2 }, "9mm以上"],
      [{ "d": 4 }, "20mm以上"],
      [{ "d": 8 }, "40mm以上"],
      [{ "d": 25 }, "120mm以上"]
    ]
  });
  KTOOL("gosa", {
    fields: [
      { id: "s", label: "月差の表示 (±秒)", value: 20 },
      { id: "m", label: "何か月分か", value: 6 }
    ],
    run: function (v) {
      if (!ok(v.s, 1, 3600) || !ok(v.m, 1, 120)) return NG;
      return v.m + "か月では、最大で±" + hms(v.s * v.m) + "のずれが目安です。";
    },
    tests: [
      [{ "s": 20, "m": 6 }, "±2分0秒"],
      [{ "s": 30, "m": 12 }, "±6分0秒"],
      [{ "s": 20, "m": 1 }, "±20秒"]
    ]
  });
  KTOOL("denchi", {
    fields: [
      { id: "l", label: "電池寿命の表示 (約何か月)", value: 12 },
      { id: "y", label: "交換した年 (西暦)", value: 2027 },
      { id: "m", label: "交換した月", value: 4 }
    ],
    run: function (v) {
      if (!int(v.l, 1, 120) || !int(v.y, 2000, 2100) || !int(v.m, 1, 12)) return NG;
      var n = v.y * 12 + v.m - 1 + v.l;
      return "次の交換の目安は" + Math.floor(n / 12) + "年" + (n % 12 + 1) + "月ごろです(使い方で早まります)。";
    },
    tests: [
      [{ "l": 12, "y": 2027, "m": 4 }, "2028年4月"],
      [{ "l": 24, "y": 2026, "m": 12 }, "2028年12月"],
      [{ "l": 5, "y": 2027, "m": 9 }, "2028年2月"]
    ]
  });
  KTOOL("neru", {
    fields: [
      { id: "h", label: "起きる時 (0〜23)", value: 6 },
      { id: "mi", label: "起きる分 (0〜59)", value: 0 },
      { id: "s", label: "寝たい時間 (時間、自分で決める)", value: 7 },
      { id: "p", label: "寝支度の時間 (分)", value: 30 }
    ],
    run: function (v) {
      if (!int(v.h, 0, 23) || !int(v.mi, 0, 59) || !ok(v.s, 1, 14) || !ok(v.p, 0, 240)) return NG;
      var x = ((v.h * 60 + v.mi - Math.round(v.s * 60) - v.p) % 1440 + 1440) % 1440;
      return "寝支度を始める時刻の計算は" + Math.floor(x / 60) + ":" + p2(x % 60) + "です。";
    },
    tests: [
      [{ "h": 6, "mi": 0, "s": 7, "p": 30 }, "22:30"],
      [{ "h": 7, "mi": 0, "s": 8, "p": 30 }, "22:30"],
      [{ "h": 6, "mi": 30, "s": 6, "p": 15 }, "0:15"]
    ]
  });
  KTOOL("watt", {
    fields: [
      { id: "l", label: "タイマーの定格や器具の上限 (W)", value: 1500 },
      { id: "w", label: "つなぐ器具の消費電力 (W)", value: 800 }
    ],
    run: function (v) {
      if (!ok(v.l, 1, 3000) || !ok(v.w, 1, 10000)) return NG;
      if (v.w > v.l) return "器具の" + v.w + "Wは上限の" + v.l + "Wを超えます。つながないでください。";
      return "数字の上では上限まで" + (v.l - v.w) + "Wの余りがあります。使えない器具の欄も確かめてください。";
    },
    tests: [
      [{ "l": 1500, "w": 800 }, "700Wの余り"],
      [{ "l": 750, "w": 1000 }, "超えます"],
      [{ "l": 1500, "w": 1500 }, "0Wの余り"]
    ]
  });
})();
