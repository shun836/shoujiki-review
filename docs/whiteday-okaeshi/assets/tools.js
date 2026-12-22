/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function int(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi && Math.floor(x) === x; }
  var NG = "入力を確かめてください(人数や数は0以上の整数)。";
  var WD = "日月火水木金土";
  function parse(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3])) : null; }
  function jd(d) { return d.getUTCMonth() + 1 + "月" + d.getUTCDate() + "日(" + WD[d.getUTCDay()] + ")"; }
  function add(d, n) { return new Date(d.getTime() + n * 86400000); }
  KTOOL("hako", {
    fields: [
      { id: "n", label: "渡す人数", value: 12 },
      { id: "k", label: "1人に渡す個数", value: 1 },
      { id: "y", label: "予備の個数", value: 2 },
      { id: "b", label: "1箱の入り数", value: 10 }
    ],
    run: function (v) {
      if (!int(v.n, 1, 1000) || !int(v.k, 1, 50) || !int(v.y, 0, 500) || !int(v.b, 1, 500)) return NG;
      var need = v.n * v.k + v.y, box = Math.ceil(need / v.b);
      return "必要な数は" + need + "個、箱は" + box + "箱で、" + (box * v.b - need) + "個余ります。";
    },
    tests: [
      [{ "n": 12, "k": 1, "y": 2, "b": 10 }, "必要な数は14個、箱は2箱で、6個余ります。"],
      [{ "n": 30, "k": 1, "y": 3, "b": 16 }, "箱は3箱"],
      [{ "n": 8, "k": 3, "y": 0, "b": 24 }, "箱は1箱で、0個余ります。"]
    ]
  });
  KTOOL("yosan", {
    fields: [
      { id: "a", label: "組1の人数", value: 10 },
      { id: "p", label: "組1の1人分 (円)", value: 300 },
      { id: "b", label: "組2の人数", value: 3 },
      { id: "q", label: "組2の1人分 (円)", value: 800 },
      { id: "o", label: "送料・包み代 (円)", value: 500 }
    ],
    run: function (v) {
      if (!int(v.a, 0, 1000) || !int(v.p, 0, 1000000) || !int(v.b, 0, 1000) || !int(v.q, 0, 1000000) || !int(v.o, 0, 1000000)) return NG;
      var x = v.a * v.p, y = v.b * v.q;
      return "小計は" + x + "円と" + y + "円、送料・包み代を足した合計は" + (x + y + v.o) + "円です。";
    },
    tests: [
      [{ "a": 10, "p": 300, "b": 3, "q": 800, "o": 500 }, "小計は3000円と2400円、送料・包み代を足した合計は5900円です。"],
      [{ "a": 4, "p": 500, "b": 2, "q": 1500, "o": 0 }, "合計は5000円"],
      [{ "a": 0, "p": 0, "b": 1, "q": 1000, "o": 200 }, "合計は1200円"]
    ]
  });
  KTOOL("cookie", {
    fields: [
      { id: "n", label: "人数", value: 8 },
      { id: "k", label: "1人の枚数", value: 4 },
      { id: "y", label: "予備の枚数", value: 6 },
      { id: "t", label: "天板1回に並ぶ枚数", value: 20 }
    ],
    run: function (v) {
      if (!int(v.n, 1, 500) || !int(v.k, 1, 100) || !int(v.y, 0, 500) || !int(v.t, 1, 200)) return NG;
      var all = v.n * v.k + v.y;
      return "焼く枚数は" + all + "枚、天板" + v.t + "枚なら" + Math.ceil(all / v.t) + "回です。";
    },
    tests: [
      [{ "n": 8, "k": 4, "y": 6, "t": 20 }, "焼く枚数は38枚、天板20枚なら2回です。"],
      [{ "n": 4, "k": 4, "y": 6, "t": 20 }, "焼く枚数は22枚、天板20枚なら2回"],
      [{ "n": 12, "k": 4, "y": 6, "t": 20 }, "焼く枚数は54枚、天板20枚なら3回"]
    ]
  });
  KTOOL("candy", {
    fields: [
      { id: "n", label: "人数", value: 12 },
      { id: "g", label: "1人分の重さ (g)", value: 30 },
      { id: "f", label: "1袋の内容量 (g)", value: 200 }
    ],
    run: function (v) {
      if (!int(v.n, 1, 1000) || !int(v.g, 1, 1000) || !int(v.f, 10, 10000)) return NG;
      var all = v.n * v.g;
      return "必要な重さは" + all + "g、" + v.f + "gの袋は" + Math.ceil(all / v.f) + "袋です。";
    },
    tests: [
      [{ "n": 12, "g": 30, "f": 200 }, "必要な重さは360g、200gの袋は2袋です。"],
      [{ "n": 6, "g": 30, "f": 200 }, "180g、200gの袋は1袋"],
      [{ "n": 20, "g": 30, "f": 200 }, "600g、200gの袋は3袋"]
    ]
  });
  KTOOL("himochi", {
    fields: [
      { id: "g", label: "渡す日", type: "date", value: "2027-03-12" },
      { id: "k", label: "期限の日", type: "date", value: "2027-04-10" }
    ],
    run: function (v) {
      var a = parse(v.g), b = parse(v.k);
      if (!a || !b) return "日付を2つ入れてください。";
      var n = Math.round((b - a) / 86400000);
      return n < 0 ? "期限が渡す日より前です。別の品にします。" : "渡してから期限の日まで" + n + "日です。";
    },
    tests: [
      [{ "g": "2027-03-12", "k": "2027-03-20" }, "渡してから期限の日まで8日です。"],
      [{ "g": "2027-03-12", "k": "2027-04-10" }, "期限の日まで29日"],
      [{ "g": "2027-03-12", "k": "2027-03-01" }, "別の品にします"]
    ]
  });
  KTOOL("gyakusan", {
    fields: [
      { id: "d", label: "渡す日 (送るなら届けたい日)", type: "date", value: "2027-03-12" },
      { id: "h", label: "配達にかかる日数 (手渡しは0)", value: 0 }
    ],
    run: function (v) {
      var d = parse(v.d);
      if (!d || !int(v.h, 0, 30)) return "日付と0〜30の日数を入れてください。";
      var z = add(d, -v.h);
      return "人数と予算は" + jd(add(z, -14)) + "、品の手配は" + jd(add(z, -7)) + "、包むのは" + jd(add(z, -1)) + "、" + (v.h ? "発送は" : "渡すのは") + jd(z) + "が目安です。";
    },
    tests: [
      [{ "d": "2027-03-12", "h": 0 }, "人数と予算は2月26日(金)、品の手配は3月5日(金)、包むのは3月11日(木)、渡すのは3月12日(金)が目安です。"],
      [{ "d": "2027-03-14", "h": 2 }, "発送は3月12日(金)"],
      [{ "d": "2027-03-15", "h": 0 }, "品の手配は3月8日(月)"]
    ]
  });
})();
