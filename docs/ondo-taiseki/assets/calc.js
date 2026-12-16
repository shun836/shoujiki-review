/* 温度・体積の換算ノート: 温度と体積の換算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.tool_temp / tool_vol と Fraction・Decimal の別計算) と
   tests/cases.json・全ページの値で照合する。
   入力は小数第2位までを100倍の整数にし、分子・分母の整数だけで計算する (浮動小数点の誤差を出さない)。
   大きな数の掛け算は、入力の数字を1桁ずつ足し込む割り算 (mulDiv) で 2^53 を超えないようにする。
   表示: 割り切れて、絶対値が1以上なら小数第4位まで・1未満なら有効数字5桁までで表せる値はそのまま。
   そうでない値は、1以上なら小数第3位を四捨五入して小数第2位まで、1未満なら有効数字3桁に四捨五入して「約」を付ける。
   負の値は絶対値を丸めて「−」を付ける。 */
var OndoCalc = (function () {
  var MINUS = "−", APPROX = "約";
  function gcd(a, b) { var t; a = Math.abs(a); b = Math.abs(b); while (b) { t = a % b; a = b; b = t; } return a; }
  function idiv(x, d) { return (x - x % d) / d; }                 /* 0 以上の整数どうしの切り捨て割り算 */
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }

  var TEMP = ["c", "f", "k"];
  var VOL = ["ml", "l", "cc", "go", "sho", "cupjp", "oosaji", "kosaji", "uscup", "usfloz", "usgal"];
  /* 1単位 = 何mL (分子, 分母)。升 = 2401/1331000 m³ (計量法施行法)、合 = 升/10、米国の単位は NIST SP 811 の係数 */
  var FV = { ml: [1, 1], l: [1000, 1], cc: [1, 1], go: [240100, 1331], sho: [2401000, 1331], cupjp: [200, 1], oosaji: [15, 1],
             kosaji: [5, 1], uscup: [1182941, 5000], usfloz: [2957353, 100000], usgal: [946353, 250] };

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

  /* n/d (d > 0、n は負でもよい) */
  function fmtS(n, d) {
    var a = Math.abs(n), g = gcd(a, d), s;
    if (g > 1) { a = a / g; d = d / g; }
    s = fmtQR(idiv(a, d), a % d, d);
    if (n < 0 && s !== "0") s = s.charAt(0) === APPROX ? APPROX + MINUS + s.substring(1) : MINUS + s;
    return s;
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

  /* "12.34" → 1234 (places 桁ぶん10倍した整数)。signed なら先頭の - / − を許す。だめなら null */
  function scaled(s, places, signed) {
    var m = new RegExp("^(" + (signed ? "-?" : "") + ")(\\d+)(?:\\.(\\d{1," + places + "}))?$").exec(trim(s).replace(/−/g, "-")), v;
    if (!m) return null;
    v = Number(m[2]) * Math.pow(10, places) + (m[3] ? Number((m[3] + "000").substring(0, places)) : 0);
    return m[1] === "-" ? -v : v;
  }

  /* 温度: [摂氏, 華氏, ケルビン]。だめならメッセージ */
  function temp(val, unit) {
    var S = scaled(val, 2, true), c, kn, kd, fn, fd;
    if (unit !== "c" && unit !== "f" && unit !== "k") return "単位を選んでください。";
    if (S === null || Math.abs(S) > 1000000) return "−10,000〜10,000 の数 (小数第2位まで) で入れてください。";
    if (unit === "c") c = [S, 100];
    else if (unit === "f") c = [S - 3200, 180];                  /* (x−32)÷1.8 */
    else c = [S - 27315, 100];                                   /* x−273.15 */
    kn = c[0] * 100 + 27315 * c[1]; kd = 100 * c[1];             /* K = °C + 273.15 */
    if (kn < 0) return "0K (−273.15°C) より低い温度はありません。";
    fn = 9 * c[0] + 160 * c[1]; fd = 5 * c[1];                   /* °F = °C×9/5 + 32 */
    return [fmtS(c[0], c[1]), fmtS(fn, fd), fmtS(kn, kd)];
  }

  /* 体積: VOL の各単位の値。だめならメッセージ */
  function vol(val, unit) {
    var S = scaled(val, 2, false), out = [], i, v, rn, rd, g, qr;
    if (!FV.hasOwnProperty(unit)) return "単位を選んでください。";
    if (S === null || S <= 0 || S > 1000000) return "0 より大きく 10,000 以下の数 (小数第2位まで) で入れてください。";
    for (i = 0; i < VOL.length; i++) {
      v = VOL[i];
      rn = FV[unit][0] * FV[v][1]; rd = FV[unit][1] * FV[v][0];
      g = gcd(rn, rd); rn = rn / g; rd = rd / g;
      qr = mulDiv(S, rn, 100 * rd);
      out.push(fmtQR(qr[0], qr[1], 100 * rd));
    }
    return out;
  }

  return { temp: temp, vol: vol, fmtS: fmtS, TEMP: TEMP, VOL: VOL };
})();
