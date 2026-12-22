/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  var SHAKU = 1.25 * 1000 / 33;   // 鯨尺の1尺 (cm) = 曲尺(10/33m)の1.25倍
  function r1(x) { return (Math.floor(x * 10 + 0.5) / 10).toFixed(1); }
  function ri(x) { return Math.floor(x + 0.5); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function day(s, n) {
    var d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n);
    return d.getUTCFullYear() + "年" + (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日(" + "日月火水木金土".charAt(d.getUTCDay()) + ")";
  }
  KTOOL("shaku", {
    fields: [{ id: "s", label: "尺 (鯨尺)", value: "1" }, { id: "u", label: "寸", value: "7" }, { id: "b", label: "分", value: "0" }],
    run: function (v) {
      if (!ok(v.s, 0, 10) || !ok(v.u, 0, 99) || !ok(v.b, 0, 99)) return "尺は0〜10、寸と分は0〜99で入れてください。";
      return [["cmに直すと", "約" + r1((v.s + v.u / 10 + v.b / 100) * SHAKU) + "cm"]];
    },
    tests: [[{"s":1,"u":7,"b":0}, "64.4cm"], [{"s":4,"u":0,"b":0}, "151.5cm"], [{"s":0,"u":1,"b":0}, "3.8cm"]]
  });
  KTOOL("mejun", {
    fields: [{ id: "h", label: "身長 (cm)", value: "158" }, { id: "p", label: "ヒップ (cm)", value: "90" }, { id: "k", label: "丈の合わせ方", type: "select", options: [["ohashori", "おはしょりを作る"], ["tsuitake", "おはしょりを作らない(対丈)"]] }],
    run: function (v) {
      if (!ok(v.h, 80, 200) || !ok(v.p, 50, 150)) return "身長は80〜200cm、ヒップは50〜150cmで入れてください。";
      var m = v.k === "tsuitake" ? v.h - 30 : v.h;
      return [["身丈の基準", "約" + ri(m) + "cm"], ["前幅の目安", "約" + ri(v.p / 4) + "cm"], ["後ろ幅の目安", "約" + ri(v.p / 4 + 6) + "cm"]];
    },
    tests: [[{"h":158,"p":90,"k":"ohashori"}, "158cm"], [{"h":170,"p":90,"k":"tsuitake"}, "140cm"], [{"h":158,"p":100,"k":"ohashori"}, "31cm"]]
  });
  var HAKAMA = [["S", 87, 143, 152], ["M", 91, 150, 159], ["L", 95, 157, 166], ["LL", 99, 164, 173]];
  KTOOL("hakama", {
    fields: [{ id: "h", label: "身長 (cm)", value: "158" }],
    run: function (v) {
      if (!ok(v.h, 100, 200)) return "身長は100〜200cmで入れてください。";
      var a = HAKAMA.filter(function (x) { return v.h >= x[2] && v.h <= x[3]; });
      if (!a.length) return "この例の表の身長(143〜173cm)の外です。店の表と実際の寸法で確かめてください。";
      return [["この例で当てはまる区分", a.map(function (x) { return x[0] + " (袴下丈約" + x[1] + "cm)"; }).join(" と ")]];
    },
    tests: [[{"h":147}, "S (袴下丈約87cm)"], [{"h":158}, "M (袴下丈約91cm) と L"], [{"h":180}, "外です"]]
  });
  KTOOL("gyakusan", {
    fields: [{ id: "d", label: "行事の日", type: "date", value: "2027-01-11" }],
    run: function (v) {
      if (!v.d) return "行事の日を入れてください。";
      return [["2週間前 (寸法と予約の確認)", day(v.d, -14)], ["1週間前 (小物と足元)", day(v.d, -7)], ["3日前 (持ち物)", day(v.d, -3)], ["前日 (袋にまとめる)", day(v.d, -1)]];
    },
    tests: [[{"d":"2027-01-11"}, "2026年12月28日(月)"], [{"d":"2027-01-11"}, "2027年1月10日(日)"], [{"d":"2027-03-20"}, "2027年3月13日(土)"]]
  });
  KTOOL("hikaku", {
    fields: [{ id: "r", label: "借りる料金 1回分 (円)", value: "30000" }, { id: "n", label: "着る回数", value: "3" }, { id: "b", label: "買う金額 (小物こみ・円)", value: "60000" }, { id: "c", label: "手入れの費用 1回分 (円)", value: "5000" }],
    run: function (v) {
      if (!ok(v.r, 0, 10000000) || !ok(v.n, 1, 100) || !ok(v.b, 0, 10000000) || !ok(v.c, 0, 1000000)) return "金額は0以上、回数は1〜100で入れてください。";
      var x = v.r * v.n, y = v.b + v.c * v.n;
      return [["借りる総額", x + "円"], ["買う総額", y + "円"], ["差", x === y ? "同じ" : (x < y ? "借りる方が" : "買う方が") + Math.abs(x - y) + "円少ない"]];
    },
    tests: [[{"r":30000,"n":3,"b":60000,"c":5000}, "90000円"], [{"r":30000,"n":1,"b":60000,"c":5000}, "借りる方が35000円少ない"], [{"r":20000,"n":5,"b":60000,"c":2000}, "買う方が30000円少ない"]]
  });
})();
