/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function ceil(x) { return Math.ceil(x - 1e-9); }
  KTOOL("menseki", {
    fields: [
      { id: "w", label: "塗る面の幅(m)", value: 3.6 },
      { id: "h", label: "塗る面の高さ(m)", value: 2.4 },
      { id: "o", label: "窓などの塗らない面積(㎡)", value: 1.44 },
      { id: "a", label: "缶の塗り面積(㎡・小さいほうの値)", value: 5 },
      { id: "k", label: "その面積は何回塗りの分か", value: 1 },
      { id: "n", label: "塗りたい回数", value: 1 }
    ],
    run: function (v) {
      if (!ok(v.w, 0.1, 100) || !ok(v.h, 0.1, 100) || !ok(v.o, 0, 10000) || !ok(v.a, 0.01, 1000) || !ok(v.k, 1, 5) || !ok(v.n, 1, 5)) return "数字を入れてください。";
      var s = r2(v.w * v.h - v.o);
      if (s <= 0) return "塗らない面積が壁より大きくなっています。";
      var cans = ceil(s * v.n / (v.a * v.k));
      return "塗る面積 " + s + "㎡ / 缶は " + cans + "本";
    },
    tests: [
      [{ "w": 3.6, "h": 2.4, "o": 1.44, "a": 5, "k": 1, "n": 1 }, "塗る面積 7.2㎡ / 缶は 2本"],
      [{ "w": 2, "h": 2, "o": 0, "a": 4, "k": 2, "n": 2 }, "缶は 1本"],
      [{ "w": 4, "h": 2.5, "o": 0, "a": 4, "k": 1, "n": 2 }, "缶は 5本"]
    ]
  });
  KTOOL("seal", {
    fields: [
      { id: "w", label: "目地の幅(mm)", value: 10 },
      { id: "d", label: "目地の深さ(mm)", value: 10 },
      { id: "l", label: "打つ長さ(m)", value: 5 },
      { id: "v", label: "1本の容量(ml)", value: 330 },
      { id: "m", label: "余分の割り増し(%)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.w, 1, 100) || !ok(v.d, 1, 100) || !ok(v.l, 0.1, 1000) || !ok(v.v, 10, 1000) || !ok(v.m, 0, 100)) return "数字を入れてください。";
      var per = v.v / (v.w * v.d), n = ceil(v.l * (1 + v.m / 100) / per);
      return "1本で打てる長さ 約" + r2(per) + "m / 必要な本数 " + n + "本";
    },
    tests: [
      [{ "w": 10, "d": 10, "l": 5, "v": 330, "m": 10 }, "1本で打てる長さ 約3.3m / 必要な本数 2本"],
      [{ "w": 5, "d": 5, "l": 12, "v": 330, "m": 0 }, "必要な本数 1本"],
      [{ "w": 6, "d": 6, "l": 8.6, "v": 320, "m": 0 }, "約8.89m"]
    ]
  });
  KTOOL("tape", {
    fields: [
      { id: "w", label: "1枚の幅(m)", value: 1.6 },
      { id: "h", label: "1枚の高さ(m)", value: 0.9 },
      { id: "n", label: "枚数", value: 4 },
      { id: "r", label: "1巻の長さ(m)", value: 18 },
      { id: "m", label: "余分の割り増し(%)", value: 10 }
    ],
    run: function (v) {
      if (!ok(v.w, 0.05, 100) || !ok(v.h, 0.05, 100) || !ok(v.n, 1, 500) || !ok(v.r, 1, 500) || !ok(v.m, 0, 100)) return "数字を入れてください。";
      var one = r2((v.w + v.h) * 2), all = r2(one * v.n * (1 + v.m / 100));
      return "1枚の周り " + one + "m / 合計 " + all + "m / " + ceil(all / v.r) + "巻";
    },
    tests: [
      [{ "w": 1.6, "h": 0.9, "n": 4, "r": 18, "m": 10 }, "1枚の周り 5m / 合計 22m / 2巻"],
      [{ "w": 1, "h": 1, "n": 1, "r": 18, "m": 0 }, "合計 4m / 1巻"]
    ]
  });
  KTOOL("jikan", {
    fields: [
      { id: "s", label: "1回目を塗り始める時刻", type: "time", value: "09:00" },
      { id: "g", label: "塗り重ねまで空ける時間(時間)", value: 2 },
      { id: "n", label: "塗る回数", value: 3 }
    ],
    run: function (v) {
      var m = /^(\d{1,2}):(\d{2})$/.exec(v.s || "");
      if (!m || !ok(v.g, 0.1, 72) || !ok(v.n, 1, 6)) return "時刻と数字を入れてください。";
      var t0 = Number(m[1]) * 60 + Number(m[2]), out = [];
      for (var i = 0; i < Math.floor(v.n); i++) {
        var t = t0 + Math.round(v.g * 60) * i, d = Math.floor(t / 1440), r = t % 1440;
        out.push([(i + 1) + "回目", (d ? d + "日後の " : "") + Math.floor(r / 60) + ":" + ("0" + (r % 60)).slice(-2) + (i ? " 以降" : "")]);
      }
      return out;
    },
    tests: [
      [{ "s": "09:00", "g": 2, "n": 3 }, "3回目 13:00 以降"],
      [{ "s": "20:00", "g": 6, "n": 2 }, "2回目 1日後の 2:00 以降"]
    ]
  });
})();
