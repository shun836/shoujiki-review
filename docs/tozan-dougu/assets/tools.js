/* 式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function n1(x) { return String(Math.round(x * 10) / 10); }
  function clock(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ""); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; }
  function hm(m) { return Math.floor(m / 60) + "時" + p2(m % 60) + "分"; }

  KTOOL("kion", {
    fields: [{ id: "t", label: "ふもとの気温 (℃)", value: "15" }, { id: "h", label: "標高差 (m)", value: "1000" }],
    run: function (v) {
      if (!ok(v.t, -30, 45) || !ok(v.h, 0, 3000)) return "気温は-30〜45℃、標高差は0〜3000mで入れてください。";
      return [["高い所の目安", n1(v.t - 0.6 * v.h / 100) + "℃"], ["下がる分", n1(0.6 * v.h / 100) + "℃"]];
    },
    tests: [[{"t":15,"h":1000}, "高い所の目安 9℃"], [{"t":15,"h":500}, "高い所の目安 12℃"], [{"t":15,"h":300}, "高い所の目安 13.2℃"]]
  });

  KTOOL("kyori", {
    fields: [{ id: "cm", label: "地図の上の長さ (cm)", value: "6" }, { id: "s", label: "縮尺の分母 (例 25000)", value: "25000" }],
    run: function (v) {
      if (!ok(v.cm, 0.1, 500) || !ok(v.s, 500, 1000000)) return "長さは0.1cm以上、分母は500以上で入れてください。";
      var m = v.cm * v.s / 100;
      return [["実際の距離", n1(m) + "m"], ["km", String(Math.round(m / 10) / 100) + "km"]];
    },
    tests: [[{"cm":6,"s":25000}, "実際の距離 1500m"], [{"cm":4,"s":25000}, "実際の距離 1000m"], [{"cm":10,"s":50000}, "実際の距離 5000m"]]
  });

  KTOOL("koubai", {
    fields: [{ id: "h", label: "標高差 (m)", value: "100" }, { id: "d", label: "水平距離 (m)", value: "500" }],
    run: function (v) {
      if (!ok(v.h, 0, 3000) || !ok(v.d, 10, 100000)) return "標高差は0〜3000m、水平距離は10m以上で入れてください。";
      return [["勾配", n1(v.h / v.d * 100) + "%"], ["角度", n1(Math.atan(v.h / v.d) * 180 / Math.PI) + "度"]];
    },
    tests: [[{"h":100,"d":500}, "勾配 20%"], [{"h":100,"d":500}, "角度 11.3度"], [{"h":100,"d":1000}, "勾配 10%"]]
  });

  KTOOL("omosa", {
    fields: [{ id: "z", label: "ザック本体 (kg)", value: "1.0" }, { id: "g", label: "服と道具 (kg)", value: "2.4" }, { id: "f", label: "食べ物 (kg)", value: "0.6" }, { id: "w", label: "水 (L)", value: "1.5" }],
    run: function (v) {
      if (!ok(v.z, 0, 10) || !ok(v.g, 0, 50) || !ok(v.f, 0, 20) || !ok(v.w, 0, 20)) return "それぞれ0以上の数で入れてください。";
      return [["合計", n1(v.z + v.g + v.f + v.w) + "kg"], ["うち水", n1(v.w) + "kg"]];
    },
    tests: [[{"z":1.0,"g":2.4,"f":0.6,"w":1.5}, "合計 5.5kg"], [{"z":1.0,"g":2.4,"f":0.6,"w":2}, "合計 6kg"]]
  });

  KTOOL("gezan", {
    fields: [{ id: "s", label: "日の入りの時刻", type: "time", value: "17:30" }, { id: "y", label: "余裕の時間 (分)", value: "120" }, { id: "w", label: "歩く時間と休憩の合計 (分)", value: "300" }],
    run: function (v) {
      var s = clock(v.s);
      if (s === null || !ok(v.y, 0, 600) || !ok(v.w, 1, 1200) || s - v.y - v.w < 0) return "日の入りの時刻、余裕、歩く時間を入れてください。";
      return [["下山の限り", hm(s - v.y)], ["出発の限り", hm(s - v.y - v.w)]];
    },
    tests: [[{"s":"17:30","y":120,"w":300}, "出発の限り 10時30分"], [{"s":"17:30","y":120,"w":300}, "下山の限り 15時30分"], [{"s":"18:00","y":90,"w":240}, "出発の限り 12時30分"]]
  });
})();
