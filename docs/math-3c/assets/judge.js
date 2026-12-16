/* 高校数学III・C 計算ドリル: 答えの入力を読み取って採点する部分。
   古い JavaScript (ES3) でも動く書き方にしてあり、verify.py が Windows の cscript で全問の採点を確かめる。
   入力を式として読み、複素数の浮動小数で計算して、正解の値 (または正解の関数の数か所の値) と比べる。 */
var MathJudge = (function () {
  var PI = Math.PI, EN = Math.E;
  var HINT_PARSE = "式として読めません。例: 3/4、√3/2、π/6、e^2-1、log2、x^2sinx";
  var HINT_DEC = "小数の近似ではなく、分数・√・π・e・log を使って正確な値で入力してください";
  var HINT_VAR = "この問題で使えない文字があります: ";
  var HINT_EMPTY = "答えを入力してください";

  // ---------------------------------------------------------------- 複素数
  function C(re, im) { return [re, im || 0]; }
  function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function csub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cdiv(a, b) {
    var d = b[0] * b[0] + b[1] * b[1];
    if (d === 0) throw "div0";
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  }
  function creal(a, what) { if (Math.abs(a[1]) > 1e-12 * (1 + Math.abs(a[0]))) throw "complex " + what; return a[0]; }
  function cpow(a, b) {
    var n, r, k;
    if (Math.abs(b[1]) < 1e-15 && b[0] === Math.round(b[0]) && Math.abs(b[0]) <= 64) {
      n = Math.abs(b[0]); r = [1, 0];
      for (k = 0; k < n; k++) r = cmul(r, a);
      if (b[0] < 0) r = cdiv([1, 0], r);
      return r;
    }
    if (Math.abs(a[1]) < 1e-15 && Math.abs(b[1]) < 1e-15) {
      if (a[0] > 0) return [Math.pow(a[0], b[0]), 0];
      if (a[0] === 0 && b[0] > 0) return [0, 0];
      throw "domain";
    }
    var lr = Math.log(Math.sqrt(a[0] * a[0] + a[1] * a[1])), th = Math.atan2(a[1], a[0]);
    var re = b[0] * lr - b[1] * th, im = b[0] * th + b[1] * lr, m = Math.exp(re);
    return [m * Math.cos(im), m * Math.sin(im)];
  }
  function csqrt(a) {
    if (Math.abs(a[1]) < 1e-15) return a[0] >= 0 ? [Math.sqrt(a[0]), 0] : [0, Math.sqrt(-a[0])];
    var m = Math.sqrt(a[0] * a[0] + a[1] * a[1]), re = Math.sqrt((m + a[0]) / 2), im = Math.sqrt((m - a[0]) / 2);
    return [re, a[1] < 0 ? -im : im];
  }
  function cabs(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1]); }
  var FUN = {
    sin: function (a) { return [Math.sin(creal(a, "sin")), 0]; },
    cos: function (a) { return [Math.cos(creal(a, "cos")), 0]; },
    tan: function (a) { var c = Math.cos(creal(a, "tan")); if (Math.abs(c) < 1e-14) throw "domain"; return [Math.sin(a[0]) / c, 0]; },
    log: function (a) { var x = creal(a, "log"); if (x <= 0) throw "domain"; return [Math.log(x), 0]; },
    sqrt: csqrt,
    abs: function (a) { return [cabs(a), 0]; },
    exp: function (a) { var x = creal(a, "exp"); return [Math.exp(x), 0]; },
    conj: function (a) { return [a[0], -a[1]]; },
    atan: function (a) { return [Math.atan(creal(a, "atan")), 0]; },
    asin: function (a) { return [Math.asin(creal(a, "asin")), 0]; },
    arg: function (a) { return [Math.atan2(a[1], a[0]), 0]; }
  };

  // ---------------------------------------------------------------- 字句
  var WIDE = "０１２３４５６７８９＋－＊／＾（），．＝ｘｙｔｎｉｅ";
  var NARROW = "0123456789+-*/^(),.=xytnie";
  function normalize(s) {
    var out = "", i, c, j;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      j = WIDE.indexOf(c);
      if (j >= 0) c = NARROW.charAt(j);
      else if (c === "×" || c === "・" || c === "·") c = "*";
      else if (c === "÷") c = "/";
      else if (c === "−" || c === "ー" || c === "‐" || c === "–" || c === "ｰ") c = "-";
      else if (c === "²") c = "^2";
      else if (c === "³") c = "^3";
      else if (c === "、" || c === "､") c = ",";
      else if (c === "｛" || c === "[" || c === "{") c = "(";
      else if (c === "｝" || c === "]" || c === "}") c = ")";
      else if (c === "　" || c === "\t") c = " ";
      out += c;
    }
    return out;
  }
  var NAMES = ["sqrt", "sin", "cos", "tan", "log", "ln", "abs", "exp", "conj", "atan", "asin", "arg", "pi", "inf"];
  function tokenize(s) {
    var toks = [], i = 0, c, m, k, name, found;
    while (i < s.length) {
      c = s.charAt(i);
      if (c === " ") { i++; continue; }
      if ((c >= "0" && c <= "9") || (c === "." && i + 1 < s.length && s.charAt(i + 1) >= "0" && s.charAt(i + 1) <= "9")) {
        m = i;
        while (i < s.length && ((s.charAt(i) >= "0" && s.charAt(i) <= "9") || s.charAt(i) === ".")) i++;
        toks.push({ t: "num", v: s.substring(m, i) });
        continue;
      }
      found = false;
      for (k = 0; k < NAMES.length; k++) {
        name = NAMES[k];
        if (s.substr(i, name.length) === name) {
          if (name === "pi") toks.push({ t: "const", v: "pi" });
          else if (name === "inf") toks.push({ t: "inf" });
          else toks.push({ t: "fn", v: name === "ln" ? "log" : name });
          i += name.length; found = true; break;
        }
      }
      if (found) continue;
      if (c === "π") { toks.push({ t: "const", v: "pi" }); i++; continue; }
      if (c === "∞") { toks.push({ t: "inf" }); i++; continue; }
      if (c === "√") { toks.push({ t: "fn", v: "sqrt", root: true }); i++; continue; }
      if (c === "e" || c === "i") { toks.push({ t: "const", v: c }); i++; continue; }
      if ((c >= "a" && c <= "z") || c === "θ") { toks.push({ t: "var", v: c }); i++; continue; }
      if ("+-*/^(),=".indexOf(c) >= 0) { toks.push({ t: "op", v: c }); i++; continue; }
      if (c === "±") { toks.push({ t: "op", v: "pm" }); i++; continue; }
      throw "char";
    }
    return toks;
  }

  // ---------------------------------------------------------------- 構文 (木)
  function Parser(toks) { this.toks = toks; this.i = 0; }
  Parser.prototype.peek = function () { return this.i < this.toks.length ? this.toks[this.i] : { t: "end" }; };
  Parser.prototype.isOp = function (v) { var t = this.peek(); return t.t === "op" && t.v === v; };
  Parser.prototype.next = function () { var t = this.peek(); this.i++; return t; };
  Parser.prototype.expect = function (v) { if (!this.isOp(v)) throw "expect " + v; this.i++; };
  Parser.prototype.expr = function () {
    var node;
    if (this.isOp("-")) { this.i++; node = ["neg", this.term()]; }
    else if (this.isOp("+")) { this.i++; node = this.term(); }
    else node = this.term();
    while (this.isOp("+") || this.isOp("-")) {
      var op = this.next().v;
      node = [op === "+" ? "add" : "sub", node, this.term()];
    }
    return node;
  };
  Parser.prototype.startsAtom = function () {
    var t = this.peek();
    return t.t === "num" || t.t === "var" || t.t === "const" || t.t === "fn" || t.t === "inf" || (t.t === "op" && t.v === "(");
  };
  Parser.prototype.term = function () {
    var node = this.power();
    while (true) {
      if (this.isOp("*")) { this.i++; node = ["mul", node, this.power()]; }
      else if (this.isOp("/")) { this.i++; node = ["div", node, this.power()]; }
      else if (this.startsAtom()) node = ["mul", node, this.power()];
      else return node;
    }
  };
  Parser.prototype.power = function () {
    var base = this.atom();
    if (this.isOp("^")) {
      this.i++;
      var neg = false;
      if (this.isOp("-")) { this.i++; neg = true; }
      var ex = this.atom();
      if (this.isOp("^")) { this.i++; ex = ["pow", ex, this.atom()]; }
      return ["pow", base, neg ? ["neg", ex] : ex];
    }
    return base;
  };
  // 関数のかっこなしの引数: 数・文字・定数の並び (それぞれ ^ つき可)。例 sin2x, logx, sin x^2
  Parser.prototype.bareArg = function () {
    var parts = [], t;
    while (true) {
      t = this.peek();
      if (t.t === "num" || t.t === "var" || t.t === "const") {
        if (t.t === "num" && parts.length) break;
        this.i++;
        var a = t.t === "num" ? ["num", parseFloat(t.v)] : (t.t === "var" ? ["var", t.v] : ["const", t.v]);
        if (this.isOp("^")) { this.i++; var neg = false; if (this.isOp("-")) { this.i++; neg = true; } var ex = this.atom(); a = ["pow", a, neg ? ["neg", ex] : ex]; }
        parts.push(a);
      } else break;
    }
    if (!parts.length) throw "arg";
    var node = parts[0];
    for (var k = 1; k < parts.length; k++) node = ["mul", node, parts[k]];
    return node;
  };
  Parser.prototype.atom = function () {
    var t = this.next(), e;
    if (t.t === "num") { if (t.v.split(".").length > 2) throw "num"; return ["num", parseFloat(t.v), t.v.indexOf(".") >= 0]; }
    if (t.t === "var") return ["var", t.v];
    if (t.t === "const") return ["const", t.v];
    if (t.t === "inf") return ["inf"];
    if (t.t === "op" && t.v === "(") {
      e = this.expr();
      if (this.isOp(",")) {
        var items = [e];
        while (this.isOp(",")) { this.i++; items.push(this.expr()); }
        this.expect(")");
        return ["tuple", items];
      }
      this.expect(")");
      return e;
    }
    if (t.t === "fn") {
      var name = t.v, pw = null;
      if (name === "sqrt" && t.root) {
        // √ の後ろ: かっこ・数・文字1つ
        var u = this.peek();
        if (u.t === "op" && u.v === "(") return ["fn", "sqrt", this.atom()];
        if (u.t === "num" || u.t === "var" || u.t === "const") { this.i++; return ["fn", "sqrt", u.t === "num" ? ["num", parseFloat(u.v), u.v.indexOf(".") >= 0] : [u.t, u.v]]; }
        throw "sqrt";
      }
      if (this.isOp("^")) { this.i++; pw = this.atom(); }   // sin^2 x
      var arg;
      if (this.isOp("(")) {
        this.i++;
        arg = this.expr();
        if (name === "log" && this.isOp(",")) {   // log(2, x) = 底が 2
          this.i++;
          var arg2 = this.expr();
          this.expect(")");
          arg = ["div", ["fn", "log", arg2], ["fn", "log", arg]];
          return pw ? ["pow", arg, pw] : arg;
        }
        this.expect(")");
      } else arg = this.bareArg();
      e = ["fn", name, arg];
      return pw ? ["pow", e, pw] : e;
    }
    throw "atom";
  };

  function parse(raw) {
    var s = normalize(raw);
    var toks = tokenize(s);
    if (!toks.length) throw "empty";
    var p = new Parser(toks);
    var node = p.expr();
    if (p.peek().t !== "end") throw "rest";
    return node;
  }

  function hasDecimal(n) {
    if (n[0] === "num") return n[2] === true;
    for (var k = 1; k < n.length; k++) if (n[k] && typeof n[k] === "object" && n[k].length !== undefined && hasDecimal(n[k])) return true;
    if (n[0] === "tuple") { for (k = 0; k < n[1].length; k++) if (hasDecimal(n[1][k])) return true; }
    return false;
  }
  function varsOf(n, out) {
    if (n[0] === "var") out[n[1]] = true;
    if (n[0] === "tuple") { for (var j = 0; j < n[1].length; j++) varsOf(n[1][j], out); return out; }
    for (var k = 1; k < n.length; k++) if (n[k] && typeof n[k] === "object" && n[k].length !== undefined) varsOf(n[k], out);
    return out;
  }

  function ev(n, env) {
    var a, b;
    switch (n[0]) {
      case "num": return [n[1], 0];
      case "var": if (env[n[1]] === undefined) throw "var"; return env[n[1]];
      case "const": return n[1] === "pi" ? [PI, 0] : (n[1] === "e" ? [EN, 0] : [0, 1]);
      case "neg": a = ev(n[1], env); return [-a[0], -a[1]];
      case "add": return cadd(ev(n[1], env), ev(n[2], env));
      case "sub": return csub(ev(n[1], env), ev(n[2], env));
      case "mul": return cmul(ev(n[1], env), ev(n[2], env));
      case "div": return cdiv(ev(n[1], env), ev(n[2], env));
      case "pow":
        a = ev(n[1], env); b = ev(n[2], env);
        if (n[1][0] === "const" && n[1][1] === "e") return FUN.exp(b);
        return cpow(a, b);
      case "fn": return FUN[n[1]](ev(n[2], env));
      case "inf": throw "inf";
      case "tuple": throw "tuple";
    }
    throw "node";
  }

  function close(u, e, tol) {
    tol = tol || 1e-8;
    if (!isFinite(u[0]) || !isFinite(u[1])) return false;
    var d = cabs(csub(u, e)), s = cabs(e);
    return d <= tol * (1 + s);
  }

  // 「y=」「f'(x)=」などの左辺と「+C」を取る
  function stripLhs(s) {
    s = normalize(s).replace(/^\s+|\s+$/g, "");
    var k = s.lastIndexOf("=");
    if (k >= 0) s = s.substring(k + 1);
    return s;
  }
  function stripC(s) { return s.replace(/\+\s*C\s*$/, "").replace(/^\s*C\s*\+/, ""); }

  // 1つの値 (定数) を読む。{v: [re, im]} か {h: ヒント} か {inf: ±1}
  function readValue(raw, q) {
    var s = stripLhs(raw);
    if (!s) return { h: HINT_EMPTY };
    var node;
    try { node = parse(s); } catch (e) { return { h: HINT_PARSE }; }
    if (node[0] === "inf") return { inf: 1 };
    if (node[0] === "neg" && node[1][0] === "inf") return { inf: -1 };
    var vs = varsOf(node, {}), k;
    for (k in vs) if (vs.hasOwnProperty(k)) return { h: HINT_VAR + k };
    if (hasDecimal(node) && !q.rat) return { h: HINT_DEC };
    try { return { v: ev(node, {}) }; } catch (e2) { return { h: HINT_PARSE }; }
  }

  function readTuple(raw, q) {
    var s = stripLhs(raw), node;
    if (!s) return { h: HINT_EMPTY };
    try { node = parse(s); } catch (e) { return { h: HINT_PARSE }; }
    if (node[0] !== "tuple") return { h: "(1, -2, 3) のようにかっことコンマで入力してください" };
    var out = [], k;
    for (k = 0; k < node[1].length; k++) {
      var vs = varsOf(node[1][k], {}), v;
      for (v in vs) if (vs.hasOwnProperty(v)) return { h: HINT_VAR + v };
      if (hasDecimal(node[1][k]) && !q.rat) return { h: HINT_DEC };
      try { out.push(ev(node[1][k], {})); } catch (e2) { return { h: HINT_PARSE }; }
    }
    return { v: out };
  }

  // 関数の答え: 正解の式 q.f と、q.pts の点で比べる
  function readFx(raw, q) {
    var s = stripC(stripLhs(raw)), node, k;
    if (!s) return { h: HINT_EMPTY };
    try { node = parse(s); } catch (e) { return { h: HINT_PARSE }; }
    var vs = varsOf(node, {});
    for (k in vs) if (vs.hasOwnProperty(k) && k !== q.vr) return { h: HINT_VAR + k + " (" + q.vr + " の式で入力)" };
    if (hasDecimal(node) && !q.rat) return { h: HINT_DEC };
    return { node: node };
  }

  // ± を展開した項目の並び
  function expandPm(s) {
    var k = s.indexOf("±");
    if (k < 0) return [s];
    var out = [], a = s.split("±").join("+"), b = s.split("±").join("-");
    out.push(a); out.push(b);
    return out;
  }
  function splitTop(s) {
    var out = [], depth = 0, cur = "", i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (c === "(") depth++;
      if (c === ")") depth--;
      if (c === "," && depth === 0) { out.push(cur); cur = ""; } else cur += c;
    }
    out.push(cur);
    return out;
  }

  function fxValues(node, q) {
    var out = [], k, env;
    for (k = 0; k < q.pts.length; k++) {
      env = {}; env[q.vr] = [q.pts[k], 0];
      try { out.push(ev(node, env)); } catch (e) { out.push([NaN, NaN]); }
    }
    return out;
  }

  // 判定: {ok: true/false} か {h: ヒント}。parts は複数の入力欄の文字列の配列
  function judge(q, inputs) {
    var r, k, j;
    if (q.type === "val") {
      r = readValue(inputs[0], q);
      if (r.h) return r;
      if (r.inf || q.inf) return { ok: r.inf === q.inf };
      return { ok: close(r.v, q.v) };
    }
    if (q.type === "multi") {
      var all = true;
      for (k = 0; k < q.parts.length; k++) {
        r = readValue(inputs[k], q.parts[k]);
        if (r.h) return { h: q.parts[k].label + ": " + r.h };
        if (r.inf || q.parts[k].inf) { if (r.inf !== q.parts[k].inf) all = false; }
        else if (!close(r.v, q.parts[k].v)) all = false;
      }
      return { ok: all };
    }
    if (q.type === "tuple") {
      r = readTuple(inputs[0], q);
      if (r.h) return r;
      if (r.v.length !== q.v.length) return { ok: false };
      for (k = 0; k < q.v.length; k++) if (!close(r.v[k], q.v[k])) return { ok: false };
      return { ok: true };
    }
    if (q.type === "set") {
      var s = normalize(inputs[0]).replace(/^\s+|\s+$/g, "");
      s = s.replace(/^[a-z]\s*=/, "");
      if (!s) return { h: HINT_EMPTY };
      var items = splitTop(s), got = [];
      for (k = 0; k < items.length; k++) {
        var ex = expandPm(items[k]);
        for (j = 0; j < ex.length; j++) {
          var it = ex[j].replace(/^\s*[a-z]\s*=/, "");
          r = q.tuple ? readTuple(it, q) : readValue(it, q);
          if (r.h) return r;
          got.push(r.v);
        }
      }
      if (got.length !== q.v.length) return { ok: false };
      var used = [];
      for (k = 0; k < q.v.length; k++) {
        var hit = -1;
        for (j = 0; j < got.length; j++) {
          if (used[j]) continue;
          if (q.tuple) {
            var same = got[j].length === q.v[k].length;
            for (var z = 0; same && z < q.v[k].length; z++) if (!close(got[j][z], q.v[k][z])) same = false;
            if (same) { hit = j; break; }
          } else if (close(got[j], q.v[k])) { hit = j; break; }
        }
        if (hit < 0) return { ok: false };
        used[hit] = true;
      }
      return { ok: true };
    }
    if (q.type === "fx" || q.type === "anti") {
      r = readFx(inputs[0], q);
      if (r.h) return r;
      var exp = q.fv, got2 = fxValues(r.node, q), d0 = null, cnt = 0;
      for (k = 0; k < exp.length; k++) {
        if (!isFinite(exp[k][0])) continue;
        if (!isFinite(got2[k][0]) || !isFinite(got2[k][1])) return { ok: false };
        cnt++;
        if (q.type === "anti") {
          var d = csub(got2[k], exp[k]);
          if (d0 === null) d0 = d;
          else if (!close(d, d0, 1e-7)) return { ok: false };
        } else if (!close(got2[k], exp[k])) return { ok: false };
      }
      return { ok: cnt > 0 };
    }
    return { h: "?" };
  }

  return { judge: judge, parse: parse, ev: ev, normalize: normalize };
})();
