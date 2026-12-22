/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function hm(t) { var h = Math.floor(t / 60) % 24, m = t % 60; return h + "時" + (m < 10 ? "0" : "") + m + "分"; }
  KTOOL("jikanwari", {
    fields: [{ id: "h", label: "開始の時 (0〜23)", value: "14" }, { id: "m", label: "開始の分 (0〜59)", value: "0" }, { id: "g", label: "集まる時間 (分)", value: "15" }, { id: "f", label: "食事 (分)", value: "40" }, { id: "k", label: "ケーキと歌 (分)", value: "15" }, { id: "p", label: "遊びや話 (分)", value: "35" }, { id: "e", label: "帰りの支度 (分)", value: "15" }],
    run: function (v) {
      if (!ok(v.h, 0, 23) || !ok(v.m, 0, 59) || !ok(v.g, 0, 240) || !ok(v.f, 0, 240) || !ok(v.k, 0, 240) || !ok(v.p, 0, 240) || !ok(v.e, 0, 240)) return "時は0〜23、分は0〜59、各時間は0〜240分で入れてください。";
      var s = v.h * 60 + v.m, a = s + v.g, b = a + v.f, c = b + v.k, d = c + v.p, z = d + v.e;
      return [["食事の始まり", hm(a)], ["ケーキの始まり", hm(b)], ["遊びの始まり", hm(c)], ["帰りの支度", hm(d)], ["終わりの時刻", hm(z)]];
    },
    tests: [[{"h":14,"m":0,"g":15,"f":40,"k":15,"p":35,"e":15}, "16時00分"], [{"h":11,"m":30,"g":20,"f":70,"k":20,"p":50,"e":20}, "14時30分"], [{"h":10,"m":5,"g":0,"f":30,"k":10,"p":20,"e":0}, "11時05分"]]
  });
  KTOOL("yosan", {
    fields: [{ id: "n", label: "招く人数 (人)", value: "8" }, { id: "f", label: "食事の1人分 (円)", value: "500" }, { id: "k", label: "ケーキ代 (円)", value: "4000" }, { id: "d", label: "飾り代 (円)", value: "1500" }, { id: "r", label: "お礼の袋1つ分 (円)", value: "300" }],
    run: function (v) {
      if (!ok(v.n, 1, 100) || !ok(v.f, 0, 100000) || !ok(v.k, 0, 100000) || !ok(v.d, 0, 100000) || !ok(v.r, 0, 100000)) return "人数は1〜100人、金額は0以上で入れてください。";
      var t = v.n * v.f + v.k + v.d + v.n * v.r;
      return [["合計", t + "円"], ["1人あたり", Math.ceil(t / v.n) + "円"]];
    },
    tests: [[{"n":8,"f":500,"k":4000,"d":1500,"r":300}, "11900円"], [{"n":5,"f":1000,"k":3000,"d":0,"r":0}, "8000円"], [{"n":10,"f":300,"k":5000,"d":2000,"r":100}, "11000円"]]
  });
  KTOOL("nomimono", {
    fields: [{ id: "n", label: "人数 (人)", value: "10" }, { id: "h", label: "会の時間 (時間)", value: "2" }, { id: "ml", label: "1人が1時間に飲む量 (mL)", value: "200" }],
    run: function (v) {
      if (!ok(v.n, 1, 200) || !ok(v.h, 0.5, 12) || !ok(v.ml, 50, 1000)) return "人数は1〜200人、時間は0.5〜12時間、量は50〜1000mLで入れてください。";
      var all = v.n * v.h * v.ml;
      return [["飲み物の量の目安", (Math.round(all / 100) / 10).toFixed(1) + "L"], ["2Lのボトル", Math.ceil(all / 2000) + "本"], ["コップ (予備2割)", Math.ceil(v.n * 12 / 5) + "個"]];
    },
    tests: [[{"n":10,"h":2,"ml":200}, "4.0L"], [{"n":10,"h":3,"ml":200}, "3本"], [{"n":6,"h":2,"ml":200}, "15個"]]
  });
  KTOOL("fuusen", {
    fields: [{ id: "w", label: "壁の幅 (cm)", value: "180" }, { id: "d", label: "風船の直径 (cm)", value: "23" }, { id: "g", label: "すき間 (cm)", value: "5" }, { id: "r", label: "段の数", value: "1" }],
    run: function (v) {
      if (!ok(v.w, 30, 2000) || !ok(v.d, 5, 100) || !ok(v.g, 0, 100) || !ok(v.r, 1, 10) || v.r !== Math.floor(v.r)) return "壁の幅は30〜2000cm、直径は5〜100cm、すき間は0〜100cm、段は1〜10で入れてください。";
      var one = Math.floor((v.w + v.g) / (v.d + v.g)), all = one * v.r;
      return [["1段に並ぶ数", one + "個"], ["全部の数", all + "個"], ["用意する数 (予備1割)", Math.ceil(all * 11 / 10) + "個"]];
    },
    tests: [[{"w":180,"d":23,"g":5,"r":1}, "6個"], [{"w":180,"d":23,"g":5,"r":2}, "14個"], [{"w":240,"d":30,"g":0,"r":1}, "8個"]]
  });
  KTOOL("hata", {
    fields: [{ id: "l", label: "ひもの長さ (cm)", value: "186" }, { id: "m", label: "端の余り・両側の合計 (cm)", value: "20" }, { id: "w", label: "旗1枚の幅 (cm)", value: "10" }, { id: "g", label: "旗のすき間 (cm)", value: "2" }],
    run: function (v) {
      if (!ok(v.l, 30, 2000) || !ok(v.m, 0, 500) || !ok(v.w, 2, 100) || !ok(v.g, 0, 100) || v.m >= v.l) return "ひもは30〜2000cm、端の余りはひもより短く、旗の幅は2〜100cmで入れてください。";
      return [["旗の枚数", Math.floor((v.l - v.m) / (v.w + v.g)) + "枚"]];
    },
    tests: [[{"l":186,"m":20,"w":10,"g":2}, "13枚"], [{"l":250,"m":20,"w":10,"g":0}, "23枚"], [{"l":125,"m":15,"w":8,"g":3}, "10枚"]]
  });
})();
