/* 小学生の算数ドリル: 自動出題と採点の共通ロジック。
   ブラウザと Windows の cscript (JScript, ES3) の両方で動くように書く
   (forEach / JSON / trim / Object.keys / toFixed は使わない)。
   verify.py が同じ規則を Python で再実装し、多数の乱数で出力を照合する。 */
var SANSU = (function () {
  // ---- 乱数 (Park-Miller。積は 2^53 未満なので JS と Python で同じ値になる)
  function Rng(seed) {
    var s = seed % 2147483646;
    if (s < 0) s += 2147483646;
    this.s = s + 1;
  }
  Rng.prototype.next = function () { this.s = (this.s * 48271) % 2147483647; return this.s; };
  Rng.prototype.int = function (lo, hi) { return lo + this.next() % (hi - lo + 1); };
  Rng.prototype.pick = function (a) { return a[this.int(0, a.length - 1)]; };

  // ---- 数の道具
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function pow10(n) { var x = 1; for (var i = 0; i < n; i++) x *= 10; return x; }
  function digits(n) { var d = []; while (n > 0) { d.push(n % 10); n = Math.floor(n / 10); } return d; }
  function fmtInt(n) {
    var s = String(n);
    if (n < 10000) return s;
    var out = "";
    while (s.length > 3) { out = "," + s.substring(s.length - 3) + out; s = s.substring(0, s.length - 3); }
    return s + out;
  }
  // n を 10^-s 単位の個数として小数の文字列にする (末尾の0を残す)
  function fmtDecRaw(n, s) {
    var str = String(n);
    if (s === 0) return str;
    while (str.length <= s) str = "0" + str;
    return str.substring(0, str.length - s) + "." + str.substring(str.length - s);
  }
  // 末尾の0と不要な小数点を消した形
  function fmtDec(n, s) {
    var raw = fmtDecRaw(n, s);
    if (raw.indexOf(".") < 0) return raw;
    raw = raw.replace(/0+$/, "");
    if (raw.charAt(raw.length - 1) === ".") raw = raw.substring(0, raw.length - 1);
    return raw;
  }
  function fracAns(n, d) { var g = gcd(n, d); n = n / g; d = d / g; return d === 1 ? String(n) : n + "/" + d; }
  function fm(n, d) { return d === 1 ? String(n) : "[" + n + "/" + d + "]"; }
  function fmReduced(n, d) { var g = gcd(n, d); return fm(n / g, d / g); }
  function mixedNote(n, d) {
    var g = gcd(n, d); n = n / g; d = d / g;
    if (d === 1 || n < d) return "";
    return "（帯分数で [" + Math.floor(n / d) + " " + (n % d) + "/" + d + "] と書いてもよい）";
  }
  function half(a2) { return a2 % 2 === 0 ? String(a2 / 2) : String((a2 - 1) / 2) + ".5"; }
  function hm(h, m) { return m === 0 ? h + "時" : h + "時" + m + "分"; }

  function F(label, type, ans, suffix) { return [label, type, String(ans), suffix || ""]; }
  function Q(q, f, e, svg) { return { q: q, f: f, e: e, svg: svg || "" }; }
  var PLACE = ["一の位", "十の位", "百の位", "千の位", "一万の位"];

  // ---- 図 (SVG)
  function svgClock(h, m) {
    var s = '<svg class="clock" viewBox="0 0 200 200" width="180" height="180" role="img" aria-label="アナログ時計">' +
      '<circle cx="100" cy="100" r="95" fill="#fff" stroke="#333" stroke-width="3"/>';
    for (var i = 0; i < 60; i++) {
      s += '<line x1="100" y1="8" x2="100" y2="' + (i % 5 === 0 ? 20 : 14) + '" stroke="#333" stroke-width="' +
        (i % 5 === 0 ? 3 : 1) + '" transform="rotate(' + (i * 6) + ' 100 100)"/>';
    }
    for (var n = 1; n <= 12; n++) {
      s += '<g transform="rotate(' + (n * 30) + ' 100 100)"><text x="100" y="40" transform="rotate(' + (-n * 30) +
        ' 100 34)" text-anchor="middle" font-size="18">' + n + '</text></g>';
    }
    s += '<line x1="100" y1="100" x2="100" y2="52" stroke="#c0392b" stroke-width="7" stroke-linecap="round" transform="rotate(' +
      half((h % 12) * 60 + m) + ' 100 100)"/>';
    s += '<line x1="100" y1="100" x2="100" y2="20" stroke="#1a5fb4" stroke-width="4" stroke-linecap="round" transform="rotate(' +
      (m * 6) + ' 100 100)"/>';
    s += '<circle cx="100" cy="100" r="5" fill="#333"/></svg>';
    return s;
  }
  var ST = ' fill="#eef5ff" stroke="#1a5fb4" stroke-width="2"';
  var DASH = ' stroke="#c0392b" stroke-width="1.5" stroke-dasharray="5 4"';
  function lab(x, y, t, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="15" text-anchor="' + (anchor || "middle") + '">' + t + '</text>';
  }
  function svgWrap(inner, label) {
    return '<svg class="fig" viewBox="0 0 240 160" width="240" height="160" role="img" aria-label="' + label + '">' + inner + '</svg>';
  }
  function svgShape(kind, a, b, c) {
    if (kind === "rect") return svgWrap('<rect x="40" y="30" width="160" height="90"' + ST + '/>' +
      lab(120, 145, a + "cm") + lab(32, 80, b + "cm", "end"), "長方形");
    if (kind === "square") return svgWrap('<rect x="65" y="20" width="110" height="110"' + ST + '/>' +
      lab(120, 152, a + "cm"), "正方形");
    if (kind === "tri") return svgWrap('<polygon points="30,130 210,130 150,30"' + ST + '/>' +
      '<line x1="150" y1="30" x2="150" y2="130"' + DASH + '/>' + lab(120, 152, a + "cm") + lab(158, 90, b + "cm", "start"), "三角形");
    if (kind === "para") return svgWrap('<polygon points="30,130 170,130 210,30 70,30"' + ST + '/>' +
      '<line x1="70" y1="30" x2="70" y2="130"' + DASH + '/>' + lab(100, 152, a + "cm") + lab(78, 90, b + "cm", "start") +
      lab(196, 90, c + "cm", "start"), "平行四辺形");
    if (kind === "trap") return svgWrap('<polygon points="20,130 220,130 160,30 70,30"' + ST + '/>' +
      '<line x1="70" y1="30" x2="70" y2="130"' + DASH + '/>' + lab(115, 22, a + "cm") + lab(120, 152, b + "cm") +
      lab(78, 90, c + "cm", "start"), "台形");
    if (kind === "rhom") return svgWrap('<polygon points="120,8 205,80 120,152 35,80"' + ST + '/>' +
      '<line x1="35" y1="80" x2="205" y2="80"' + DASH + '/><line x1="120" y1="8" x2="120" y2="152"' + DASH + '/>' +
      lab(165, 74, a + "cm") + lab(126, 125, b + "cm", "start"), "ひし形");
    if (kind === "circle") return svgWrap('<circle cx="120" cy="80" r="62"' + ST + '/><circle cx="120" cy="80" r="3" fill="#333"/>' +
      (c ? '<line x1="58" y1="80" x2="182" y2="80"' + DASH + '/>' + lab(120, 72, a + "cm")
         : '<line x1="120" y1="80" x2="182" y2="80"' + DASH + '/>' + lab(151, 72, a + "cm")), "円");
    if (kind === "cuboid") return svgWrap('<polygon points="30,60 150,60 150,140 30,140"' + ST + '/>' +
      '<polygon points="30,60 70,30 190,30 150,60" fill="#dbe9fb" stroke="#1a5fb4" stroke-width="2"/>' +
      '<polygon points="150,60 190,30 190,110 150,140" fill="#c9ddf7" stroke="#1a5fb4" stroke-width="2"/>' +
      lab(90, 156, a + "cm") + lab(178, 136, b + "cm", "start") + lab(24, 104, c + "cm", "end"), "直方体");
    if (kind === "cube") return svgWrap('<polygon points="50,60 140,60 140,150 50,150"' + ST + '/>' +
      '<polygon points="50,60 85,30 175,30 140,60" fill="#dbe9fb" stroke="#1a5fb4" stroke-width="2"/>' +
      '<polygon points="140,60 175,30 175,120 140,150" fill="#c9ddf7" stroke="#1a5fb4" stroke-width="2"/>' +
      lab(44, 110, a + "cm", "end"), "立方体");
    if (kind === "prism") return svgWrap('<polygon points="110,105 210,105 160,25" fill="#dbe9fb" stroke="#1a5fb4" stroke-width="2"/>' +
      '<line x1="30" y1="130" x2="110" y2="105" stroke="#1a5fb4" stroke-width="2"/><line x1="130" y1="130" x2="210" y2="105" stroke="#1a5fb4" stroke-width="2"/>' +
      '<line x1="80" y1="50" x2="160" y2="25" stroke="#1a5fb4" stroke-width="2"/>' +
      '<polygon points="30,130 130,130 80,50"' + ST + '/><line x1="80" y1="50" x2="80" y2="130"' + DASH + '/>' +
      lab(80, 150, a + "cm") + lab(86, 112, b + "cm", "start") + lab(176, 134, c + "cm", "start"), "三角柱");
    if (kind === "cyl") return svgWrap('<rect x="60" y="30" width="120" height="100" fill="#eef5ff" stroke="none"/>' +
      '<line x1="60" y1="30" x2="60" y2="130" stroke="#1a5fb4" stroke-width="2"/><line x1="180" y1="30" x2="180" y2="130" stroke="#1a5fb4" stroke-width="2"/>' +
      '<ellipse cx="120" cy="130" rx="60" ry="16" fill="#eef5ff" stroke="#1a5fb4" stroke-width="2"/>' +
      '<ellipse cx="120" cy="30" rx="60" ry="16" fill="#dbe9fb" stroke="#1a5fb4" stroke-width="2"/>' +
      '<line x1="120" y1="30" x2="180" y2="30"' + DASH + '/>' + lab(150, 24, a + "cm") + lab(186, 84, b + "cm", "start"), "円柱");
    return "";
  }
  function svgAngle(kind, a, b, c) {
    if (kind === "tri") return svgWrap('<polygon points="20,140 220,140 90,20"' + ST + '/>' +
      lab(48, 132, a + "°") + lab(188, 132, b + "°") + lab(91, 52, "?"), "三角形の角");
    if (kind === "line") return svgWrap('<line x1="10" y1="120" x2="230" y2="120" stroke="#1a5fb4" stroke-width="3"/>' +
      '<line x1="120" y1="120" x2="60" y2="25" stroke="#1a5fb4" stroke-width="3"/>' +
      lab(150, 108, a + "°") + lab(78, 112, "?"), "一直線の角");
    if (kind === "quad") return svgWrap('<polygon points="20,140 220,140 190,30 50,20"' + ST + '/>' +
      lab(45, 130, a + "°") + lab(195, 130, b + "°") + lab(176, 50, c + "°") + lab(64, 44, "?"), "四角形の角");
    return "";
  }

  // ---- 出題 (各関数は 1 問を返す)
  var G = {};
  G.add11 = function (r) {
    var a, b;
    do { a = r.int(2, 9); b = r.int(2, 9); } while (a + b < 11);
    var k = 10 - a;
    return Q(a + " + " + b + " =", [F("", "int", a + b)],
      a + "はあと" + k + "で10。" + b + "を" + k + "と" + (b - k) + "にわける。" + a + "+" + k + "=10、10+" + (b - k) + "=" + (a + b) + "。");
  };
  G.sub11 = function (r) {
    var a, b;
    do { a = r.int(11, 18); b = r.int(2, 9); } while (a % 10 >= b);
    var o = a - 10;
    return Q(a + " − " + b + " =", [F("", "int", a - b)],
      a + "を10と" + o + "にわける。10−" + b + "=" + (10 - b) + "。" + (10 - b) + "+" + o + "=" + (a - b) + "。");
  };
  function addSteps(a, b, d) {
    var da = digits(a), db = digits(b), c = 0, steps = [], carry = false;
    for (var i = 0; i < d; i++) {
      var s = da[i] + db[i] + c;
      var t = PLACE[i] + " " + da[i] + "+" + db[i] + (c ? "+1" : "") + "=" + s;
      if (s >= 10) { t += "、" + (s - 10) + "を書いて1くり上げる"; carry = true; c = 1; } else { c = 0; }
      steps.push(t);
    }
    if (c) steps.push("くり上げた1を" + PLACE[d] + "に書く");
    return { steps: steps, carry: carry };
  }
  G.addn = function (r, p) {
    var lo = pow10(p.d - 1), hi = lo * 10 - 1, a, b, st;
    do { a = r.int(lo, hi); b = r.int(lo, hi); st = addSteps(a, b, p.d); } while (!st.carry);
    return Q(a + " + " + b + " =", [F("", "int", a + b)], st.steps.join("。") + "。答えは" + (a + b) + "。");
  };
  function hasBorrow(a, b) {
    var da = digits(a), db = digits(b), br = 0;
    for (var i = 0; i < da.length; i++) {
      var x = da[i] - br, y = i < db.length ? db[i] : 0;
      if (x < y) return true;
      br = 0;
    }
    return false;
  }
  G.subn = function (r, p) {
    var lo = pow10(p.d - 1), hi = lo * 10 - 1, a, b;
    do {
      if (p.zero) {
        a = r.int(2, 9) * 100;
        if (r.int(0, 1) === 1) a += r.int(1, 9);
      } else {
        a = r.int(lo, hi);
      }
      b = r.int(lo, hi);
    } while (a <= b || !hasBorrow(a, b));
    return Q(a + " − " + b + " =", [F("", "int", a - b)],
      "一の位から順にひく。ひけない位は、となりの位から1かりて10をたしてからひく" +
      (p.zero ? "（となりが0のときは、さらに上の位からかりる。かりた位は1へる）" : "") +
      "。答えは" + (a - b) + "。たしかめ: " + (a - b) + "+" + b + "=" + a + "。");
  };
  G.kuku = function (r, p) {
    var a = p.dan ? p.dan : r.int(1, 9), b = r.int(1, 9);
    var e = b === 1 ? a + "×1=" + a + "。" + a + "が1こ分。" :
      a + "が" + b + "こ分。" + a + "×" + (b - 1) + "=" + (a * (b - 1)) + "に" + a + "をたして" + (a * b) + "。";
    return Q(a + " × " + b + " =", [F("", "int", a * b)], e);
  };
  G.divrem = function (r) {
    var b = r.int(2, 9), q = r.int(1, 9), rr = r.int(1, b - 1), a = b * q + rr;
    return Q(a + " ÷ " + b + " =", [F("商", "int", q), F("あまり", "int", rr)],
      b + "の段で" + a + "をこえない一番大きい答えは " + b + "×" + q + "=" + (b * q) + "。" + a + "−" + (b * q) + "=" + rr +
      "。あまり" + rr + "は" + b + "より小さい。たしかめ: " + b + "×" + q + "+" + rr + "=" + a + "。");
  };
  G.mul = function (r, p) {
    var a = r.int(pow10(p.a - 1), pow10(p.a) - 1), b, e, i;
    if (p.b === 1) {
      b = r.int(2, 9);
      var da = digits(a), parts = [];
      for (i = da.length - 1; i >= 0; i--) {
        if (da[i]) { var part = da[i] * pow10(i); parts.push(part + "×" + b + "=" + (part * b)); }
      }
      e = parts.join("、") + "。あわせて" + (a * b) + "。";
    } else {
      do { b = r.int(11, 99); } while (b % 10 === 0);
      var b1 = b % 10, b10 = b - b1;
      e = a + "×" + b1 + "=" + (a * b1) + "、" + a + "×" + b10 + "=" + (a * b10) + "。" + (a * b1) + "+" + (a * b10) + "=" + (a * b) + "。";
    }
    return Q(a + " × " + b + " =", [F("", "int", a * b)], e);
  };
  G.divlong = function (r, p) {
    var lo = pow10(p.n - 1), hi = lo * 10 - 1, a, b, q, rr;
    do {
      b = p.b === 1 ? r.int(2, 9) : r.int(11, 49);
      q = r.int(2, Math.floor(hi / b));
      rr = r.int(0, b - 1);
      a = b * q + rr;
    } while (a < lo || a > hi);
    var da = digits(a), cur = 0, started = false, steps = [];
    for (var i = da.length - 1; i >= 0; i--) {
      cur = cur * 10 + da[i];
      if (!started && cur < b) continue;
      started = true;
      var qd = Math.floor(cur / b), rem = cur - qd * b;
      steps.push(cur + "÷" + b + "は" + qd + "（" + b + "×" + qd + "=" + (b * qd) + "、のこり" + rem + "）");
      cur = rem;
    }
    return Q(a + " ÷ " + b + " =", [F("商", "int", q), F("あまり", "int", rr)],
      "上の位から: " + steps.join("→ 次の数字をおろして ") + "。たしかめ: " + b + "×" + q + "+" + rr + "=" + a + "。");
  };
  function decNum(r, s) {
    var n;
    do { n = s === 1 ? r.int(11, 199) : r.int(101, 1999); } while (n % 10 === 0);
    return n;
  }
  G.decas = function (r, p) {
    var sa, sb, na, nb, S, A, B, t;
    do {
      sa = p.s === 1 ? 1 : r.int(1, 2);
      sb = p.s === 1 ? 1 : r.int(1, 2);
      na = decNum(r, sa); nb = decNum(r, sb);
      S = sa > sb ? sa : sb;
      A = na * pow10(S - sa); B = nb * pow10(S - sb);
    } while (A === B);
    if (p.op === "-" && A < B) { t = A; A = B; B = t; t = na; na = nb; nb = t; t = sa; sa = sb; sb = t; }
    var R = p.op === "+" ? A + B : A - B, ans = fmtDec(R, S), u = S === 1 ? "0.1" : "0.01";
    var e = "小数点の位置をそろえて計算する。" + u + "が" + A + "こ" + (p.op === "+" ? "と" + B + "こで" : "から" + B + "こをひいて") +
      R + "こ。だから" + ans + "。";
    return Q(fmtDec(na, sa) + (p.op === "+" ? " + " : " − ") + fmtDec(nb, sb) + " =", [F("", "dec", ans)], e);
  };
  G.decmul = function (r, p) {
    var sa = r.int(1, 2), na, nb, sb, e;
    do { na = sa === 1 ? r.int(11, 99) : r.int(101, 999); } while (na % 10 === 0);
    if (p.k === "int") {
      nb = r.int(2, 19); sb = 0;
    } else {
      sb = 1;
      do { nb = r.int(2, 99); } while (nb % 10 === 0);
    }
    var P = na * nb, S = sa + sb, raw = fmtDecRaw(P, S), ans = fmtDec(P, S);
    e = "小数点をとって " + na + "×" + nb + "=" + P + "。" +
      (sb ? "小数点の下のけた数は " + sa + "+" + sb + "=" + S + "けた" : "小数点の下のけた数は " + sa + "けた") +
      "なので" + raw + "。" + (raw !== ans ? "終わりの0を消して" + ans + "。" : "");
    return Q(fmtDec(na, sa) + " × " + fmtDec(nb, sb) + " =", [F("", "dec", ans)], e);
  };
  G.decdiv = function (r, p) {
    var c, sc, b, nb, a, e, q;
    if (p.k === "int") {
      do {
        sc = r.int(1, 2);
        do { c = sc === 1 ? r.int(2, 99) : r.int(11, 99); } while (c % 10 === 0);
        b = r.int(2, 9); a = c * b;
      } while (a % 10 === 0);
      var u = sc === 1 ? "0.1" : "0.01";
      q = fmtDec(a, sc) + " ÷ " + b + " =";
      e = "わられる数の小数点にそろえて、商の小数点をうつ。" + u + "が" + a + "こ÷" + b + "=" + u + "が" + c + "こ。だから" + fmtDec(c, sc) + "。";
      return Q(q, [F("", "dec", fmtDec(c, sc))], e);
    }
    do { nb = r.int(2, 99); } while (nb % 10 === 0);
    sc = r.int(0, 1);
    if (sc === 0) { c = r.int(2, 99); } else { do { c = r.int(11, 99); } while (c % 10 === 0); }
    a = nb * c;
    var ans = fmtDec(c, sc);
    q = fmtDec(a, 1 + sc) + " ÷ " + fmtDec(nb, 1) + " =";
    e = "わる数 " + fmtDec(nb, 1) + " を10倍して整数の " + nb + " にする。わられる数も10倍して " + fmtDec(a, sc) + "。" +
      fmtDec(a, sc) + "÷" + nb + "=" + ans + "。";
    return Q(q, [F("", "dec", ans)], e);
  };
  G.fred = function (r) {
    var d, n;
    do { d = r.int(2, 9); n = r.int(1, d - 1); } while (gcd(n, d) !== 1);
    var k = r.int(2, 9);
    return Q("[" + (n * k) + "/" + (d * k) + "] を約分しましょう。", [F("", "frac", fracAns(n, d))],
      "分母と分子を、" + (n * k) + "と" + (d * k) + "の最大公約数 " + k + " でわる。[" + (n * k) + "/" + (d * k) + "] = [" + n + "/" + d + "]。");
  };
  G.tsubun = function (r) {
    var a, b, c, d;
    do { b = r.int(2, 12); d = r.int(2, 12); a = r.int(1, b - 1); c = r.int(1, d - 1); }
    while (b === d || gcd(a, b) !== 1 || gcd(c, d) !== 1 || lcm(b, d) > 60);
    var L = lcm(b, d), x = a * (L / b), y = c * (L / d);
    return Q("[" + a + "/" + b + "] と [" + c + "/" + d + "] を、最小公倍数を分母にして通分しましょう。",
      [F("[" + a + "/" + b + "] →", "fracx", x + "/" + L), F("[" + c + "/" + d + "] →", "fracx", y + "/" + L)],
      "分母 " + b + " と " + d + " の最小公倍数は " + L + "。[" + a + "/" + b + "] = [" + x + "/" + L + "]、[" + c + "/" + d + "] = [" + y + "/" + L + "]。");
  };
  G.fas = function (r, p) {
    var a, b, c, d, s, L, x, y, g, e;
    var plus = p.op === "+";
    if (p.k === "same") {
      do { d = r.int(3, 12); a = r.int(1, d - 1); c = r.int(1, d - 1); s = plus ? a + c : a - c; }
      while (s <= 0 || gcd(s, d) !== 1);
      e = "分母はそのまま、分子どうしを" + (plus ? "たす: " + a + "+" + c : "ひく: " + a + "−" + c) + "=" + s + "。答えは [" + s + "/" + d + "]" + mixedNote(s, d) + "。";
      return Q("[" + a + "/" + d + "] " + (plus ? "+" : "−") + " [" + c + "/" + d + "] =", [F("", "frac", fracAns(s, d))], e);
    }
    do { b = r.int(2, 10); d = r.int(2, 10); a = r.int(1, b - 1); c = r.int(1, d - 1); }
    while (b === d || gcd(a, b) !== 1 || gcd(c, d) !== 1 || (!plus && a * d <= c * b));
    L = lcm(b, d); x = a * (L / b); y = c * (L / d); s = plus ? x + y : x - y; g = gcd(s, L);
    e = "通分すると [" + x + "/" + L + "] " + (plus ? "+" : "−") + " [" + y + "/" + L + "] = [" + s + "/" + L + "]" +
      (g > 1 ? "。約分して " + fm(s / g, L / g) : "") + mixedNote(s, L) + "。";
    return Q("[" + a + "/" + b + "] " + (plus ? "+" : "−") + " [" + c + "/" + d + "] =", [F("", "frac", fracAns(s, L))], e);
  };
  G.fmd = function (r, p) {
    var a, b, c, d, N, D, e;
    do { b = r.int(2, 9); d = r.int(2, 9); a = r.int(1, 9); c = r.int(1, 9); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1);
    if (p.op === "×") {
      N = a * c; D = b * d;
      e = "分子どうし、分母どうしをかける。分子 " + a + "×" + c + "=" + N + "、分母 " + b + "×" + d + "=" + D + "で [" + N + "/" + D + "]" +
        (gcd(N, D) > 1 ? "。約分して " + fmReduced(N, D) : "") + mixedNote(N, D) + "。";
      return Q("[" + a + "/" + b + "] × [" + c + "/" + d + "] =", [F("", "frac", fracAns(N, D))], e);
    }
    N = a * d; D = b * c;
    e = "わる数の逆数をかける。[" + a + "/" + b + "] × " + fm(d, c) + " = [" + N + "/" + D + "]" +
      (gcd(N, D) > 1 ? "。約分して " + fmReduced(N, D) : "") + mixedNote(N, D) + "。";
    return Q("[" + a + "/" + b + "] ÷ [" + c + "/" + d + "] =", [F("", "frac", fracAns(N, D))], e);
  };
  G.lcm = function (r) {
    var a, b;
    do { a = r.int(2, 15); b = r.int(2, 15); } while (a >= b || b % a === 0 || lcm(a, b) > 90);
    var L = lcm(a, b), m = [];
    for (var x = b; x <= L; x += b) m.push(x);
    return Q(a + " と " + b + " の最小公倍数は？", [F("", "int", L)],
      "大きい方の " + b + " の倍数を順に書く: " + m.join("、") + "。はじめて " + a + " でわりきれるのは " + L + "。");
  };
  G.gcd = function (r) {
    var g, x, y;
    do { g = r.int(2, 12); x = r.int(1, 9); y = r.int(1, 9); } while (x >= y || gcd(x, y) !== 1 || g * y > 60);
    var a = g * x, b = g * y, dv = [];
    for (var i = 1; i <= a; i++) if (a % i === 0) dv.push(i);
    return Q(a + " と " + b + " の最大公約数は？", [F("", "int", g)],
      "小さい方の " + a + " の約数: " + dv.join("、") + "。このうち " + b + " もわりきれる一番大きい数は " + g + "。");
  };
  var UNITS = {
    length: [["cm", "mm", 10], ["m", "cm", 100], ["km", "m", 1000], ["m", "mm", 1000]],
    weight: [["kg", "g", 1000], ["t", "kg", 1000]],
    volume: [["L", "dL", 10], ["dL", "mL", 100], ["L", "mL", 1000]],
    area: [["m²", "cm²", 10000], ["a", "m²", 100], ["ha", "a", 100], ["ha", "m²", 10000], ["km²", "ha", 100], ["km²", "m²", 1000000]],
    time: [["分", "秒", 60], ["時間", "分", 60], ["日", "時間", 24]]
  };
  G.unit = function (r, p) {
    var u = r.pick(UNITS[p.k]), big = u[0], small = u[1], f = u[2], form = r.int(0, 2), x, y;
    var base = "1" + big + "=" + fmtInt(f) + small + "。";
    if (form === 0) {
      x = r.int(2, 12);
      return Q(x + big + " = □" + small, [F("", "int", x * f, small)], base + x + "×" + fmtInt(f) + "=" + fmtInt(x * f) + "。");
    }
    if (form === 1) {
      x = r.int(2, 12);
      return Q(fmtInt(x * f) + small + " = □" + big, [F("", "int", x, big)], base + fmtInt(x * f) + "÷" + fmtInt(f) + "=" + x + "。");
    }
    x = r.int(1, 9); y = r.int(1, f - 1);
    return Q(x + big + fmtInt(y) + small + " = □" + small, [F("", "int", x * f + y, small)],
      base + x + big + "=" + fmtInt(x * f) + small + "。" + fmtInt(x * f) + "+" + fmtInt(y) + "=" + fmtInt(x * f + y) + "。");
  };
  G.clock = function (r, p) {
    var h = r.int(1, 12), m = p.step === 60 ? 0 : r.int(0, 60 / p.step - 1) * p.step, e;
    if (m === 0) {
      e = "長い針が12、短い針が" + h + "をさしているので" + h + "時ちょうど（0分）。";
    } else {
      var mm = Math.floor(m / 5), tick = m % 5, num = mm === 0 ? 12 : mm;
      e = "短い針は" + h + "と" + (h % 12 + 1) + "の間なので" + h + "時。" +
        (tick === 0 ? "長い針が" + num + "をさしているので" + m + "分。" :
          "長い針は" + num + "から小さい目もり" + tick + "こ分進んでいるので" + m + "分。");
    }
    return Q("時計は何時何分ですか。", [F("", "int", h, "時"), F("", "int", m, "分")], e, svgClock(h, m));
  };
  G.time = function (r, p) {
    var h, m, d, t, e;
    if (p.k === "after") {
      do { h = r.int(7, 10); m = r.int(0, 11) * 5; d = r.int(2, 11) * 5; } while (h * 60 + m + d >= 720);
      t = h * 60 + m + d;
      if (m + d < 60) e = m + "分+" + d + "分=" + (m + d) + "分なので、" + h + "時" + (m + d) + "分。";
      else if (m + d === 60) e = m + "分+" + d + "分=60分=1時間。" + h + "時の1時間後で" + (h + 1) + "時ちょうど（0分）。";
      else e = m + "分+" + d + "分=" + (m + d) + "分。60分=1時間なので、" + (m + d) + "分は1時間" + (m + d - 60) + "分。" + (h + 1) + "時" + (m + d - 60) + "分。";
      return Q("午前" + hm(h, m) + "から" + d + "分たつと、何時何分ですか。",
        [F("午前", "int", Math.floor(t / 60), "時"), F("", "int", t % 60, "分")], e);
    }
    do { h = r.int(7, 10); m = r.int(0, 11) * 5; d = r.int(3, 23) * 5; } while (h * 60 + m + d >= 720);
    t = h * 60 + m + d;
    var h2 = Math.floor(t / 60), m2 = t % 60;
    if (h2 === h) {
      e = m2 + "−" + m + "=" + d + "なので" + d + "分。";
    } else {
      var parts = [], sh = 0, sm = 0, startH = m > 0 ? h + 1 : h;
      if (m > 0) { parts.push(hm(h, m) + "から" + (h + 1) + "時まで" + (60 - m) + "分"); sm += 60 - m; }
      if (h2 > startH) { parts.push(startH + "時から" + h2 + "時まで" + (h2 - startH) + "時間"); sh += h2 - startH; }
      if (m2 > 0) { parts.push(h2 + "時から" + hm(h2, m2) + "まで" + m2 + "分"); sm += m2; }
      e = parts.join("、") + "。あわせて" + (sh ? sh + "時間" : "") + (sm ? sm + "分" : "") +
        (sm >= 60 ? "。60分=1時間なので" + Math.floor(d / 60) + "時間" + (d % 60) + "分" : "") + "。";
    }
    return Q("午前" + hm(h, m) + "から午前" + hm(h2, m2) + "までは、何時間何分ですか。",
      [F("", "int", Math.floor(d / 60), "時間"), F("", "int", d % 60, "分")], e);
  };
  G.percent = function (r) {
    var f = r.int(0, 3), p = r.int(1, 19) * 5, base = r.int(1, 25) * 20, a = base * p / 100, w = fmtDec(p, 2);
    if (f === 0) return Q("もとにする量が" + base + "、比べる量が" + a + "のとき、割合は何%ですか。", [F("", "int", p, "%")],
      "割合 = 比べる量 ÷ もとにする量 = " + a + "÷" + base + "=" + w + "。百分率にするには100倍して" + p + "%。");
    if (f === 1) return Q(base + "円の" + p + "%は何円ですか。", [F("", "int", a, "円")],
      p + "% = " + w + "。比べる量 = もとにする量 × 割合 = " + base + "×" + w + "=" + a + "。");
    if (f === 2) return Q("ある数の" + p + "%が" + a + "です。ある数はいくつですか。", [F("", "int", base)],
      p + "% = " + w + "。もとにする量 = 比べる量 ÷ 割合 = " + a + "÷" + w + "=" + base + "。");
    return Q(base + "人のうち" + a + "人が参加しました。参加した人の割合を小数で答えましょう。", [F("", "dec", w)],
      "割合 = 比べる量 ÷ もとにする量 = " + a + "÷" + base + "=" + w + "。");
  };
  G.speed = function (r) {
    var f = r.int(0, 5), v, t, d;
    if (f < 3) {
      v = r.int(2, 12) * 5; t = r.int(2, 5); d = v * t;
      if (f === 0) return Q(d + "kmの道のりを" + t + "時間で走る車の時速は何kmですか。", [F("時速", "int", v, "km")],
        "速さ = 道のり ÷ 時間 = " + d + "÷" + t + "=" + v + "。時速" + v + "km。");
      if (f === 1) return Q("時速" + v + "kmで" + t + "時間走ると、何km進みますか。", [F("", "int", d, "km")],
        "道のり = 速さ × 時間 = " + v + "×" + t + "=" + d + "。");
      return Q(d + "kmの道のりを時速" + v + "kmで走ると、何時間かかりますか。", [F("", "int", t, "時間")],
        "時間 = 道のり ÷ 速さ = " + d + "÷" + v + "=" + t + "。");
    }
    v = r.int(6, 10) * 10; t = r.int(3, 20); d = v * t;
    if (f === 3) return Q(d + "mを" + t + "分で歩く人の分速は何mですか。", [F("分速", "int", v, "m")],
      "速さ = 道のり ÷ 時間 = " + d + "÷" + t + "=" + v + "。分速" + v + "m。");
    if (f === 4) return Q("分速" + v + "mで" + t + "分歩くと、何m進みますか。", [F("", "int", d, "m")],
      "道のり = 速さ × 時間 = " + v + "×" + t + "=" + d + "。");
    return Q(d + "mの道のりを分速" + v + "mで歩くと、何分かかりますか。", [F("", "int", t, "分")],
      "時間 = 道のり ÷ 速さ = " + d + "÷" + v + "=" + t + "。");
  };
  G.average = function (r) {
    var n = r.int(3, 6), vals, s, m, last, i;
    do {
      vals = []; s = 0;
      for (i = 0; i < n - 1; i++) { var v = r.int(50, 100); vals.push(v); s += v; }
      m = r.int(60, 90); last = m * n - s;
    } while (last < 50 || last > 100);
    vals.push(last);
    return Q(n + "回のテストの点数は " + vals.join("点、") + "点 です。平均は何点ですか。", [F("", "int", m, "点")],
      "合計は " + vals.join("+") + "=" + (m * n) + "。平均 = 合計 ÷ 個数 = " + (m * n) + "÷" + n + "=" + m + "。");
  };
  G.area = function (r, p) {
    var k = r.pick(p.shapes), a, b, c, ans;
    if (k === "rect") {
      do { a = r.int(3, 15); b = r.int(2, 12); } while (a === b);
      return Q("たて" + b + "cm、よこ" + a + "cmの長方形の面積は何cm²ですか。", [F("", "int", a * b, "cm²")],
        "長方形の面積 = たて × よこ = " + b + "×" + a + "=" + (a * b) + "。", svgShape("rect", a, b));
    }
    if (k === "square") {
      a = r.int(2, 15);
      return Q("1辺が" + a + "cmの正方形の面積は何cm²ですか。", [F("", "int", a * a, "cm²")],
        "正方形の面積 = 1辺 × 1辺 = " + a + "×" + a + "=" + (a * a) + "。", svgShape("square", a));
    }
    if (k === "tri") {
      do { a = r.int(3, 16); b = r.int(2, 12); } while ((a * b) % 2 !== 0);
      return Q("底辺" + a + "cm、高さ" + b + "cmの三角形の面積は何cm²ですか。", [F("", "int", a * b / 2, "cm²")],
        "三角形の面積 = 底辺 × 高さ ÷ 2 = " + a + "×" + b + "÷2=" + (a * b / 2) + "。", svgShape("tri", a, b));
    }
    if (k === "para") {
      a = r.int(3, 15); b = r.int(2, 10); c = b + r.int(1, 4);
      return Q("底辺" + a + "cm、高さ" + b + "cmの平行四辺形の面積は何cm²ですか。", [F("", "int", a * b, "cm²")],
        "平行四辺形の面積 = 底辺 × 高さ = " + a + "×" + b + "=" + (a * b) + "。ななめの辺の" + c + "cmは使わない。", svgShape("para", a, b, c));
    }
    if (k === "trap") {
      do { a = r.int(2, 9); b = a + r.int(2, 8); c = r.int(2, 10); } while (((a + b) * c) % 2 !== 0);
      return Q("上底" + a + "cm、下底" + b + "cm、高さ" + c + "cmの台形の面積は何cm²ですか。", [F("", "int", (a + b) * c / 2, "cm²")],
        "台形の面積 = (上底 + 下底) × 高さ ÷ 2 = (" + a + "+" + b + ")×" + c + "÷2=" + ((a + b) * c / 2) + "。", svgShape("trap", a, b, c));
    }
    if (k === "rhom") {
      do { a = r.int(4, 16); b = r.int(3, 14); } while ((a * b) % 2 !== 0 || a === b);
      return Q("対角線が" + a + "cmと" + b + "cmのひし形の面積は何cm²ですか。", [F("", "int", a * b / 2, "cm²")],
        "ひし形の面積 = 対角線 × 対角線 ÷ 2 = " + a + "×" + b + "÷2=" + (a * b / 2) + "。", svgShape("rhom", a, b));
    }
    a = r.int(1, 10); c = r.int(0, 1); ans = fmtDec(314 * a * a, 2);
    if (c === 1) return Q("直径" + (2 * a) + "cmの円の面積は何cm²ですか。円周率は3.14とします。", [F("", "dec", ans, "cm²")],
      "直径" + (2 * a) + "cmなので半径は" + a + "cm。円の面積 = 半径 × 半径 × 3.14 = " + a + "×" + a + "×3.14=" + ans + "。", svgShape("circle", 2 * a, 0, 1));
    return Q("半径" + a + "cmの円の面積は何cm²ですか。円周率は3.14とします。", [F("", "dec", ans, "cm²")],
      "円の面積 = 半径 × 半径 × 3.14 = " + a + "×" + a + "×3.14=" + ans + "。", svgShape("circle", a, 0, 0));
  };
  G.volume = function (r, p) {
    var k = r.pick(p.shapes), a, b, c, ans;
    if (k === "cuboid") {
      a = r.int(2, 12); b = r.int(2, 10); c = r.int(2, 10);
      return Q("たて" + b + "cm、よこ" + a + "cm、高さ" + c + "cmの直方体の体積は何cm³ですか。", [F("", "int", a * b * c, "cm³")],
        "直方体の体積 = たて × よこ × 高さ = " + b + "×" + a + "×" + c + "=" + (a * b * c) + "。", svgShape("cuboid", a, b, c));
    }
    if (k === "cube") {
      a = r.int(2, 12);
      return Q("1辺が" + a + "cmの立方体の体積は何cm³ですか。", [F("", "int", a * a * a, "cm³")],
        "立方体の体積 = 1辺 × 1辺 × 1辺 = " + a + "×" + a + "×" + a + "=" + (a * a * a) + "。", svgShape("cube", a));
    }
    if (k === "prism") {
      do { a = r.int(2, 12); b = r.int(2, 10); } while ((a * b) % 2 !== 0);
      c = r.int(2, 12);
      return Q("底面が底辺" + a + "cm、高さ" + b + "cmの三角形で、高さが" + c + "cmの三角柱の体積は何cm³ですか。", [F("", "int", a * b / 2 * c, "cm³")],
        "角柱の体積 = 底面積 × 高さ。底面積 = " + a + "×" + b + "÷2=" + (a * b / 2) + "。" + (a * b / 2) + "×" + c + "=" + (a * b / 2 * c) + "。", svgShape("prism", a, b, c));
    }
    a = r.int(1, 6); c = r.int(2, 10); ans = fmtDec(314 * a * a * c, 2);
    return Q("底面の半径が" + a + "cm、高さが" + c + "cmの円柱の体積は何cm³ですか。円周率は3.14とします。", [F("", "dec", ans, "cm³")],
      "円柱の体積 = 底面積 × 高さ。底面積 = " + a + "×" + a + "×3.14=" + fmtDec(314 * a * a, 2) + "。" + fmtDec(314 * a * a, 2) + "×" + c + "=" + ans + "。", svgShape("cyl", a, c));
  };
  G.angle = function (r, p) {
    var f = r.pick(p.forms), a, b, c;
    if (f === "tri") {
      do { a = r.int(20, 110); b = r.int(20, 110); } while (180 - a - b < 15);
      return Q("三角形の2つの角が" + a + "°と" + b + "°のとき、残りの角は何度ですか。", [F("", "int", 180 - a - b, "°")],
        "三角形の3つの角の和は180°。180−" + a + "−" + b + "=" + (180 - a - b) + "。", svgAngle("tri", a, b));
    }
    if (f === "line") {
      do { a = r.int(15, 165); } while (a === 90);
      return Q("一直線を2つに分けた角の1つが" + a + "°のとき、もう1つの角は何度ですか。", [F("", "int", 180 - a, "°")],
        "一直線の角は180°。180−" + a + "=" + (180 - a) + "。", svgAngle("line", a));
    }
    if (f === "quad") {
      do { a = r.int(50, 130); b = r.int(50, 130); c = r.int(50, 130); } while (360 - a - b - c < 30 || 360 - a - b - c > 170);
      return Q("四角形の3つの角が" + a + "°、" + b + "°、" + c + "°のとき、残りの角は何度ですか。", [F("", "int", 360 - a - b - c, "°")],
        "四角形の4つの角の和は360°。360−" + a + "−" + b + "−" + c + "=" + (360 - a - b - c) + "。", svgAngle("quad", a, b, c));
    }
    a = r.int(100, 300);
    return Q("1回転の角のうち" + a + "°をのぞいた残りの角は何度ですか。", [F("", "int", 360 - a, "°")],
      "1回転の角は360°。360−" + a + "=" + (360 - a) + "。");
  };

  function genSet(spec, seed, n) {
    var r = new Rng(seed), out = [], seen = {}, tries = 0;
    while (out.length < n && tries < n * 30) {
      tries++;
      var q = G[spec.g](r, spec), key = q.q + "|" + q.svg;
      for (var i = 0; i < q.f.length; i++) key += "|" + q.f[i][2];
      if (!seen[key]) { seen[key] = 1; out.push(q); }
    }
    return out;
  }

  // ---- 採点
  function norm(s) {
    s = String(s);
    var z = "０１２３４５６７８９", out = "";
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i), k = z.indexOf(ch);
      if (k >= 0) ch = String(k);
      else if (ch === "．") ch = ".";
      else if (ch === "／") ch = "/";
      else if (ch === "，" || ch === ",") ch = "";
      else if (ch === "　") ch = " ";
      out += ch;
    }
    return out.replace(/^\s+|\s+$/g, "").replace(/\s+/g, " ");
  }
  function canonInt(s) { s = s.replace(/^0+(?=\d)/, ""); return s; }
  function canonDec(s) {
    if (s.charAt(0) === ".") s = "0" + s;
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    var p = s.split("."), ip = canonInt(p[0]), fp = p.length > 1 ? p[1].replace(/0+$/, "") : "";
    return fp ? ip + "." + fp : ip;
  }
  // 分数の入力を [分子, 分母, 約分ずみか] にする。読めなければ null
  function parseFrac(s) {
    var m = /^(\d+) (\d+)\/(\d+)$/.exec(s), w, n, d;
    if (m) {
      w = parseInt(m[1], 10); n = parseInt(m[2], 10); d = parseInt(m[3], 10);
      if (d === 0 || n === 0 || n >= d) return null;
      return [w * d + n, d, gcd(n, d) === 1];
    }
    m = /^(\d+)\/(\d+)$/.exec(s);
    if (m) {
      n = parseInt(m[1], 10); d = parseInt(m[2], 10);
      if (d === 0) return null;
      return [n, d, gcd(n, d) === 1];
    }
    if (/^\d+$/.test(s)) return [parseInt(s, 10), 1, true];
    return null;
  }
  // 戻り値: "ok" / "ng" / "reduce" (値は同じだが約分できる) / "blank" / "format"
  function check(type, raw, ans) {
    var s = norm(raw);
    if (s === "") return "blank";
    if (type === "int") {
      if (!/^\d+$/.test(s)) return "format";
      return canonInt(s) === ans ? "ok" : "ng";
    }
    if (type === "dec") {
      var c = canonDec(s);
      if (c === null) return "format";
      return c === ans ? "ok" : "ng";
    }
    if (type === "fracx") {
      var m = /^(\d+)\/(\d+)$/.exec(s);
      if (!m) return "format";
      return canonInt(m[1]) + "/" + canonInt(m[2]) === ans ? "ok" : "ng";
    }
    if (type === "frac") {
      var x = parseFrac(s), y = parseFrac(ans);
      if (!x) return "format";
      if (x[0] * y[1] !== y[0] * x[1]) return "ng";
      return x[2] ? "ok" : "reduce";
    }
    return "ng";
  }

  return { Rng: Rng, G: G, genSet: genSet, check: check, norm: norm, svgClock: svgClock, svgShape: svgShape,
    svgAngle: svgAngle, fmtDec: fmtDec, gcd: gcd };
})();
if (typeof window !== "undefined") window.SANSU = SANSU;
