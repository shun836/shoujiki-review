/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  function hms(s) { s = Math.round(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), t = s % 60; return (h ? h + "時間" : "") + (h || m ? m + "分" : "") + t + "秒"; }
  var NG = "数字を入れてください。";
  KTOOL("dpi", {
    fields: [
      { id: "w", label: "画面の横の画素数", value: 1920 },
      { id: "d", label: "マウスのDPI (カウント/インチ)", value: 1200 }
    ],
    run: function (v) {
      if (!ok(v.w, 320, 16000) || !ok(v.d, 100, 32000)) return NG;
      return "画面を横切る手の移動は約" + r(v.w / v.d * 2.54, 1) + "cmです(速度の補正なしの計算)。";
    },
    tests: [
      [{ "w": 1920, "d": 1200 }, "約4.1cm"],
      [{ "w": 1920, "d": 800 }, "約6.1cm"],
      [{ "w": 3840, "d": 1600 }, "約6.1cm"]
    ]
  });
  KTOOL("gamen", {
    fields: [
      { id: "i", label: "画面の型 (インチ)", value: 27 },
      { id: "w", label: "横の画素数", value: 1920 },
      { id: "h", label: "縦の画素数", value: 1080 }
    ],
    run: function (v) {
      if (!ok(v.i, 7, 65) || !ok(v.w, 320, 16000) || !ok(v.h, 240, 9000)) return NG;
      var diag = Math.sqrt(v.w * v.w + v.h * v.h);
      return "表示面は幅約" + r(v.i * 2.54 * v.w / diag, 1) + "cm×高さ約" + r(v.i * 2.54 * v.h / diag, 1) + "cm、画素密度は約" + r(diag / v.i, 0) + "ppiです。";
    },
    tests: [
      [{ "i": 27, "w": 1920, "h": 1080 }, "幅約59.8cm×高さ約33.6cm、画素密度は約82ppi"],
      [{ "i": 23.8, "w": 1920, "h": 1080 }, "画素密度は約93ppi"],
      [{ "i": 31.5, "w": 3840, "h": 2160 }, "画素密度は約140ppi"]
    ]
  });
  KTOOL("niimai", {
    fields: [
      { id: "a", label: "1枚目の本体の幅 (mm)", value: 539 },
      { id: "b", label: "2枚目の本体の幅 (mm)", value: 539 },
      { id: "g", label: "すき間 (mm)", value: 10 },
      { id: "d", label: "机の横幅 (cm)", value: 120 }
    ],
    run: function (v) {
      if (!ok(v.a, 100, 2000) || !ok(v.b, 100, 2000) || !ok(v.g, 0, 500) || !ok(v.d, 30, 400)) return NG;
      var sum = (v.a + v.b + v.g) / 10, rest = v.d - sum;
      return "合計は約" + r(sum, 1) + "cmです。机との差は" + (rest >= 0 ? "約" + r(rest, 1) + "cmの余り" : "約" + r(-rest, 1) + "cm足りない") + "です。";
    },
    tests: [
      [{ "a": 539, "b": 539, "g": 10, "d": 120 }, "合計は約108.8cmです。机との差は約11.2cmの余り"],
      [{ "a": 614, "b": 614, "g": 10, "d": 120 }, "合計は約123.8cmです。机との差は約3.8cm足りない"],
      [{ "a": 539, "b": 614, "g": 10, "d": 140 }, "合計は約116.3cm"]
    ]
  });
  KTOOL("tensou", {
    fields: [
      { id: "g", label: "移す大きさ (GB)", value: 20 },
      { id: "s", label: "速さ (MB/s)", value: 100 }
    ],
    run: function (v) {
      if (!ok(v.g, 0.001, 100000) || !ok(v.s, 0.1, 20000)) return NG;
      return "理論上の時間は約" + hms(v.g * 1000 / v.s) + "です(実際はこれより長くなることが多いです)。";
    },
    tests: [
      [{ "g": 20, "s": 100 }, "約3分20秒"],
      [{ "g": 20, "s": 500 }, "約40秒"],
      [{ "g": 500, "s": 100 }, "約1時間23分20秒"]
    ]
  });
  KTOOL("hozon", {
    fields: [
      { id: "c", label: "容量 (GB)", value: 128 },
      { id: "p", label: "写真1枚の大きさ (MB)", value: 5 },
      { id: "m", label: "動画のビットレート (Mbps)", value: 16 }
    ],
    run: function (v) {
      if (!ok(v.c, 1, 100000) || !ok(v.p, 0.1, 500) || !ok(v.m, 0.5, 2000)) return NG;
      var n = Math.floor(v.c * 1000 / v.p), min = Math.floor(v.c * 1000 / (v.m / 8) / 60);
      return "写真は約" + n + "枚、動画は約" + min + "分です(管理領域を考えない計算の目安)。";
    },
    tests: [
      [{ "c": 128, "p": 5, "m": 16 }, "写真は約25600枚、動画は約1066分"],
      [{ "c": 64, "p": 8, "m": 50 }, "写真は約8000枚、動画は約170分"],
      [{ "c": 64, "p": 3, "m": 100 }, "写真は約21333枚、動画は約85分"]
    ]
  });
  KTOOL("tap", {
    fields: [
      { id: "l", label: "タップの定格の合計 (W)", value: 1500 },
      { id: "a", label: "機器1の消費電力 (W)", value: 200 },
      { id: "b", label: "機器2の消費電力 (W)", value: 40 },
      { id: "c", label: "機器3の消費電力 (W)", value: 0 },
      { id: "d", label: "機器4の消費電力 (W)", value: 0 }
    ],
    run: function (v) {
      if (!ok(v.l, 100, 3000) || ![v.a, v.b, v.c, v.d].every(function (x) { return ok(x, 0, 3000); })) return NG;
      var s = v.a + v.b + v.c + v.d;
      return "合計は" + r(s, 0) + "Wです。" + (s > v.l ? "定格を超えるので、この組み合わせは使わないでください。" : "定格まで" + r(v.l - s, 0) + "Wです。ほかの注意も守ってください。");
    },
    tests: [
      [{ "l": 1500, "a": 200, "b": 40, "c": 0, "d": 0 }, "合計は240Wです。定格まで1260W"],
      [{ "l": 1500, "a": 200, "b": 1200, "c": 150, "d": 0 }, "合計は1550Wです。定格を超える"],
      [{ "l": 1000, "a": 500, "b": 500, "c": 0, "d": 0 }, "定格まで0W"]
    ]
  });
  KTOOL("gakaku", {
    fields: [
      { id: "d", label: "カメラからの距離 (cm)", value: 50 },
      { id: "g", label: "水平の画角 (度)", value: 60 }
    ],
    run: function (v) {
      if (!ok(v.d, 10, 1000) || !ok(v.g, 20, 160)) return NG;
      return "写る横幅は約" + r(2 * v.d * Math.tan(v.g * Math.PI / 360), 0) + "cmです(レンズの歪みを考えない目安)。";
    },
    tests: [
      [{ "d": 50, "g": 60 }, "約58cm"],
      [{ "d": 50, "g": 90 }, "約100cm"],
      [{ "d": 50, "g": 103 }, "約126cm"]
    ]
  });
})();
