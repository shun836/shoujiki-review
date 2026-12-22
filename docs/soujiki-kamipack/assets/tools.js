/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  var NG = "数字を入れてください。";
  KTOOL("todoku", {
    fields: [
      { id: "c", label: "コードの長さ (m)", value: 5 },
      { id: "h", label: "ホースと管の長さ (m)", value: 1.5 },
      { id: "y", label: "家具を回るなどのゆとり (m)", value: 1 },
      { id: "a", label: "部屋の横 (m)", value: 3.6 },
      { id: "b", label: "部屋の縦 (m)", value: 3.6 }
    ],
    run: function (v) {
      if (!ok(v.c, 1, 20) || !ok(v.h, 0, 5) || !ok(v.y, 0, 5) || !ok(v.a, 1, 20) || !ok(v.b, 1, 20)) return NG;
      var reach = v.c + v.h - v.y, diag = Math.sqrt(v.a * v.a + v.b * v.b);
      return "届く長さの目安は約" + r(reach, 1) + "m、対角は約" + r(diag, 1) + "mです。" + (reach >= diag ? "隅のコンセントからでも届く見込みです。" : "約" + r(diag - reach, 1) + "m足りないので、コンセントを替える場面があります。");
    },
    tests: [
      [{ "c": 5, "h": 1.5, "y": 1, "a": 3.6, "b": 3.6 }, "約5.5m、対角は約5.1m"],
      [{ "c": 5, "h": 1.5, "y": 1, "a": 4.5, "b": 3.6 }, "約0.3m足りない"],
      [{ "c": 5, "h": 1, "y": 0, "a": 2.7, "b": 3.6 }, "届く見込み"]
    ]
  });
  KTOOL("mai", {
    fields: [
      { id: "d", label: "紙パック1枚を使う日数", value: 30 },
      { id: "p", label: "1袋に入っている枚数", value: 3 }
    ],
    run: function (v) {
      if (!ok(v.d, 1, 365) || !ok(v.p, 1, 100)) return NG;
      var n = Math.ceil(365 / v.d);
      return "1年の枚数の目安は" + n + "枚、袋の数は" + Math.ceil(n / v.p) + "袋です。";
    },
    tests: [
      [{ "d": 30, "p": 3 }, "13枚、袋の数は5袋"],
      [{ "d": 45, "p": 3 }, "9枚、袋の数は3袋"],
      [{ "d": 60, "p": 5 }, "7枚、袋の数は2袋"]
    ]
  });
  KTOOL("hirosa", {
    fields: [
      { id: "m", label: "運転時間 (分)", value: 8 },
      { id: "s", label: "1平方メートルに掛ける秒数", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.m, 1, 300) || !ok(v.s, 1, 600)) return NG;
      var a = v.m * 60 / v.s;
      return "掛けられる広さの目安は約" + r(a, 0) + "平方メートル(1.62平方メートルの畳で約" + r(a / 1.62, 0) + "畳分)です。";
    },
    tests: [
      [{ "m": 8, "s": 20 }, "約24平方メートル"],
      [{ "m": 20, "s": 30 }, "約40平方メートル"],
      [{ "m": 8, "s": 10 }, "約30畳分"]
    ]
  });
  KTOOL("denki", {
    fields: [
      { id: "w", label: "消費電力 (W)", value: 1000 },
      { id: "m", label: "1日に使う分数", value: 10 },
      { id: "d", label: "日数", value: 30 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 1500) || !ok(v.m, 1, 600) || !ok(v.d, 1, 366)) return NG;
      var y = v.w / 1000 * v.m / 60 * v.d * 31;
      return "電気代の目安は約" + r(y, 0) + "円です(31円/kWhで計算)。";
    },
    tests: [
      [{ "w": 1000, "m": 10, "d": 30 }, "約155円"],
      [{ "w": 300, "m": 10, "d": 30 }, "約47円"],
      [{ "w": 1000, "m": 20, "d": 30 }, "約310円"]
    ]
  });
  KTOOL("shita", {
    fields: [
      { id: "s", label: "家具の下の空き (cm)", value: 11 },
      { id: "h", label: "本体の高さ (mm)", value: 99 },
      { id: "y", label: "見たい余裕 (mm)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.s, 1, 100) || !ok(v.h, 30, 500) || !ok(v.y, 0, 100)) return NG;
      var rest = v.s * 10 - v.h;
      if (rest >= v.y) return "余りは約" + r(rest, 0) + "mmで、入れる見込みです。";
      if (rest > 0) return "余りは約" + r(rest, 0) + "mmで、余裕が足りないため引っかかる心配があります。";
      return "高さが約" + r(-rest, 0) + "mm足りないか同じなので、入れない見込みです。";
    },
    tests: [
      [{ "s": 11, "h": 99, "y": 10 }, "約11mmで、入れる見込み"],
      [{ "s": 10, "h": 99, "y": 10 }, "余裕が足りない"],
      [{ "s": 9, "h": 99, "y": 10 }, "約9mm足りない"]
    ]
  });
})();
