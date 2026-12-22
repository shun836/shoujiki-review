var PAIRS = [["無知の知", "ソクラテス"], ["イデア", "プラトン"], ["中庸", "アリストテレス"], ["仁と礼", "孔子"], ["性善説", "孟子"], ["兼愛", "墨子"], ["只管打坐", "道元"], ["悪人正機", "親鸞"], ["方法的懐疑", "デカルト"], ["一般意志", "ルソー"], ["定言命法", "カント"], ["他者危害原理", "ミル"], ["無知のヴェール", "ロールズ"], ["ケイパビリティ", "セン"]];
function opts(list) { return [["", "選んでください"]].concat(list.map(function (x) { return [x, x]; })); }
KTOOL("kumiawase", {
  fields: [{ id: "w", label: "言葉", type: "select", options: opts(PAIRS.map(function (p) { return p[0]; })) },
    { id: "a", label: "この言葉の人は？", type: "select", options: opts(PAIRS.map(function (p) { return p[1]; }).sort()) }],
  run: function (v) {
    var p = PAIRS.filter(function (x) { return x[0] === v.w; })[0];
    if (!p || !v.a) return "言葉と人名を選んでください。";
    return v.a === p[1] ? "正解です。" + p[0] + " は " + p[1] + " です。" : "違います。もう一度考えてみましょう。";
  },
  tests: [[{ w: "無知の知", a: "ソクラテス" }, "正解"], [{ w: "悪人正機", a: "道元" }, "違います"], [{ w: "", a: "" }, "選んでください"]]
});
var CONF = [["理は心そのものである", "心即理", "性即理"], ["本性こそ理である", "性即理", "心即理"], ["不足と超過の間の適切さ", "中庸", "中道"], ["快楽と苦行の両極端を避ける道", "中道", "中庸"], ["情念に動かされない心", "アパテイア", "アタラクシア"], ["苦痛のない静かな心", "アタラクシア", "アパテイア"], ["公共の利益を目指す意志", "一般意志", "全体意志"], ["私的な意志を寄せ集めたもの", "全体意志", "一般意志"], ["阿弥陀仏の名をとなえる", "念仏", "題目"], ["法華経の題名をとなえる", "題目", "念仏"]];
KTOOL("miwake", {
  fields: [{ id: "q", label: "説明", type: "select", options: opts(CONF.map(function (c) { return c[0]; })) },
    { id: "a", label: "当てはまる言葉", type: "select", options: opts(["心即理", "性即理", "中庸", "中道", "アパテイア", "アタラクシア", "一般意志", "全体意志", "念仏", "題目"]) }],
  run: function (v) {
    var c = CONF.filter(function (x) { return x[0] === v.q; })[0];
    if (!c || !v.a) return "説明と言葉を選んでください。";
    if (v.a === c[1]) return "正解です。紛らわしい相手は " + c[2] + " です。";
    return v.a === c[2] ? "惜しい。それは対になる言葉です。" : "違います。別の組の言葉です。";
  },
  tests: [[{ q: "理は心そのものである", a: "心即理" }, "正解"], [{ q: "理は心そのものである", a: "性即理" }, "惜しい"], [{ q: "情念に動かされない心", a: "念仏" }, "違います"]]
});
var YEARS = { "ソクラテス": -469, "アリストテレス": -384, "アウグスティヌス": 354, "最澄": 767, "朱熹": 1130, "親鸞": 1173, "王陽明": 1472, "デカルト": 1596, "本居宣長": 1730, "ヘーゲル": 1770, "福沢諭吉": 1835, "サルトル": 1905 };
var NAMES = Object.keys(YEARS);
function pick(id, label, v) { return { id: id, label: label, type: "select", options: opts(NAMES), value: v }; }
KTOOL("nenrei-jun", {
  fields: [pick("a", "1番目に古いと思う人", ""), pick("b", "2番目", ""), pick("c", "3番目 (いちばん新しい)", "")],
  run: function (v) {
    var n = [v.a, v.b, v.c];
    if (n.some(function (x) { return !x; }) || n[0] === n[1] || n[1] === n[2] || n[0] === n[2]) return "違う3人を選んでください。";
    var s = n.slice().sort(function (x, y) { return YEARS[x] - YEARS[y]; });
    var order = s.join(" → ");
    return s.join() === n.join() ? "正解です。古い順は " + order + " です。" : "順番が違います。古い順は " + order + " です。";
  },
  tests: [[{ a: "ソクラテス", b: "朱熹", c: "デカルト" }, "正解"], [{ a: "サルトル", b: "朱熹", c: "親鸞" }, "順番が違います"], [{ a: "親鸞", b: "親鸞", c: "最澄" }, "違う3人"]]
});
KTOOL("fukushu", {
  fields: [{ id: "d", label: "学んだ日", type: "date", value: "2027-04-12" }],
  run: function (v) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v.d || "");
    if (!m) return "日付を入れてください。";
    var base = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    return [1, 3, 7, 21].map(function (n) {
      var t = new Date(base + n * 86400000);
      return [n + "日後", (t.getUTCMonth() + 1) + "月" + t.getUTCDate() + "日"];
    });
  },
  tests: [[{ d: "2027-04-12" }, "1日後 4月13日"], [{ d: "2027-04-28" }, "3日後 5月1日"], [{ d: "" }, "日付を入れて"]]
});
