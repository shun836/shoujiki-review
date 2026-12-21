function cm1(x) { return (Math.round(x * 10) / 10) + "cm"; }
KTOOL("curtain", {
  fields: [{ id: "w", label: "固定ランナーの間 (cm)", value: 200 }, { id: "k", label: "窓の種類", type: "select", options: [["h", "掃き出し窓 (床まで)"], ["k", "腰高窓 (窓枠下まで)"]] },
    { id: "l", label: "ランナー穴から床または窓枠下 (cm)", value: 200 }],
  run: function (v) {
    if (!(v.w > 0 && v.l > 0)) return "長さを入れてください。";
    var d = v.k === "h" ? v.l - 1 : v.l + 15;
    return [["両開き1枚の幅", cm1(v.w * 1.05 / 2)], ["厚地の丈", cm1(d)], ["レースの丈", cm1(d - 1)]];
  },
  tests: [[{ w: 200, k: "h", l: 200 }, "105cm"], [{ w: 200, k: "h", l: 200 }, "レースの丈 198cm"], [{ w: 180, k: "k", l: 100 }, "厚地の丈 115cm"]]
});
KTOOL("tv", {
  fields: [{ id: "n", label: "インチ (16対9の画面)", value: 55 }],
  run: function (v) {
    if (!(v.n > 0)) return "インチを入れてください。";
    var d = v.n * 2.54, r = Math.sqrt(16 * 16 + 9 * 9), h = d * 9 / r;
    return [["対角線", cm1(d)], ["画面の幅", cm1(d * 16 / r)], ["画面の高さ", cm1(h)], ["距離 (仮定)", (Math.round(h * 3 / 10) / 10) + "m"]];
  },
  tests: [[{ n: 55 }, "121.8cm"], [{ n: 55 }, "68.5cm"], [{ n: 40 }, "88.6cm"], [{ n: 32 }, "1.2m"]]
});
function passes(a, b, W, H) {
  for (var i = 0; i <= 900; i++) {
    var t = i * Math.PI / 1800, x = b * Math.cos(t) + a * Math.sin(t), y = b * Math.sin(t) + a * Math.cos(t);
    if ((x <= W + 1e-9 && y <= H + 1e-9) || (y <= W + 1e-9 && x <= H + 1e-9)) return true;
  }
  return false;
}
KTOOL("door", {
  fields: [{ id: "W", label: "出入り口の幅 (cm)", value: 70 }, { id: "H", label: "出入り口の高さ (cm)", value: 200 },
    { id: "x", label: "荷物の辺1 (cm)", value: 65 }, { id: "y", label: "荷物の辺2 (cm)", value: 75 }, { id: "z", label: "荷物の辺3 (cm)", value: 180 }],
  run: function (v) {
    if (!(v.W > 0 && v.H > 0 && v.x > 0 && v.y > 0 && v.z > 0)) return "5つの長さを入れてください。";
    var s = [v.x, v.y, v.z].sort(function (p, q) { return p - q; }), a = s[0], b = s[1];
    var lo = Math.min(v.W, v.H), hi = Math.max(v.W, v.H);
    if (a <= lo && b <= hi) return passes(a + 2, b + 2, v.W, v.H) ? "まっすぐ通せます (各辺に2cm足しても通ります)。" : "寸法の上では通りますが、余裕が2cm未満です。";
    if (passes(a, b, v.W, v.H)) return passes(a + 2, b + 2, v.W, v.H) ? "傾ければ通せます (各辺に2cm足しても通ります)。" : "傾ければ計算上は通りますが、余裕が2cm未満です。";
    return "この向きの組み合わせでは通りません。分割できるか確かめてください。";
  },
  tests: [[{ W: 70, H: 200, x: 65, y: 75, z: 180 }, "まっすぐ通せます"], [{ W: 70, H: 200, x: 80, y: 90, z: 100 }, "通りません"], [{ W: 80, H: 80, x: 5, y: 100, z: 150 }, "傾ければ通せます"], [{ W: 70, H: 200, x: 69, y: 199, z: 210 }, "余裕が2cm未満"]]
});
KTOOL("taikaku", {
  fields: [{ id: "w", label: "かごの幅 (cm)", value: 140 }, { id: "d", label: "かごの奥行き (cm)", value: 135 }, { id: "h", label: "かごの高さ (cm)", value: 230 }],
  run: function (v) {
    if (!(v.w > 0 && v.d > 0 && v.h > 0)) return "3つの長さを入れてください。";
    return [["床の対角線", cm1(Math.sqrt(v.w * v.w + v.d * v.d))], ["かごの斜め", cm1(Math.sqrt(v.w * v.w + v.d * v.d + v.h * v.h))]];
  },
  tests: [[{ w: 140, d: 135, h: 230 }, "301.2cm"], [{ w: 30, d: 40, h: 0.0001 }, "50cm"]]
});
KTOOL("desk", {
  fields: [{ id: "d", label: "机の高さ (cm)", value: 70 }, { id: "s", label: "座ったときの座面の高さ (cm)", value: 42 }],
  run: function (v) {
    if (!(v.d > 0 && v.s > 0)) return "高さを入れてください。";
    return [["机 (調整できない机の目安65〜70cm)", v.d < 65 ? "目安より低め" : v.d > 70 ? "目安より高め" : "目安の範囲内"],
      ["座面 (調整範囲の目安37〜43cm)", v.s < 37 ? "範囲より低め" : v.s > 43 ? "範囲より高め" : "範囲内"]];
  },
  tests: [[{ d: 70, s: 42 }, "目安の範囲内"], [{ d: 75, s: 42 }, "目安より高め"], [{ d: 68, s: 35 }, "範囲より低め"]]
});
