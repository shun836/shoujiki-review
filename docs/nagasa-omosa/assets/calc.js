/* 長さ・重さの換算ノート: 長さ・重さの換算とテレビの縦横 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.tool_conv / tool_tv と Fraction・Decimal の別計算) と
   tests/cases.json・全ページの値で照合する。
   入力は小数第2位 (テレビは小数第1位) までを整数にし、分子・分母の整数だけで計算する (浮動小数点の誤差を出さない)。
   大きな数の掛け算は、入力の数字を1桁ずつ足し込む割り算 (mulDiv) で 2^53 を超えないようにする。
   表示: 割り切れて、1以上なら小数第4位まで・1未満なら有効数字5桁までで表せる値はそのまま。
   そうでない値は、1以上なら小数第3位を四捨五入して小数第2位まで、1未満なら有効数字3桁に四捨五入して「約」を付ける。
   テレビの縦横 (16:9) は平方根なので、整数の平方根で小数第2位に四捨五入して「約」を付ける。 */
var NagasaCalc = (function () {
  var APPROX = "約";
  function gcd(a, b) { var t; a = Math.abs(a); b = Math.abs(b); while (b) { t = a % b; a = b; b = t; } return a; }
  function idiv(x, d) { return (x - x % d) / d; }                 /* 0 以上の整数どうしの切り捨て割り算 */
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }

  var LEN = ["mm", "cm", "m", "km", "inch", "ft", "yd", "mile", "shaku", "sun", "ken", "ri"];
  var MASS = ["g", "kg", "lb", "oz", "kan", "monme"];
  /* 1単位 = 何mm / 何g (分子, 分母)。インチ・フィート・ヤード・マイルは NIST SP 811 B.8 (正確な値)、
     尺 = 10/33 m・寸 = 尺/10・間 = 6尺・里 = 12960尺 (計量法施行法)、ポンド = 0.45359237kg・オンス = ポンド/16、貫 = 3.75kg・匁 = 貫/1000 */
  var FV = { mm: [1, 1], cm: [10, 1], m: [1000, 1], km: [1000000, 1], inch: [127, 5], ft: [1524, 5], yd: [4572, 5], mile: [1609344, 1],
             shaku: [10000, 33], sun: [1000, 33], ken: [20000, 11], ri: [43200000, 11],
             g: [1, 1], kg: [1000, 1], lb: [45359237, 100000], oz: [45359237, 1600000], kan: [3750, 1], monme: [15, 4] };
  /* テレビ: 4×10^4×(値)^2 = A×S^2/B (S = 対角インチ×10)。横幅 = 対角×16/√337、高さ = 対角×9/√337、1インチ = 2.54cm */
  var TVK = [[16516096, 8425], [5225796, 8425], [102400, 337], [32400, 337]];

  /* ip + r/m (ip >= 0, 0 <= r < m) を表示用の文字列に */
  function fmtQR(ip, r, m) {
    var g, d, t, e2 = 0, e5 = 0, k, lim, places, e = 0, rr, i, digs = [], s, carry;
    if (ip === 0 && r === 0) return "0";
    g = gcd(r, m); d = m / g; t = d;
    while (t % 2 === 0) { t = t / 2; e2++; }
    while (t % 5 === 0) { t = t / 5; e5++; }
    k = e2 > e5 ? e2 : e5;
    if (ip >= 1) { lim = 4; places = 2; }
    else { rr = r * 10; while (rr < m) { e++; rr *= 10; } lim = e + 5; places = e + 3; }
    if (t === 1 && k <= lim) {
      if (r === 0) return commas(ip);
      rr = r; s = "";
      for (i = 0; i < k; i++) { rr *= 10; s += String(idiv(rr, m)); rr = rr % m; }
      return commas(ip) + "." + s.replace(/0+$/, "");
    }
    rr = r;
    for (i = 0; i < places; i++) { rr *= 10; digs.push(idiv(rr, m)); rr = rr % m; }
    if (2 * rr >= m) {
      carry = 1;
      for (i = places - 1; i >= 0 && carry; i--) { digs[i] += 1; if (digs[i] === 10) { digs[i] = 0; carry = 1; } else carry = 0; }
      if (carry) ip += 1;
    }
    return APPROX + commas(ip) + "." + digs.join("");
  }

  /* a×b を m で割った商と余り (a <= 10^6、b・m は 4×10^12 以下の 0 以上の整数) */
  function mulDiv(a, b, m) {
    var ds = String(a), q = 0, r = 0, i, t, dg;
    for (i = 0; i < ds.length; i++) {
      dg = Number(ds.charAt(i));
      t = r * 10; q = q * 10 + idiv(t, m); r = t % m;
      t = r + b * dg; q = q + idiv(t, m); r = t % m;
    }
    return [q, r];
  }

  /* "12.34" → 1234 (places 桁ぶん10倍した整数)。だめなら null */
  function scaled(s, places) {
    var m = new RegExp("^(\\d+)(?:\\.(\\d{1," + places + "}))?$").exec(trim(s)), v;
    if (!m) return null;
    v = Number(m[1]) * Math.pow(10, places) + (m[2] ? Number((m[2] + "000").substring(0, places)) : 0);
    return v;
  }

  /* 整数 n (< 2^53) の平方根の切り捨て */
  function isqrt(n) {
    var x = Math.floor(Math.sqrt(n));
    while (x * x > n) x--;
    while ((x + 1) * (x + 1) <= n) x++;
    return x;
  }

  /* 長さ・重さ: その種類 (LEN か MASS) の各単位の値。だめならメッセージ */
  function conv(val, unit) {
    var S = scaled(val, 2), out = [], i, v, rn, rd, g, qr, list;
    if (!FV.hasOwnProperty(unit)) return "単位を選んでください。";
    if (S === null || S <= 0 || S > 1000000) return "0 より大きく 10,000 以下の数 (小数第2位まで) で入れてください。";
    list = FV.hasOwnProperty(unit) && (unit === "g" || unit === "kg" || unit === "lb" || unit === "oz" || unit === "kan" || unit === "monme") ? MASS : LEN;
    for (i = 0; i < list.length; i++) {
      v = list[i];
      rn = FV[unit][0] * FV[v][1]; rd = FV[unit][1] * FV[v][0];
      g = gcd(rn, rd); rn = rn / g; rd = rd / g;
      qr = mulDiv(S, rn, 100 * rd);
      out.push(fmtQR(qr[0], qr[1], 100 * rd));
    }
    return out;
  }

  /* テレビ: 対角 (インチ) → [横幅cm, 高さcm, 横幅インチ, 高さインチ] (16:9)。だめならメッセージ */
  function tv(val) {
    var S = scaled(val, 1), out = [], i, t, m, r, f;
    if (S === null || S < 100 || S > 2000) return "10〜200 の数 (小数第1位まで) で入れてください。";
    for (i = 0; i < TVK.length; i++) {
      t = idiv(TVK[i][0] * S * S, TVK[i][1]);
      m = isqrt(t);
      r = idiv(m + 1, 2);
      f = r % 100;
      out.push(APPROX + commas(idiv(r, 100)) + "." + (f < 10 ? "0" : "") + f);
    }
    return out;
  }

  return { conv: conv, tv: tv, LEN: LEN, MASS: MASS };
})();
