/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function r1(x) { return (Math.floor(x * 10 + 0.5) / 10).toFixed(1); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function int(x, lo, hi) { return ok(x, lo, hi) && x === Math.floor(x); }
  KTOOL("joint", {
    fields: [{ id: "a", label: "敷く場所の縦 (cm)", value: "180" }, { id: "b", label: "敷く場所の横 (cm)", value: "90" }, { id: "s", label: "1枚の一辺 (cm)", type: "select", options: [["60", "60cm"], ["30", "30cm"], ["100", "100cm"]] }],
    run: function (v) {
      var s = Number(v.s);
      if (!ok(v.a, 10, 1000) || !ok(v.b, 10, 1000)) return "縦と横は10〜1000cmで入れてください。";
      var x = Math.ceil(v.a / s), y = Math.ceil(v.b / s);
      return [["必要な枚数", (x * y) + "枚 (" + x + "×" + y + ")"], ["敷いた広さ", (x * s) + "×" + (y * s) + "cm"]];
    },
    tests: [[{"a":180,"b":90,"s":"60"}, "6枚"], [{"a":200,"b":60,"s":"60"}, "4枚"], [{"a":100,"b":100,"s":"30"}, "16枚"]]
  });
  KTOOL("kglb", {
    fields: [{ id: "m", label: "入れる単位", type: "select", options: [["lb", "ポンド (lb) → kg"], ["kg", "kg → ポンド (lb)"]] }, { id: "x", label: "数値", value: "25" }],
    run: function (v) {
      if (!ok(v.x, 0, 1000)) return "0〜1000の数を入れてください。";
      return v.m === "lb" ? [["kgでは", "約" + r1(v.x * 0.45359237) + "kg"]] : [["ポンドでは", "約" + r1(v.x / 0.45359237) + "lb"]];
    },
    tests: [[{"m":"lb","x":25}, "約11.3kg"], [{"m":"lb","x":5}, "約2.3kg"], [{"m":"kg","x":10}, "約22.0lb"]]
  });
  KTOOL("nawa", {
    fields: [{ id: "h", label: "床から脇までの高さ (cm)", value: "130" }, { id: "l", label: "今の縄の長さ (cm)", value: "300" }],
    run: function (v) {
      if (!ok(v.h, 60, 170) || !ok(v.l, 100, 400)) return "脇の高さは60〜170cm、縄は100〜400cmで入れてください。";
      var want = v.h * 2, d = v.l - want;
      return [["目安の長さ", "約" + want + "cm"], ["今の縄は", d > 0 ? d + "cm長い" : d < 0 ? (-d) + "cm短い" : "目安どおり"]];
    },
    tests: [[{"h":130,"l":300}, "40cm長い"], [{"h":150,"l":270}, "30cm短い"], [{"h":125,"l":250}, "目安どおり"]]
  });
  KTOOL("interval", {
    fields: [{ id: "w", label: "動く時間 (秒)", value: "30" }, { id: "r", label: "休む時間 (秒)", value: "30" }, { id: "n", label: "回数", value: "8" }, { id: "s", label: "セット数", value: "1" }, { id: "g", label: "セット間の休み (秒)", value: "60" }],
    run: function (v) {
      if (!ok(v.w, 1, 3600) || !ok(v.r, 0, 3600) || !int(v.n, 1, 100) || !int(v.s, 1, 20) || !ok(v.g, 0, 3600)) return "秒は0〜3600、回数は1〜100、セットは1〜20の整数で入れてください。";
      var t = v.s * (v.w * v.n + v.r * (v.n - 1)) + v.g * (v.s - 1);
      return [["合計", Math.floor(t / 60) + "分" + (t % 60) + "秒"], ["秒にすると", t + "秒"]];
    },
    tests: [[{"w":30,"r":30,"n":8,"s":1,"g":60}, "7分30秒"], [{"w":20,"r":10,"n":6,"s":1,"g":0}, "2分50秒"], [{"w":30,"r":15,"n":4,"s":3,"g":60}, "615秒"]]
  });
  KTOOL("soujuu", {
    fields: [{ id: "bar", label: "棒の重さ (kg)", value: "2.5" }, { id: "a", label: "1.25kgの枚数", value: "2" }, { id: "b", label: "2.5kgの枚数", value: "2" }, { id: "c", label: "5kgの枚数", value: "0" }, { id: "d", label: "10kgの枚数", value: "0" }],
    run: function (v) {
      if (!ok(v.bar, 0, 30) || !int(v.a, 0, 20) || !int(v.b, 0, 20) || !int(v.c, 0, 20) || !int(v.d, 0, 20)) return "棒は0〜30kg、枚数は0〜20の整数で入れてください。";
      var t = v.bar + 1.25 * v.a + 2.5 * v.b + 5 * v.c + 10 * v.d;
      var odd = v.a % 2 || v.b % 2 || v.c % 2 || v.d % 2;
      return [["1本の総重量", t + "kg"], ["2本そろえたとき", (t * 2) + "kg"], ["左右の枚数", odd ? "奇数の枚数があります。左右が同じになるか確かめてください" : "左右に同じ枚数を分けられます"]];
    },
    tests: [[{"bar":2.5,"a":2,"b":2,"c":0,"d":0}, "10kg"], [{"bar":2.5,"a":2,"b":4,"c":2,"d":0}, "25kg"], [{"bar":9,"a":1,"b":0,"c":0,"d":2}, "奇数"]]
  });
  KTOOL("hosuu", {
    fields: [{ id: "n", label: "歩数 (歩)", value: "5000" }, { id: "d", label: "10歩で進んだ距離 (m)", value: "7" }],
    run: function (v) {
      if (!ok(v.n, 0, 200000) || !ok(v.d, 2, 20)) return "歩数は0〜200000、10歩の距離は2〜20mで入れてください。";
      var step = v.d / 10;
      return [["歩幅", r1(step * 100) + "cm"], ["距離", (Math.round(v.n * step / 10) / 100) + "km"]];
    },
    tests: [[{"n":5000,"d":7}, "3.5km"], [{"n":4000,"d":6.5}, "2.6km"], [{"n":10000,"d":8}, "8km"]]
  });
})();
