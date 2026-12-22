/* 式は rules.py と同じ。tests は rules.py が読んで解き直す */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r1(x) { return Math.round(x * 10) / 10; }

  KTOOL("machi", {
    fields: [{ id: "t", label: "マットレスの厚さ (cm)", value: "22" }, { id: "m", label: "シーツのまち (cm)", value: "25" }, { id: "w", label: "マットレスの幅 (cm)", value: "97" }, { id: "s", label: "シーツの表示の幅 (cm)", value: "100" }],
    run: function (v) {
      if (!ok(v.t, 1, 80) || !ok(v.m, 1, 80) || !ok(v.w, 50, 250) || !ok(v.s, 50, 250)) return "厚さとまちは1〜80cm、幅は50〜250cmで入れてください。";
      return [["まちと厚さの差", r1(v.m - v.t) + "cm"], ["まち", v.m >= v.t ? "厚さに届きます" : "厚さに足りません"], ["幅", v.s >= v.w ? "足りています" : "足りません"]];
    },
    tests: [[{"t":22,"m":25,"w":97,"s":100}, "まちと厚さの差 3cm"], [{"t":30,"m":25,"w":97,"s":100}, "厚さに足りません"], [{"t":20,"m":30,"w":120,"s":100}, "幅 足りません"]]
  });

  KTOOL("cover", {
    fields: [{ id: "fw", label: "布団の幅 (cm)", value: "150" }, { id: "fl", label: "布団の長さ (cm)", value: "210" }, { id: "cw", label: "カバーの幅 (cm)", value: "150" }, { id: "cl", label: "カバーの長さ (cm)", value: "210" }],
    run: function (v) {
      if (!ok(v.fw, 50, 300) || !ok(v.fl, 50, 300) || !ok(v.cw, 50, 300) || !ok(v.cl, 50, 300)) return "寸法は50〜300cmで入れてください。";
      var a = v.cw - v.fw, b = v.cl - v.fl;
      var s = (a < 0 || b < 0) ? "布団が押し込まれます" : (a > 5 || b > 5) ? "中で寄ることがあります" : "ほぼそのまま収まります";
      return [["幅の差", a + "cm"], ["長さの差", b + "cm"], ["目安", s]];
    },
    tests: [[{"fw":150,"fl":210,"cw":150,"cl":210}, "ほぼそのまま収まります"], [{"fw":150,"fl":200,"cw":150,"cl":210}, "中で寄ることがあります"], [{"fw":175,"fl":210,"cw":150,"cl":210}, "布団が押し込まれます"], [{"fw":150,"fl":210,"cw":175,"cl":210}, "幅の差 25cm"]]
  });

  KTOOL("kiji", {
    fields: [{ id: "r", label: "レール幅 (cm)", value: "180" }, { id: "h", label: "ひだの倍率", type: "select", value: "2", options: [["1", "1倍"], ["1.5", "1.5倍"], ["2", "2倍"], ["2.5", "2.5倍"]] }, { id: "f", label: "布の幅 (cm)", value: "150" }],
    run: function (v) {
      var h = Number(v.h);
      if (!ok(v.r, 10, 1000) || !ok(v.f, 30, 400)) return "レール幅は10〜1000cm、布の幅は30〜400cmで入れてください。";
      var need = v.r * h;
      return [["必要な幅(縫いしろを除く)", need + "cm"], ["つなぐ枚数", Math.ceil(need / v.f) + "枚"]];
    },
    tests: [[{"r":180,"h":"2","f":150}, "つなぐ枚数 3枚"], [{"r":100,"h":"2","f":150}, "必要な幅(縫いしろを除く) 200cm"], [{"r":180,"h":"1.5","f":150}, "つなぐ枚数 2枚"]]
  });

  KTOOL("rug", {
    fields: [{ id: "w", label: "敷く場所の幅 (cm)", value: "260" }, { id: "d", label: "敷く場所の奥行き (cm)", value: "200" }, { id: "g", label: "各辺に空ける余白 (cm)", value: "30" }],
    run: function (v) {
      if (!ok(v.w, 30, 2000) || !ok(v.d, 30, 2000) || !ok(v.g, 0, 200)) return "場所は30cm以上、余白は0〜200cmで入れてください。";
      var a = v.w - v.g * 2, b = v.d - v.g * 2;
      if (a <= 0 || b <= 0) return "余白が場所より大きくなっています。";
      return [["置ける大きさ", a + "×" + b + "cm以内"]];
    },
    tests: [[{"w":260,"d":200,"g":30}, "200×140cm以内"], [{"w":220,"d":180,"g":15}, "190×150cm以内"], [{"w":100,"d":100,"g":60}, "余白が場所より大きく"]]
  });

  KTOOL("cloth", {
    fields: [{ id: "w", label: "天板の長い辺 (cm)", value: "120" }, { id: "d", label: "天板の短い辺 (cm)", value: "75" }, { id: "t", label: "片側の垂れ (cm)", value: "30" }],
    run: function (v) {
      if (!ok(v.w, 20, 400) || !ok(v.d, 20, 400) || !ok(v.t, 0, 100)) return "天板は20〜400cm、垂れは0〜100cmで入れてください。";
      return [["布の大きさ", (v.w + v.t * 2) + "×" + (v.d + v.t * 2) + "cm"], ["角の斜めの長さ", "約" + Math.round(v.t * Math.SQRT2) + "cm"]];
    },
    tests: [[{"w":120,"d":75,"t":30}, "180×135cm"], [{"w":120,"d":75,"t":25}, "角の斜めの長さ 約35cm"], [{"w":90,"d":90,"t":15}, "約21cm"]]
  });
})();
