/* 式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  function num(x, d) { var p = Math.pow(10, d === undefined ? 1 : d); return String(Math.round(x * p) / p); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  var RAD = Math.PI / 180;

  KTOOL("hitomi", {
    fields: [{ id: "m", label: "倍率", value: "8" }, { id: "d", label: "対物レンズの口径 (mm)", value: "42" }, { id: "f", label: "実視界 (度)", value: "8.3" }],
    run: function (v) {
      if (!ok(v.m, 1, 100) || !ok(v.d, 1, 500) || !ok(v.f, 0.1, 30)) return "倍率1〜100、口径1〜500mm、実視界0.1〜30度で入れてください。";
      var p = v.d / v.m, a = 2 * Math.atan(v.m * Math.tan(v.f / 2 * RAD)) / RAD;
      return [["ひとみ径", num(p) + "mm"], ["明るさ(丸めずに計算)", num(p * p)], ["見掛視界", num(a) + "度"], ["1000m先の幅", "約" + num(2000 * Math.tan(v.f / 2 * RAD), 0) + "m"]];
    },
    tests: [[{"m":8,"d":42,"f":8.3}, "ひとみ径 5.3mm"], [{"m":8,"d":30,"f":8.3}, "見掛視界 60.3度"], [{"m":8,"d":30,"f":8.3}, "1000m先の幅 約145m"], [{"m":10,"d":50,"f":5}, "明るさ(丸めずに計算) 25"]]
  });

  KTOOL("mieru", {
    fields: [{ id: "l", label: "対象までの距離 (m)", value: "100" }, { id: "m", label: "倍率", value: "8" }, { id: "w", label: "実視界 (度。分からなければ0)", value: "0" }],
    run: function (v) {
      if (!ok(v.l, 1, 100000) || !ok(v.m, 1, 500) || !ok(v.w, 0, 30)) return "距離と倍率は1以上、実視界は0〜30度で入れてください。";
      var out = [["見え方の距離", num(v.l / v.m, 2) + "m"]];
      if (v.w > 0) out.push(["その距離で見える横幅", "約" + num(2 * v.l * Math.tan(v.w / 2 * RAD)) + "m"]);
      return out;
    },
    tests: [[{"l":100,"m":8,"w":0}, "見え方の距離 12.5m"], [{"l":200,"m":10,"w":0}, "見え方の距離 20m"], [{"l":1000,"m":8,"w":8.3}, "その距離で見える横幅 約145.1m"]]
  });

  KTOOL("bouen", {
    fields: [{ id: "f", label: "鏡筒の焦点距離 (mm)", value: "700" }, { id: "e", label: "接眼レンズの焦点距離 (mm)", value: "20" }, { id: "d", label: "口径 (mm)", value: "60" }],
    run: function (v) {
      if (!ok(v.f, 50, 10000) || !ok(v.e, 1, 100) || !ok(v.d, 10, 1000)) return "焦点距離と口径は正の数 (接眼は1〜100mm) で入れてください。";
      var m = v.f / v.e;
      return [["倍率", num(m) + "倍"], ["適正倍率の目安", num(v.d / 2) + "〜" + num(v.d) + "倍"], ["最高倍率の目安", "約" + num(v.d * 2) + "倍"], ["判定", m > v.d * 2 ? "最高倍率の目安を超えています" : "最高倍率の目安の内側です"]];
    },
    tests: [[{"f":700,"e":20,"d":60}, "倍率 35倍"], [{"f":700,"e":8,"d":60}, "倍率 87.5倍"], [{"f":700,"e":4,"d":60}, "判定 最高倍率の目安を超えています"], [{"f":360,"e":4,"d":50}, "最高倍率の目安 約100倍"]]
  });

  KTOOL("shukou", {
    fields: [{ id: "d", label: "口径 (mm)", value: "60" }, { id: "f", label: "焦点距離 (mm。分からなければ0)", value: "700" }],
    run: function (v) {
      if (!ok(v.d, 10, 1000) || !ok(v.f, 0, 10000)) return "口径は10〜1000mm、焦点距離は0以上で入れてください。";
      var out = [["集光力", "肉眼の約" + num(Math.pow(v.d / 7, 2), 0) + "倍"], ["分解能", num(115.8 / v.d, 2) + "秒"]];
      if (v.f > 0) out.push(["F値", num(v.f / v.d)]);
      return out;
    },
    tests: [[{"d":60,"f":700}, "集光力 肉眼の約73倍"], [{"d":60,"f":700}, "分解能 1.93秒"], [{"d":102,"f":500}, "F値 4.9"], [{"d":50,"f":360}, "F値 7.2"]]
  });
})();
