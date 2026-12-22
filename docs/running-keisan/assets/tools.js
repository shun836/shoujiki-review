/* 式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function ms(sec) { var s = Math.floor(sec + 0.5); return Math.floor(s / 60) + "分" + p2(s % 60) + "秒"; }
  function hms(sec) { var s = Math.floor(sec + 0.5); return s < 3600 ? ms(s) : Math.floor(s / 3600) + "時間" + p2(Math.floor(s % 3600 / 60)) + "分" + p2(s % 60) + "秒"; }
  function n1(x) { return String(Math.round(x * 10) / 10); }
  function clock(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ""); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; }
  function hm(min) { var m = Math.floor(min + 0.5) % 1440; return Math.floor(m / 60) + "時" + p2(m % 60) + "分"; }

  KTOOL("pace", {
    fields: [{ id: "km", label: "距離 (km)", value: "5" }, { id: "h", label: "時間 (時間)", value: "0" }, { id: "m", label: "時間 (分)", value: "30" }, { id: "s", label: "時間 (秒)", value: "0" }],
    run: function (v) {
      var t = v.h * 3600 + v.m * 60 + v.s;
      if (!ok(v.km, 0.1, 1000) || !ok(v.h, 0, 99) || !ok(v.m, 0, 999) || !ok(v.s, 0, 59) || !(t > 0)) return "距離は0.1km以上、時間は1秒以上で入れてください。";
      return [["1kmのペース", ms(t / v.km)], ["時速", n1(v.km / t * 3600) + "km/h"]];
    },
    tests: [[{"km":5,"h":0,"m":30,"s":0}, "1kmのペース 6分00秒"], [{"km":3,"h":0,"m":17,"s":24}, "1kmのペース 5分48秒"], [{"km":10,"h":0,"m":58,"s":20}, "時速 10.3km/h"], [{"km":42.195,"h":4,"m":0,"s":0}, "1kmのペース 5分41秒"]]
  });

  KTOOL("goal", {
    fields: [{ id: "m", label: "1kmのペース (分)", value: "6" }, { id: "s", label: "1kmのペース (秒)", value: "0" }],
    run: function (v) {
      if (!ok(v.m, 2, 30) || !ok(v.s, 0, 59)) return "分は2〜30、秒は0〜59で入れてください。";
      var p = v.m * 60 + v.s;
      return [["5km", hms(p * 5)], ["10km", hms(p * 10)], ["ハーフ", hms(p * 21.0975)], ["フル", hms(p * 42.195)]];
    },
    tests: [[{"m":6,"s":0}, "5km 30分00秒"], [{"m":5,"s":30}, "ハーフ 1時間56分02秒"], [{"m":5,"s":0}, "フル 3時間30分59秒"], [{"m":7,"s":0}, "10km 1時間10分00秒"]]
  });

  KTOOL("jisoku", {
    fields: [{ id: "v", label: "時速 (km/h)", value: "10" }],
    run: function (v) {
      if (!ok(v.v, 1, 40)) return "時速は1〜40で入れてください。";
      return [["1kmのペース", ms(3600 / v.v)], ["100mの時間", n1(360 / v.v) + "秒"]];
    },
    tests: [[{"v":10}, "1kmのペース 6分00秒"], [{"v":9}, "1kmのペース 6分40秒"], [{"v":15}, "100mの時間 24秒"]]
  });

  KTOOL("tsuuka", {
    fields: [{ id: "t", label: "スタート線を越える時刻", type: "time", value: "09:00" }, { id: "m", label: "1kmのペース (分)", value: "6" }, { id: "s", label: "1kmのペース (秒)", value: "0" }, { id: "km", label: "地点の距離 (km)", value: "10" }],
    run: function (v) {
      var t = clock(v.t);
      if (t === null || !ok(v.m, 2, 30) || !ok(v.s, 0, 59) || !ok(v.km, 0.1, 100)) return "時刻、ペース、距離を入れてください。";
      var run = (v.m * 60 + v.s) * v.km;
      return [["通過予定時刻", hm(t + run / 60)], ["線を越えてからの時間", hms(run)]];
    },
    tests: [[{"t":"09:00","m":6,"s":0,"km":10}, "通過予定時刻 10時00分"], [{"t":"09:00","m":7,"s":0,"km":15}, "通過予定時刻 10時45分"], [{"t":"09:05","m":5,"s":30,"km":5}, "通過予定時刻 9時33分"]]
  });

  KTOOL("kanmon", {
    fields: [{ id: "a", label: "スタート線を越える時刻", type: "time", value: "09:00" }, { id: "b", label: "関門の時刻", type: "time", value: "12:00" }, { id: "km", label: "関門までの距離 (km)", value: "20" }],
    run: function (v) {
      var a = clock(v.a), b = clock(v.b);
      if (a === null || b === null || b <= a || !ok(v.km, 0.1, 100)) return "関門の時刻は線を越える時刻より後、距離は0.1km以上で入れてください。";
      return [["使える時間", (b - a) + "分"], ["必要な1kmのペース", ms((b - a) * 60 / v.km)]];
    },
    tests: [[{"a":"09:00","b":"12:00","km":20}, "必要な1kmのペース 9分00秒"], [{"a":"09:10","b":"12:00","km":20}, "必要な1kmのペース 8分30秒"], [{"a":"09:15","b":"11:45","km":20}, "使える時間 150分"]]
  });

  KTOOL("hohaba", {
    fields: [{ id: "d", label: "測った区間の距離 (m)", value: "100" }, { id: "n", label: "その区間の歩数", value: "125" }, { id: "km", label: "見積もる距離 (km)", value: "5" }],
    run: function (v) {
      if (!ok(v.d, 5, 10000) || !ok(v.n, 5, 100000) || !ok(v.km, 0.1, 100)) return "区間は5m以上、歩数は5以上で入れてください。";
      var w = v.d / v.n;
      return [["歩幅", n1(w * 100) + "cm"], ["その距離の歩数", "約" + Math.floor(v.km * 1000 / w + 0.5) + "歩"]];
    },
    tests: [[{"d":100,"n":125,"km":5}, "歩幅 80cm"], [{"d":100,"n":125,"km":5}, "その距離の歩数 約6250歩"], [{"d":200,"n":200,"km":1}, "歩幅 100cm"]]
  });
})();
