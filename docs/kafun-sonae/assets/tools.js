(function () {
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var J = 1.65;
  KTOOL("tatami", {
    fields: [{ id: "n", label: "数値", type: "number", value: "8" },
             { id: "d", label: "向き (1: 畳から㎡へ / 2: ㎡から畳へ)", type: "number", value: "1" }],
    run: function (v) {
      var n = Number(v.n), d = Number(v.d);
      if (!(n > 0) || (d !== 1 && d !== 2)) return "数値は0より大きく、向きは1か2で入れてください";
      return d === 1 ? n + "畳は約" + r1(n * J) + "㎡です" : n + "㎡は約" + r1(n / J) + "畳です";
    },
    tests: [[{ n: "8", d: "1" }, "約13.2㎡"], [{ n: "13.2", d: "2" }, "約8畳"], [{ n: "0", d: "1" }, "入れてください"]]
  });
  KTOOL("awase", {
    fields: [{ id: "room", label: "部屋の広さ (畳)", type: "number", value: "8" },
             { id: "spec", label: "表示の適用床面積 (畳)", type: "number", value: "21" }],
    run: function (v) {
      var a = Number(v.room), b = Number(v.spec);
      if (!(a > 0) || !(b > 0)) return "0より大きい数を入れてください";
      return "表示は部屋の約" + r1(b / a) + "倍です。" + (b >= a ? "部屋の広さ以上の表示です" : "部屋より小さい表示です");
    },
    tests: [[{ room: "8", spec: "21" }, "約2.6倍"], [{ room: "18", spec: "12" }, "部屋より小さい"], [{ room: "12", spec: "12" }, "広さ以上"]]
  });
  KTOOL("denki", {
    fields: [{ id: "w", label: "消費電力 (W)", type: "number", value: "26" },
             { id: "h", label: "1日の時間", type: "number", value: "24" },
             { id: "d", label: "日数", type: "number", value: "30" },
             { id: "p", label: "単価 (円/kWh)", type: "number", value: "31" }],
    run: function (v) {
      var w = Number(v.w), h = Number(v.h), d = Number(v.d), p = Number(v.p);
      if (!(w > 0) || !(h > 0) || h > 24 || !(d > 0) || !(p > 0)) return "0より大きい数 (時間は24まで) を入れてください";
      var kwh = w / 1000 * h * d;
      return "電力量は約" + Math.round(kwh * 100) / 100 + "kWh、電気代は約" + Math.round(kwh * p) + "円です";
    },
    tests: [[{ w: "43", h: "24", d: "1", p: "31" }, "約32円"], [{ w: "26", h: "24", d: "30", p: "31" }, "約580円"], [{ w: "26", h: "25", d: "1", p: "31" }, "入れてください"]]
  });
  KTOOL("kanki", {
    fields: [{ id: "j", label: "部屋の広さ (畳)", type: "number", value: "8" },
             { id: "h", label: "天井の高さ (m)", type: "number", value: "2.4" },
             { id: "n", label: "1時間の回数", type: "number", value: "0.5" }],
    run: function (v) {
      var j = Number(v.j), h = Number(v.h), n = Number(v.n);
      if (!(j > 0) || !(h > 0) || !(n > 0)) return "0より大きい数を入れてください";
      var vol = j * J * h;
      return "体積は約" + r1(vol) + "m³、1時間の空気の量は約" + r1(vol * n) + "m³です";
    },
    tests: [[{ j: "8", h: "2.4", n: "0.5" }, "約15.8m³"], [{ j: "6", h: "2.4", n: "1" }, "約23.8m³"]]
  });
  KTOOL("maisu", {
    fields: [{ id: "p", label: "人数", type: "number", value: "3" },
             { id: "d", label: "使う日数", type: "number", value: "60" },
             { id: "s", label: "予備の枚数", type: "number", value: "10" }],
    run: function (v) {
      var p = Number(v.p), d = Number(v.d), s = Number(v.s);
      if (!(p >= 1) || !(d >= 1) || !(s >= 0) || p % 1 || d % 1 || s % 1) return "人数と日数は1以上、予備は0以上の整数で入れてください";
      return "必要な枚数は" + (p * d + s) + "枚です (内訳は毎日分" + p * d + "枚と予備" + s + "枚)";
    },
    tests: [[{ p: "3", d: "60", s: "0" }, "180枚"], [{ p: "2", d: "45", s: "10" }, "100枚"], [{ p: "0", d: "1", s: "0" }, "整数"]]
  });
})();
