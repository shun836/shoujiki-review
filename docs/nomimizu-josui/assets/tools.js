/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function r1(x) { var y = Math.floor(x * 10 + 0.5) / 10; return (y === 0 ? 0 : y).toFixed(1); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  KTOOL("koudo", {
    fields: [{ id: "u", label: "数字の単位", type: "select", options: [["l", "1Lあたり (mg/L)"], ["ml", "100mLあたり (mg)"]] }, { id: "ca", label: "カルシウム", value: "20" }, { id: "mg", label: "マグネシウム", value: "5" }],
    run: function (v) {
      var k = v.u === "ml" ? 10 : 1;
      if (!ok(v.ca, 0, 1000) || !ok(v.mg, 0, 1000)) return "カルシウムとマグネシウムは0以上の数字で入れてください。";
      return [["硬度の目安", "約" + r1((v.ca * 2.5 + v.mg * 4.1) * k) + "mg/L"]];
    },
    tests: [[{"u":"l","ca":20,"mg":5}, "約70.5mg/L"], [{"u":"ml","ca":2,"mg":0.5}, "約70.5mg/L"], [{"u":"l","ca":0,"mg":10}, "約41.0mg/L"]]
  });
  KTOOL("hako", {
    fields: [{ id: "s", label: "ボトルの大きさ", type: "select", options: [["2", "2L (1箱6本)"], ["0.5", "500mL (1箱24本)"]] }, { id: "n", label: "そろえたい本数", value: "12" }],
    run: function (v) {
      if (!ok(v.n, 1, 1000) || v.n !== Math.floor(v.n)) return "本数は1〜1000の整数で入れてください。";
      var size = Number(v.s), per = size === 2 ? 6 : 24;
      return [["箱の数", Math.ceil(v.n / per) + "箱"], ["中身の量", r1(v.n * size) + "L"], ["水だけの重さの目安", "約" + r1(v.n * size) + "kg"]];
    },
    tests: [[{"s":"2","n":12}, "箱の数 2箱"], [{"s":"0.5","n":24}, "約12.0kg"], [{"s":"2","n":7}, "14.0L"]]
  });
  KTOOL("nichisuu", {
    fields: [{ id: "s", label: "ボトルの大きさ", type: "select", options: [["2", "2L"], ["0.5", "500mL"]] }, { id: "n", label: "持っている本数", value: "12" }, { id: "d", label: "1日に使う量 (L)", value: "4" }],
    run: function (v) {
      if (!ok(v.n, 1, 1000) || !ok(v.d, 0.1, 100)) return "本数は1以上、1日の量は0.1〜100Lで入れてください。";
      var total = v.n * Number(v.s);
      return [["持っている量", r1(total) + "L"], ["日数の目安", "約" + r1(total / v.d) + "日分"]];
    },
    tests: [[{"s":"2","n":12,"d":4}, "約6.0日分"], [{"s":"0.5","n":24,"d":2}, "約6.0日分"], [{"s":"2","n":6,"d":5}, "約2.4日分"]]
  });
  KTOOL("koukan", {
    fields: [{ id: "t", label: "総ろ過水量 (L)", value: "600" }, { id: "d", label: "1日の浄水の量 (L)", value: "10" }, { id: "m", label: "表示の交換の月数", value: "2" }],
    run: function (v) {
      if (!ok(v.t, 1, 100000) || !ok(v.d, 0.1, 500) || !ok(v.m, 1, 36)) return "総ろ過水量は1L以上、1日の量は0.1L以上、月数は1〜36で入れてください。";
      var calc = Math.floor(v.t / v.d), mon = v.m * 30;
      return [["量から出した日数", calc + "日"], ["表示の月数を30日で数えた日数", mon + "日"], ["交換の目安(早い方)", Math.min(calc, mon) + "日"]];
    },
    tests: [[{"t":600,"d":10,"m":2}, "(早い方) 60日"], [{"t":900,"d":5,"m":3}, "(早い方) 90日"], [{"t":200,"d":4,"m":3}, "(早い方) 50日"]]
  });
  KTOOL("gas", {
    fields: [{ id: "c", label: "シリンダー1本で作れる量 (L)", value: "60" }, { id: "d", label: "1日に作る量 (L)", value: "1" }, { id: "p", label: "ガス代 (円・調べた金額)", value: "" }],
    run: function (v) {
      if (!ok(v.c, 1, 1000) || !ok(v.d, 0.1, 100)) return "作れる量は1L以上、1日の量は0.1L以上で入れてください。";
      var out = [["使い切るまでの日数", "約" + r1(v.c / v.d) + "日"]];
      if (ok(v.p, 0, 100000)) out.push(["1Lあたりのガス代", r1(v.p / v.c) + "円"]);
      return out;
    },
    tests: [[{"c":60,"d":1,"p":1200}, "20.0円"], [{"c":60,"d":0.5,"p":900}, "約120.0日"], [{"c":60,"d":2,"p":0}, "約30.0日"]]
  });
  KTOOL("hikaku", {
    fields: [{ id: "cart", label: "浄水カートリッジ1個の代金 (円)", value: "" }, { id: "tl", label: "そのカートリッジの総ろ過水量 (L)", value: "600" }, { id: "body", label: "浄水器の本体代 (円)", value: "" }, { id: "mon", label: "本体を使う月数", value: "60" }, { id: "use", label: "月に使う水の量 (L)", value: "90" }, { id: "box", label: "ペットボトル1箱の代金 (円)", value: "" }, { id: "bl", label: "1箱の中身 (L)", value: "12" }, { id: "sv", label: "サーバーの月の費用の合計 (円)", value: "" }, { id: "sl", label: "サーバーで月に使う量 (L)", value: "25" }],
    run: function (v) {
      var out = [];
      if (ok(v.cart, 0, 1000000) && ok(v.body, 0, 1000000) && ok(v.tl, 1, 100000) && ok(v.mon, 1, 600) && ok(v.use, 1, 10000)) out.push(["浄水器の1Lあたり", r1(v.cart / v.tl + v.body / (v.mon * v.use)) + "円"]);
      if (ok(v.box, 0, 1000000) && ok(v.bl, 0.1, 1000)) out.push(["ペットボトルの1Lあたり", r1(v.box / v.bl) + "円"]);
      if (ok(v.sv, 0, 1000000) && ok(v.sl, 1, 10000)) out.push(["サーバーの1Lあたり", r1(v.sv / v.sl) + "円"]);
      return out.length ? out : "調べた金額を、比べたい方法の欄に入れてください。";
    },
    tests: [[{"cart":3000,"tl":600,"body":5400,"mon":60,"use":90}, "浄水器の1Lあたり 6.0円"], [{"box":600,"bl":12}, "ペットボトルの1Lあたり 50.0円"], [{"sv":4000,"sl":25}, "サーバーの1Lあたり 160.0円"]]
  });
})();
