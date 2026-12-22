(function () {
  var G = { "0": [180, 140, 0, 0, 180], "1": [220, 160, 140, 120, 220], "SM": [227, 158, 0, 0, 227],
    "2": [240, 190, 160, 140, 240], "3": [273, 220, 190, 160, 273], "4": [333, 242, 220, 190, 333],
    "5": [350, 270, 240, 220, 350], "6": [410, 318, 273, 242, 410], "8": [455, 380, 333, 273, 455],
    "10": [530, 455, 410, 333, 530], "12": [606, 500, 455, 410, 606], "15": [652, 530, 500, 455, 652],
    "20": [727, 606, 530, 500, 727], "25": [803, 652, 606, 530, 803], "30": [910, 727, 652, 606, 910],
    "40": [1000, 803, 727, 652, 1000], "50": [1167, 910, 803, 727, 1167], "60": [1303, 970, 894, 803, 1303],
    "80": [1455, 1120, 970, 894, 1455], "100": [1620, 1303, 1120, 970, 1620] };
  var ORDER = ["0", "1", "SM", "2", "3", "4", "5", "6", "8", "10", "12", "15", "20", "25", "30", "40", "50", "60", "80", "100"];
  var OPT = ORDER.map(function (k) { return [k, k === "SM" ? "SM" : k + "号"]; });
  var TYPES = ["F", "P", "M", "S"];
  var TOPT = TYPES.map(function (k) { return [k, k + "型"]; });

  function short(g, type) { return G[g][1 + TYPES.indexOf(type)]; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function pos() {
    for (var i = 0; i < arguments.length; i++) { if (!(arguments[i] > 0)) return false; }
    return true;
  }

  KTOOL("gousu", {
    fields: [{ id: "g", label: "号数", type: "select", value: "4", options: OPT },
      { id: "t", label: "型", type: "select", value: "F", options: TOPT }],
    run: function (v) {
      var s = short(v.g, v.t);
      if (!s) return "この号数の" + v.t + "型は表にありません。";
      return [["寸法", G[v.g][0] + "×" + s + "mm"]];
    },
    tests: [
      [{"g": "4", "t": "F"}, "333×242mm"],
      [{"g": "10", "t": "M"}, "530×333mm"],
      [{"g": "0", "t": "P"}, "表にありません"]
    ]
  });

  KTOOL("hiritsu", {
    fields: [{ id: "a", label: "下絵の長い辺(cm)", type: "number", value: "30" },
      { id: "b", label: "下絵の短い辺(cm)", type: "number", value: "20" },
      { id: "g", label: "号数", type: "select", value: "10", options: OPT }],
    run: function (v) {
      if (!pos(v.a, v.b) || v.b > v.a) return "長い辺と短い辺を0より大きい数で入れてください。";
      var want = v.a / v.b, best = "", diff = Infinity, bs = 0;
      TYPES.forEach(function (ty) {
        var s = short(v.g, ty);
        if (!s) return;
        var d = Math.abs(G[v.g][0] / s - want);
        if (d < diff) { diff = d; best = ty; bs = s; }
      });
      return [["下絵の縦横比", r2(want) + " : 1"], ["いちばん近い型", best + "型 " + G[v.g][0] + "×" + bs + "mm"]];
    },
    tests: [
      [{"a": 30, "b": 20, "g": "10"}, "M型 530×333mm"],
      [{"a": 30, "b": 30, "g": "10"}, "S型 530×530mm"]
    ]
  });

  KTOOL("kakudai", {
    fields: [{ id: "a", label: "下絵の長い辺(mm)", type: "number", value: "148" },
      { id: "b", label: "下絵の短い辺(mm)", type: "number", value: "100" },
      { id: "g", label: "描く号数(F型)", type: "select", value: "4", options: OPT }],
    run: function (v) {
      if (!pos(v.a, v.b) || v.b > v.a) return "長い辺と短い辺を0より大きい数で入れてください。";
      var L = G[v.g][0], S = G[v.g][1], k = Math.min(L / v.a, S / v.b);
      return [["拡大の倍率", r2(k) + "倍"], ["拡大後の大きさ", Math.round(v.a * k) + "×" + Math.round(v.b * k) + "mm"]];
    },
    tests: [
      [{"a": 148, "b": 100, "g": "4"}, "2.25倍"],
      [{"a": 148, "b": 100, "g": "4"}, "333×225mm"]
    ]
  });

  KTOOL("kiridashi", {
    fields: [{ id: "W", label: "元の紙の横(mm)", type: "number", value: "1091" },
      { id: "H", label: "元の紙の縦(mm)", type: "number", value: "788" },
      { id: "w", label: "切りたい紙の横(mm)", type: "number", value: "333" },
      { id: "h", label: "切りたい紙の縦(mm)", type: "number", value: "242" }],
    run: function (v) {
      if (!pos(v.W, v.H, v.w, v.h)) return "寸法は0より大きい数で入れてください。";
      var a = Math.floor(v.W / v.w) * Math.floor(v.H / v.h), b = Math.floor(v.W / v.h) * Math.floor(v.H / v.w);
      return [["そのままの向き", a + "枚"], ["90度回した向き", b + "枚"], ["多いほう", Math.max(a, b) + "枚"]];
    },
    tests: [
      [{"W": 1091, "H": 788, "w": 333, "h": 242}, "9枚"],
      [{"W": 1091, "H": 788, "w": 242, "h": 333}, "9枚"]
    ]
  });

  KTOOL("mat", {
    fields: [{ id: "a", label: "作品の横(mm)", type: "number", value: "333" },
      { id: "b", label: "作品の縦(mm)", type: "number", value: "242" },
      { id: "m", label: "マット幅・片側(mm)", type: "number", value: "60" }],
    run: function (v) {
      if (!pos(v.a, v.b, v.m) || v.a <= 10 || v.b <= 10) return "作品は10mmより大きく、マット幅は0より大きい数で入れてください。";
      var w = v.a - 10, h = v.b - 10;
      return [["窓の大きさ", w + "×" + h + "mm"], ["額の内寸の目安", (w + 2 * v.m) + "×" + (h + 2 * v.m) + "mm"]];
    },
    tests: [
      [{"a": 333, "b": 242, "m": 60}, "323×232mm"],
      [{"a": 333, "b": 242, "m": 60}, "443×352mm"]
    ]
  });
})();
