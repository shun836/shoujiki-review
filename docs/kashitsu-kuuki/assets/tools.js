function kSat(t) { return 216.7 * 6.112 * Math.exp(17.62 * t / (243.12 + t)) / (t + 273.15); }
function k1(x) { return (Math.floor(x * 10 + 0.5) / 10).toFixed(1); }
KTOOL("zettai", {
  fields: [{ id: "t", label: "室温(℃)", type: "number", value: "20" }, { id: "r", label: "今の湿度(%)", type: "number", value: "30" },
    { id: "g", label: "目標の湿度(%)", type: "number", value: "50" }, { id: "j", label: "部屋の畳数(天井2.4m)", type: "number", value: "6" }],
  run: function (v) {
    var t = Number(v.t), r = Number(v.r), g = Number(v.g), j = Number(v.j);
    var a = kSat(t) * r / 100, need = Math.max(0, kSat(t) * (g - r) / 100 * j * 1.62 * 2.4);
    return "今の水の量は約" + k1(a) + "g/㎥、目標まで空気に足す水は約" + Math.round(need) + "g";
  },
  tests: [[{"t": 20, "r": 30, "g": 50, "j": 6}, "約80g"], [{"t": 20, "r": 50, "g": 50, "j": 8}, "約0g"]]
});
KTOOL("renzoku", {
  fields: [{ id: "l", label: "タンクの容量(L)", type: "number", value: "4" }, { id: "m", label: "1時間の加湿量(mL/h)", type: "number", value: "500" }],
  run: function (v) { return "連続時間の目安は約" + k1(Number(v.l) * 1000 / Number(v.m)) + "時間"; },
  tests: [[{"l": 4, "m": 750}, "約5.3時間"], [{"l": 4, "m": 500}, "約8.0時間"]]
});
KTOOL("denki", {
  fields: [{ id: "w", label: "消費電力(W)", type: "number", value: "410" }, { id: "h", label: "使う時間(1日の時間)", type: "number", value: "8" },
    { id: "d", label: "日数", type: "number", value: "30" }, { id: "p", label: "単価(円/kWh)", type: "number", value: "31" }],
  run: function (v) { return "電気代の目安は約" + Math.round(Number(v.w) / 1000 * Number(v.h) * Number(v.d) * Number(v.p)) + "円"; },
  tests: [[{"w": 410, "h": 8, "d": 1, "p": 31}, "約102円"], [{"w": 12, "h": 8, "d": 30, "p": 31}, "約89円"]]
});
KTOOL("kuensan", {
  fields: [{ id: "l", label: "ぬるま湯の量(L)", type: "number", value: "4" }],
  run: function (v) { return "クエン酸は約" + Math.round(Number(v.l) * 25 / 4) + "g (説明書の分量が優先)"; },
  tests: [[{"l": 4}, "約25g"], [{"l": 2}, "約13g"]]
});
KTOOL("taiseki", {
  fields: [{ id: "j", label: "部屋の畳数", type: "number", value: "6" }, { id: "h", label: "天井の高さ(m)", type: "number", value: "2.4" },
    { id: "n", label: "1時間の入れ替え回数", type: "number", value: "0.5" }],
  run: function (v) {
    var vol = Number(v.j) * 1.62 * Number(v.h);
    return "体積は約" + Math.round(vol) + "㎥、1時間に入れ替わる空気は約" + Math.round(vol * Number(v.n)) + "㎥";
  },
  tests: [[{"j": 6, "h": 2.4, "n": 0.5}, "約23㎥、1時間に入れ替わる空気は約12㎥"], [{"j": 10, "h": 2.4, "n": 0.5}, "約39㎥"]]
});
