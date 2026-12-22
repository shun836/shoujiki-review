/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function r1(x) { return (Math.floor(x * 10 + 0.5) / 10).toFixed(1); }
  KTOOL("youryou", {
    fields: [{ id: "n", label: "写真の枚数", value: "600" }, { id: "mb", label: "1枚の大きさ (MB)", value: "10" }, { id: "min", label: "動画の分数 (分)", value: "20" }, { id: "v", label: "動画1分の大きさ (MB)", value: "800" }],
    run: function (v) {
      if (!ok(v.n, 0, 100000) || !ok(v.mb, 0, 200) || !ok(v.min, 0, 10000) || !ok(v.v, 0, 10000)) return "0以上の数を入れてください。1枚は200MB、動画1分は10000MBまでです。";
      var g = (v.n * v.mb + v.min * v.v) / 1000;
      return [["要る容量の目安", r1(g) + "GB"], ["余りを1.3倍見ると", r1(g * 1.3) + "GB以上のカード"]];
    },
    tests: [[{"n":600,"mb":10,"min":20,"v":800}, "22.0GB"], [{"n":600,"mb":25,"min":0,"v":0}, "15.0GB"], [{"n":1000,"mb":10,"min":0,"v":0}, "13.0GB以上"]]
  });
  KTOOL("kansan", {
    fields: [{ id: "f", label: "レンズの焦点距離 (mm)", value: "35" }, { id: "k", label: "撮像素子の倍率", type: "select", options: [["1.5", "約1.5倍 (ニコンDXの例)"], ["1.6", "約1.6倍の機器"], ["2", "約2倍の機器"], ["1", "36×24mm (そのまま)"]] }],
    run: function (v) {
      if (!ok(v.f, 1, 2000)) return "焦点距離は1〜2000mmで入れてください。";
      var e = v.f * Number(v.k), a = 2 * Math.atan(36 / (2 * e)) * 180 / Math.PI;
      return [["35mm判換算", "約" + Math.round(e) + "mm"], ["横の画角の目安 (36mm幅)", r1(a) + "度"]];
    },
    tests: [[{"f":35,"k":"1.5"}, "約53mm"], [{"f":50,"k":"1.5"}, "約75mm"], [{"f":18,"k":"1"}, "90.0度"]]
  });
  KTOOL("dan", {
    fields: [{ id: "a", label: "元の速度 1/□ 秒の□", value: "250" }, { id: "b", label: "変える速度 1/□ 秒の□", value: "60" }],
    run: function (v) {
      if (!ok(v.a, 0.03, 8000) || !ok(v.b, 0.03, 8000)) return "□は8000まで入れてください (1秒は1)。";
      var s = Math.log(v.a / v.b) / Math.LN2;
      if (Math.abs(s) < 0.05) return [["光の量", "同じです"]];
      return [["光の量の変化", r1(Math.abs(s)) + "段" + (s > 0 ? "明るくなる" : "暗くなる")]];
    },
    tests: [[{"a":250,"b":125}, "1.0段明るくなる"], [{"a":60,"b":500}, "3.1段暗くなる"], [{"a":125,"b":125}, "同じ"]]
  });
  KTOOL("nd", {
    fields: [{ id: "d", label: "元の速度 1/□ 秒の□", value: "60" }, { id: "n", label: "NDの番号", type: "select", options: [["8", "ND8"], ["64", "ND64"], ["1000", "ND1000"], ["4", "ND4"], ["16", "ND16"]] }],
    run: function (v) {
      if (!ok(v.d, 1, 8000)) return "□は1〜8000で入れてください。";
      var t = Number(v.n) / v.d;
      var s = t < 0.75 ? "約1/" + Math.round(1 / t) + "秒" : "約" + (t < 10 ? r1(t).replace(/\.0$/, "") : Math.round(t)) + "秒";
      return [["付けた後の時間", s + (t > 30 ? " (バルブやタイムが必要な場合があります)" : "")]];
    },
    tests: [[{"d":60,"n":"8"}, "約1/8秒"], [{"d":60,"n":"1000"}, "約17秒"], [{"d":250,"n":"1000"}, "約4秒"]]
  });
  KTOOL("haba", {
    fields: [{ id: "d", label: "撮影距離 (m)", value: "20" }, { id: "f", label: "焦点距離 (mm・レンズの表示)", value: "250" }, { id: "s", label: "撮像素子の横幅 (mm)", value: "23.5" }],
    run: function (v) {
      if (!ok(v.d, 0.1, 1000) || !ok(v.f, 2, 2000) || !ok(v.s, 3, 60)) return "距離0.1〜1000m、焦点距離2〜2000mm、横幅3〜60mmで入れてください。";
      return [["写る横幅の目安", "約" + r1(v.d * v.s / v.f) + "m"]];
    },
    tests: [[{"d":20,"f":250,"s":23.5}, "約1.9m"], [{"d":10,"f":50,"s":23.5}, "約4.7m"], [{"d":3,"f":50,"s":23.5}, "約1.4m"]]
  });
  KTOOL("denchi", {
    fields: [{ id: "n", label: "撮る予定の枚数", value: "500" }, { id: "p", label: "1個で撮れる枚数 (仕様表の値)", value: "250" }],
    run: function (v) {
      if (!ok(v.n, 1, 100000) || !ok(v.p, 10, 10000)) return "枚数は1以上、1個で撮れる枚数は10以上で入れてください。";
      return [["持つ個数の目安 (予備1個こみ)", (Math.ceil(v.n / v.p) + 1) + "個"]];
    },
    tests: [[{"n":500,"p":250}, "3個"], [{"n":200,"p":250}, "2個"], [{"n":900,"p":250}, "5個"]]
  });
})();
