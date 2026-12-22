/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function r1(x) { return (Math.floor(x * 10 + 0.5) / 10).toFixed(1); }
  function r2(x) { return (Math.floor(x * 100 + 0.5 + 1e-7) / 100).toFixed(2); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  var KOGU = { M3: ["1", "2.5", "5.5"], M4: ["2", "3", "7"], M5: ["2", "4", "8"], M6: ["3", "5", "10"], M8: ["4", "6", "13"] };
  KTOOL("koguchi", {
    fields: [{ id: "m", label: "ねじの呼び", type: "select", options: [["M3", "M3"], ["M4", "M4"], ["M5", "M5"], ["M6", "M6"], ["M8", "M8"]] }, { id: "h", label: "頭の形", type: "select", options: [["cross", "プラス穴"], ["socket", "六角穴付きボルト"], ["hex", "六角の頭のボルト"]] }],
    run: function (v) {
      var k = KOGU[v.m];
      if (v.h === "cross") return [["工具の目安", "プラスドライバー " + k[0] + "番"]];
      if (v.h === "socket") return [["工具の目安", "六角レンチ " + k[1] + "mm"]];
      return [["工具の目安", "スパナ・めがね " + k[2] + "mm"]];
    },
    tests: [[{"m":"M6","h":"cross"}, "3番"], [{"m":"M5","h":"socket"}, "4mm"], [{"m":"M8","h":"hex"}, "13mm"]]
  });
  KTOOL("inch", {
    fields: [{ id: "m", label: "換算の向き", type: "select", options: [["in", "インチ → mm"], ["mm", "mm → インチ"]] }, { id: "x", label: "数値 (インチは小数。3/8 は 0.375)", value: "0.375" }],
    run: function (v) {
      if (v.m === "in") {
        if (!ok(v.x, 0, 100)) return "0〜100インチで入れてください。";
        return [["ミリ", r2(v.x * 25.4) + "mm"]];
      }
      if (!ok(v.x, 0, 2540)) return "0〜2540mmで入れてください。";
      return [["インチ", r2(v.x / 25.4) + "インチ"]];
    },
    tests: [[{"m":"in","x":0.375}, "9.53mm"], [{"m":"in","x":0.5}, "12.70mm"], [{"m":"mm","x":127}, "5.00インチ"]]
  });
  KTOOL("torque", {
    fields: [{ id: "m", label: "入れる単位", type: "select", options: [["nm", "N・m"], ["kgf", "kgf・m"], ["kgfcm", "kgf・cm"]] }, { id: "x", label: "数値", value: "10" }],
    run: function (v) {
      if (!ok(v.x, 0, 100000)) return "0以上の数を入れてください。";
      var nm = v.m === "nm" ? v.x : v.m === "kgf" ? v.x * 9.80665 : v.x * 0.0980665;
      return [["N・m", r2(nm) + "N・m"], ["kgf・m", r2(nm / 9.80665) + "kgf・m"]];
    },
    tests: [[{"m":"kgf","x":1}, "9.81N・m"], [{"m":"nm","x":10}, "1.02kgf・m"], [{"m":"kgfcm","x":100}, "9.81N・m"]]
  });
  KTOOL("kyatatsu", {
    fields: [{ id: "s", label: "身長 (cm)", value: "160" }, { id: "d", label: "足を置く段の高さ (cm)", value: "56" }, { id: "t", label: "天井の高さ (cm)", value: "240" }],
    run: function (v) {
      if (!ok(v.s, 90, 210) || !ok(v.d, 0, 200) || !ok(v.t, 150, 600)) return "身長90〜210cm、段の高さ0〜200cm、天井150〜600cmで入れてください。";
      var h = v.s + v.d, g = v.t - h;
      return [["作業できる高さの目安", r1(h) + "cm"], ["天井との差", g >= 0 ? "天井まであと" + r1(g) + "cm" : "天井より" + r1(-g) + "cm高い"]];
    },
    tests: [[{"s":160,"d":56,"t":240}, "216.0cm"], [{"s":170,"d":79,"t":240}, "天井より9.0cm高い"], [{"s":150,"d":30,"t":240}, "天井まであと60.0cm"]]
  });
  KTOOL("tana", {
    fields: [{ id: "w", label: "載せる物1つの重さ (kg)", value: "0.5" }, { id: "n", label: "個数", value: "20" }, { id: "b", label: "棚板の重さ (kg)", value: "2" }, { id: "r", label: "棚受けの耐荷重の表示 (kg)", value: "20" }],
    run: function (v) {
      if (!ok(v.w, 0, 200) || !ok(v.n, 0, 1000) || !ok(v.b, 0, 100) || !ok(v.r, 1, 1000)) return "0以上の数を入れてください。耐荷重は1kg以上です。";
      var sum = v.w * v.n + v.b, lim = v.r * 0.8;
      return [["重さの合計", r1(sum) + "kg"], ["表示の8割", r1(lim) + "kg"], ["目安", sum <= lim + 1e-9 ? "8割以内" : "8割を超えます"]];
    },
    tests: [[{"w":0.5,"n":20,"b":2,"r":20}, "12.0kg"], [{"w":1,"n":15,"b":2,"r":20}, "8割を超えます"], [{"w":1,"n":14,"b":2,"r":20}, "8割以内"]]
  });
  var BAND = [["T18S", 16, 80], ["T18I", 35, 148], ["T30L", 50, 202], ["T18L", 55, 205], ["T30XL", 105, 370]];
  KTOOL("band", {
    fields: [{ id: "d", label: "束の直径 (mm)", value: "20" }],
    run: function (v) {
      if (!ok(v.d, 1, 200)) return "束の直径は1〜200mmで入れてください。";
      var len = Math.ceil((Math.PI * v.d + 30) / 10) * 10, pick = null, i;
      for (i = 0; i < BAND.length; i++) if (v.d <= BAND[i][1]) { pick = BAND[i]; break; }
      return [["必要な長さの目安", "約" + len + "mm以上"], ["本文の表の例", pick ? pick[0] + " (長さ" + pick[2] + "mm)" : "表の例では足りません"]];
    },
    tests: [[{"d":10}, "70mm"], [{"d":20}, "T18I"], [{"d":120}, "足りません"]]
  });
})();
