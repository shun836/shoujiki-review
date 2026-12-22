/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r0(x) { return Math.floor(x + 0.5); }
  KTOOL("denki", {
    fields: [{ id: "w", label: "消費電力 (W)", value: "1200" }, { id: "m", label: "1回に使う時間 (分)", value: "8" }, { id: "n", label: "1日の回数", value: "3" }, { id: "d", label: "日数", value: "30" }, { id: "p", label: "単価 (円/kWh)", value: "31" }],
    run: function (v) {
      if (!ok(v.w, 1, 3000) || !ok(v.m, 0, 120) || !ok(v.n, 0, 50) || !ok(v.d, 1, 366) || !ok(v.p, 0, 100)) return "消費電力は1〜3000W、時間は0〜120分の範囲で入れてください。";
      var kwh = v.w / 1000 * v.m * v.n * v.d / 60;
      return [["使う電気の量", (Math.floor(kwh * 100 + 0.5) / 100) + "kWh"], ["電気代の目安", "約" + r0(kwh * v.p) + "円"]];
    },
    tests: [[{"w":1200,"m":8,"n":3,"d":30,"p":31}, "約446円"], [{"w":1200,"m":10,"n":1,"d":30,"p":31}, "約186円"], [{"w":850,"m":5,"n":2,"d":30,"p":31}, "約132円"]]
  });
  KTOOL("nenkan", {
    fields: [{ id: "w", label: "交換の間隔 (週)", value: "2" }, { id: "n", label: "使う人数", value: "1" }],
    run: function (v) {
      if (!ok(v.w, 1, 104) || !ok(v.n, 1, 20)) return "間隔は1〜104週、人数は1〜20人で入れてください。";
      return [["1年に使う数の目安", Math.ceil(52 / v.w * v.n) + "個・本"]];
    },
    tests: [[{"w":2,"n":1}, "26個・本"], [{"w":4,"n":4}, "52個・本"], [{"w":6,"n":1}, "9個・本"]]
  });
  KTOOL("kagami", {
    fields: [{ id: "h", label: "身長 (cm)", value: "160" }, { id: "e", label: "目の高さ (cm)", value: "150" }],
    run: function (v) {
      if (!ok(v.h, 80, 220) || !ok(v.e, 60, v.h)) return "身長は80〜220cm、目の高さは身長より低い数字を入れてください。";
      return [["鏡の高さ (計算上)", (v.h / 2) + "cm以上"], ["下の端の高さ", (v.e / 2) + "cm"], ["上の端の高さ", ((v.h + v.e) / 2) + "cm"]];
    },
    tests: [[{"h":160,"e":150}, "80cm以上"], [{"h":160,"e":150}, "155cm"], [{"h":170,"e":158}, "79cm"]]
  });
  KTOOL("kowake", {
    fields: [{ id: "ml", label: "1回に使う量 (mL)", value: "3" }, { id: "n", label: "1日の回数", value: "2" }, { id: "d", label: "日数", value: "3" }],
    run: function (v) {
      if (!ok(v.ml, 0.1, 100) || !ok(v.n, 1, 20) || !ok(v.d, 1, 60)) return "量は0.1〜100mL、回数は1〜20回、日数は1〜60日で入れてください。";
      var need = Math.ceil(v.ml * v.n * v.d * 10 - 1e-7) / 10, size = need <= 30 ? "30mL" : need <= 50 ? "50mL" : need <= 90 ? "90mL" : need <= 100 ? "100mL" : "100mLを超えます。2本に分けます";
      return [["必要な量", need + "mL"], ["容器の目安", size]];
    },
    tests: [[{"ml":3,"n":2,"d":3}, "18mL"], [{"ml":10,"n":1,"d":4}, "50mL"], [{"ml":10,"n":2,"d":7}, "2本"]]
  });
  KTOOL("nannichi", {
    fields: [{ id: "c", label: "内容量 (mL)", value: "400" }, { id: "ml", label: "1回に使う量 (mL)", value: "10" }, { id: "n", label: "1日の回数", value: "1" }],
    run: function (v) {
      if (!ok(v.c, 1, 10000) || !ok(v.ml, 0.1, 100) || !ok(v.n, 0.1, 20)) return "内容量は1〜10000mL、1回の量は0.1〜100mLで入れてください。";
      return [["持つ日数の目安", "約" + Math.floor(v.c / (v.ml * v.n) + 1e-9) + "日"]];
    },
    tests: [[{"c":400,"ml":10,"n":1}, "約40日"], [{"c":340,"ml":15,"n":1}, "約22日"], [{"c":800,"ml":10,"n":2}, "約40日"]]
  });
  KTOOL("spray", {
    fields: [{ id: "ml", label: "1個の内容量 (mL)", value: "420" }, { id: "n", label: "本数", value: "3" }],
    run: function (v) {
      if (!ok(v.ml, 1, 2000) || !ok(v.n, 1, 30)) return "内容量は1〜2000mL、本数は1〜30本で入れてください。";
      var sum = v.ml * v.n, s = v.ml > 500 ? "1個の上限0.5Lを超えます" : sum > 2000 ? "合計の上限2Lを超えます" : "案内の上限の範囲内です";
      return [["合計", (sum / 1000) + "L"], ["判定 (化粧品類の場合)", s]];
    },
    tests: [[{"ml":420,"n":3}, "範囲内"], [{"ml":500,"n":5}, "合計の上限"], [{"ml":600,"n":1}, "1個の上限"]]
  });
})();
