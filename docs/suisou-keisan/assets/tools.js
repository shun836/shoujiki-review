/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  var SAND = 1.5;
  function num(x, d) { var p = Math.pow(10, d === undefined ? 1 : d); return String(Math.round(x * p) / p); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }

  KTOOL("omosa", {
    fields: [{ id: "w", label: "内側の幅 (cm)", value: "59" }, { id: "d", label: "内側の奥行 (cm)", value: "29" }, { id: "h", label: "水の深さ (cm)", value: "31" },
      { id: "s", label: "底砂の厚さ (cm)", value: "3" }, { id: "o", label: "水槽本体・台・器具の重さ (kg。分からなければ0)", value: "0" }],
    run: function (v) {
      if (!ok(v.w, 1, 500) || !ok(v.d, 1, 500) || !ok(v.h, 1, 300) || !ok(v.s, 0, 100) || !ok(v.o, 0, 2000) || v.s > v.h) return "寸法は正の数で、底砂は水の深さ以下にしてください。";
      var full = v.w * v.d * v.h / 1000, sand = v.w * v.d * v.s / 1000, total = full + sand * SAND + v.o;
      return [["水の量の目安", num(full - sand) + "L"], ["底砂", num(sand) + "L (約" + num(sand * SAND) + "kg)"], ["重さの見積もり", "約" + num(total) + "kg"],
        ["底面積1m²あたりに直すと", "約" + num(total / (v.w * v.d / 10000), 0) + "kg"]];
    },
    tests: [[{"w":59,"d":29,"h":31,"s":3,"o":0}, "水の量の目安 47.9L"], [{"w":59,"d":29,"h":31,"s":3,"o":0}, "重さの見積もり 約60.7kg"], [{"w":30,"d":20,"h":20,"s":0,"o":5}, "重さの見積もり 約17kg"]]
  });

  KTOOL("sokozuna", {
    fields: [{ id: "w", label: "内側の幅 (cm)", value: "59" }, { id: "d", label: "内側の奥行 (cm)", value: "29" }, { id: "s", label: "敷く厚さ (cm)", value: "3" }],
    run: function (v) {
      if (!ok(v.w, 1, 500) || !ok(v.d, 1, 500) || !ok(v.s, 0, 100)) return "寸法は正の数で入れてください。";
      var L = v.w * v.d * v.s / 1000;
      return [["底砂の量", num(L) + "L"], ["重さの仮の値", "約" + num(L * SAND) + "kg"]];
    },
    tests: [[{"w":59,"d":29,"s":3}, "底砂の量 5.1L"], [{"w":90,"d":45,"s":4}, "底砂の量 16.2L"], [{"w":90,"d":45,"s":4}, "重さの仮の値 約24.3kg"]]
  });

  KTOOL("denki", {
    fields: [{ id: "p", label: "器具の消費電力 (W)", value: "150" }, { id: "h", label: "1日に電気が入る時間", value: "24" }, { id: "days", label: "日数", value: "30" },
      { id: "t", label: "電力量の単価 (円/kWh)", value: "31" }],
    run: function (v) {
      if (!ok(v.p, 0, 5000) || !ok(v.h, 0, 24) || !ok(v.days, 0, 366) || !ok(v.t, 0, 200)) return "時間は0〜24、ほかは0以上の数で入れてください。";
      var kwh = v.p * v.h * v.days / 1000;
      return [["使う電力量", num(kwh, 2) + "kWh"], ["電気代の目安", "約" + Math.round(kwh * v.t) + "円"]];
    },
    tests: [[{"p":150,"h":24,"days":30,"t":31}, "電気代の目安 約3348円"], [{"p":10,"h":8,"days":30,"t":31}, "使う電力量 2.4kWh"], [{"p":10,"h":8,"days":30,"t":31}, "電気代の目安 約74円"]]
  });

  KTOOL("kansui", {
    fields: [{ id: "L", label: "水槽の水の量 (L)", value: "48" }, { id: "r", label: "1回に換える割合 (%)", value: "33.3" }, { id: "c", label: "くり返す回数", value: "1" }],
    run: function (v) {
      if (!ok(v.L, 0.1, 5000) || !ok(v.r, 0, 100) || !ok(v.c, 1, 100) || v.c !== Math.floor(v.c)) return "水の量は正の数、割合は0〜100、回数は1以上の整数にしてください。";
      var left = Math.pow(1 - v.r / 100, v.c);
      return [["1回に換える量", num(v.L * v.r / 100) + "L"], ["残る元の水の割合", num(left * 100) + "%"], ["入れ替わった割合", num(100 - left * 100) + "%"]];
    },
    tests: [[{"L":60,"r":25,"c":1}, "1回に換える量 15L"], [{"L":60,"r":50,"c":2}, "残る元の水の割合 25%"], [{"L":48,"r":20,"c":3}, "入れ替わった割合 48.8%"]]
  });

  KTOOL("enchu", {
    fields: [{ id: "dia", label: "内側の直径 (cm)", value: "30" }, { id: "h", label: "水の深さ (cm)", value: "20" }],
    run: function (v) {
      if (!ok(v.dia, 1, 500) || !ok(v.h, 0, 300)) return "寸法は正の数で入れてください。";
      var L = Math.PI * Math.pow(v.dia / 2, 2) * v.h / 1000;
      return [["水の量", num(L) + "L"], ["水の重さ", "約" + num(L) + "kg"]];
    },
    tests: [[{"dia":30,"h":20}, "水の量 14.1L"], [{"dia":50,"h":20}, "水の量 39.3L"]]
  });

  KTOOL("filter", {
    fields: [{ id: "f", label: "フィルターの流量 (L/時)", value: "300" }, { id: "L", label: "水槽の水の量 (L)", value: "50" }],
    run: function (v) {
      if (!ok(v.f, 1, 100000) || !ok(v.L, 0.1, 5000)) return "流量と水の量は正の数で入れてください。";
      return [["1時間あたりの回転数", num(v.f / v.L) + "回"], ["水槽1杯分が通る時間", num(v.L / v.f * 60) + "分"]];
    },
    tests: [[{"f":300,"L":50}, "1時間あたりの回転数 6回"], [{"f":440,"L":57}, "1時間あたりの回転数 7.7回"], [{"f":300,"L":50}, "水槽1杯分が通る時間 10分"]]
  });
})();
