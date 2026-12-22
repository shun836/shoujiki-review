(function () {
  "use strict";
  var NG = "入力の値を確かめてください。";
  function ok(x, lo, hi) { return typeof x === "number" && isFinite(x) && x >= lo && x <= hi; }
  function r(x, d) { var p = Math.pow(10, d); return String(Math.floor(x * p + 0.5 + 1e-7) / p); }

  KTOOL("hairu", {
    fields: [
      { id: "v", label: "冷凍庫の容量 (L)", value: 100 },
      { id: "u", label: "使える割合 (%)", value: 60 },
      { id: "w", label: "袋の幅 (cm)", value: 18 },
      { id: "h", label: "袋の長さ (cm)", value: 20 },
      { id: "t", label: "平らにした厚さ (cm)", value: 2 }
    ],
    run: function (v) {
      if (!ok(v.v, 10, 1000) || !ok(v.u, 10, 100) || !ok(v.w, 3, 100) || !ok(v.h, 3, 100) || !ok(v.t, 0.5, 30)) return NG;
      var n = Math.floor(v.v * 1000 * v.u / 100 / (v.w * v.h * v.t) + 1e-7);
      return "約" + n + "個が目安です(使える割合" + v.u + "%の場合。棚の形で変わります)。";
    },
    tests: [
      [{ "v": 100, "u": 60, "w": 18, "h": 20, "t": 2 }, "約83個"],
      [{ "v": 60, "u": 60, "w": 23, "h": 27, "t": 2 }, "約28個"],
      [{ "v": 33, "u": 50, "w": 20, "h": 20, "t": 2.5 }, "約16個"]
    ]
  });
  KTOOL("denki", {
    fields: [
      { id: "k", label: "年間消費電力量 (kWh/年)", value: 193 },
      { id: "p", label: "1kWhの単価 (円)", value: 31 }
    ],
    run: function (v) {
      if (!ok(v.k, 10, 2000) || !ok(v.p, 1, 200)) return NG;
      return "1か月の目安は約" + r(v.k * v.p / 12, 0) + "円、1年は約" + r(v.k * v.p, 0) + "円です。";
    },
    tests: [
      [{ "k": 193, "p": 31 }, "1か月の目安は約499円、1年は約5983円"],
      [{ "k": 146, "p": 31 }, "1年は約4526円"],
      [{ "k": 275, "p": 31 }, "1年は約8525円"]
    ]
  });
  KTOOL("atsusa", {
    fields: [
      { id: "g", label: "中身の重さ (g)", value: 300 },
      { id: "w", label: "中身を広げる幅 (cm)", value: 18 },
      { id: "h", label: "中身を広げる長さ (cm)", value: 20 }
    ],
    run: function (v) {
      if (!ok(v.g, 10, 5000) || !ok(v.w, 3, 100) || !ok(v.h, 3, 100)) return NG;
      var t = v.g / (v.w * v.h);
      return "厚さは約" + r(t, 1) + "cmです(1cm³を1gとした当サイトの目安)。" + (t <= 3 ? "3cm以下に収まります。" : "3cmを超えるので、袋を分けると薄くなります。");
    },
    tests: [
      [{ "g": 300, "w": 18, "h": 20 }, "厚さは約0.8cm"],
      [{ "g": 1000, "w": 15, "h": 20 }, "3cmを超える"],
      [{ "g": 600, "w": 20, "h": 20 }, "厚さは約1.5cm"]
    ]
  });
  KTOOL("kowake", {
    fields: [
      { id: "g", label: "全体の重さ (g)", value: 1200 },
      { id: "p", label: "1個の重さ (g)", value: 150 }
    ],
    run: function (v) {
      if (!ok(v.g, 1, 100000) || !ok(v.p, 1, 10000)) return NG;
      var n = Math.floor(v.g / v.p + 1e-7);
      return n + "個で、余りは" + r(v.g - n * v.p, 1) + "gです。";
    },
    tests: [
      [{ "g": 1200, "p": 150 }, "8個で、余りは0g"],
      [{ "g": 1000, "p": 300 }, "3個で、余りは100g"],
      [{ "g": 500, "p": 80 }, "6個で、余りは20g"]
    ]
  });
  KTOOL("henrei", {
    fields: [
      { id: "a", label: "箱の幅 (cm)", value: 30 },
      { id: "b", label: "箱の奥行き (cm)", value: 20 },
      { id: "c", label: "箱の高さ (cm)", value: 8 },
      { id: "x", label: "空きの幅 (cm)", value: 35 },
      { id: "y", label: "空きの奥行き (cm)", value: 25 },
      { id: "z", label: "空きの高さ (cm)", value: 15 }
    ],
    run: function (v) {
      var k = ["a", "b", "c", "x", "y", "z"];
      for (var i = 0; i < k.length; i++) if (!ok(v[k[i]], 1, 300)) return NG;
      var up = function (p, q) { return p - q; };
      var bx = [v.a, v.b, v.c].sort(up), sp = [v.x, v.y, v.z].sort(up);
      var fit = bx[0] <= sp[0] && bx[1] <= sp[1] && bx[2] <= sp[2];
      return fit ? "向きを選べば寸法の上では入ります(出し入れの余裕は別に見てください)。" : "どの向きでも寸法が足りません。箱から出すか、空きを増やしてください。";
    },
    tests: [
      [{ "a": 30, "b": 20, "c": 8, "x": 35, "y": 25, "z": 15 }, "寸法の上では入ります"],
      [{ "a": 40, "b": 30, "c": 10, "x": 35, "y": 25, "z": 45 }, "寸法の上では入ります"],
      [{ "a": 40, "b": 30, "c": 30, "x": 35, "y": 25, "z": 45 }, "どの向きでも寸法が足りません"]
    ]
  });
})();
