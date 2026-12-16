/* 速さ・単位あたりの計算ノート: 速さと燃費の計算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.tool_calc と Fraction の別計算) と tests/cases.json・全ページの値で照合する。
   入力は小数を整数にして (速さ・分は100倍、道のりは1000倍 = m)、分子・分母の整数だけで計算する (浮動小数点の誤差を出さない)。
   表示: 割り切れて小数第2位までで表せる値はそのまま、そうでない値は小数第3位を四捨五入して小数第2位まで示し「約」を付ける。
   時間は〇時間〇分〇秒で、1秒未満は四捨五入して「約」を付ける。 */
var HayasaCalc = (function () {
  function gcd(a, b) { var t; while (b) { t = a % b; a = b; b = t; } return a; }
  function idiv(x, d) { return (x - x % d) / d; }                 /* 0 以上の整数どうしの切り捨て割り算 */
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function pad(s, k) { s = String(s); while (s.length < k) s = "0" + s; return s; }
  function pow10(k) { var r = 1; while (k-- > 0) r *= 10; return r; }
  function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }

  /* n/d (n >= 0, d > 0 の整数) を表示用の文字列に */
  function fmt(n, d) {
    var places = 2, g = gcd(n, d), t, e2 = 0, e5 = 0, k, ip, r, f;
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

  /* 秒 n/d → 「〇時間〇分〇秒」 (先頭と末尾の0の単位は省く) */
  function hms(n, d) {
    var g = gcd(n, d), s, pre = "", v, u = ["時間", "分", "秒"], a = 0, b = 2, out = "", i;
    n = n / g; d = d / g;
    if (d === 1) { s = n; } else { s = idiv(2 * n + d, 2 * d); pre = "約"; }
    v = [idiv(s, 3600), idiv(s % 3600, 60), s % 60];
    while (a <= 2 && v[a] === 0) a++;
    while (b >= 0 && v[b] === 0) b--;
    if (a > b) return pre + "0秒";
    for (i = a; i <= b; i++) out += v[i] + u[i];
    return pre + out;
  }

  /* "12.34" → 1234 (places 桁ぶん10倍した整数)。だめなら -1 */
  function scaled(s, places) {
    var m = new RegExp("^(\\d+)(?:\\.(\\d{1," + places + "}))?$").exec(trim(s));
    if (!m) return -1;
    return Number(m[1]) * pow10(places) + (m[2] ? Number((m[2] + "000").substring(0, places)) : 0);
  }

  var UNIT = { kmh: [10, 1], mpm: [3, 5], mps: [36, 1] };   /* 100倍の入力 S → 時速 m = S×k÷d */

  /* 入力の確認。正しければ [S, 単位, 道のり(m、無ければ -1), 分の100倍 (無ければ -1)]、だめならメッセージ */
  function parse(spd, unit, dist, mins) {
    var S = scaled(spd, 2), D = trim(dist) === "" ? -1 : scaled(dist, 3), M = trim(mins) === "" ? -1 : scaled(mins, 2);
    if (!UNIT.hasOwnProperty(unit)) return "速さの単位を選んでください。";
    if (S <= 0 || S > 10000000) return "速さは 0 より大きく 100,000 以下の数 (小数第2位まで) で入れてください。";
    if (trim(dist) !== "" && (D <= 0 || D > 100000000)) return "道のりは 0 より大きく 100,000 以下の km (小数第3位まで) で入れてください。";
    if (trim(mins) !== "" && (M <= 0 || M > 1000000)) return "時間は 0 より大きく 10,000 以下の分 (小数第2位まで) で入れてください。";
    return [S, unit, D, M];
  }

  /* 戻り値: [時速km, 分速m, 秒速m, 1kmの時間, 10kmの時間, 42.195kmの時間, 入力の道のりの時間, 同じく時間(小数), 入力の分で進む道のりkm]
     入力が無い項目は "-" */
  function convert(p) {
    var k = UNIT[p[1]][0], d = UNIT[p[1]][1], sp = p[0] * k, D = p[2], M = p[3], out = [];
    out.push(fmt(sp, d * 1000));
    out.push(fmt(sp, d * 60));
    out.push(fmt(sp, d * 3600));
    out.push(hms(1000 * 3600 * d, sp));
    out.push(hms(10000 * 3600 * d, sp));
    out.push(hms(42195 * 3600 * d, sp));
    if (D > 0) { out.push(hms(D * 3600 * d, sp)); out.push(fmt(D * d, sp)); } else { out.push("-"); out.push("-"); }
    out.push(M > 0 ? fmt(sp * M, d * 6000000) : "-");
    return out;
  }

  /* 燃費: [km/L, L/100km, 1kmあたりの mL]。だめならメッセージ */
  function nenpi(val, mode) {
    var X = scaled(val, 2);
    if (mode !== "kmpl" && mode !== "l100") return "単位を選んでください。";
    if (X <= 0 || X > 1000000) return "0 より大きく 10,000 以下の数 (小数第2位まで) で入れてください。";
    if (mode === "kmpl") return [fmt(X, 100), fmt(10000, X), fmt(100000, X)];
    return [fmt(10000, X), fmt(X, 100), fmt(X, 10)];
  }

  return { fmt: fmt, hms: hms, parse: parse, convert: convert, nenpi: nenpi };
})();
