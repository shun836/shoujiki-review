/* 呼び・工具の値と式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が解き直す) */
(function () {
  var PITCH = { 3: 0.5, 4: 0.7, 5: 0.8, 6: 1, 8: 1.25, 10: 1.5, 12: 1.75 };
  var DRIVER = { 3: "No.1", 4: "No.2", 5: "No.2", 6: "No.3", 8: "No.4", 10: "No.4" };
  var SPANNER = { 3: "5.5", 4: "7", 5: "8", 6: "10", 8: "13", 10: "16か17", 12: "18か19" };
  var HEXKEY = { 3: "2.5", 4: "3", 5: "4", 6: "5", 8: "6", 10: "8", 12: "10" };
  function r1(x) { return String(Math.floor(x * 10 + 0.5 + 1e-9) / 10); }
  function num(x, lo, hi) { return x !== "" && Number(x) >= lo && Number(x) <= hi; }

  KTOOL("yobi", {
    fields: [{ id: "d", label: "測った直径 (mm)", type: "number", value: "3.9" },
      { id: "n", label: "ピッチを測った山の間の数 (測らないなら0)", type: "number", value: "10" },
      { id: "s", label: "その長さ (mm)", type: "number", value: "7" }],
    run: function (v) {
      if (!num(v.d, 0.5, 40) || !num(v.n, 0, 200) || !num(v.s, 0, 300)) return "正しい数を入れてください。";
      var d = Number(v.d), n = Math.floor(Number(v.n)), s = Number(v.s), m = null, best = 99;
      Object.keys(PITCH).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
        if (Math.abs(k - d) < best) { best = Math.abs(k - d); m = k; }
      });
      if (best > 0.35) m = null;
      var out = [["近い呼び", m ? "M" + m : "M3〜M12の範囲で合うものなし"]];
      if (n > 0 && s > 0) {
        var p = s / n;
        out.push(["測ったピッチ", Math.floor(p * 100 + 0.5 + 1e-9) / 100 + "mm"]);
        if (m) out.push(["並目との比較", Math.abs(p - PITCH[m]) <= 0.07 ? "並目" + PITCH[m] + "mmに近い" : "並目" + PITCH[m] + "mmと違う (細目かインチねじの可能性)"]);
      }
      return out;
    },
    tests: [[{"d":3.9,"n":10,"s":7}, "並目0.7mmに近い"], [{"d":5.8,"n":8,"s":8}, "M6"], [{"d":4.8,"n":0,"s":0}, "M5"], [{"d":7,"n":0,"s":0}, "合うものなし"], [{"d":6,"n":10,"s":7.5}, "並目1mmと違う"]]
  });

  KTOOL("koguchi", {
    fields: [{ id: "m", label: "ねじの呼び", type: "select", options: [["3", "M3"], ["4", "M4"], ["5", "M5"], ["6", "M6"], ["8", "M8"], ["10", "M10"], ["12", "M12"]] }],
    run: function (v) {
      var m = Number(v.m);
      return [["プラスの番号 (小ねじ)", DRIVER[m] || "図の表の範囲外"], ["六角ボルトのスパナ", SPANNER[m] + "mm"], ["六角穴付きボルトのレンチ", HEXKEY[m] + "mm"]];
    },
    tests: [[{"m":"6"}, "No.3"], [{"m":"8"}, "13mm"], [{"m":"10"}, "16か17mm"], [{"m":"12"}, "図の表の範囲外"]]
  });

  KTOOL("kinagasa", {
    fields: [{ id: "t", label: "取り付ける板の厚み t (mm)", type: "number", value: "15" },
      { id: "b", label: "相手の木の厚み b (mm)", type: "number", value: "40" }],
    run: function (v) {
      if (!num(v.t, 1, 200) || !num(v.b, 1, 300)) return "厚みを正しく入れてください。";
      var t = Number(v.t), b = Number(v.b), lo = 2 * t, hi = 3 * t, lim = t + b, msg;
      if (lo < lim) msg = hi < lim ? r1(lo) + "〜" + r1(hi) + "mm" : r1(lo) + "mm以上で" + r1(lim) + "mm未満";
      else if (t + 20 < lim) msg = r1(t + 20) + "mm以上で" + r1(lim) + "mm未満";
      else msg = "目安を満たす長さがないので店で相談";
      return [["長さの目安", msg], ["貫通しない条件", r1(lim) + "mmより短い"]];
    },
    tests: [[{"t":15,"b":40}, "30〜45mm"], [{"t":18,"b":24}, "36mm以上で42mm未満"], [{"t":30,"b":25}, "50mm以上で55mm未満"], [{"t":20,"b":18}, "店で相談"]]
  });

  KTOOL("caster", {
    fields: [{ id: "w", label: "台と載せる物を合わせた重さ (kg)", type: "number", value: "112" },
      { id: "n", label: "キャスターの数", type: "select", options: [["4", "4個"], ["3", "3個"], ["6", "6個"]] }],
    run: function (v) {
      if (!num(v.w, 1, 2000)) return "重さを正しく入れてください。";
      var w = Number(v.w), n = Number(v.n), need = Math.ceil(w / (n * 0.8) * 10 - 1e-9) / 10;
      return [["1個が受ける重さ", r1(w / n) + "kg"], ["選ぶ許容荷重の目安", need + "kg以上"], ["daNで表すと", "約" + r1(need / 1.02) + "daN以上"]];
    },
    tests: [[{"w":112,"n":"4"}, "35kg以上"], [{"w":60,"n":"4"}, "18.8kg以上"], [{"w":90,"n":"3"}, "37.5kg以上"]]
  });
})();
