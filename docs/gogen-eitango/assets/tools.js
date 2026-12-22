(function () {
  "use strict";
  // 収録語: [部品, 手がかり, 今の意味]
  var WORDS = {
    transport: ["trans (向こうへ) + port (運ぶ)", "向こうへ運ぶ", "輸送する"],
    export: ["ex (外へ) + port (運ぶ)", "外へ運ぶ", "輸出する"],
    "import": ["im (中へ) + port (運ぶ)", "中へ運ぶ", "輸入する"],
    report: ["re (元へ) + port (運ぶ)", "持ち帰る", "報告する"],
    support: ["sup (下から) + port (運ぶ)", "下から運ぶ", "支える"],
    portable: ["port (運ぶ) + able (できる)", "運べる", "持ち運べる"],
    inspect: ["in (中を) + spect (見る)", "中を見る", "点検する"],
    respect: ["re (振り返って) + spect (見る)", "振り返って見る", "尊敬する"],
    suspect: ["su (下から) + spect (見る)", "下から見る", "疑う"],
    expect: ["ex (外を) + pect (見る)", "外を見て待つ", "予期する"],
    predict: ["pre (先に) + dict (言う)", "先に言う", "予測する"],
    contradict: ["contra (反対に) + dict (言う)", "反対を言う", "矛盾する"],
    describe: ["de (下へ) + scribe (書く)", "書き下ろす", "描写する"],
    prescribe: ["pre (前もって) + scribe (書く)", "前もって書く", "指示する・処方する"],
    photograph: ["photo (光) + graph (描く)", "光で描く", "写真"],
    produce: ["pro (前へ) + duce (導く)", "前へ導き出す", "生産する"],
    reduce: ["re (元へ) + duce (導く)", "引き戻す", "減らす"],
    introduce: ["intro (中へ) + duce (導く)", "中へ導く", "紹介する・導入する"],
    construct: ["con (一緒に) + struct (積む)", "積み上げる", "建設する"],
    attract: ["at (向かって) + tract (引く)", "引き寄せる", "引き付ける"],
    extract: ["ex (外へ) + tract (引く)", "引き出す", "抽出する"],
    express: ["ex (外へ) + press (押す)", "押し出す", "表現する"],
    impress: ["im (上に) + press (押す)", "押し付ける", "感銘を与える"],
    postpone: ["post (後に) + pone (置く)", "後ろに置く", "延期する"],
    propose: ["pro (前に) + pose (置く)", "前に出して置く", "提案する"],
    permit: ["per (通して) + mit (送る)", "通して行かせる", "許可する"],
    submit: ["sub (下へ) + mit (送る)", "下へ出す", "提出する・従う"],
    transmit: ["trans (向こうへ) + mit (送る)", "向こうへ送る", "伝える"],
    accept: ["ac (向かって) + cept (取る)", "受け取る", "受け入れる"],
    receive: ["re (元へ) + ceive (取る)", "取り戻す", "受け取る"],
    exceed: ["ex (外へ) + ceed (行く)", "外へ行く", "超える"],
    convert: ["con (すっかり) + vert (回す)", "向きを変える", "転換する"],
    include: ["in (中へ) + clude (閉じる)", "中に閉じる", "含む"],
    exclude: ["ex (外へ) + clude (閉じる)", "外に閉じる", "除く"],
    interrupt: ["inter (間を) + rupt (破る)", "間を割る", "さえぎる"],
    reject: ["re (後ろへ) + ject (投げる)", "投げ返す", "拒む"],
    invisible: ["in (打ち消し) + vis (見る) + ible (できる)", "見ることができない", "目に見えない"],
    unbelievable: ["un (打ち消し) + believ(e) (信じる) + able (できる)", "信じることができない", "信じられない"],
    impossible: ["im (打ち消し) + poss (できる) + ible", "できない", "不可能な"],
    autobiography: ["auto (自分) + bio (命) + graphy (書くこと)", "自分で生涯を書く", "自伝"],
    telephone: ["tele (遠く) + phone (声)", "遠くの声", "電話"],
    geography: ["geo (土地) + graph (描く) + y", "地を描く", "地理学"],
    understand: ["under + stand", "古くは「間に立つ」にあたる形と考えられている。足し算では意味が出にくい", "理解する"],
    perform: ["par + fornir (古フランス語)", "form とは別の語で、成しとげる意味から来た", "行う・上演する"]
  };
  var NOTE = "部品は手がかりです。今の意味は辞書で確かめてください。";
  KTOOL("bunkai", {
    fields: [{ id: "w", label: "英単語 (例: transport)", type: "text", value: "transport" }],
    run: function (v) {
      var w = String(v.w || "").trim().toLowerCase();
      if (!w) return "英単語を入れてください。";
      if (!Object.prototype.hasOwnProperty.call(WORDS, w)) return "「" + w + "」は収録していません。辞書で語源の欄を確かめてください。";
      var x = WORDS[w];
      return [["部品", x[0]], ["手がかり", x[1]], ["今の意味", x[2]], ["注意", NOTE]];
    },
    tests: [[{ w: "Transport" }, "向こうへ運ぶ"], [{ w: "perform" }, "成しとげる"], [{ w: "banana" }, "収録していません"], [{ w: "constructor" }, "収録していません"]]
  });

  function assim(pre, s) {
    var a = s.charAt(0), v = "aeiou".indexOf(a) >= 0;
    if (pre === "in") {
      if (a === "l") return ["il", "l の前"];
      if (a === "r") return ["ir", "r の前"];
      if (a === "m" || a === "b" || a === "p") return ["im", a + " の前"];
      if (s.indexOf("gn") === 0) return ["i", "gn の前 (ignore のような形)"];
      return ["in", "そのまま"];
    }
    if (pre === "con") {
      if (a === "l") return ["col", "l の前"];
      if (a === "r") return ["cor", "r の前"];
      if (a === "m" || a === "b" || a === "p") return ["com", a + " の前"];
      if (v || a === "h" || s.indexOf("gn") === 0) return ["co", "母音・h・gn の前"];
      return ["con", "そのまま"];
    }
    if (/^s[cpt]/.test(s)) return ["a", "sc・sp・st の前"];
    var m = { c: "ac", q: "ac", f: "af", g: "ag", l: "al", n: "an", p: "ap", r: "ar", s: "as", t: "at" };
    return m[a] ? [m[a], a + " の前"] : ["ad", "そのまま"];
  }
  KTOOL("otohenka", {
    fields: [
      { id: "p", label: "接頭辞", type: "select", value: "in", options: [["in", "in- (打ち消し・中へ)"], ["con", "con- (一緒に)"], ["ad", "ad- (向かって)"]] },
      { id: "s", label: "後ろに続くつづり (例: legal)", type: "text", value: "legal" }
    ],
    run: function (v) {
      var s = String(v.s || "").trim().toLowerCase();
      if (!/^[a-z]+$/.test(s)) return "後ろのつづりを英字で入れてください。";
      var r = assim(v.p, s);
      return "よく現れる形は " + r[0] + "- (" + r[1] + ") で、つなぐと " + r[0] + s + " です。実際にある語かは辞書で確かめてください。例外もあります。";
    },
    tests: [[{ p: "in", s: "legal" }, "illegal"], [{ p: "in", s: "possible" }, "impossible"], [{ p: "in", s: "regular" }, "irregular"], [{ p: "con", s: "lect" }, "collect"],
      [{ p: "con", s: "operate" }, "cooperate"], [{ p: "ad", s: "tract" }, "attract"], [{ p: "ad", s: "scend" }, "ascend"], [{ p: "ad", s: "mit" }, "admit"], [{ p: "in", s: "1" }, "英字"]]
  });

  // [語尾, 品詞の見当, 注意]。長い語尾から順に見る
  var SUF = [
    ["tion", "名詞", "mention や question は動詞にも使います。"], ["sion", "名詞", "動詞にも使う語があります。"], ["ment", "名詞", "comment は動詞にも使います。cement のように接尾辞でない語もあります。"],
    ["ness", "名詞", "witness は動詞にも使います。"], ["able", "形容詞", "table や vegetable はこの接尾辞ではありません。"], ["ible", "形容詞", "bible のように接尾辞でない語があります。"],
    ["less", "形容詞", "unless は接続詞です。"], ["ful", "形容詞", "handful や spoonful は名詞です。"], ["ous", "形容詞", "例外は少ないですが、辞書で確かめます。"],
    ["ive", "形容詞", "relative や arrive など、名詞や動詞もあります。"], ["ize", "動詞", "size や prize は接尾辞ではありません。"], ["ify", "動詞", "辞書で確かめます。"],
    ["ity", "名詞", "city は接尾辞ではありません。"], ["al", "形容詞", "arrival や proposal は名詞です。"], ["ly", "副詞", "friendly や lovely は形容詞です。family は名詞です。"],
    ["en", "動詞のことがある", "wooden は形容詞、children は名詞です。"], ["er", "人や物を表す名詞のことがある", "taller は比較級、offer は動詞です。"],
    ["or", "人や物を表す名詞のことがある", "for や favor など接尾辞でない語もあります。"], ["ee", "動作を受ける人を表す名詞のことがある", "coffee や three は接尾辞ではありません。"]
  ];
  KTOOL("hinshi", {
    fields: [{ id: "w", label: "英単語 (例: careless)", type: "text", value: "careless" }],
    run: function (v) {
      var w = String(v.w || "").trim().toLowerCase();
      if (!/^[a-z]+$/.test(w)) return "英単語を英字で入れてください。";
      for (var i = 0; i < SUF.length; i++) {
        var s = SUF[i][0];
        if (w.length > s.length + 1 && w.slice(-s.length) === s) return [["語尾", "-" + s], ["品詞の見当", SUF[i][1]], ["注意", SUF[i][2] + " つづりだけでは決められないので、文の中の位置でも確かめます。"]];
      }
      return "収録した語尾が見つかりません。辞書で品詞を確かめてください。";
    },
    tests: [[{ w: "careless" }, "形容詞"], [{ w: "slowly" }, "副詞"], [{ w: "development" }, "名詞"], [{ w: "friendly" }, "friendly"], [{ w: "dog" }, "見つかりません"]]
  });

  function md(t) { return (t.getUTCMonth() + 1) + "月" + t.getUTCDate() + "日"; }
  KTOOL("keikaku", {
    fields: [
      { id: "total", label: "覚えたい語の数", type: "number", value: 300 },
      { id: "per", label: "1日の新しい語の数", type: "number", value: 10 },
      { id: "start", label: "始める日", type: "date", value: "2027-04-01" }
    ],
    run: function (v) {
      var total = v.total, per = v.per, m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v.start || "");
      if (!(total >= 1 && per >= 1 && total <= 100000 && per <= 1000 && total % 1 === 0 && per % 1 === 0) || !m) return "数は1以上の整数、日付は正しく入れてください。";
      var days = Math.ceil(total / per), t0 = Date.UTC(+m[1], m[2] - 1, +m[3]), D = 86400000;
      var rows = [["新しい語を見終える日数", days + "日"], ["最後の新しい語の日", md(new Date(t0 + (days - 1) * D))]];
      [1, 3, 7, 14, 30].forEach(function (n, i) { rows.push(["初日の分の復習" + (i + 1) + "回目", md(new Date(t0 + n * D))]); });
      rows.push(["復習が5回とも重なる日の語数の目安", "新しい語" + per + "語 + 復習 最大" + Math.min(5 * per, total) + "語"]);
      return rows;
    },
    tests: [[{ total: 300, per: 10, start: "2027-04-01" }, "30日"], [{ total: 300, per: 10, start: "2027-04-01" }, "5月1日"], [{ total: 25, per: 10, start: "2027-04-01" }, "3日"], [{ total: 10, per: 0, start: "2027-04-01" }, "整数"]]
  });

  var PARTS = [["re-", "もう一度・元へ"], ["pre-", "前もって"], ["sub-", "下に"], ["trans-", "越えて"], ["port", "運ぶ"], ["spect", "見る"], ["dict", "言う"],
    ["scrib", "書く"], ["duc", "導く"], ["struct", "積み上げる"], ["tract", "引く"], ["mit", "送る"], ["cred", "信じる"], ["clud", "閉じる"], ["rupt", "破る"], ["ject", "投げる"]];
  var MEAN = PARTS.map(function (p) { return p[1]; }).slice().sort();
  KTOOL("quiz", {
    fields: [
      { id: "q", label: "部品を選ぶ", type: "select", value: "port", options: PARTS.map(function (p) { return [p[0], p[0]]; }) },
      { id: "a", label: "意味を選ぶ", type: "select", value: "", options: [["", "選んでください"]].concat(MEAN.map(function (m) { return [m, m]; })) }
    ],
    run: function (v) {
      if (!v.a) return v.q + " の意味を選んでください。";
      var p = PARTS.filter(function (x) { return x[0] === v.q; })[0];
      return p[1] === v.a ? "正解です。" + v.q + " は「" + v.a + "」です。" : "ちがいます。もう一度考えてみましょう。";
    },
    tests: [[{ q: "port", a: "運ぶ" }, "正解"], [{ q: "port", a: "見る" }, "ちがいます"], [{ q: "mit", a: "" }, "選んで"]]
  });
})();
