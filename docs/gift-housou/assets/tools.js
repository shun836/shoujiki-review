/* 式は rules.py と同じ。tests は rules.py が読んで解き直す */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function up(x) { return Math.ceil(Math.round(x * 1000) / 1000); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function fit(pw, ph, a, b) { return Math.max(Math.floor(pw / a) * Math.floor(ph / b), Math.floor(pw / b) * Math.floor(ph / a)); }

  KTOOL("kami", {
    fields: [{ id: "w", label: "箱の幅 (長い辺 cm)", value: "20" }, { id: "d", label: "奥行き (cm)", value: "15" }, { id: "h", label: "高さ (cm)", value: "5" }, { id: "o", label: "一周の重ね (cm)", value: "3" }],
    run: function (v) {
      if (!ok(v.w, 1, 150) || !ok(v.d, 1, 150) || !ok(v.h, 0.5, 100) || !ok(v.o, 0, 10)) return "幅と奥行きは1〜150cm、高さは0.5〜100cm、重ねは0〜10cmで入れてください。";
      var around = up(2 * (v.d + v.h) + v.o), len = up(v.w + 2 * Math.max(v.h * 2 / 3, 2));
      return [["一周の向き", around + "cm"], ["両端の向き", len + "cm"], ["半才1枚から", fit(75, 52.8, around, len) + "枚"], ["全判1枚から", fit(105.8, 75.7, around, len) + "枚"]];
    },
    tests: [[{"w":20,"d":15,"h":5,"o":3}, "一周の向き 43cm"], [{"w":20,"d":15,"h":5,"o":3}, "両端の向き 27cm"], [{"w":20,"d":15,"h":5,"o":3}, "半才1枚から 2枚"], [{"w":20,"d":15,"h":2,"o":3}, "両端の向き 24cm"], [{"w":50,"d":40,"h":25,"o":3}, "全判1枚から 0枚"]]
  });

  KTOOL("ribbon", {
    fields: [{ id: "w", label: "箱の幅 (cm)", value: "20" }, { id: "d", label: "奥行き (cm)", value: "15" }, { id: "h", label: "高さ (cm)", value: "5" },
      { id: "m", label: "掛け方", type: "select", value: "juuji", options: [["juuji", "十字掛け"], ["naname", "斜め掛け"], ["v", "V字掛け"], ["tate", "縦に一周"]] },
      { id: "l", label: "蝶結びの輪 (cm)", value: "7" }, { id: "t", label: "垂れ (cm)", value: "8" }],
    run: function (v) {
      if (!ok(v.w, 1, 150) || !ok(v.d, 1, 150) || !ok(v.h, 0.5, 100) || !ok(v.l, 1, 30) || !ok(v.t, 0, 60)) return "箱は150cmまで、輪は1〜30cm、垂れは0〜60cmで入れてください。";
      var p = v.m === "naname" ? 2 * Math.sqrt(Math.pow(v.w + v.h, 2) + Math.pow(v.d + v.h, 2)) : v.m === "v" ? 2 * Math.sqrt(v.w * v.w + v.d * v.d) + 4 * v.h : v.m === "tate" ? 2 * (v.w + v.h) : 2 * v.w + 2 * v.d + 4 * v.h;
      var add = v.m === "v" ? 4 : 4 * v.l + 2 * v.t + 4;
      return [["掛ける長さ", r1(p) + "cm"], [v.m === "v" ? "裏で留める分" : "蝶結びに足す長さ", add + "cm"], ["切る長さ", "約" + up(p + add) + "cm"]];
    },
    tests: [[{"w":20,"d":15,"h":5,"m":"juuji","l":7,"t":8}, "切る長さ 約138cm"], [{"w":20,"d":15,"h":5,"m":"naname","l":7,"t":8}, "掛ける長さ 64cm"], [{"w":20,"d":15,"h":5,"m":"v","l":7,"t":8}, "切る長さ 約74cm"], [{"w":20,"d":15,"h":5,"m":"tate","l":5,"t":6}, "切る長さ 約86cm"]]
  });

  KTOOL("opp", {
    fields: [{ id: "w", label: "中身の幅 (cm)", value: "10" }, { id: "h", label: "中身の高さ (cm)", value: "15" }, { id: "t", label: "厚み (cm)", value: "2" }],
    run: function (v) {
      if (!ok(v.w, 0.5, 100) || !ok(v.h, 0.5, 100) || !ok(v.t, 0, 50)) return "幅と高さは0.5〜100cm、厚みは0〜50cmで入れてください。";
      return [["袋の幅", r1(v.w + v.t + 0.3) + "cm以上"], ["袋の高さ(フタを除く)", r1(v.h + v.t + 0.3) + "cm以上"]];
    },
    tests: [[{"w":10,"h":15,"t":2}, "袋の幅 12.3cm以上"], [{"w":14,"h":20,"t":1}, "21.3cm以上"], [{"w":6,"h":6,"t":6}, "袋の幅 12.3cm以上"]]
  });

  KTOOL("furoshiki", {
    fields: [{ id: "w", label: "箱の長い辺 (cm)", value: "22" }, { id: "h", label: "箱の高さ (cm)", value: "6" }],
    run: function (v) {
      if (!ok(v.w, 1, 100) || !ok(v.h, 0.5, 100)) return "長い辺は1〜100cm、高さは0.5〜100cmで入れてください。";
      var s = [["中幅", 45], ["一尺三寸幅", 50], ["二幅", 68], ["二尺幅", 75], ["二四幅", 90], ["三幅", 105], ["四幅", 128]], need = 3 * v.w, i = 0;
      while (i < s.length && s[i][1] < need) i++;
      if (v.h > v.w / 2) i++;
      var out = [["必要な一辺の目安", r1(need) + "cm以上"]];
      out.push(["選ぶ大きさ", i < s.length ? s[i][0] + "(約" + s[i][1] + "cm)" : "四幅より大きい布"]);
      return out;
    },
    tests: [[{"w":22,"h":6}, "二幅(約68cm)"], [{"w":25,"h":5}, "二尺幅(約75cm)"], [{"w":22,"h":12}, "二尺幅(約75cm)"], [{"w":50,"h":5}, "四幅より大きい布"]]
  });

  KTOOL("ninzu", {
    fields: [{ id: "n", label: "配る人数 (人)", value: "20" }, { id: "k", label: "1人分の個数 (個)", value: "3" }, { id: "c", label: "1袋のリボン (cm)", value: "30" }, { id: "r", label: "リボン1巻の長さ (m)", value: "20" }],
    run: function (v) {
      if (!ok(v.n, 1, 1000) || !ok(v.k, 1, 50) || !ok(v.c, 0, 300) || !ok(v.r, 1, 200)) return "人数は1〜1000、個数は1〜50、リボンは0〜300cm、巻きは1〜200mで入れてください。";
      var bags = v.n + Math.ceil(v.n / 10), m = bags * v.c / 100;
      return [["袋の枚数", bags + "枚"], ["お菓子の個数", bags * v.k + "個"], ["リボンの長さ", r1(m) + "m"], ["リボンの巻き数", up(m / v.r) + "巻"]];
    },
    tests: [[{"n":20,"k":3,"c":30,"r":20}, "袋の枚数 22枚"], [{"n":20,"k":3,"c":30,"r":20}, "お菓子の個数 66個"], [{"n":35,"k":3,"c":30,"r":20}, "袋の枚数 39枚"], [{"n":100,"k":1,"c":40,"r":20}, "リボンの巻き数 3巻"]]
  });
})();
