/* 数の性質ノート: 素因数分解・最大公約数・最小公倍数の計算ツール
   (ES3 で書く: verify.py が cscript (JScript) でも同じテストケースを実行して Python 版と照合する) */
var KAZU = (function () {
  var MAXIN = 1000000000000;          // 入力の上限 10^12
  var MAXSAFE = 9007199254740991;     // 2^53 - 1
  var SUPS = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];

  function sup(e) {
    var s = String(e), o = "";
    for (var i = 0; i < s.length; i++) o += SUPS[s.charCodeAt(i) - 48];
    return o;
  }

  function normalize(s) {
    var o = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xFF10 && c <= 0xFF19) o += String.fromCharCode(c - 0xFF10 + 48);
      else if (c === 0x3001 || c === 0xFF0C || c === 0x3000 || c === 0x0009) o += ",";   // 、 ， 全角空白 タブ
      else o += s.charAt(i);
    }
    return o.replace(/ /g, ",");
  }

  /* "12, 18 30" → [12, 18, 30]。誤りは "ERR:..." の文字列 */
  function parseList(raw) {
    var s = normalize(String(raw));
    var parts = s.split(","), out = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p === "") continue;
      if (!/^[0-9]+$/.test(p)) return "ERR:format";
      if (p.length > 13) return "ERR:range";
      var v = parseInt(p, 10);
      if (v < 1 || v > MAXIN) return "ERR:range";
      out.push(v);
    }
    if (!out.length) return "ERR:empty";
    return out;
  }

  function factorize(n) {
    var out = [], m = n, d = 2;
    while (d * d <= m) {
      if (m % d === 0) {
        var e = 0;
        while (m % d === 0) { m = m / d; e++; }
        out.push([d, e]);
      }
      d += (d === 2) ? 1 : 2;
    }
    if (m > 1) out.push([m, 1]);
    return out;
  }

  function factorStr(fs) {
    var a = [];
    for (var i = 0; i < fs.length; i++) a.push(String(fs[i][0]) + (fs[i][1] > 1 ? sup(fs[i][1]) : ""));
    return a.join(" × ");
  }

  /* 結果の文字列: "2³ × 3² × 5" / "P:97" (素数) / "ONE" / "ERR:..." */
  function factor(raw) {
    var v = parseList(raw);
    if (typeof v === "string") return v;
    if (v.length !== 1) return "ERR:count";
    var n = v[0];
    if (n === 1) return "ONE";
    var fs = factorize(n);
    if (fs.length === 1 && fs[0][1] === 1) return "P:" + n;
    return factorStr(fs);
  }

  function gcd2(a, b, steps) {
    if (a < b) { var t = a; a = b; b = t; }
    while (b) {
      var q = Math.floor(a / b), r = a - q * b;
      if (steps) steps.push(a + "=" + b + "×" + q + "+" + r);
      a = b; b = r;
    }
    return a;
  }

  /* 結果: "G=6;L=180;S=18=12×1+6|12=6×2+0/30=6×5+0" (S は2数ずつの互除法) / "G=..;L=BIG;S=.." / "ERR:..." */
  function gcdlcm(raw) {
    var v = parseList(raw);
    if (typeof v === "string") return v;
    if (v.length < 2) return "ERR:count";
    if (v.length > 10) return "ERR:count";
    var g = v[0], l = v[0], big = false, all = [];
    for (var i = 1; i < v.length; i++) {
      var st = [];
      var g2 = gcd2(g, v[i], st);
      all.push(st.join("|"));
      g = g2;
      if (!big) {
        var x = l / gcd2(l, v[i], null) * v[i];
        if (x > MAXSAFE) big = true; else l = x;
      }
    }
    return "G=" + g + ";L=" + (big ? "BIG" : String(l)) + ";S=" + all.join("/");
  }

  return { parseList: parseList, factor: factor, gcdlcm: gcdlcm, factorize: factorize, factorStr: factorStr };
})();

/* ページ上のフォーム (ブラウザのみ) */
if (typeof document !== "undefined") {
  (function () {
    var MSG = {
      "ERR:empty": "数を入力してください。",
      "ERR:format": "整数 (0〜9 の数字) だけを、カンマ・スペース・読点で区切って入力してください。",
      "ERR:range": "1 から 1000000000000 (1兆) までの整数を入力してください。",
      "ERR:count": "素因数分解は1つ、最大公約数・最小公倍数は2〜10個の数を入力してください。"
    };
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function show(box, lines, ok) {
      box.innerHTML = ""; box.className = "tool-out " + (ok ? "ok" : "ng");
      for (var i = 0; i < lines.length; i++) box.appendChild(el("div", i === 0 ? "main" : "sub", lines[i]));
    }
    var pages = null;
    function link(n) {
      if (n < 1 || n > 1000) return null;
      if (pages === null) { pages = {}; var ps = document.getElementById("page-set"); if (ps) { var a = JSON.parse(ps.textContent); for (var i = 0; i < a.length; i++) pages[a[i]] = true; } }
      if (pages[n]) return { u: "/kazu-note/n/" + n + "/", t: n + " の性質のページを見る" };
      var lo = Math.floor((n - 1) / 100) * 100 + 1;
      return { u: "/kazu-note/list/" + lo + "-" + (lo + 99) + "/#n" + n, t: n + " を一覧の表で見る" };
    }
    document.addEventListener("DOMContentLoaded", function () {
      var f1 = document.getElementById("tool-factor");
      if (f1) f1.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var raw = document.getElementById("tool-factor-in").value, out = document.getElementById("tool-factor-out");
        var r = KAZU.factor(raw);
        if (r.indexOf("ERR:") === 0) { show(out, [MSG[r]], false); return; }
        var n = KAZU.parseList(raw)[0], lines;
        if (r === "ONE") lines = ["1 は素数でも合成数でもないので、素因数分解はしません。"];
        else if (r.indexOf("P:") === 0) lines = [n + " は素数です (1 と " + n + " でしかわり切れない)。"];
        else lines = [n + " = " + r];
        var u = link(n);
        show(out, lines, true);
        if (u) { var a = el("a", null, u.t); a.href = u.u; out.appendChild(el("div", "sub")).appendChild(a); }
      });
      var f2 = document.getElementById("tool-gcd");
      if (f2) f2.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var raw = document.getElementById("tool-gcd-in").value, out = document.getElementById("tool-gcd-out");
        var r = KAZU.gcdlcm(raw);
        if (r.indexOf("ERR:") === 0) { show(out, [MSG[r]], false); return; }
        var m = /^G=(\d+);L=(\w+);S=(.*)$/.exec(r), nums = KAZU.parseList(raw);
        var lines = ["最大公約数 " + m[1] + " / 最小公倍数 " + (m[2] === "BIG" ? "大きすぎて表示できません (2⁵³ をこえる)" : m[2])];
        lines.push("入力: " + nums.join(", "));
        var pairs = m[3].split("/");
        for (var i = 0; i < pairs.length; i++) {
          lines.push("互除法 " + (i + 1) + ": " + pairs[i].split("|").join(" → ").replace(/=/g, " = ").replace(/\+/g, " + ").replace(/×/g, " × "));
        }
        show(out, lines, true);
      });
    });
  })();
}
