/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  function ms(s) { s = Math.round(s + 1e-7); var m = Math.floor(s / 60), t = s % 60; return (m ? m + "分" : "") + t + "秒"; }
  var NG = "数字を入れてください。";
  var NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  var OPTS = NOTES.map(function (n) { return [n, n]; });

  KTOOL("hani", {
    fields: [{ id: "k", label: "鍵盤の数 (一番低い鍵がドの場合)", value: 61 }],
    run: function (v) {
      if (!ok(v.k, 13, 128) || v.k % 1) return NG;
      var o = Math.floor((v.k - 1) / 12), m = (v.k - 1) % 12;
      return v.k + "鍵の一番低い鍵から一番高い鍵までは" + o + "オクターブ" + (m ? "と" + m + "鍵" : "") + "です。";
    },
    tests: [
      [{ "k": 61 }, "5オクターブです"],
      [{ "k": 88 }, "7オクターブと3鍵"],
      [{ "k": 76 }, "6オクターブと3鍵"]
    ]
  });
  KTOOL("okiba", {
    fields: [
      { id: "w", label: "本体の幅 (mm)", value: 1284 },
      { id: "d", label: "本体の奥行き (mm)", value: 258 },
      { id: "s", label: "左右それぞれの余白 (cm)", value: 5 },
      { id: "c", label: "椅子と人の場所 (cm)", value: 65 }
    ],
    run: function (v) {
      if (!ok(v.w, 200, 2000) || !ok(v.d, 50, 1000) || !ok(v.s, 0, 100) || !ok(v.c, 0, 200)) return NG;
      return "必要な場所は幅約" + r(v.w / 10 + v.s * 2, 1) + "cm×奥行き約" + r(v.d / 10 + v.c, 1) + "cmです。";
    },
    tests: [
      [{ "w": 1284, "d": 258, "s": 5, "c": 65 }, "幅約138.4cm×奥行き約90.8cm"],
      [{ "w": 1005, "d": 324, "s": 5, "c": 65 }, "幅約110.5cm×奥行き約97.4cm"],
      [{ "w": 1326, "d": 268, "s": 0, "c": 70 }, "幅約132.6cm×奥行き約96.8cm"]
    ]
  });
  KTOOL("bpm", {
    fields: [
      { id: "b", label: "BPM (1分の拍の数)", value: 120 },
      { id: "n", label: "1小節の拍の数", value: 4 }
    ],
    run: function (v) {
      if (!ok(v.b, 20, 300) || !ok(v.n, 1, 16)) return NG;
      return "1拍は約" + r(60 / v.b, 2) + "秒、1小節は約" + r(60 / v.b * v.n, 2) + "秒です。";
    },
    tests: [
      [{ "b": 120, "n": 4 }, "1拍は約0.5秒、1小節は約2秒"],
      [{ "b": 90, "n": 3 }, "1拍は約0.67秒、1小節は約2秒"],
      [{ "b": 60, "n": 4 }, "1小節は約4秒"]
    ]
  });
  KTOOL("kyoku", {
    fields: [
      { id: "m", label: "小節の数 (くり返しも数える)", value: 64 },
      { id: "n", label: "1小節の拍の数", value: 4 },
      { id: "b", label: "BPM", value: 96 }
    ],
    run: function (v) {
      if (!ok(v.m, 1, 2000) || !ok(v.n, 1, 16) || !ok(v.b, 20, 300)) return NG;
      return "長さは約" + ms(v.m * v.n * 60 / v.b) + "です。";
    },
    tests: [
      [{ "m": 64, "n": 4, "b": 96 }, "約2分40秒"],
      [{ "m": 32, "n": 4, "b": 80 }, "約1分36秒"],
      [{ "m": 48, "n": 3, "b": 120 }, "約1分12秒"]
    ]
  });
  KTOOL("ichou", {
    fields: [
      { id: "o", label: "もとの音", type: "select", options: OPTS, value: "C" },
      { id: "n", label: "動かす半音の数 (下げるときはマイナス)", value: 2 }
    ],
    run: function (v) {
      var i = NOTES.indexOf(v.o);
      if (i < 0 || !ok(v.n, -48, 48) || v.n % 1) return NG;
      return v.o + "を" + (v.n >= 0 ? "+" : "") + v.n + "半音動かすと" + NOTES[((i + v.n) % 12 + 12) % 12] + "です。";
    },
    tests: [
      [{ "o": "C", "n": 2 }, "とDです"],
      [{ "o": "E", "n": 1 }, "とFです"],
      [{ "o": "C", "n": -2 }, "とA#です"]
    ]
  });
  KTOOL("shuuhasuu", {
    fields: [
      { id: "f", label: "周波数 (Hz)", value: 440 },
      { id: "a", label: "基準のA4 (Hz)", value: 440 }
    ],
    run: function (v) {
      if (!ok(v.f, 20, 5000) || !ok(v.a, 400, 480)) return NG;
      var x = 12 * Math.log(v.f / v.a) / Math.LN2, k = Math.round(x), c = Math.round((x - k) * 100), m = 69 + k;
      return "近い音は" + NOTES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1) + "で、ずれは" + (c > 0 ? "+" : "") + c + "セントです。";
    },
    tests: [
      [{ "f": 440, "a": 440 }, "A4で、ずれは0セント"],
      [{ "f": 880, "a": 440 }, "A5で、ずれは0セント"],
      [{ "f": 261.6, "a": 440 }, "C4で、ずれは0セント"],
      [{ "f": 442, "a": 440 }, "A4で、ずれは+8セント"]
    ]
  });
  KTOOL("renshu", {
    fields: [{ id: "t", label: "練習できる時間 (分)", value: 20 }],
    run: function (v) {
      if (!ok(v.t, 8, 240) || v.t % 1) return "8分から240分の整数を入れてください。";
      var a = Math.round(v.t * 0.25), b = Math.round(v.t * 0.4), c = Math.round(v.t * 0.25);
      return [["準備", a + "分"], ["苦手な所", b + "分"], ["通し", c + "分"], ["片づけ", (v.t - a - b - c) + "分"]];
    },
    tests: [
      [{ "t": 20 }, "苦手な所 8分"],
      [{ "t": 30 }, "苦手な所 12分"],
      [{ "t": 40 }, "片づけ 4分"]
    ]
  });
})();
