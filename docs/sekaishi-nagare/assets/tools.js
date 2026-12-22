(function () {
  "use strict";
  function num(s) { var n = Number(String(s).match(/\d+/)[0]); return String(s).indexOf("前") === 0 ? -n : n; }
  function cent(y) { return (y < 0 ? "前" : "") + (Math.floor((Math.abs(y) - 1) / 100) + 1) + "世紀"; }
  KTOOL("century", {
    fields: [{ id: "era", label: "紀元", type: "select", options: [["ad", "紀元後(西暦)"], ["bc", "紀元前"]] },
             { id: "y", label: "年(1以上の整数)", value: 1453 }],
    run: function (v) {
      var y = v.y;
      if (!(y >= 1 && y <= 10000 && Math.floor(y) === y)) return "1以上の整数を入れてください。0年はありません。";
      var c = Math.floor((y - 1) / 100) + 1, a = (c - 1) * 100 + 1, b = c * 100, p = v.era === "bc" ? "前" : "";
      return p + y + "年は" + p + c + "世紀です。" + p + c + "世紀は、" + (p ? p + b + "年から" + p + a + "年まで" : a + "年から" + b + "年まで") + "です。";
    },
    tests: [[{ era: "ad", y: 800 }, "8世紀"], [{ era: "ad", y: 801 }, "9世紀"], [{ era: "bc", y: 221 }, "前3世紀"], [{ era: "bc", y: 200 }, "前2世紀"], [{ era: "ad", y: 0 }, "0年はありません"]]
  });
  var D = [["秦", "qin", "han"], ["前漢", "han", "hanWestEnd"], ["後漢", "hanEast", "hanEnd"], ["隋", "sui", "suiEnd"], ["唐", "suiEnd", "tangEnd"],
           ["北宋", "song", "nansong"], ["南宋", "nansong", "songEnd"], ["元", "yuan", "yuanEnd"], ["明", "yuanEnd", "mingEnd"],
           ["清(中国統治)", "mingEnd", "qingEnd"], ["ウマイヤ朝", "umayyad", "abbasid"], ["ムガル帝国", "mughal", "raj"]];
  function span(a, b) { return b - a - (a < 0 && b > 0 ? 1 : 0); }
  var opts = D.map(function (d, i) { return [String(i), d[0]]; });
  KTOOL("dynasty", {
    fields: [{ id: "a", label: "王朝1", type: "select", options: opts, value: "4" }, { id: "b", label: "王朝2", type: "select", options: opts, value: "8" }],
    run: function (v, f) {
      return [v.a, v.b].map(function (i) {
        var d = D[Number(i)], s = f[d[1]], e = f[d[2]];
        return [d[0], "およそ" + span(num(s), num(e)) + "年間 (" + s + "〜" + e + ")"];
      });
    },
    tests: [[{ a: "3", b: "4" }, "およそ37年間"], [{ a: "4", b: "8" }, "およそ289年間"], [{ a: "8", b: "0" }, "およそ276年間"], [{ a: "0", b: "1" }, "およそ15年間"], [{ a: "1", b: "0" }, "およそ214年間"]]
  });
})();
