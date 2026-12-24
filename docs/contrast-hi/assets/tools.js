KTOOL("contrast", {
  fields: [{ id: "fg", label: "文字や線の色 (#を付けた6桁)", type: "text", value: "#767676" },
           { id: "bg", label: "背景の色 (#を付けた6桁)", type: "text", value: "#ffffff" }],
  run: function (v) {
    function L(s) {
      var m = /^#?([0-9a-f]{6})$/i.exec(String(s).trim());
      if (!m) return null;
      var w = [0.2126, 0.7152, 0.0722], sum = 0;
      for (var i = 0; i < 3; i++) {
        var c = parseInt(m[1].substr(i * 2, 2), 16) / 255;
        sum += w[i] * (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
      }
      return sum;
    }
    var a = L(v.fg), b = L(v.bg);
    if (a === null || b === null) return "色は #767676 のような6桁で入れてください";
    var r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    var t = (Math.floor(r * 10000) / 10000).toFixed(4);
    return "比は約 " + t + ":1。3:1は" + (r >= 3 ? "満たす" : "満たさない") + "、4.5:1は" + (r >= 4.5 ? "満たす" : "満たさない") + "、7:1は" + (r >= 7 ? "満たす" : "満たさない");
  },
  tests: [[{ fg: "#767676", bg: "#ffffff" }, "比は約 4.5422:1。3:1は満たす、4.5:1は満たす、7:1は満たさない"],
          [{ fg: "#000000", bg: "#ffffff" }, "比は約 21.0000:1。3:1は満たす、4.5:1は満たす、7:1は満たす"],
          [{ fg: "#959595", bg: "#ffffff" }, "比は約 2.9953:1。3:1は満たさない、4.5:1は満たさない、7:1は満たさない"]]
});
