/* 計算の式は rules.py で別に解き直す。tests は JSON の書き方にそろえる */
(function () {
  function isInt(x, lo, hi) { return typeof x === "number" && x % 1 === 0 && x >= lo && x <= hi; }
  function r1(x) { return (Math.floor(x * 10 + 0.5 + 1e-9) / 10).toFixed(1); }
  KTOOL("kubari", {
    fields: [{ id: "n", label: "人数", value: "5" }, { id: "s", label: "組の数 (1組52枚)", value: "1" }, { id: "j", label: "入れるジョーカーの枚数", value: "0" }],
    run: function (v) {
      if (!isInt(v.n, 2, 30) || !isInt(v.s, 1, 4) || !isInt(v.j, 0, 8)) return "人数は2〜30、組は1〜4、ジョーカーは0〜8の整数で入れてください。";
      var t = v.s * 52 + v.j;
      return "全部で" + t + "枚、1人" + Math.floor(t / v.n) + "枚で、余りは" + (t % v.n) + "枚です。";
    },
    tests: [[{"n":5,"s":1,"j":0}, "1人10枚で、余りは2枚"], [{"n":4,"s":1,"j":2}, "1人13枚で、余りは2枚"], [{"n":10,"s":2,"j":0}, "1人10枚で、余りは4枚"]]
  });
  KTOOL("nidice", {
    fields: [{ id: "t", label: "知りたい合計 (2〜12)", value: "7" }],
    run: function (v) {
      if (!isInt(v.t, 2, 12)) return "合計は2〜12の整数で入れてください。";
      var k = 6 - Math.abs(v.t - 7);
      return "36通りのうち" + k + "通り、約" + r1(k / 36 * 100) + "%です。";
    },
    tests: [[{"t":7}, "6通り、約16.7%"], [{"t":2}, "1通り、約2.8%"], [{"t":10}, "3通り、約8.3%"]]
  });
  KTOOL("hiku", {
    fields: [{ id: "d", label: "山札の枚数", value: "52" }, { id: "k", label: "当たりの枚数", value: "4" }, { id: "m", label: "戻さず引く枚数", value: "5" }],
    run: function (v) {
      if (!isInt(v.d, 1, 216) || !isInt(v.k, 0, v.d) || !isInt(v.m, 1, v.d)) return "山札は1〜216枚、当たりと引く枚数は山札以下の整数で入れてください。";
      var none = 1;
      for (var i = 0; i < v.m; i++) none *= Math.max(0, v.d - v.k - i) / (v.d - i);
      return "少なくとも1枚当たる確率は約" + r1((1 - none) * 100) + "%です。";
    },
    tests: [[{"d":52,"k":4,"m":1}, "約7.7%"], [{"d":52,"k":4,"m":5}, "約34.1%"], [{"d":54,"k":2,"m":1}, "約3.7%"]]
  });
  KTOOL("jikan", {
    fields: [{ id: "a", label: "準備と説明 (分)", value: "15" }, { id: "b", label: "1回の遊びの時間 (分)", value: "30" }, { id: "n", label: "回数", value: "2" }, { id: "c", label: "片付け (分)", value: "5" }],
    run: function (v) {
      if (!isInt(v.a, 0, 120) || !isInt(v.b, 1, 300) || !isInt(v.n, 1, 30) || !isInt(v.c, 0, 120)) return "時間は分の整数、回数は1〜30で入れてください。";
      var t = v.a + v.b * v.n + v.c, h = Math.floor(t / 60);
      return "合計は" + t + "分 (" + (h ? h + "時間" : "") + (t % 60) + "分) です。";
    },
    tests: [[{"a":15,"b":30,"n":2,"c":5}, "合計は80分"], [{"a":10,"b":20,"n":3,"c":5}, "合計は75分"], [{"a":5,"b":15,"n":1,"c":5}, "合計は25分"]]
  });
  KTOOL("tsukue", {
    fields: [{ id: "n", label: "人数 (向かい合わせに座る)", value: "4" }, { id: "b", label: "盤の一辺 (cm)", value: "40" }],
    run: function (v) {
      if (!isInt(v.n, 2, 12) || !isInt(v.b, 0, 100)) return "人数は2〜12、盤の一辺は0〜100cmの整数で入れてください。";
      return "長辺の目安は" + (Math.ceil(v.n / 2) * 60) + "cm、奥行きの目安は" + (v.b + 50) + "cmです。";
    },
    tests: [[{"n":4,"b":40}, "長辺の目安は120cm、奥行きの目安は90cm"], [{"n":5,"b":30}, "長辺の目安は180cm、奥行きの目安は80cm"], [{"n":2,"b":35}, "長辺の目安は60cm、奥行きの目安は85cm"]]
  });
  KTOOL("shiai", {
    fields: [{ id: "n", label: "参加する人数", value: "6" }],
    run: function (v) {
      if (!isInt(v.n, 2, 64)) return "人数は2〜64の整数で入れてください。";
      var p = 1;
      while (p < v.n) p *= 2;
      return "総当たりは" + (v.n * (v.n - 1) / 2) + "試合、トーナメントは" + (v.n - 1) + "試合 (1回戦を休む人は" + (p - v.n) + "人) です。";
    },
    tests: [[{"n":6}, "総当たりは15試合、トーナメントは5試合 (1回戦を休む人は2人)"], [{"n":8}, "総当たりは28試合、トーナメントは7試合"], [{"n":5}, "休む人は3人"]]
  });
})();
