/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す) */
(function () {
  var WD = "日月火水木金土", DAY = 86400000;
  function day(y, m, d) { return Date.UTC(y, m - 1, d); }
  function fmt(t) { var x = new Date(t); return (x.getUTCMonth() + 1) + "月" + x.getUTCDate() + "日(" + WD[x.getUTCDay()] + ")"; }
  function wd(t) { return new Date(t).getUTCDay(); }
  function num(x) { return String(Math.round(x * 100) / 100); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }
  function shunbun(y) { return Math.floor(20.8431 + 0.242194 * (y - 1980)) - Math.floor((y - 1980) / 4); }

  KTOOL("gyakusan", {
    fields: [{ id: "y", label: "こどもの日を迎える年", value: "2027" }],
    run: function (v) {
      if (v.y !== Math.floor(v.y) || !ok(v.y, 2027, 2099)) return "2027〜2099の年を整数で入れてください。";
      var s = day(v.y, 3, shunbun(v.y)), h = day(v.y, 5, 5), end = day(v.y, 4, 20);
      var sat = end; while (wd(sat) !== 6) sat -= DAY;
      var a = h + DAY; while (wd(a) !== 6) a += DAY;
      return [["春分の日(計算)", fmt(s)], ["お彼岸明け", fmt(s + 3 * DAY)], ["飾り終える前の最後の土曜", fmt(sat)], ["2週間前", fmt(h - 14 * DAY)],
        ["1週間前", fmt(h - 7 * DAY)], ["宵節句", fmt(h - DAY)], ["こどもの日", fmt(h)], ["片づけ候補の最初の土曜", fmt(a)]];
    },
    tests: [[{"y":2027}, "お彼岸明け 3月24日(水)"], [{"y":2027}, "1週間前 4月28日(水)"], [{"y":2027}, "飾り終える前の最後の土曜 4月17日(土)"], [{"y":2027}, "片づけ候補の最初の土曜 5月8日(土)"], [{"y":2028}, "春分の日(計算) 3月20日(月)"], [{"y":2028}, "こどもの日 5月5日(金)"]]
  });

  KTOOL("sunpou", {
    fields: [{ id: "w", label: "飾りの幅 (cm)", value: "48" }, { id: "d", label: "飾りの奥行 (cm)", value: "32" }, { id: "h", label: "飾りの高さ (cm)", value: "45" },
      { id: "sw", label: "置き場所の幅 (cm)", value: "60" }, { id: "sd", label: "置き場所の奥行 (cm)", value: "34" }, { id: "sh", label: "置き場所の高さ (cm)", value: "60" }],
    run: function (v) {
      if (![v.w, v.d, v.h, v.sw, v.sd, v.sh].every(function (x) { return ok(x, 1, 1000); })) return "すべて1〜1000の数字で入れてください。";
      function f(need, have) { return "必要" + num(need) + "cm: " + (have >= need ? "入ります" : "あと" + num(need - have) + "cm足りません"); }
      return [["幅", f(v.w + 6, v.sw)], ["奥行", f(v.d + 3, v.sd)], ["高さ", f(v.h + 5, v.sh)]];
    },
    tests: [[{"w":48,"d":32,"h":45,"sw":60,"sd":34,"sh":60}, "幅 必要54cm: 入ります"], [{"w":48,"d":32,"h":45,"sw":60,"sd":34,"sh":60}, "奥行 必要35cm: あと1cm足りません"], [{"w":48,"d":32,"h":45,"sw":50,"sd":40,"sh":50}, "高さ 必要50cm: 入ります"]]
  });

  KTOOL("veranda", {
    fields: [{ id: "big", label: "いちばん大きい鯉の長さ (cm)", value: "120" }, { id: "low", label: "いちばん下に結ぶ鯉の長さ (cm)", value: "80" },
      { id: "tie", label: "その鯉を結ぶ位置の高さ (床から cm)", value: "200" }, { id: "rail", label: "手すりの高さ (床から cm)", value: "110" },
      { id: "side", label: "ポールから横の壁・仕切りまで (cm)", value: "150" }, { id: "t", label: "手すりの太さ・厚み (cm)", value: "8" },
      { id: "lo", label: "器具が対応する最小 (cm)", value: "3" }, { id: "hi", label: "器具が対応する最大 (cm)", value: "15" }],
    run: function (v) {
      if (![v.big, v.low, v.tie, v.rail, v.side, v.t, v.lo, v.hi].every(function (x) { return ok(x, 0, 1000); }) || v.lo > v.hi) return "0〜1000の数字で、最小は最大以下にしてください。";
      var need = v.big + 30, tail = v.tie - v.low;
      return [["横の空き", "必要" + num(need) + "cm: " + (v.side >= need ? "足ります" : "あと" + num(need - v.side) + "cm足りません")],
        ["垂れた尾の高さ", tail <= 0 ? "床に届きます" : "床から" + num(tail) + "cm: " + (tail < v.rail ? "手すりより下に垂れます (手すりの内側なら当たり、外側なら下の階に注意)" : "手すりより上です")],
        ["器具の対応", v.t >= v.lo && v.t <= v.hi ? "範囲内です" : "範囲外です"]];
    },
    tests: [[{"big":120,"low":80,"tie":200,"rail":110,"side":150,"t":8,"lo":3,"hi":15}, "横の空き 必要150cm: 足ります"], [{"big":150,"low":100,"tie":200,"rail":110,"side":150,"t":20,"lo":3,"hi":15}, "横の空き 必要180cm: あと30cm足りません"], [{"big":150,"low":100,"tie":200,"rail":110,"side":150,"t":20,"lo":3,"hi":15}, "床から100cm: 手すりより下"], [{"big":150,"low":100,"tie":200,"rail":110,"side":150,"t":20,"lo":3,"hi":15}, "器具の対応 範囲外"], [{"big":120,"low":80,"tie":200,"rail":110,"side":150,"t":8,"lo":3,"hi":15}, "床から120cm: 手すりより上"]]
  });

  var YN = [["0", "出勤する"], ["1", "休む"]];
  KTOOL("renkyu", {
    fields: [{ id: "a", type: "select", options: YN, label: "4月30日(金)", value: "0" }, { id: "b", type: "select", options: YN, label: "5月6日(木)", value: "0" }, { id: "c", type: "select", options: YN, label: "5月7日(金)", value: "0" }],
    run: function (v) {
      var off = { "4/29": 1, "5/1": 1, "5/2": 1, "5/3": 1, "5/4": 1, "5/5": 1, "5/8": 1, "5/9": 1 };
      if (v.a === "1") off["4/30"] = 1;
      if (v.b === "1") off["5/6"] = 1;
      if (v.c === "1") off["5/7"] = 1;
      function key(t) { var x = new Date(t); return (x.getUTCMonth() + 1) + "/" + x.getUTCDate(); }
      var s = day(2027, 5, 5), e = s;
      while (off[key(s - DAY)]) s -= DAY;
      while (off[key(e + DAY)]) e += DAY;
      return [["こどもの日を含む連休", fmt(s) + "〜" + fmt(e)], ["日数", num((e - s) / DAY + 1) + "日"]];
    },
    tests: [[{"a":"0","b":"0","c":"0"}, "日数 5日"], [{"a":"1","b":"0","c":"0"}, "4月29日(木)〜5月5日(水)"], [{"a":"0","b":"1","c":"0"}, "日数 6日"], [{"a":"0","b":"1","c":"1"}, "5月1日(土)〜5月9日(日)"], [{"a":"1","b":"1","c":"1"}, "日数 11日"], [{"a":"0","b":"0","c":"1"}, "日数 5日"]]
  });
})();
