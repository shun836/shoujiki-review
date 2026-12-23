(function () {
  var T = {"k": {"あ": ["1"], "い": ["12"], "う": ["14"], "え": ["124"], "お": ["24"], "か": ["16"], "き": ["126"], "く": ["146"], "け": ["1246"], "こ": ["246"], "さ": ["156"], "し": ["1256"], "す": ["1456"], "せ": ["12456"], "そ": ["2456"], "た": ["135"], "ち": ["1235"], "つ": ["1345"], "て": ["12345"], "と": ["2345"], "な": ["13"], "に": ["123"], "ぬ": ["134"], "ね": ["1234"], "の": ["234"], "は": ["136"], "ひ": ["1236"], "ふ": ["1346"], "へ": ["12346"], "ほ": ["2346"], "ま": ["1356"], "み": ["12356"], "む": ["13456"], "め": ["123456"], "も": ["23456"], "ら": ["15"], "り": ["125"], "る": ["145"], "れ": ["1245"], "ろ": ["245"], "や": ["34"], "ゆ": ["346"], "よ": ["345"], "わ": ["3"], "を": ["35"], "ん": ["356"], "が": ["5", "16"], "ぎ": ["5", "126"], "ぐ": ["5", "146"], "げ": ["5", "1246"], "ご": ["5", "246"], "ざ": ["5", "156"], "じ": ["5", "1256"], "ず": ["5", "1456"], "ぜ": ["5", "12456"], "ぞ": ["5", "2456"], "だ": ["5", "135"], "ぢ": ["5", "1235"], "づ": ["5", "1345"], "で": ["5", "12345"], "ど": ["5", "2345"], "ば": ["5", "136"], "び": ["5", "1236"], "ぶ": ["5", "1346"], "べ": ["5", "12346"], "ぼ": ["5", "2346"], "ぱ": ["6", "136"], "ぴ": ["6", "1236"], "ぷ": ["6", "1346"], "ぺ": ["6", "12346"], "ぽ": ["6", "2346"], "きゃ": ["4", "16"], "きゅ": ["4", "146"], "きょ": ["4", "246"], "しゃ": ["4", "156"], "しゅ": ["4", "1456"], "しょ": ["4", "2456"], "ちゃ": ["4", "135"], "ちゅ": ["4", "1345"], "ちょ": ["4", "2345"], "にゃ": ["4", "13"], "にゅ": ["4", "134"], "にょ": ["4", "234"], "ひゃ": ["4", "136"], "ひゅ": ["4", "1346"], "ひょ": ["4", "2346"], "みゃ": ["4", "1356"], "みゅ": ["4", "13456"], "みょ": ["4", "23456"], "りゃ": ["4", "15"], "りゅ": ["4", "145"], "りょ": ["4", "245"], "ぎゃ": ["45", "16"], "ぎゅ": ["45", "146"], "ぎょ": ["45", "246"], "じゃ": ["45", "156"], "じゅ": ["45", "1456"], "じょ": ["45", "2456"], "ぢゃ": ["45", "135"], "ぢゅ": ["45", "1345"], "ぢょ": ["45", "2345"], "びゃ": ["45", "136"], "びゅ": ["45", "1346"], "びょ": ["45", "2346"], "ぴゃ": ["46", "136"], "ぴゅ": ["46", "1346"], "ぴょ": ["46", "2346"], "っ": ["2"], "ー": ["25"]}, "p": {"。": "256", "、": "56", "？": "26", "！": "235"}, "d": {"1": "1", "2": "12", "3": "14", "4": "145", "5": "15", "6": "124", "7": "1245", "8": "125", "9": "24", "0": "245"}, "su": "3456", "ts": "36"}, TESTS = [["やまだ はなこ", "⠌⠵⠐⠕⠀⠥⠅⠪"], ["すずき じゅん", "⠹⠐⠹⠣⠀⠘⠹⠴"], ["きって", "⠣⠂⠟"], ["こーひー", "⠪⠒⠧⠒"], ["5えん", "⠼⠑⠤⠋⠴"], ["1かい", "⠼⠁⠡⠃"], ["ぴょん", "⠨⠮⠴"], ["はい。いいえ、", "⠥⠃⠲⠀⠀⠃⠃⠋⠰"], ["2027", "⠼⠃⠚⠃⠛"]];
  var POS = { 1: [6, 6], 2: [6, 16], 3: [6, 26], 4: [16, 6], 5: [16, 16], 6: [16, 26] };
  function encode(s) {
    var out = [], bad = [], i = 0, digit = false;
    s = s.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); })
      .replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); })
      .replace(/\?/g, "？").replace(/!/g, "！").trim();
    while (i < s.length) {
      var c = s[i], two = s.slice(i, i + 2);
      if (T.d[c]) {
        if (!digit) out.push([T.su, "数符"]);
        out.push([T.d[c], c]); digit = true; i += 1; continue;
      }
      if (digit && "あいうえおらりるれろ".indexOf(c) >= 0) out.push([T.ts, "つなぎ符"]);
      digit = false;
      var key = T.k[two] ? two : T.k[c] ? c : null;
      if (key) {
        T.k[key].forEach(function (d, n) { out.push([d, T.k[key].length > 1 ? key + "の" + (n + 1) + "マス目" : key]); });
        i += key.length;
      } else if (T.p[c]) {
        out.push([T.p[c], c]); i += 1;
        while (s[i] === " " || s[i] === "　") i += 1;
        if (i < s.length) { out.push(["", "空き"]); if (c !== "、") out.push(["", "空き"]); }
      } else if (c === " " || c === "　") { out.push(["", "空き"]); i += 1; }
      else { bad.push(c); i += 1; }
    }
    return { cells: out, bad: bad };
  }
  function mirror(d) { return d.split("").map(function (n) { return String((Number(n) + 2) % 6 + 1); }).sort().join(""); }
  function uni(d) { var v = 0; d.split("").forEach(function (n) { v |= 1 << (Number(n) - 1); }); return String.fromCharCode(0x2800 + v); }
  function svg(d, label, punch) {
    var on = "", off = "";
    for (var n = 1; n <= 6; n++) {
      var p = "M" + POS[n][0] + " " + POS[n][1] + "h0";
      if (d.indexOf(String(n)) >= 0) on += p; else off += p;
    }
    return '<svg viewBox="0 0 22 32" role="img" aria-label="' + label + "、" + (punch !== undefined ? "打つ面。" : "") + (d ? (punch !== undefined ? punch : d).split("").join("・") + "の点" + (punch !== undefined ? "を左右反対の位置に打つ" : "") : "点なし") + '">' +
      (off ? '<path class="f" d="' + off + '"/>' : "") + (on ? '<path class="o" d="' + on + '"/>' : "") + "</svg>";
  }
  function row(cells, cls) {
    return '<div class="br' + (cls || "") + '">' + cells.map(function (c) { return '<span class="bw"><span class="bm">' + svg(c[0], c[1], c[2]) + "</span><small>" + c[1].replace(/の\dマス目/, "") + "</small></span>"; }).join("") + "</div>";
  }
  function run(v) {
    var r = encode(v.name || "");
    if (r.bad.length) return '<p class="bt-ng">この字は変換できません: ' + r.bad.map(function (c) { return "&#" + c.charCodeAt(0) + ";"; }).join(" ") + "。ひらがなで入れてください。</p>";
    if (!r.cells.length) return "<p>ひらがなで名前を入れてください。</p>";
    var back = r.cells.map(function (c) { return [mirror(c[0]), c[1], c[0]]; });
    return "<p><b>読む面(凸面)</b> 左から右へ読みます。</p>" + row(r.cells) + "<p><b>打つ面(凹面)</b> 右上の1マス目から左へ打ちます。点は左右反対です。</p>" + row(back, " back");
  }
  if (window.KTOOL && KTOOL.html) KTOOL.html("tenji", run);
  var box = document.querySelector('[data-tool="tenji"]');
  if (box) {
    box.innerHTML = '<label>ひらがなで名前を入力 <input type="text" id="bt-in" value="やまだ はなこ" maxlength="40" autocomplete="off"></label><div id="bt-out" aria-live="polite"></div>';
    var inp = box.querySelector("#bt-in"), out = box.querySelector("#bt-out");
    var go = function () { out.innerHTML = run({ name: inp.value }); };
    inp.addEventListener("input", go); go();
  }
  window.TENJI = {
    encode: encode, mirror: mirror, run: run,
    test: function () {
      var ng = TESTS.filter(function (t) { return encode(t[0]).cells.map(function (c) { return uni(c[0]); }).join("") !== t[1]; });
      var extra = [mirror("16") === "34", mirror("1") === "4", mirror("123456") === "123456", encode("ゔぁ").bad.length > 0, encode("カ").cells[0][0] === "16"];
      return { ok: TESTS.length - ng.length + extra.filter(Boolean).length, ng: ng.length + extra.filter(function (x) { return !x; }).length };
    }
  };
})();
