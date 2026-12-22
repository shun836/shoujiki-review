/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p + 1e-7) / p); }
  function hms(s) { var m = Math.floor(s / 60), t = s % 60; return (m ? m + "分" : "") + (t || !m ? t + "秒" : ""); }
  var NG = "数字を入れてください。";
  KTOOL("kansan", {
    fields: [
      { id: "a", label: "表示のワット数 (W)", value: 500 },
      { id: "m", label: "表示の時間の分", value: 3 },
      { id: "s", label: "表示の時間の秒", value: 0 },
      { id: "b", label: "使うレンジのワット数 (W)", value: 600 }
    ],
    run: function (v) {
      var t = v.m * 60 + v.s;
      if (!ok(v.a, 100, 3000) || !ok(v.b, 100, 3000) || !ok(v.m, 0, 120) || !ok(v.s, 0, 59) || t <= 0) return NG;
      var x = Math.round(t * v.a / v.b + 1e-7), st = Math.floor(x / 10) * 10;
      return "目安は" + hms(x) + "です。" + (st > 0 ? "最初は" + hms(st) + "にして、様子を見て足します。" : "短く区切って様子を見ます。");
    },
    tests: [
      [{ "a": 500, "m": 3, "s": 0, "b": 600 }, "目安は2分30秒"],
      [{ "a": 600, "m": 2, "s": 0, "b": 500 }, "目安は2分24秒"],
      [{ "a": 600, "m": 2, "s": 0, "b": 700 }, "最初は1分40秒"]
    ]
  });
  KTOOL("yoki", {
    fields: [
      { id: "w", label: "庫内の幅 (mm)", value: 370 },
      { id: "d", label: "庫内の奥行 (mm)", value: 335 },
      { id: "h", label: "庫内の高さ (mm)", value: 209 },
      { id: "r", label: "丸皿の直径 (mm。フラット式は0)", value: 0 },
      { id: "cw", label: "容器の幅 (mm。取っ手を含む)", value: 230 },
      { id: "cd", label: "容器の奥行 (mm)", value: 190 },
      { id: "ch", label: "容器とふたの高さ (mm)", value: 80 }
    ],
    run: function (v) {
      if (!ok(v.w, 100, 800) || !ok(v.d, 100, 800) || !ok(v.h, 50, 600) || !ok(v.r, 0, 600) || !ok(v.cw, 10, 800) || !ok(v.cd, 10, 800) || !ok(v.ch, 1, 600)) return NG;
      var dg = Math.sqrt(v.cw * v.cw + v.cd * v.cd), flat = v.r === 0;
      var wide = flat ? Math.min(v.w - v.cw, v.d - v.cd) : v.r - dg;
      var hi = v.h - v.ch;
      var msg = (flat ? "幅と奥行の余りの小さい方は約" : "丸皿の直径から対角線を引くと約") + r(wide, 0) + "mm、高さの余りは" + r(hi, 0) + "mmです。";
      return msg + (wide >= 10 && hi >= 20 ? "当サイトの目安の余裕があります。" : (wide >= 0 && hi >= 0 ? "余裕が小さいので実物で確かめます。" : "入らない見込みです。"));
    },
    tests: [
      [{ "w": 370, "d": 335, "h": 209, "r": 0, "cw": 230, "cd": 190, "ch": 80 }, "約140mm、高さの余りは129mm"],
      [{ "w": 315, "d": 353, "h": 206, "r": 285, "cw": 230, "cd": 190, "ch": 80 }, "入らない見込みです"],
      [{ "w": 275, "d": 330, "h": 180, "r": 0, "cw": 270, "cd": 200, "ch": 100 }, "余裕が小さいので"]
    ]
  });
  KTOOL("toaster", {
    fields: [
      { id: "w", label: "庫内の幅 (cm)", value: 28.4 },
      { id: "d", label: "庫内の奥行 (cm)", value: 27.5 },
      { id: "a", label: "パンの縦 (cm)", value: 12 },
      { id: "b", label: "パンの横 (cm)", value: 12 }
    ],
    run: function (v) {
      if (!ok(v.w, 10, 60) || !ok(v.d, 10, 60) || !ok(v.a, 3, 30) || !ok(v.b, 3, 30)) return NG;
      var f = function (p, q) { return Math.floor(v.w / p + 1e-9) * Math.floor(v.d / q + 1e-9); };
      var n = Math.max(f(v.a, v.b), f(v.b, v.a));
      return "寸法上は一段に" + n + "枚並ぶ計算です。仕様のトースト枚数があればそちらを使います。";
    },
    tests: [
      [{ "w": 28.4, "d": 27.5, "a": 12, "b": 12 }, "一段に4枚"],
      [{ "w": 26, "d": 22, "a": 12, "b": 12 }, "一段に2枚"],
      [{ "w": 27, "d": 23.5, "a": 12, "b": 12 }, "一段に2枚"]
    ]
  });
  KTOOL("denki", {
    fields: [
      { id: "w", label: "消費電力 (W)", value: 1200 },
      { id: "m", label: "1回の時間 (分)", value: 3 },
      { id: "n", label: "1日の回数", value: 1 }
    ],
    run: function (v, f) {
      if (!ok(v.w, 1, 3000) || !ok(v.m, 0.1, 600) || !ok(v.n, 1, 50)) return NG;
      var y = v.w / 1000 * v.m / 60 * Number(f.tanka);
      return "1回は約" + r(y, 1) + "円、30日で約" + r(y * v.n * 30, 0) + "円です(単価" + f.tanka + "円/kWh)。";
    },
    tests: [
      [{ "w": 1200, "m": 3, "n": 1 }, "1回は約1.9円、30日で約56円"],
      [{ "w": 1300, "m": 5, "n": 1 }, "1回は約3.4円、30日で約101円"],
      [{ "w": 1400, "m": 30, "n": 1 }, "1回は約21.7円、30日で約651円"]
    ]
  });
  KTOOL("goukei", {
    fields: [
      { id: "a", label: "器具1の消費電力 (W)", value: 1400 },
      { id: "b", label: "器具2の消費電力 (W)", value: 1200 },
      { id: "c", label: "器具3の消費電力 (W)", value: 0 },
      { id: "l", label: "口やタップの定格 (W)", value: 1500 }
    ],
    run: function (v) {
      if (!ok(v.a, 0, 5000) || !ok(v.b, 0, 5000) || !ok(v.c, 0, 5000) || !ok(v.l, 100, 3000)) return NG;
      var s = v.a + v.b + v.c;
      return "合計は" + r(s, 0) + "Wです。" + (s > v.l ? "定格を超えるので、時間をずらすか別の回路にします。" : "定格まで" + r(v.l - s, 0) + "Wです。");
    },
    tests: [
      [{ "a": 1400, "b": 1200, "c": 0, "l": 1500 }, "合計は2600W"],
      [{ "a": 1300, "b": 0, "c": 0, "l": 1500 }, "定格まで200W"],
      [{ "a": 1420, "b": 1200, "c": 0, "l": 1500 }, "合計は2620W"]
    ]
  });
})();
