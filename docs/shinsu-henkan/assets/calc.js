/* 進数・データ量の換算ノート: 進数の変換・データ量・ダウンロード時間・色コード (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.tool_* と verify の方法B) と
   tests/cases.json・全ページの値・乱数の入力で照合する。
   進数は自前の割り算のくり返し (toString(2) は使わない)、読み込みはホーナー法。
   データ量は分子・分母の整数だけで計算し (浮動小数点の誤差を出さない)、mulDiv で 2^53 を超えないようにする。
   表示: 割り切れて、1以上なら小数第4位まで・1未満なら有効数字5桁までで表せる値はそのまま。
   そうでない値は、1以上なら小数第3位を四捨五入して小数第2位まで、1未満なら有効数字3桁に四捨五入して「約」を付ける。 */
var ShinsuCalc = (function () {
  var APPROX = "約", MINUS = "−", DASH = "—";
  var DIGS = "0123456789ABCDEF";
  function gcd(a, b) { var t; a = Math.abs(a); b = Math.abs(b); while (b) { t = a % b; a = b; b = t; } return a; }
  function idiv(x, d) { return (x - x % d) / d; }
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }

  /* ---- 進数 ---- */
  function toRadix(n, r) {
    var s = "";
    if (n === 0) return "0";
    while (n > 0) { s = DIGS.charAt(n % r) + s; n = idiv(n, r); }
    return r === 10 ? commas(s) : s;
  }
  function fromRadix(s, r) {
    var v = 0, i, d;
    for (i = 0; i < s.length; i++) {
      d = DIGS.indexOf(s.charAt(i));
      if (d < 0 || d >= r) return -1;
      v = v * r + d;
    }
    return v;
  }
  function signedStr(v) { return v < 0 ? MINUS + commas(-v) : commas(v); }

  /* 入力 s を r 進数として読み → [2進, 8進, 10進, 16進, 8ビット符号付き, 16ビット符号付き]。だめならメッセージ */
  function base(s, r) {
    var n;
    r = Number(r);
    s = trim(s).toUpperCase();
    if (r === 16 && s.substring(0, 2) === "0X") s = s.substring(2);
    if (s === "" || s.length > 40) return "数を入れてください。";
    n = fromRadix(s, r);
    if (n < 0) return r + "進数で使える数字 (" + DIGS.substring(0, r) + ") だけで入れてください。";
    if (n > 4294967295) return "4,294,967,295 (32ビットの最大) 以下の数で入れてください。";
    return [toRadix(n, 2), toRadix(n, 8), toRadix(n, 10), toRadix(n, 16),
            n < 256 ? signedStr(n >= 128 ? n - 256 : n) : DASH,
            n < 65536 ? signedStr(n >= 32768 ? n - 65536 : n) : DASH];
  }

  /* ---- 分数の表示 ---- */
  /* ip + r/m (ip >= 0, 0 <= r < m) を表示用の文字列に */
  function fmtQR(ip, r, m) {
    var g, d, t, e2 = 0, e5 = 0, k, lim, places, e = 0, rr, i, digs = [], s, carry;
    if (ip === 0 && r === 0) return "0";
    g = gcd(r, m); d = m / g; t = d;
    if (r === 0) { t = 1; d = 1; }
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

  /* a×b を m で割った商と余り (a <= 10^7、b・m は 9×10^14 以下の 0 以上の整数) */
  function mulDiv(a, b, m) {
    var ds = String(a), q = 0, r = 0, i, t, dg;
    for (i = 0; i < ds.length; i++) {
      dg = Number(ds.charAt(i));
      t = r * 10; q = q * 10 + idiv(t, m); r = t % m;
      t = r + b * dg; q = q + idiv(t, m); r = t % m;
    }
    return [q, r];
  }
  /* 分数の掛け算 (先に約分して桁あふれを防ぐ) */
  function fmul(x, y) {
    var g1 = gcd(x[0], y[1]), g2 = gcd(y[0], x[1]);
    return [(x[0] / g1) * (y[0] / g2), (x[1] / g2) * (y[1] / g1)];
  }
  function finv(x) { return [x[1], x[0]]; }

  /* "12.34" → 1234 (places 桁ぶん10倍した整数)。だめなら null */
  function scaled(s, places) {
    var m = new RegExp("^(\\d+)(?:\\.(\\d{1," + places + "}))?$").exec(trim(s));
    if (!m || m[1].length > 9) return null;
    return Number(m[1]) * Math.pow(10, places) + (m[2] ? Number((m[2] + "000").substring(0, places)) : 0);
  }

  /* ---- データ量 ---- */
  var UNITS = ["bit", "B", "KB", "KiB", "MB", "MiB", "GB", "GiB", "TB", "TiB"];
  /* 1単位 = 何バイト (分子, 分母)。k = 10^3 … (SI 接頭辞)、Ki = 2^10 … (2進接頭辞)、1 B = 8 bit (NIST) */
  var FV = { bit: [1, 8], B: [1, 1], KB: [1000, 1], KiB: [1024, 1], MB: [1000000, 1], MiB: [1048576, 1],
             GB: [1000000000, 1], GiB: [1073741824, 1], TB: [1000000000000, 1], TiB: [1099511627776, 1] };
  /* ビット/バイトと、Mbps の M (10^6) */
  var BITS_PER_MEGA = [8, 1000000];

  function data(val, unit) {
    var S = scaled(val, 2), out = [], i, f, qr;
    if (!FV.hasOwnProperty(unit)) return "単位を選んでください。";
    if (S === null || S <= 0 || S > 100000) return "0 より大きく 1,000 以下の数 (小数第2位まで) で入れてください。";
    for (i = 0; i < UNITS.length; i++) {
      f = fmul(fmul(FV[unit], finv(FV[UNITS[i]])), [1, 100]);
      qr = mulDiv(S, f[0], f[1]);
      out.push(fmtQR(qr[0], qr[1], f[1]));
    }
    return out;
  }

  /* ダウンロード時間 → [秒, 分, 時間] (理論上の最短)。だめならメッセージ */
  function dl(val, unit, mbps) {
    var S = scaled(val, 2), V = scaled(mbps, 1), out = [], i, f, qr, div = [1, 60, 3600];
    if (!FV.hasOwnProperty(unit)) return "単位を選んでください。";
    if (S === null || S <= 0 || S > 100000) return "データ量は 0 より大きく 1,000 以下 (小数第2位まで) で入れてください。";
    if (V === null || V <= 0 || V > 100000) return "速度は 0 より大きく 10,000 Mbps 以下 (小数第1位まで) で入れてください。";
    for (i = 0; i < 3; i++) {
      /* 時間 = (S/100) × バイト × 8 ÷ ((V/10) × 10^6) ÷ div */
      f = fmul(fmul(fmul(FV[unit], [BITS_PER_MEGA[0], BITS_PER_MEGA[1]]), [10, 100 * div[i]]), [1, V]);
      qr = mulDiv(S, f[0], f[1]);
      out.push(fmtQR(qr[0], qr[1], f[1]));
    }
    return out;
  }

  /* ---- 色コード ---- */
  function hexpair(h, w) { return fromRadix(h.substring(0, w), 16); }
  function two(n) { var s = toRadix(n, 16); return s.length < 2 ? "0" + s : s; }
  /* "#RRGGBB" / "#RGB" / "R,G,B" / "rgb(R,G,B)" → [#RRGGBB, R, G, B] */
  function color(s) {
    var m, h, r, g, b, i;
    s = trim(s).replace(/\s+/g, "");
    m = /^#?([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.exec(s);
    if (m) {
      h = m[1].toUpperCase();
      if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
      r = hexpair(h, 2); g = hexpair(h.substring(2), 2); b = hexpair(h.substring(4), 2);
      return ["#" + h, String(r), String(g), String(b)];
    }
    m = /^(?:rgb\()?(\d{1,3}),(\d{1,3}),(\d{1,3})\)?$/i.exec(s);
    if (m) {
      for (i = 1; i <= 3; i++) if (Number(m[i]) > 255) return "0〜255 の数で入れてください。";
      return ["#" + two(Number(m[1])) + two(Number(m[2])) + two(Number(m[3])), String(Number(m[1])), String(Number(m[2])), String(Number(m[3]))];
    }
    return "#RRGGBB・#RGB か、R,G,B (0〜255 の数3つ) の形で入れてください。";
  }

  return { base: base, data: data, dl: dl, color: color, UNITS: UNITS };
})();
