/* 割合・パーセント計算ノート: 割合の計算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.tool_calc と Fraction の別計算) と tests/cases.json・全ページの値で照合する。
   入力は小数第2位までの数を100倍した整数にして、分子・分母の整数だけで計算する (浮動小数点の誤差を出さない)。
   表示: 割り切れて小数第2位までで表せる値はそのまま、そうでない値は小数第3位を四捨五入して小数第2位まで示し「約」を付ける。 */
var PctCalc = (function () {
  function gcd(a, b) { var t; while (b) { t = a % b; a = b; b = t; } return a; }
  function idiv(x, d) { return (x - x % d) / d; }                 /* 0 以上の整数どうしの切り捨て割り算 */
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function pad(s, k) { s = String(s); while (s.length < k) s = "0" + s; return s; }
  function pow10(k) { var r = 1; while (k-- > 0) r *= 10; return r; }

  /* n/d (n >= 0, d > 0 の整数) を表示用の文字列に。places は小数の桁数の上限 */
  function fmt(n, d, places) {
    var g = gcd(n, d), t, e2 = 0, e5 = 0, k, ip, r, f;
    n = n / g; d = d / g; t = d;
    while (t % 2 === 0) { t = t / 2; e2++; }
    while (t % 5 === 0) { t = t / 5; e5++; }
    k = e2 > e5 ? e2 : e5;
    r = n % d; ip = (n - r) / d;
    if (t === 1 && k <= places) {
      if (r === 0) return commas(ip);
      return commas(ip) + "." + pad(r * pow10(k) / d, k).replace(/0+$/, "");
    }
    f = idiv(2 * r * pow10(places) + d, 2 * d);
    if (f === pow10(places)) { ip += 1; f = 0; }
    return "約" + commas(ip) + "." + pad(f, places);
  }

  /* "12.34" → 1234 (100倍の整数)。だめなら -1 */
  function scaled(s) {
    var m;
    s = String(s).replace(/^\s+|\s+$/g, "");
    m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
    if (!m) return -1;
    return Number(m[1]) * 100 + (m[2] ? Number((m[2] + "0").substring(0, 2)) : 0);
  }

  /* 入力の確認。正しければ [A, p, B] (どれも100倍の整数、B が空なら -1)、だめならメッセージ */
  function parse(a, p, b) {
    var A = scaled(a), P = scaled(p), B = String(b).replace(/^\s+|\s+$/g, "") === "" ? -1 : scaled(b);
    if (A <= 0 || A > 1000000000) return "金額・量は 0 より大きく 10,000,000 以下の数 (小数第2位まで) で入れてください。";
    if (P < 0 || P > 100000) return "割合は 0〜1000 (%) の数 (小数第2位まで) で入れてください。";
    if (String(b).replace(/^\s+|\s+$/g, "") !== "" && (B < 0 || B > 1000000000)) return "比べる金額・量は 0〜10,000,000 の数 (小数第2位まで) で入れてください。";
    return [A, P, B];
  }

  /* 戻り値: [A の p%, p%オフ, p%増し, A が p% にあたるときの全体, A が p%オフ後のときの元, A が p%増し後のときの元,
             p%オフを戻す値上げ率, p%増しを戻す値下げ率, p%オフ2回の合計割引率, p% の小数, B は A の何%, A→B の増減 ("増"/"減"/"同" + %)]
     計算できない項目は "-" */
  function convert(A, P, B) {
    var D = 1000000, out = [];
    out.push(fmt(A * P, D, 2));
    out.push(P <= 10000 ? fmt(A * (10000 - P), D, 2) : "-");
    out.push(fmt(A * (10000 + P), D, 2));
    out.push(P > 0 ? fmt(A * 100, P, 2) : "-");
    out.push(P < 10000 ? fmt(A * 100, 10000 - P, 2) : "-");
    out.push(fmt(A * 100, 10000 + P, 2));
    out.push(P < 10000 ? fmt(P * 100, 10000 - P, 2) : "-");
    out.push(fmt(P * 100, 10000 + P, 2));
    out.push(P <= 10000 ? fmt(100000000 - (10000 - P) * (10000 - P), D, 2) : "-");
    out.push(fmt(P, 10000, 4));
    if (B >= 0) {
      out.push(fmt(B * 100, A, 2));
      out.push((B > A ? "増" : B < A ? "減" : "同") + fmt((B > A ? B - A : A - B) * 100, A, 2));
    } else {
      out.push("-"); out.push("-");
    }
    return out;
  }

  return { fmt: fmt, parse: parse, convert: convert };
})();
