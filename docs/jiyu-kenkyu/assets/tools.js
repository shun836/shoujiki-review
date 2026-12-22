/* 日程・平均・割合・字数の計算 (rules.py と同じ式。tests は rules.py も読んで解き直すので JSON の書き方にそろえる) */
(function () {
  var KENKYU = [["テーマと予想", 15], ["材料の準備", 10], ["実験・観察", 40], ["まとめ", 25], ["見直し", 10]];
  var KANSOU = [["本を読む", 40], ["メモを整理", 15], ["下書き", 25], ["清書と見直し", 20]];
  function halfUp(x, d) { var m = Math.pow(10, d == null ? 1 : d); return Math.floor(x * m + 0.5 + 1e-9) / m; }
  function nums(s) { return String(s).normalize("NFKC").trim().split(/[\s,、]+/).filter(Boolean).map(Number); }
  function allocate(n, phases) {
    var k = phases.length;
    if (n < k) return null;
    var q = phases.map(function (p) { return (n - k) * p[1]; });
    var days = q.map(function (x) { return 1 + Math.floor(x / 100); });
    var order = q.map(function (x, i) { return i; }).sort(function (a, b) { return (q[b] % 100) - (q[a] % 100) || a - b; });
    var rest = n - days.reduce(function (a, b) { return a + b; }, 0);
    order.slice(0, rest).forEach(function (i) { days[i] += 1; });
    return days;
  }
  function utc(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }
  function md(t) { var d = new Date(t); return (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日"; }
  KTOOL("nittei", {
    fields: [{ id: "s", label: "始める日", type: "date", value: "2027-07-21" },
      { id: "e", label: "仕上げたい日", type: "date", value: "2027-08-03" },
      { id: "k", label: "作る物", type: "select", options: [["kenkyu", "自由研究"], ["kansou", "読書感想文"]] }],
    run: function (v) {
      var a = utc(v.s), b = utc(v.e), n = Math.round((b - a) / 86400000) + 1;
      if (!(n >= 1 && n <= 90)) return "日付を確かめてください (仕上げたい日は始める日以降、90日まで)。";
      var phases = v.k === "kansou" ? KANSOU : KENKYU, days = allocate(n, phases);
      if (!days) return "使える日は" + n + "日です。" + phases.map(function (p) { return p[0]; }).join("、") + "を、1日に2つ以上まとめて進めましょう。";
      var cur = a, rows = phases.map(function (p, i) {
        var end = cur + (days[i] - 1) * 86400000, span = days[i] === 1 ? md(cur) : md(cur) + "〜" + md(end);
        cur = end + 86400000;
        return [p[0], span + " (" + days[i] + "日)"];
      });
      rows.push(["全体", n + "日"]);
      return rows;
    },
    tests: [[{"s":"2027-07-21","e":"2027-08-03","k":"kenkyu"}, "実験・観察 7月25日〜7月29日 (5日)"], [{"s":"2027-12-27","e":"2028-01-05","k":"kansou"}, "本を読む 12月27日〜12月29日 (3日)"], [{"s":"2027-03-28","e":"2027-04-03","k":"kenkyu"}, "見直し 4月3日 (1日)"], [{"s":"2027-08-01","e":"2027-08-03","k":"kenkyu"}, "使える日は3日です"]]
  });
  KTOOL("heikin", {
    fields: [{ id: "x", label: "記録した数 (空白か「、」で区切る)", type: "text", value: "12 15 14 15" }],
    run: function (v) {
      var x = nums(v.x);
      if (!x.length || x.length > 200 || x.some(function (n) { return !isFinite(n); })) return "数を空白か「、」で区切って入れてください。";
      var s = x.reduce(function (a, b) { return a + b; }, 0);
      return [["回数", x.length + "回"], ["合計", String(halfUp(s, 2))], ["平均", String(halfUp(s / x.length))]];
    },
    tests: [[{"x":"12 15 14 15"}, "平均 14"], [{"x":"24、28、26"}, "平均 26"], [{"x":"32 35 34"}, "平均 33.7"]]
  });
  KTOOL("wariai", {
    fields: [{ id: "x", label: "項目ごとの人数 (空白か「、」で区切る)", type: "text", value: "9 7 3 1" }],
    run: function (v) {
      var x = nums(v.x), s = x.reduce(function (a, b) { return a + b; }, 0);
      if (!x.length || x.length > 20 || x.some(function (n) { return !(n >= 0 && n === Math.floor(n)); }) || !(s > 0)) return "0以上の整数を空白か「、」で区切って入れてください (合計は1以上)。";
      var rows = x.map(function (n, i) { return ["項目" + (i + 1), halfUp(n * 100 / s) + "% (" + halfUp(n * 360 / s) + "度)"]; });
      rows.push(["合計", String(s)]);
      return rows;
    },
    tests: [[{"x":"9 7 3 1"}, "項目1 45% (162度)"], [{"x":"9 7 3 1"}, "項目4 5% (18度)"], [{"x":"1 1 1"}, "項目1 33.3% (120度)"]]
  });
  KTOOL("genkou", {
    fields: [{ id: "n", label: "指定の字数", type: "number", value: "800" }],
    run: function (v) {
      var n = Number(v.n);
      if (!(n >= 100 && n <= 10000 && n === Math.floor(n))) return "字数は100〜10000の整数で入れてください。";
      var a = Math.floor((n * 2 + 50) / 100) * 10;
      return [["はじめ", a + "字"], ["なか", (n - 2 * a) + "字"], ["おわり", a + "字"], ["400字詰めの枚数", halfUp(n / 400) + "枚"]];
    },
    tests: [[{"n":800}, "なか 480字"], [{"n":1200}, "はじめ 240字"], [{"n":2000}, "400字詰めの枚数 5枚"]]
  });
})();
