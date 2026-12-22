(function () {
  "use strict";
  var whole = function (v) { return isFinite(v) && v >= 0 && v % 1 === 0; };

  KTOOL("donto", {
    fields: [{ id: "n", label: "定数 (1～20)", value: 6 }, { id: "a", label: "A党の得票数", value: 6000 },
      { id: "b", label: "B党の得票数", value: 4200 }, { id: "c", label: "C党の得票数", value: 1800 }],
    run: function (v) {
      var votes = [v.a, v.b, v.c], names = ["A党", "B党", "C党"];
      if (!(whole(v.n) && v.n >= 1 && v.n <= 20) || !votes.every(whole) || !(v.a + v.b + v.c > 0)) return "定数は1～20、得票数は0以上の整数を入れてください。";
      var seats = [0, 0, 0];
      for (var k = 0; k < v.n; k++) {
        var best = 0, tie = false;
        for (var i = 1; i < 3; i++) {
          var x = votes[i] * (seats[best] + 1), y = votes[best] * (seats[i] + 1);
          if (x > y) { best = i; tie = false; } else if (x === y) tie = true;
        }
        if (tie && k === v.n - 1) return "最後の1議席の商が同じになりました。実際はくじなどで決めます。";
        seats[best]++;
      }
      return seats.map(function (s, i) { return [names[i], s + "議席"]; });
    },
    tests: [[{ n: 6, a: 6000, b: 4200, c: 1800 }, "A党 3議席"], [{ n: 6, a: 6000, b: 4200, c: 1800 }, "C党 1議席"], [{ n: 1, a: 5, b: 5, c: 1 }, "くじ"]]
  });

  KTOOL("kakusa", {
    fields: [{ id: "p", label: "X区の有権者数", value: 460000 }, { id: "s", label: "X区の定数", value: 1 },
      { id: "q", label: "Y区の有権者数", value: 230000 }, { id: "t", label: "Y区の定数", value: 1 }],
    run: function (v) {
      if (!(v.p > 0 && v.q > 0 && v.s > 0 && v.t > 0)) return "0より大きい数を入れてください。";
      var x = v.p / v.s, y = v.q / v.t, r = Math.max(x, y) / Math.min(x, y);
      return [["X区の1議席あたり", Math.round(x) + "人"], ["Y区の1議席あたり", Math.round(y) + "人"], ["格差", "約" + Math.round(r * 100) / 100 + "倍"]];
    },
    tests: [[{ p: 460000, s: 1, q: 230000, t: 1 }, "約2倍"], [{ p: 1200000, s: 4, q: 150000, t: 1 }, "300000人"]]
  });

  KTOOL("shomei", {
    fields: [{ id: "n", label: "有権者数 (人)", value: 12000 }],
    run: function (v) {
      var n = v.n;
      if (!(whole(n) && n > 0)) return "1以上の整数を入れてください。";
      // 24倍にして整数で計算する (3分の1=8、6分の1=4、8分の1=3)
      var x = Math.min(n, 400000) * 8 + Math.max(Math.min(n, 800000) - 400000, 0) * 4 + Math.max(n - 800000, 0) * 3;
      return [["条例・監査", Math.ceil(n / 50) + "人以上"], ["解散・解職", Math.ceil(x / 24) + "人以上"]];
    },
    tests: [[{ n: 12000 }, "240人以上"], [{ n: 12000 }, "4000人以上"], [{ n: 600000 }, "166667人以上"], [{ n: 1000000 }, "225000人以上"]]
  });

  KTOOL("kawase", {
    fields: [{ id: "r", label: "1ドルは何円か", value: 150 }, { id: "y", label: "円の金額", value: 30000 }, { id: "d", label: "ドルの金額", value: 80 }],
    run: function (v) {
      if (!(v.r > 0 && v.y >= 0 && v.d >= 0)) return "レートは0より大きい数、金額は0以上の数を入れてください。";
      var f = function (x) { return Math.round(x * 100) / 100; };
      return [["円をドルに", f(v.y / v.r) + "ドル"], ["ドルを円に", f(v.d * v.r) + "円"], ["注意", "手数料は考えていません。"]];
    },
    tests: [[{ r: 150, y: 30000, d: 80 }, "200ドル"], [{ r: 150, y: 30000, d: 80 }, "12000円"]]
  });
})();
