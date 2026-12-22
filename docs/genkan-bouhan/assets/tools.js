/* 計算の式は rules.py と同じ */
(function () {
  function r1(x) { return (Math.floor(x * 10 + 0.5) / 10).toFixed(1); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  KTOOL("shoes", {
    fields: [{ id: "w", label: "靴箱の内側の幅 (cm)", value: "75" }, { id: "s", label: "1足の幅 (cm・当サイトの目安は23)", value: "23" }, { id: "n", label: "段の数", value: "5" }],
    run: function (v) {
      if (!ok(v.w, 20, 300) || !ok(v.s, 10, 40) || !ok(v.n, 1, 20) || v.n % 1) return "幅は20〜300cm、1足は10〜40cm、段は1〜20の整数で入れてください。";
      var one = Math.floor(v.w / v.s);
      return [["1段に並ぶ数", one + "足"], ["全部の段で", one * v.n + "足"]];
    },
    tests: [[{"w":75,"s":23,"n":5}, "15足"], [{"w":100,"s":23,"n":4}, "16足"], [{"w":60,"s":23,"n":3}, "6足"]]
  });
  KTOOL("takuhai", {
    fields: [{ id: "a", label: "箱の受取可能な幅 (mm)", value: "300" }, { id: "b", label: "箱の受取可能な高さ (mm)", value: "395" }, { id: "c", label: "箱の受取可能な奥行 (mm)", value: "215" },
      { id: "x", label: "荷物の辺1 (mm)", value: "340" }, { id: "y", label: "荷物の辺2 (mm)", value: "250" }, { id: "z", label: "荷物の辺3 (mm)", value: "100" }],
    run: function (v) {
      var box = [v.a, v.b, v.c], p = [v.x, v.y, v.z];
      if (!box.concat(p).every(function (n) { return ok(n, 1, 3000); })) return "寸法は1〜3000mmの数で入れてください。";
      var s = function (a) { return a.slice().sort(function (x, y) { return x - y; }); };
      var B = s(box), P = s(p), fit = P.every(function (n, i) { return n <= B[i]; });
      return [["寸法の比較", fit ? "向きを合わせれば内寸に収まります" : "内寸を超える辺があります"], ["荷物の3辺の合計", (v.x + v.y + v.z) / 10 + "cm"]];
    },
    tests: [[{"a":300,"b":395,"c":215,"x":340,"y":200,"z":100}, "収まります"], [{"a":300,"b":395,"c":215,"x":340,"y":320,"z":230}, "超える辺"], [{"a":300,"b":395,"c":215,"x":400,"y":100,"z":100}, "超える辺"]]
  });
  KTOOL("rokuga", {
    fields: [{ id: "m", label: "ビットレート (Mbps)", value: "2" }, { id: "h", label: "1日に録画する時間", value: "24" }, { id: "g", label: "保存できる容量 (GB)", value: "128" }],
    run: function (v) {
      if (!ok(v.m, 0.1, 100) || !ok(v.h, 0.1, 24) || !ok(v.g, 1, 100000)) return "ビットレートは0.1〜100Mbps、時間は0.1〜24、容量は1GB以上で入れてください。";
      var d = v.m * 3600 * v.h / 8 / 1000;
      return [["1日の録画量", "約" + r1(d) + "GB"], ["残る日数の目安", "約" + r1(v.g / d) + "日"]];
    },
    tests: [[{"m":2,"h":24,"g":128}, "約5.9日"], [{"m":2,"h":2,"g":64}, "約35.6日"], [{"m":4,"h":24,"g":128}, "約3.0日"]]
  });
  KTOOL("mat", {
    fields: [{ id: "w", label: "マットを置ける幅 (cm)", value: "90" }, { id: "d", label: "置ける奥行き (cm)", value: "60" }, { id: "g", label: "扉の下のすき間 (mm・扉の下に敷かないときは0)", value: "10" }],
    run: function (v) {
      if (!ok(v.w, 30, 300) || !ok(v.d, 20, 200) || !ok(v.g, 0, 100)) return "幅は30〜300cm、奥行きは20〜200cm、すき間は0〜100mmで入れてください。";
      var out = [["幅の目安", "約" + (v.w - 10) + "cmまで"], ["奥行きの目安", "約" + (v.d - 5) + "cmまで"]];
      if (v.g > 0) out.push(["厚さ", v.g + "mmより薄い物"]);
      return out;
    },
    tests: [[{"w":90,"d":60,"g":10}, "約80cm"], [{"w":120,"d":50,"g":0}, "約110cm"], [{"w":75,"d":45,"g":8}, "8mmより薄い"]]
  });
  KTOOL("sukima", {
    fields: [{ id: "w", label: "扉の幅 (cm)", value: "90" }, { id: "h", label: "扉の高さ (cm)", value: "200" }, { id: "k", label: "下の辺も貼る", type: "select", options: [["no", "上と左右の3辺"], ["yes", "下を足して4辺"]] }],
    run: function (v) {
      if (!ok(v.w, 30, 200) || !ok(v.h, 100, 300)) return "幅は30〜200cm、高さは100〜300cmで入れてください。";
      var n = v.h * 2 + v.w * (v.k === "yes" ? 2 : 1);
      return [["辺の合計", n + "cm"], ["1割の余裕を足す", "約" + r1(n * 1.1 / 100) + "m"]];
    },
    tests: [[{"w":90,"h":200,"k":"no"}, "490cm"], [{"w":90,"h":200,"k":"yes"}, "580cm"], [{"w":80,"h":190,"k":"no"}, "約5.1m"]]
  });
})();
