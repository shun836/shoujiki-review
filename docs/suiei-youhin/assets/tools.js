/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-9) / p); }
  function mmss(s) { s = Math.round(s); var m = Math.floor(s / 60), t = s % 60; return m + "分" + (t < 10 ? "0" : "") + t + "秒"; }
  var NG = "数字を入れてください。";
  KTOOL("pool", {
    fields: [
      { id: "s", label: "形", type: "select", options: [["round", "丸型"], ["box", "四角型"]], value: "round" },
      { id: "a", label: "直径 または 縦 (cm)", value: 120 },
      { id: "b", label: "横 (cm・四角型のみ)", value: 100 },
      { id: "h", label: "水の深さ (cm)", value: 20 },
      { id: "q", label: "蛇口の流量 (L/分)", value: 12 }
    ],
    run: function (v) {
      if (!ok(v.a, 30, 1000) || !ok(v.h, 1, 150) || !ok(v.q, 1, 60) || (v.s === "box" && !ok(v.b, 30, 1000))) return NG;
      var area = v.s === "box" ? v.a * v.b : Math.PI * v.a * v.a / 4;
      var l = area * v.h / 1000;
      return "水量は約" + r(l, 0) + "L、重さは約" + r(l, 0) + "kg。給水は約" + r(l / v.q, 0) + "分です(目安)。";
    },
    tests: [
      [{ "s": "round", "a": 120, "b": 100, "h": 20, "q": 12 }, "水量は約226L、重さは約226kg。給水は約19分"],
      [{ "s": "box", "a": 150, "b": 100, "h": 20, "q": 12 }, "水量は約300L、重さは約300kg。給水は約25分"],
      [{ "s": "box", "a": 200, "b": 150, "h": 30, "q": 12 }, "水量は約900L、重さは約900kg。給水は約75分"]
    ]
  });
  KTOOL("pace", {
    fields: [
      { id: "m", label: "100mのペース (分)", value: 2 },
      { id: "s", label: "100mのペース (秒)", value: 0 },
      { id: "d", label: "泳ぐ距離 (m)", value: 400 }
    ],
    run: function (v) {
      if (!ok(v.m, 0, 10) || !ok(v.s, 0, 59) || !ok(v.d, 25, 10000) || v.m * 60 + v.s < 40) return NG;
      return r(v.d, 0) + "mの計算上のタイムは" + mmss((v.m * 60 + v.s) * v.d / 100) + "です(同じ速さで泳いだ場合)。";
    },
    tests: [
      [{ "m": 2, "s": 0, "d": 400 }, "400mの計算上のタイムは8分00秒"],
      [{ "m": 1, "s": 30, "d": 200 }, "200mの計算上のタイムは3分00秒"],
      [{ "m": 2, "s": 30, "d": 50 }, "50mの計算上のタイムは1分15秒"]
    ]
  });
  KTOOL("honsuu", {
    fields: [
      { id: "len", label: "プールの長さ", type: "select", options: [["25", "25m"], ["50", "50m"]], value: "25" },
      { id: "n", label: "泳いだ本数 (片道で1本)", value: 12 }
    ],
    run: function (v) {
      var len = Number(v.len);
      if (!ok(v.n, 1, 1000) || (len !== 25 && len !== 50)) return NG;
      return "合計は" + r(len * v.n, 0) + "mです。";
    },
    tests: [
      [{ "len": "25", "n": 12 }, "合計は300m"],
      [{ "len": "50", "n": 12 }, "合計は600m"],
      [{ "len": "25", "n": 20 }, "合計は500m"]
    ]
  });
  KTOOL("maisuu", {
    fields: [
      { id: "i", label: "泳ぐ間隔 (日。毎日なら1、週1回なら7)", value: 3 },
      { id: "d", label: "乾くまでの日数 (日)", value: 2 }
    ],
    run: function (v) {
      if (!ok(v.i, 1, 30) || !ok(v.d, 0, 14)) return NG;
      return "洗い替えの目安は" + (Math.floor(v.d / v.i) + 1) + "枚です(当サイトの目安)。";
    },
    tests: [
      [{ "i": 7, "d": 2 }, "目安は1枚"],
      [{ "i": 3, "d": 2 }, "目安は1枚"],
      [{ "i": 1, "d": 1 }, "目安は2枚"],
      [{ "i": 1, "d": 2 }, "目安は3枚"]
    ]
  });
  KTOOL("shincho", {
    fields: [{ id: "h", label: "身長 (cm)", value: 132 }],
    run: function (v) {
      if (!ok(v.h, 80, 190)) return NG;
      if (v.h >= 155) return "数字の呼び方より大きめです。大人のS以上の表も比べて、胸囲・胴囲を確かめてください(目安)。";
      if (v.h < 95) return "数字の呼び方は100より小さい可能性があります。ベビー向けの表も確かめてください(目安)。";
      var k = Math.min(150, Math.max(100, Math.round(v.h / 10) * 10));
      return "身長に近い呼び方は" + k + "です。胸囲や胴囲は商品の表で確かめてください(目安)。";
    },
    tests: [
      [{ "h": 132 }, "呼び方は130"],
      [{ "h": 136 }, "呼び方は140"],
      [{ "h": 160 }, "大人のS以上"],
      [{ "h": 90 }, "100より小さい"]
    ]
  });
})();
