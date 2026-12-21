/* 分数・小数・百分率の換算ノート: 計算ツール (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.tool_* と verify の方法B) と
   tests/cases.json・全ページの分数・乱数の入力で照合する。
   小数は筆算 (余りを記録し、同じ余りが出たらそこから循環) で求める。整数は 2^53 を超えない範囲だけ扱う。
   出力: [既約分数, 帯分数, 小数, 小数第3位まで, 百分率, 百分率 (小数第1位まで), 歩合, 種類, くり返しの始まり]
   循環小数は 0.1(6) のように循環節を ( ) でくくった文字列で返す (画面では app.js が線を引いて表示)。 */
var BunsuCalc = (function () {
  var APPROX = "約", DASH = "—";
  function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }
  function idiv(x, d) { return (x - x % d) / d; }
  function gcd(a, b) { var t; while (b) { t = a % b; a = b; b = t; } return a; }
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function pad(s, k) { s = String(s); while (s.length < k) s = "0" + s; return s; }

  /* (p × scale) ÷ q の筆算 → {ip, pre, per} */
  function expand(p, q, scale) {
    var ip = idiv(p, q) * scale + idiv((p % q) * scale, q);
    var r = ((p % q) * scale) % q, seen = {}, digs = [], k;
    while (r !== 0 && seen["r" + r] === undefined) {
      seen["r" + r] = digs.length;
      r = r * 10;
      digs.push(idiv(r, q));
      r = r % q;
    }
    if (r === 0) return { ip: ip, pre: digs.join(""), per: "" };
    k = seen["r" + r];
    return { ip: ip, pre: digs.slice(0, k).join(""), per: digs.slice(k).join("") };
  }
  function decStr(e) {
    var s = commas(e.ip);
    if (e.pre || e.per) s += "." + e.pre + (e.per ? "(" + e.per + ")" : "");
    return s;
  }
  function digitAt(e, n) {
    if (n <= e.pre.length) return Number(e.pre.charAt(n - 1));
    if (!e.per) return 0;
    return Number(e.per.charAt((n - e.pre.length - 1) % e.per.length));
  }
  function roundStr(e, k) {
    var i, fr = 0, p10 = Math.pow(10, k), n;
    for (i = 1; i <= k; i++) fr = fr * 10 + digitAt(e, i);
    n = e.ip * p10 + fr;
    if (digitAt(e, k + 1) >= 5) n += 1;
    return commas(idiv(n, p10)) + "." + pad(n % p10, k);
  }
  function parts(units, names) {
    var k = names.length, s = "", i, d;
    for (i = 0; i < k; i++) {
      d = i === 0 ? idiv(units, Math.pow(10, k - 1)) : idiv(units, Math.pow(10, k - 1 - i)) % 10;
      if (d) s += commas(d) + names[i];
    }
    return s || "0";
  }
  function buai(e) {
    var u, i;
    if (!e.per && e.pre.length <= 4) {
      u = e.ip;
      for (i = 1; i <= 4; i++) u = u * 10 + digitAt(e, i);
      return parts(u, ["割", "分", "厘", "毛"]);
    }
    u = e.ip;
    for (i = 1; i <= 3; i++) u = u * 10 + digitAt(e, i);
    if (digitAt(e, 4) >= 5) u += 1;
    return APPROX + parts(u, ["割", "分", "厘"]);
  }
  function out(p, q) {
    var g = gcd(p, q), e, e2, red, mixed, kind, start;
    p = p / g; q = q / g;
    e = expand(p, q, 1);
    e2 = expand(p, q, 100);
    red = q === 1 ? String(p) : p + "/" + q;
    mixed = (q === 1 || p < q) ? DASH : idiv(p, q) + "と" + (p % q) + "/" + q;
    if (!e.pre && !e.per) kind = "整数";
    else if (!e.per) kind = "有限小数 (小数第" + e.pre.length + "位で終わる)";
    else kind = "循環小数 (循環節は" + e.per.length + "桁)";
    start = e.per ? "小数第" + (e.pre.length + 1) + "位から" : DASH;
    return [red, mixed, decStr(e),
            (!e.per && e.pre.length <= 3) ? decStr(e) : APPROX + roundStr(e, 3),
            decStr(e2) + "%",
            (!e2.per && e2.pre.length <= 1) ? decStr(e2) + "%" : APPROX + roundStr(e2, 1) + "%",
            buai(e), kind, start];
  }

  /* 分子 a と分母 b (1〜9999 の整数) */
  function frac(a, b) {
    a = trim(a); b = trim(b);
    if (!/^\d{1,4}$/.test(a) || !/^\d{1,4}$/.test(b)) return "分子と分母は 1〜9999 の整数で入れてください。";
    a = Number(a); b = Number(b);
    if (a < 1 || b < 1) return "分子と分母は 1 以上にしてください。";
    return out(a, b);
  }

  /* 小数 (循環節は ( ) でくくる。例 0.1(6)) か百分率 (mode = "pct") → 分数にしてから out */
  function dec(s, mode) {
    var m, I, a, r, num, den, n;
    s = trim(s).replace(/\uFF08/g, "(").replace(/\uFF09/g, ")").replace(/\s/g, "");
    if (mode === "pct" && s.charAt(s.length - 1) === "%") s = s.substring(0, s.length - 1);
    m = /^(\d{1,3})(?:\.(\d*)(?:\((\d+)\))?)?$/.exec(s);
    if (!m || (mode !== "dec" && mode !== "pct")) return "0.375 や 0.1(6) のように入れてください (整数の部分は3桁まで)。";
    I = Number(m[1]); a = m[2] || ""; r = m[3] || "";
    if (a.length + r.length > 10) return "小数点より下は、くり返しの部分も含めて10桁までにしてください。";
    n = r.length;
    var mm = a.length;
    if (n) {
      num = (I * Math.pow(10, mm) + (a ? Number(a) : 0)) * (Math.pow(10, n) - 1) + Number(r);
      den = Math.pow(10, mm) * (Math.pow(10, n) - 1);
    } else {
      num = I * Math.pow(10, mm) + (a ? Number(a) : 0);
      den = Math.pow(10, mm);
    }
    if (mode === "pct") den = den * 100;
    if (num === 0) return "0 より大きい数を入れてください。";
    return out(num, den);
  }
  return { frac: frac, dec: dec };
})();
