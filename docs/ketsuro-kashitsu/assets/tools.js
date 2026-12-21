(function () {
  "use strict";
  function es(t) { return 6.112 * Math.exp(17.62 * t / (243.12 + t)); }
  function dew(t, h) { var g = Math.log(h / 100) + 17.62 * t / (243.12 + t); return 243.12 * g / (17.62 - g); }
  function ah(t, h) { return 216.7 * es(t) * h / 100 / (t + 273.15); }
  function num() { return [].every.call(arguments, function (x) { return x !== "" && isFinite(+x); }); }
  function rh(h) { return h > 0 && h <= 100; }
  function temp(t) { return t >= -30 && t <= 50; }
  var NG = "数値を確かめてください (温度は-30〜50℃、湿度は1〜100%)";
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  var T = { id: "t", label: "室温(℃)", type: "number", value: "20" }, H = { id: "h", label: "湿度(%)", type: "number", value: "50" };
  var OUT = { id: "o", label: "外の気温(℃)", type: "number", value: "0" };
  KTOOL("roten", {
    fields: [T, H],
    run: function (v) {
      if (!num(v.t, v.h) || !temp(+v.t) || !rh(+v.h)) return NG;
      return "露点は約" + f1(dew(+v.t, +v.h)) + "℃です。これより冷たい面には水滴がつきます。水蒸気量は約" + f1(ah(+v.t, +v.h)) + "g/㎥です。";
    },
    tests: [[{ t: "20", h: "50" }, "約9.3℃"], [{ t: "22", h: "60" }, "約13.9℃"], [{ t: "20", h: "0" }, "確かめて"]]
  });
  KTOOL("mado", {
    fields: [T, H, OUT, { id: "u", label: "窓のU値(カタログの値)", type: "number", value: "6" }],
    run: function (v) {
      if (!num(v.t, v.h, v.o, v.u) || !temp(+v.t) || !temp(+v.o) || !rh(+v.h) || +v.u <= 0 || +v.u > 9) return NG + "。U値は0より大きく9以下です。";
      var s = +v.t - +v.u * 0.11 * (+v.t - +v.o), d = dew(+v.t, +v.h);
      return "内側の面は約" + f1(s) + "℃、露点は約" + f1(d) + "℃の見積もりです。" + (s < d ? "水滴がつきやすい条件です。" : "この計算では露点を上回っています。");
    },
    tests: [[{ t: "20", h: "50", o: "0", u: "6" }, "約6.8℃"], [{ t: "20", h: "50", o: "0", u: "2" }, "上回って"]]
  });
  KTOOL("mizu", {
    fields: [{ id: "j", label: "部屋の広さ(畳)", type: "number", value: "6" }, T, { id: "a", label: "今の湿度(%)", type: "number", value: "40" }, { id: "b", label: "目指す湿度(%)", type: "number", value: "50" }],
    run: function (v) {
      if (!num(v.j, v.t, v.a, v.b) || +v.j <= 0 || !temp(+v.t) || !rh(+v.a) || !rh(+v.b)) return NG;
      if (+v.b <= +v.a) return "目指す湿度を今より高くしてください。";
      var m = +v.j * 1.62 * 2.4 * (ah(+v.t, +v.b) - ah(+v.t, +v.a));
      return "空気の分は約" + Math.round(m) + "gです。換気や壁への吸い込みの分は別にかかります。";
    },
    tests: [[{ j: "6", t: "20", a: "40", b: "50" }, "約40g"], [{ j: "6", t: "20", a: "50", b: "40" }, "高く"]]
  });
  KTOOL("danbou", {
    fields: [OUT, { id: "h", label: "外の湿度(%)", type: "number", value: "50" }, { id: "t", label: "温めた後の室温(℃)", type: "number", value: "22" }],
    run: function (v) {
      if (!num(v.o, v.h, v.t) || !temp(+v.o) || !temp(+v.t) || !rh(+v.h)) return NG;
      var r = es(+v.o) * +v.h / es(+v.t);
      return r > 100 ? "この室温では飽和します。余った水は水滴になります。" : "水を足さない場合の湿度は約" + f1(r) + "%です。";
    },
    tests: [[{ o: "0", h: "50", t: "22" }, "約11.6%"], [{ o: "5", h: "50", t: "20" }, "約18.7%"]]
  });
  KTOOL("sentaku", {
    fields: [{ id: "w", label: "脱水後の重さ(kg)", type: "number", value: "3" }, { id: "d", label: "乾いた重さ(kg)", type: "number", value: "2" }],
    run: function (v) {
      if (!num(v.w, v.d) || +v.d < 0 || +v.w < +v.d) return "脱水後の重さは、乾いた重さ以上の数を入れてください。";
      var g = (+v.w - +v.d) * 1000;
      return "出る水は約" + Math.round(g) + "g。20℃の6畳の空気が含める量(約400g)の約" + f1(g / 404) + "倍です。";
    },
    tests: [[{ w: "3", d: "2" }, "約1000g"], [{ w: "1", d: "2" }, "以上"]]
  });
})();
