/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function num(x, d) { var p = Math.pow(10, d === undefined ? 1 : d); return String(Math.round(x * p) / p); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  var SIZES = [["L判", 89, 127], ["KG", 102, 152], ["2L", 127, 178], ["六切", 203, 254], ["A4", 210, 297], ["四切", 254, 305], ["A3", 297, 420]];

  KTOOL("insatsu", {
    fields: [{ id: "w", label: "画像の横の画素数", value: "4032" }, { id: "h", label: "画像の縦の画素数", value: "3024" }, { id: "dpi", label: "dpi (手に持つ写真は300が目安)", value: "300" }],
    run: function (v) {
      if (!ok(v.w, 1, 100000) || !ok(v.h, 1, 100000) || !ok(v.dpi, 50, 2400)) return "画素数は1以上、dpiは50〜2400で入れてください。";
      var lo = Math.max(v.w, v.h) / v.dpi * 25.4, sh = Math.min(v.w, v.h) / v.dpi * 25.4;
      var fit = SIZES.filter(function (s) { return Math.round(s[1] / 25.4 * v.dpi) <= Math.min(v.w, v.h) && Math.round(s[2] / 25.4 * v.dpi) <= Math.max(v.w, v.h); }).map(function (s) { return s[0]; });
      return [["印刷できる大きさ", "長い辺 約" + num(lo, 0) + "mm、短い辺 約" + num(sh, 0) + "mm"], ["画素が足りる用紙", fit.length ? fit.join("、") : "L判にも足りません"]];
    },
    tests: [[{"w":4032,"h":3024,"dpi":300}, "長い辺 約341mm、短い辺 約256mm"], [{"w":1500,"h":1051,"dpi":300}, "画素が足りる用紙 L判"], [{"w":640,"h":480,"dpi":300}, "L判にも足りません"]]
  });

  KTOOL("kire", {
    fields: [{ id: "a", label: "写真の比率の長い方 (4:3なら4)", value: "4" }, { id: "b", label: "写真の比率の短い方 (4:3なら3)", value: "3" }, { id: "s", label: "用紙の短い辺 (mm)", value: "89" }, { id: "l", label: "用紙の長い辺 (mm)", value: "127" }],
    run: function (v) {
      if (!ok(v.a, 1, 10000) || !ok(v.b, 1, 10000) || v.b > v.a || !ok(v.s, 10, 2000) || !ok(v.l, 10, 3000) || v.s > v.l) return "長い方・短い方の順に、正の数で入れてください。";
      var R = v.a / v.b, P = v.l / v.s, side, cut, rate;
      if (R > P) { side = "長い辺の方向"; cut = v.s * R - v.l; rate = (1 - P / R) * 100; }
      else { side = "短い辺の方向"; cut = v.l / R - v.s; rate = (1 - R / P) * 100; }
      var white = R > P ? (v.s - v.l / R) / 2 : (v.l - v.s * R) / 2;
      return [["紙いっぱいにすると切れる", side + "に合わせて約" + num(cut) + "mm (" + num(rate) + "%)"], ["切らずに入れたときの余白", "片側 約" + num(white) + "mm"]];
    },
    tests: [[{"a":3,"b":2,"s":89,"l":127}, "長い辺の方向に合わせて約6.5mm (4.9%)"], [{"a":4,"b":3,"s":89,"l":127}, "短い辺の方向に合わせて約6.3mm (6.6%)"], [{"a":16,"b":9,"s":89,"l":127}, "約31.2mm (19.7%)"]]
  });

  KTOOL("page", {
    fields: [{ id: "n", label: "写真の枚数", value: "200" }, { id: "p", label: "1ページに入れる枚数", value: "3" }, { id: "x", label: "扉などで別に使うページ数", value: "0" }],
    run: function (v) {
      if (!ok(v.n, 1, 100000) || !ok(v.p, 1, 100) || !ok(v.x, 0, 1000) || v.n !== Math.floor(v.n) || v.p !== Math.floor(v.p) || v.x !== Math.floor(v.x)) return "整数で入れてください。";
      var pages = Math.ceil(v.n / v.p) + v.x;
      return [["必要なページ数", pages + "ページ"], ["台紙の枚数 (表裏で2ページ)", Math.ceil(pages / 2) + "枚"], ["写真のページの最後の空き", (Math.ceil(v.n / v.p) * v.p - v.n) + "枚分"]];
    },
    tests: [[{"n":200,"p":3,"x":0}, "必要なページ数 67ページ"], [{"n":200,"p":3,"x":0}, "台紙の枚数 (表裏で2ページ) 34枚"], [{"n":100,"p":4,"x":2}, "必要なページ数 27ページ"]]
  });

  KTOOL("narabe", {
    fields: [{ id: "w", label: "壁の使える幅 (cm)", value: "120" }, { id: "f", label: "額1枚の外寸の幅 (cm)", value: "26.7" }, { id: "n", label: "並べる枚数", value: "3" }, { id: "g", label: "額どうしの間を決める場合 (cm。0なら全部等間隔)", value: "0" }],
    run: function (v) {
      if (!ok(v.w, 1, 2000) || !ok(v.f, 1, 500) || !ok(v.n, 1, 50) || v.n !== Math.floor(v.n) || !ok(v.g, 0, 500)) return "正の数で入れてください。枚数は整数です。";
      var gap = v.g > 0 ? v.g : (v.w - v.f * v.n) / (v.n + 1);
      var used = v.f * v.n + gap * (v.n - 1), edge = (v.w - used) / 2;
      if (gap < 0 || edge < -0.0001) return "壁の幅に入りきりません。枚数を減らすか、間隔を小さくしてください。";
      var lefts = [];
      for (var i = 0; i < v.n; i++) lefts.push(num(edge + i * (v.f + gap)));
      return [["額の間", "約" + num(gap) + "cm"], ["左右の端の余白", "約" + num(edge) + "cm"], ["各額の左端の位置 (壁の左から)", lefts.join("、") + "cm"]];
    },
    tests: [[{"w":120,"f":26.7,"n":3,"g":0}, "額の間 約10cm"], [{"w":90,"f":26.7,"n":2,"g":0}, "額の間 約12.2cm"], [{"w":100,"f":20,"n":3,"g":5}, "左右の端の余白 約15cm"]]
  });
})();
