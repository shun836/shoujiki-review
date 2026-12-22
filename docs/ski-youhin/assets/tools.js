/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる */
(function () {
  function r1(x) { var y = Math.floor(x * 10 + 0.5) / 10; return (y === 0 ? 0 : y).toFixed(1); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  KTOOL("stock", {
    fields: [{ id: "h", label: "身長 (cm)", value: "170" }],
    run: function (v) {
      if (!ok(v.h, 90, 210)) return "身長は90〜210cmで入れてください。";
      var n = Math.floor(v.h * 0.7 / 5 + 0.5) * 5;
      return [["ストックの目安", "約" + n + "cm"], ["店で試す幅", (n - 5) + "〜" + (n + 5) + "cm"]];
    },
    tests: [[{"h":170}, "約120cm"], [{"h":150}, "約105cm"], [{"h":120}, "80〜90cm"]]
  });
  KTOOL("shado", {
    fields: [{ id: "m", label: "入れる数の種類", type: "select", options: [["deg", "角度 (度) → 勾配 (%)"], ["pct", "勾配 (%) → 角度 (度)"]] }, { id: "x", label: "数値", value: "15" }],
    run: function (v) {
      if (v.m === "deg") {
        if (!ok(v.x, 0, 60)) return "角度は0〜60度で入れてください。";
        return [["勾配", r1(Math.tan(v.x * Math.PI / 180) * 100) + "%"]];
      }
      if (!ok(v.x, 0, 175)) return "勾配は0〜175%で入れてください。";
      return [["角度", r1(Math.atan(v.x / 100) * 180 / Math.PI) + "度"]];
    },
    tests: [[{"m":"deg","x":15}, "26.8%"], [{"m":"deg","x":30}, "57.7%"], [{"m":"pct","x":100}, "45.0度"]]
  });
  KTOOL("kion", {
    fields: [{ id: "t", label: "ふもとの気温 (℃)", value: "5" }, { id: "h0", label: "ふもとの標高 (m)", value: "500" }, { id: "h1", label: "知りたい場所の標高 (m)", value: "1500" }],
    run: function (v) {
      if (!ok(v.t, -40, 40) || !ok(v.h0, 0, 3800) || !ok(v.h1, 0, 3800)) return "気温は-40〜40℃、標高は0〜3800mで入れてください。";
      return [["山の上の気温の目安", r1(v.t - 0.6 * (v.h1 - v.h0) / 100) + "℃"]];
    },
    tests: [[{"t":5,"h0":500,"h1":1500}, "-1.0℃"], [{"t":5,"h0":0,"h1":700}, "0.8℃"], [{"t":2,"h0":800,"h1":1800}, "-4.0℃"]]
  });
  var GLOVE = [["XS", 15.6], ["S", 16.4], ["M", 17.2], ["L", 18.2], ["XL", 19.1], ["XXL", 20.1]];
  KTOOL("tebukuro", {
    fields: [{ id: "x", label: "手の長さ (手首の線から中指の先まで・cm)", value: "17.2" }],
    run: function (v) {
      if (!ok(v.x, 14.5, 21)) return "この表は大人向けで、手長14.5〜21cmの範囲です。子どもは子ども用の表を見てください。";
      var best = GLOVE[0];
      GLOVE.forEach(function (g) { if (Math.abs(g[1] - v.x) < Math.abs(best[1] - v.x)) best = g; });
      return [["近いサイズ (サロモンの表)", best[0] + " (手長" + best[1] + "cm)"]];
    },
    tests: [[{"x":17.2}, "M"], [{"x":16.1}, "S"], [{"x":19.0}, "XL"]]
  });
  KTOOL("case", {
    fields: [{ id: "len", label: "板の長さ (cm)", value: "165" }, { id: "add", label: "足す余裕 (cm)", value: "10" }, { id: "k", label: "板の種類", type: "select", options: [["ski", "スキー板"], ["board", "スノーボード"]] }],
    run: function (v) {
      if (!ok(v.len, 60, 210) || !ok(v.add, 0, 40)) return "板は60〜210cm、余裕は0〜40cmで入れてください。";
      var n = v.len + v.add, limit = v.k === "ski" ? 215 : 172;
      return [["ケースの長さ", n + "cm以上"], ["ヤマト運輸の専用カバー (" + limit + "cm) と比べると", n <= limit ? "寸法内です" : "超えます。送り方を会社に確かめてください"]];
    },
    tests: [[{"len":165,"add":10,"k":"ski"}, "175cm以上"], [{"len":165,"add":10,"k":"board"}, "超えます"], [{"len":156,"add":10,"k":"board"}, "寸法内"]]
  });
})();
