/* 面積・広さの換算ノート: 面積の換算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.tool_calc と Fraction・Decimal の別計算) と tests/cases.json・全ページの値で照合する。
   入力は小数第2位までを100倍の整数にし、1単位あたりの m² (約分した分数) を掛けて、分子・分母の整数だけで計算する (浮動小数点の誤差を出さない)。
   表示: 割り切れて、1以上なら小数第4位まで・1未満なら有効数字5桁までで表せる値はそのまま。
   そうでない値は、1以上なら小数第3位を四捨五入して小数第2位まで、1未満なら有効数字3桁に四捨五入して「約」を付ける。
   正方形の一辺 (平方根) も同じ決まりで示す。 */
var MensekiCalc = (function () {
  function gcd(a, b) { var t; while (b) { t = a % b; a = b; b = t; } return a; }
  function idiv(x, d) { return (x - x % d) / d; }                 /* 0 以上の整数どうしの切り捨て割り算 */
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function pad(s, k) { s = String(s); while (s.length < k) s = "0" + s; return s; }
  function pow10(k) { var r = 1; while (k-- > 0) r *= 10; return r; }
  function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }
  function isqrt(x) {
    var r = Math.floor(Math.sqrt(x));
    while (r * r > x) r--;
    while ((r + 1) * (r + 1) <= x) r++;
    return r;
  }

  /* 1単位 = 何m² (分子, 分母)。並びは ORDER と同じ */
  var ORDER = ["m2", "tsubo", "jo", "kyoma", "chukyo", "edo", "danchi", "a", "ha", "km2", "dome"];
  var F = { m2: [1, 1], tsubo: [400, 121], jo: [81, 50], kyoma: [36481, 20000], chukyo: [8281, 5000], edo: [968, 625],
            danchi: [289, 200], a: [100, 1], ha: [10000, 1], km2: [1000000, 1], dome: [46755, 1] };

  function dec(ip, f, k) { return commas(ip) + (k ? "." + pad(f, k) : ""); }

  /* n/d (n >= 0, d > 0 の整数) を表示用の文字列に */
  function fmt(n, d) {
    var g = gcd(n, d), t, e2 = 0, e5 = 0, k, ip, r, f, e = 0, lim, places;
    if (n === 0) return "0";
    n = n / g; d = d / g; t = d;
    while (t % 2 === 0) { t = t / 2; e2++; }
    while (t % 5 === 0) { t = t / 5; e5++; }
    k = e2 > e5 ? e2 : e5;
    r = n % d; ip = (n - r) / d;
    if (ip >= 1) { lim = 4; places = 2; }
    else { while (n * pow10(e + 1) < d) e++; lim = e + 5; places = e + 3; }
    if (t === 1 && k <= lim) {
      if (r === 0) return commas(ip);
      return commas(ip) + "." + pad(r * pow10(k) / d, k).replace(/0+$/, "");
    }
    f = idiv(2 * r * pow10(places) + d, 2 * d);
    if (f === pow10(places)) { ip += 1; f = 0; }
    return "約" + dec(ip, f, places);
  }

  /* 面積 n/d m² → 正方形の一辺 (m) */
  function fsqrt(n, d) {
    var g = gcd(n, d), rn, rd, places, e = 0, x4, m, s;
    n = n / g; d = d / g;
    rn = isqrt(n); rd = isqrt(d);
    if (rn * rn === n && rd * rd === d) return fmt(rn, rd);
    if (n >= d) {
      places = 2;
      x4 = 40000 * idiv(n, d) + idiv(40000 * (n % d), d);         /* floor(4 × n/d × 10^4) */
    } else {
      while (n * pow10(2 * e + 2) < d) e++;
      places = e + 3;
      x4 = idiv(4 * n * pow10(2 * places), d);
    }
    m = idiv(isqrt(x4) + 1, 2);
    s = pow10(places);
    return "約" + dec(idiv(m, s), m % s, places);
  }

  /* "12.34" → 1234 (places 桁ぶん10倍した整数)。だめなら -1 */
  function scaled(s, places) {
    var m = new RegExp("^(\\d+)(?:\\.(\\d{1," + places + "}))?$").exec(trim(s));
    if (!m) return -1;
    return Number(m[1]) * pow10(places) + (m[2] ? Number((m[2] + "000").substring(0, places)) : 0);
  }

  /* 戻り値: ORDER の各単位の値 + 正方形の一辺 (m)。だめならメッセージ */
  function convert(val, unit) {
    var S = scaled(val, 2), mn, md, g, i, v, fn, fd, g1, g2, out = [];
    if (!F.hasOwnProperty(unit)) return "単位を選んでください。";
    if (S <= 0 || S > 1000000) return "0 より大きく 10,000 以下の数 (小数第2位まで) で入れてください。";
    mn = S * F[unit][0]; md = 100 * F[unit][1];
    g = gcd(mn, md); mn = mn / g; md = md / g;
    if (mn > 10000000000 * md) return "10,000km² (100億m²) までの広さで入れてください。";
    for (i = 0; i < ORDER.length; i++) {
      v = ORDER[i]; fn = F[v][0]; fd = F[v][1];
      g1 = gcd(mn, fn); g2 = gcd(fd, md);
      out.push(fmt((mn / g1) * (fd / g2), (md / g2) * (fn / g1)));
    }
    out.push(fsqrt(mn, md));
    return out;
  }

  return { fmt: fmt, fsqrt: fsqrt, convert: convert, ORDER: ORDER };
})();
