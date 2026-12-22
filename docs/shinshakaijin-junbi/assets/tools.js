/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function num(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function int(x, lo, hi) { return num(x, lo, hi) && Math.floor(x) === x; }
  function yen(x) { return Math.round(x).toLocaleString("en-US") + "円"; }
  var WD = "日月火水木金土";
  KTOOL("maisuu", {
    fields: [{ id: "d", label: "週の出勤日数", value: "5" }, { id: "n", label: "洗う間隔 (日)", value: "7" }, { id: "s", label: "予備 (枚)", value: "1" }],
    run: function (v) {
      if (!int(v.d, 1, 7) || !int(v.n, 1, 14) || !int(v.s, 0, 5)) return "出勤は1〜7日、間隔は1〜14日、予備は0〜5枚の整数で入れてください。";
      var a = Math.ceil(v.d * v.n / 7);
      return [["間隔の間に着る枚数", a + "枚"], ["予備を足した枚数", (a + v.s) + "枚"]];
    },
    tests: [[{"d":5,"n":7,"s":1}, "6枚"], [{"d":5,"n":3,"s":1}, "4枚"], [{"d":6,"n":7,"s":1}, "7枚"]]
  });
  KTOOL("suit", {
    fields: [{ id: "h", label: "身長 (cm)", value: "170" }, { id: "w", label: "胴まわりの実寸 (cm)", value: "80" }],
    run: function (v) {
      if (!num(v.h, 162.5, 187.4) || !num(v.w, 70, 104)) return "この表で見られるのは身長163〜187cm、胴まわり70〜104cmです。範囲の外は店で採寸してもらってください。";
      var i = Math.min(4, Math.max(0, Math.round((v.h - 165) / 5)));
      var base = [["Y", 74], ["A", 78], ["AB", 84], ["BB", 92]];
      var list = base.map(function (b) { return [b[0], b[1] + 2 * i]; });
      list.sort(function (a, b) { return Math.abs(a[1] - v.w) - Math.abs(b[1] - v.w) || a[1] - b[1]; });
      var f = function (c) { return c[0] + (i + 4) + " (ウエスト" + c[1] + "cm)"; };
      return [["近い候補", f(list[0])], ["あわせて試す候補", f(list[1])]];
    },
    tests: [[{"h":170,"w":80}, "A5"], [{"h":170,"w":76}, "Y5"], [{"h":175,"w":89}, "AB6"]]
  });
  KTOOL("teiki", {
    fields: [{ id: "f", label: "片道の運賃 (円)", value: "200" }, { id: "d", label: "月の出勤日数", value: "20" }, { id: "p1", label: "1か月定期 (円・任意で0)", value: "8000" }, { id: "p3", label: "3か月定期 (円・任意で0)", value: "21000" }, { id: "p6", label: "6か月定期 (円・任意で0)", value: "39000" }],
    run: function (v) {
      if (!num(v.f, 1, 100000) || !int(v.d, 1, 31) || !num(v.p1, 0, 1000000) || !num(v.p3, 0, 3000000) || !num(v.p6, 0, 6000000)) return "運賃と日数、定期の金額を0以上の数で入れてください。";
      var out = [["都度払いの1か月", yen(v.f * 2 * v.d)]], best = ["都度払い", v.f * 2 * v.d];
      [[v.p1, 1], [v.p3, 3], [v.p6, 6]].forEach(function (x) {
        if (x[0] > 0) {
          var m = x[0] / x[1];
          out.push([x[1] + "か月定期の1か月あたり", yen(m)]);
          if (m < best[1]) best = [x[1] + "か月定期", m];
        }
      });
      out.push(["1か月あたりが一番少ない", best[0]]);
      return out;
    },
    tests: [[{"f":200,"d":20,"p1":8000,"p3":21000,"p6":39000}, "6か月定期"], [{"f":200,"d":10,"p1":8000,"p3":21000,"p6":39000}, "都度払い"], [{"f":300,"d":20,"p1":11000,"p3":0,"p6":0}, "1か月定期"]]
  });
  KTOOL("gyakusan", {
    fields: [{ id: "d", label: "入社日", type: "date", value: "2027-04-01" }],
    run: function (v) {
      var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v.d || "");
      if (!m) return "入社日を選んでください。";
      var base = Date.UTC(+m[1], +m[2] - 1, +m[3]);
      return [[30, "直しを頼み終える"], [21, "靴を慣らし始める"], [14, "シャツを一度洗う"], [7, "書類を点検する"], [1, "一式を並べる"]].map(function (x) {
        var t = new Date(base - x[0] * 86400000);
        return [x[0] + "日前 " + x[1], t.getUTCFullYear() + "年" + (t.getUTCMonth() + 1) + "月" + t.getUTCDate() + "日(" + WD[t.getUTCDay()] + ")"];
      });
    },
    tests: [[{"d":"2027-04-01"}, "2027年3月2日(火)"], [{"d":"2027-04-01"}, "2027年3月25日(木)"], [{"d":"2028-03-01"}, "2028年1月31日(月)"]]
  });
  KTOOL("belt", {
    fields: [{ id: "w", label: "ズボンの上の胴まわり (cm)", value: "80" }, { id: "n", label: "穴の数 (奇数)", value: "5" }, { id: "g", label: "穴の間隔 (cm)", value: "2.5" }],
    run: function (v) {
      if (!num(v.w, 50, 150) || !int(v.n, 3, 11) || v.n % 2 !== 1 || !num(v.g, 1, 5)) return "胴まわりは50〜150cm、穴は3〜11の奇数、間隔は1〜5cmで入れてください。";
      var a = (v.n - 1) / 2 * v.g;
      return [["留め金から中央の穴まで", v.w + "cm"], ["締められる範囲", (v.w - a) + "〜" + (v.w + a) + "cm"]];
    },
    tests: [[{"w":80,"n":5,"g":2.5}, "75〜85cm"], [{"w":72,"n":7,"g":2.5}, "64.5〜79.5cm"]]
  });
})();
