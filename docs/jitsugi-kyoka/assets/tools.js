(function () {
  var MAJ = { "-7": "変ハ", "-6": "変ト", "-5": "変ニ", "-4": "変イ", "-3": "変ホ", "-2": "変ロ", "-1": "ヘ", "0": "ハ", "1": "ト", "2": "ニ", "3": "イ", "4": "ホ", "5": "ロ", "6": "嬰ヘ", "7": "嬰ハ" };
  var MIN = { "-7": "変イ", "-6": "変ホ", "-5": "変ロ", "-4": "ヘ", "-3": "ハ", "-2": "ト", "-1": "ニ", "0": "イ", "1": "ホ", "2": "ロ", "3": "嬰ヘ", "4": "嬰ハ", "5": "嬰ト", "6": "嬰ニ", "7": "嬰イ" };
  var NAMES = [["ド", "ハ", "C"], ["レ", "ニ", "D"], ["ミ", "ホ", "E"], ["ファ", "ヘ", "F"], ["ソ", "ト", "G"], ["ラ", "イ", "A"], ["シ", "ロ", "B"]];
  var keys = [["0", "調号なし"]];
  for (var i = 1; i <= 7; i++) keys.push([String(i), "シャープ" + i + "つ"]);
  for (var j = 1; j <= 7; j++) keys.push([String(-j), "フラット" + j + "つ"]);

  KTOOL("onmei", {
    fields: [{ id: "k", label: "調号", type: "select", options: keys, value: "0" },
      { id: "n", label: "調べたい階名", type: "select", options: NAMES.map(function (x, i) { return [String(i), x[0]]; }), value: "0" }],
    run: function (v) {
      var x = NAMES[Number(v.n)];
      return [["長調", MAJ[v.k] + "長調"], ["同じ調号の短調", MIN[v.k] + "短調"], [x[0] + "の日本の音名", x[1]], [x[0] + "の英語の音名", x[2]]];
    },
    tests: [[{ k: "1", n: "4" }, "ト長調"], [{ k: "-1", n: "0" }, "ニ短調"], [{ k: "-2", n: "4" }, "ソの日本の音名 ト"]]
  });

  KTOOL("onpu", {
    fields: [{ id: "w", label: "全音符の数", value: 0 }, { id: "h", label: "2分音符の数", value: 1 }, { id: "q", label: "4分音符の数", value: 1 },
      { id: "e", label: "8分音符の数", value: 2 }, { id: "s", label: "16分音符の数", value: 0 }, { id: "dq", label: "付点4分音符の数", value: 0 },
      { id: "m", label: "拍子", type: "select", options: [["2", "4分の2"], ["3", "4分の3"], ["4", "4分の4"], ["6", "8分の6"]], value: "4" }],
    run: function (v) {
      var a = [v.w, v.h, v.q, v.e, v.s, v.dq];
      if (a.some(function (x) { return !(x >= 0 && x % 1 === 0); })) return "数は0以上の整数で入れてください。";
      var total = v.w * 4 + v.h * 2 + v.q + v.e * 0.5 + v.s * 0.25 + v.dq * 1.5;
      var bar = v.m === "6" ? 3 : Number(v.m);
      var full = Math.floor(total / bar), rest = total - full * bar;
      return [["合計の長さ", "4分音符 " + total + "個分"], ["小節に直すと", full + "小節" + (rest ? "と 4分音符" + rest + "個分" : "ちょうど")]];
    },
    tests: [[{ w: 0, h: 1, q: 1, e: 2, s: 0, dq: 0, m: "4" }, "1小節ちょうど"], [{ w: 0, h: 0, q: 0, e: 6, s: 0, dq: 0, m: "6" }, "1小節ちょうど"], [{ w: 0, h: 0, q: 0, e: 0, s: 1, dq: 1, m: "2" }, "1.75"]]
  });

  KTOOL("haguruma", {
    fields: [{ id: "a", label: "駆動歯車の歯数", value: 40 }, { id: "b", label: "被動歯車の歯数", value: 20 }, { id: "n", label: "駆動歯車の回転数", value: 10 }],
    run: function (v) {
      if (!(v.a > 0 && v.b > 0 && v.n >= 0 && v.a % 1 === 0 && v.b % 1 === 0)) return "歯数は1以上の整数で入れてください。";
      var r = function (x) { return Math.round(x * 1000) / 1000; };
      return [["速度伝達比(被動歯数÷駆動歯数)", String(r(v.b / v.a))], ["被動歯車の回転数", r(v.n * v.a / v.b) + "回転"], ["回る向き(2枚がかみ合うとき)", "逆向き"]];
    },
    tests: [[{ a: 40, b: 20, n: 10 }, "20回転"], [{ a: 40, b: 20, n: 10 }, "0.5"], [{ a: 20, b: 60, n: 30 }, "10回転"]]
  });

  KTOOL("joho", {
    fields: [{ id: "bin", label: "2進数(0と1、16けたまで)", type: "text", value: "1101" }, { id: "dec", label: "10進数(0から65535)", value: 13 }, { id: "by", label: "バイト数", value: 2 }],
    run: function (v) {
      var out = [];
      out.push(["2進数→10進数", /^[01]{1,16}$/.test(v.bin) ? String(parseInt(v.bin, 2)) : "0と1を1〜16けたで入れてください"]);
      out.push(["10進数→2進数", v.dec >= 0 && v.dec <= 65535 && v.dec % 1 === 0 ? v.dec.toString(2) : "0〜65535の整数を入れてください"]);
      out.push(["バイト→ビット", v.by >= 0 ? (v.by * 8) + "ビット" : "0以上を入れてください"]);
      if (/^[01]{1,16}$/.test(v.bin)) out.push(["同じけた数で表せる通り数", Math.pow(2, v.bin.length) + "通り"]);
      return out;
    },
    tests: [[{ bin: "1101", dec: 13, by: 2 }, "13"], [{ bin: "00101101", dec: 45, by: 1 }, "101101"], [{ bin: "1111", dec: 0, by: 2 }, "16ビット"]]
  });

  KTOOL("keikaku", {
    fields: [{ id: "d", label: "テストまでの日数(2〜14)", value: 7 }, { id: "m", label: "1日に使える分数", value: 30 }],
    run: function (v) {
      if (!(v.d >= 2 && v.d <= 14 && v.d % 1 === 0 && v.m >= 10 && v.m <= 180)) return "日数は2〜14、分数は10〜180で入れてください。";
      var sub = ["音楽", "美術", "技術", "家庭", "保健体育"], out = [], n = v.d - 1;
      var first = Math.max(1, Math.ceil(n * 0.6));
      for (var i = 0; i < n; i++) {
        var t;
        if (i < first) {
          var lo = Math.floor(i * sub.length / first), hi = Math.max(lo + 1, Math.floor((i + 1) * sub.length / first));
          t = sub.slice(lo, hi).join("と") + "の用語と図";
        } else t = "間違えた所の解き直し";
        out.push([(i + 1) + "日目", t + "(" + v.m + "分)"]);
      }
      out.push([v.d + "日目", "軽く見直して早く寝る"]);
      return out;
    },
    tests: [[{ d: 7, m: 30 }, "7日目 軽く見直して早く寝る"], [{ d: 2, m: 20 }, "音楽と美術と技術と家庭と保健体育"]]
  });
})();
