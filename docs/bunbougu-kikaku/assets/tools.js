KTOOL("nanhon", {
  fields: [{ id: "n", label: "手元にある芯の本数", value: 40 }, { id: "d", label: "1日に使う本数の目安", value: 0.5 }],
  run: function (v) { return v.n >= 0 && v.d > 0 ? "約" + Math.floor(v.n / v.d) + "日分です。" : "0より大きい数を入れてください。"; },
  tests: [[{ n: 40, d: 0.5 }, "約80日分"], [{ n: 10, d: 3 }, "約3日分"], [{ n: 5, d: 0 }, "0より大きい"]]
});
KTOOL("gyo", {
  fields: [{ id: "h", label: "書く欄の高さ (mm)", value: 210 }, { id: "p", label: "罫の幅 (mm、手元で測った値)", value: 7 }],
  run: function (v) { return v.h > 0 && v.p > 0 ? "約" + Math.floor(v.h / v.p) + "行書けます。" : "0より大きい数を入れてください。"; },
  tests: [[{ h: 210, p: 7 }, "約30行"], [{ h: 100, p: 6 }, "約16行"]]
});
KTOOL("mai", {
  fields: [{ id: "n", label: "作りたい数 (通数や貼る数)", value: 30 }, { id: "m", label: "1枚あたりの数 (面数。封筒は1)", value: 12 }, { id: "y", label: "失敗に備える予備の枚数", value: 1 }],
  run: function (v) { return v.n > 0 && v.m > 0 && v.y >= 0 ? "用意する数は" + (Math.ceil(v.n / v.m) + v.y) + "枚です。" : "正しい数を入れてください。"; },
  tests: [[{ n: 30, m: 12, y: 0 }, "3枚"], [{ n: 30, m: 12, y: 1 }, "4枚"], [{ n: 20, m: 1, y: 2 }, "22枚"]]
});
KTOOL("mochi", {
  fields: [{ id: "n", label: "手元にある用紙の枚数", value: 500 }, { id: "d", label: "1日に印刷する枚数", value: 8 }],
  run: function (v) { return v.n >= 0 && v.d > 0 ? "約" + Math.floor(v.n / v.d) + "日分です。" : "0より大きい数を入れてください。"; },
  tests: [[{ n: 500, d: 8 }, "約62日分"], [{ n: 100, d: 10 }, "約10日分"]]
});
KTOOL("hi", {
  fields: [{ id: "a", label: "写真の長辺 (比の数でよい)", value: 4 }, { id: "b", label: "写真の短辺", value: 3 }, { id: "c", label: "用紙の長辺 (測った値)", value: 127 }, { id: "d", label: "用紙の短辺", value: 89 }],
  run: function (v) {
    if (!(v.a >= v.b && v.b > 0 && v.c >= v.d && v.d > 0)) return "長辺と短辺を正しく入れてください。";
    var p = v.a / v.b, q = v.c / v.d, r = Math.round((1 - Math.min(p, q) / Math.max(p, q)) * 1000) / 10;
    var head = "写真の比 " + p.toFixed(2) + "、用紙の比 " + q.toFixed(2) + "。";
    return r === 0 ? head + "そのまま入ります。" : head + "用紙いっぱいに印刷すると、" + (p > q ? "長辺" : "短辺") + "の方向が約" + r + "%切れます。";
  },
  tests: [[{ a: 3, b: 2, c: 150, d: 100 }, "そのまま"], [{ a: 4, b: 3, c: 150, d: 100 }, "短辺の方向が約11.1%"], [{ a: 16, b: 9, c: 150, d: 100 }, "長辺の方向が約15.6%"]]
});
