/* 高校数学 II・B・C 計算ドリル: 入力の正規化と採点・復習 (localStorage)・進捗表示
   入力の正規化は mathcore.py の parse_input と同じ規則 (verify.py が Python 版で、ブラウザでは
   window.mathDrillSelfTest() が全問の正解入力を確かめる)。 */
(function () {
  "use strict";
  var KEY = "math2bc.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "math2bc.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(q, lessonId, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { l: lessonId, box: 0, due: now, miss: (e ? e.miss : 0) + 1 };
    } else if (e) {
      if (e.due > now) { save(KEY, st); return; }
      if (e.box >= INTERVALS.length - 1) { delete st[q.id]; }
      else { e.due = now + INTERVALS[e.box] * DAY; e.box += 1; }
    }
    save(KEY, st);
  }

  // ---------------------------------------------------------------- 入力の正規化
  var HINT_NUM = "数で答えてください (例: -3、2/5、0.5)";
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return [n / g, d / g]; }
  function fstr(f) { return f[0] + "/" + f[1]; }
  function dec(s) {   // "1.25" → [125, 100] (約分前)
    var p = s.split(".");
    if (p.length === 1) return [parseInt(s, 10), 1];
    return [parseInt(p[0] + p[1], 10), Math.pow(10, p[1].length)];
  }
  function norm(raw) {
    var s = String(raw).replace(/²/g, "^2").replace(/³/g, "^3").replace(/ルート/g, "√");
    s = s.normalize ? s.normalize("NFKC") : s;
    s = s.replace(/[−－ー‐–—]/g, "-");
    s = s.replace(/[≦≤]/g, "<=").replace(/[≧≥]/g, ">=").replace(/≠/g, "!=");
    s = s.replace(/sqrt/g, "√").replace(/、/g, ",").replace(/[×*]/g, "");
    return s.replace(/\s+/g, "").toLowerCase();
  }
  function num(s) {
    var m = /^([+-]?)(\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(s);
    if (!m) return { h: HINT_NUM };
    var q;
    if (m[3] !== undefined) {
      if (m[2].indexOf(".") >= 0) return { h: HINT_NUM };
      var a = parseInt(m[2], 10), b = parseInt(m[3], 10);
      if (b === 0) return { h: "分母が0です" };
      if (gcd(a, b) > 1 && b !== 1) return { h: "約分してください" };
      q = frac(a, b);
    } else {
      var t = dec(m[2]); q = frac(t[0], t[1]);
    }
    if (m[1] === "-") q = [-q[0], q[1]];
    if (q[0] === 0) q = [0, 1];
    return { v: q };
  }
  function stripLhs(s) { return s.replace(/^[a-z]=/, ""); }
  function isSquareFree(r) { for (var p = 2; p * p <= r; p++) if (r % (p * p) === 0) return false; return true; }

  function parseInput(kind, raw) {
    var s = norm(raw), r, i;
    if (!s) return { h: "答えを入力してください" };
    if (kind === "num") { r = num(stripLhs(s)); return r.h ? r : { v: fstr(r.v) }; }
    if (kind === "set") {
      s = s.replace(/[a-z]=/g, "");
      var parts = s.split(/,|または|or|と/).filter(function (x) { return x; });
      if (!parts.length) return { h: HINT_NUM };
      var seen = {};
      for (i = 0; i < parts.length; i++) { r = num(parts[i]); if (r.h) return r; seen[fstr(r.v)] = 1; }
      return { v: Object.keys(seen).sort() };
    }
    if (kind === "ratio") {
      var m = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(s);
      if (!m) return { h: "「4:9」のように比で答えてください" };
      if (m[1].indexOf(".") >= 0 || m[2].indexOf(".") >= 0) return { h: "最も簡単な整数の比にしてください" };
      var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
      if (!a || !b || gcd(a, b) !== 1) return { h: "最も簡単な整数の比にしてください" };
      return { v: a + ":" + b };
    }
    if (kind === "ineq") {
      if (["すべての実数", "全ての実数", "実数全体", "すべての数"].indexOf(s) >= 0) return { v: [[null, false, null, false]] };
      if (["解なし", "なし", "解はない"].indexOf(s) >= 0) return { v: [] };
      var ps = s.split(/,|または|or/).filter(function (x) { return x; });
      if (!ps.length) return { h: HINT_INEQ };
      var iv = [];
      for (i = 0; i < ps.length; i++) { r = ineqPiece(ps[i]); if (r.h) return r; iv = iv.concat(r.v); }
      return { v: ineqNorm(iv) };
    }
    if (kind === "digits") {
      s = s.replace(/\(\d+\)$/, "");
      if (!/^[0-9a-z]+$/.test(s)) return { h: "数字だけで入力してください (例: 1011)" };
      s = s.replace(/^0+/, "") || "0";
      return { v: s.toUpperCase() };
    }
    if (kind === "elems") {
      s = s.replace(/[{}]/g, "");
      if (["∅", "空集合", "φ", "ø"].indexOf(s) >= 0) return { v: [] };
      var es = s.split(",").filter(function (x) { return x; }), HE = "「1, 3, 5」のように要素を入力してください (空集合は ∅)";
      if (!es.length) return { h: HE };
      var seenE = {};
      for (i = 0; i < es.length; i++) { if (!/^-?\d+$/.test(es[i])) return { h: HE }; seenE[parseInt(es[i], 10)] = 1; }
      return { v: Object.keys(seenE).map(Number).sort(function (x, y) { return x - y; }) };
    }
    var terms;
    if (kind === "surd") {
      s = stripLhs(s).replace(/√\((\d+)\)/g, "√$1");
      if (s.indexOf("/√") >= 0) return { h: "分母に√が残っています。有理化してください" };
      var sdiv = 1, mw = /^\((.+)\)\/(\d+)$/.exec(s);
      if (mw) {
        s = mw[1]; sdiv = parseInt(mw[2], 10);
        if (sdiv === 0) return { h: "分母が0です" };
        if (s.indexOf("/") >= 0) return { h: "「(√6+√2)/4」のように、かっこの中は分数を使わずに入力してください" };
      }
      terms = s.match(/[+-]?[^+-]+/g);
      var H = "「2√3」「√6/3」「(√6+√2)/4」のように入力してください";
      if (!terms || terms.join("") !== s) return { h: H };
      var out = {};
      for (i = 0; i < terms.length; i++) {
        var mm = /^([+-]?)(\d+)?(?:√(\d+))?(?:\/(\d+))?$/.exec(terms[i]);
        if (!mm || (mm[2] === undefined && mm[3] === undefined)) return { h: H };
        var co = mm[2] !== undefined ? parseInt(mm[2], 10) : 1;
        var d = mm[4] !== undefined ? parseInt(mm[4], 10) : 1;
        var rad = mm[3] !== undefined ? parseInt(mm[3], 10) : 1;
        if (d === 0) return { h: "分母が0です" };
        if (rad !== 1 && (rad === 0 || !isSquareFree(rad))) return { h: "√の中をできるだけ小さい自然数にしてください" };
        if (mm[3] === "1") return { h: "√の中をできるだけ小さい自然数にしてください" };
        if (gcd(co, d) > 1 && d !== 1) return { h: "約分してください" };
        if (out[rad] !== undefined) return { h: "同じ√の項はまとめてください" };
        var q = frac(co, d); if (mm[1] === "-") q = [-q[0], q[1]];
        out[rad] = q;
      }
      if (sdiv !== 1) {
        var sg = 0;
        Object.keys(out).forEach(function (k) { sg = gcd(sg, Math.abs(out[k][0])); });
        if (gcd(sg, sdiv) > 1) return { h: "約分してください" };
        Object.keys(out).forEach(function (k) { out[k] = frac(out[k][0], out[k][1] * sdiv); });
      }
      var keys = Object.keys(out).map(Number).sort(function (x, y) { return x - y; });
      return { v: keys.filter(function (k) { return out[k][0] !== 0; }).map(function (k) { return [k, fstr(out[k])]; }) };
    }
    if (kind === "poly" || kind === "antider") return polyParse(stripLhs(s), kind === "antider");
    if (kind === "cnum") return cnum(stripLhs(s));
    if (kind === "cset") {
      s = s.replace(/[a-z]=/g, "");
      var cp = s.split(/,|または|or|と/).filter(function (x) { return x; });
      if (!cp.length) return { h: HINT_C };
      var cs = {};
      for (i = 0; i < cp.length; i++) {
        if ((cp[i].match(/±/g) || []).length > 1) return { h: "± は1つの解の式に1つまでにしてください" };
        var vs = cp[i].indexOf("±") >= 0 ? [cp[i].replace("±", "+"), cp[i].replace("±", "-")] : [cp[i]];
        for (var k = 0; k < vs.length; k++) { r = cnum(vs[k]); if (r.h) return r; cs[JSON.stringify(r.v)] = 1; }
      }
      return { v: Object.keys(cs).sort() };
    }
    if (kind === "rad") { r = radP(stripLhs(s).replace(/^θ=/, "")); return r.h ? r : { v: fstr(r.v) }; }
    if (kind === "radset") {
      s = s.replace(/θ=|[a-z]=/g, "");
      var rp = s.split(/,|または|or|と/).filter(function (x) { return x; });
      if (!rp.length) return { h: HINT_RAD };
      var rs = {};
      for (i = 0; i < rp.length; i++) { r = radP(rp[i]); if (r.h) return r; rs[fstr(r.v)] = 1; }
      return { v: Object.keys(rs).sort() };
    }
    return { h: "?" };
  }

  function polyParse(s, dropC) {
    var terms, i;
    s = s.replace(/=0$/, "");
    if (/[()]/.test(s)) return { h: "かっこを外して (展開して) 答えてください" };
    terms = s.match(/[+-]?[^+-]+/g);
    var HP = "「x^2+5x+6」のように入力してください";
    if (!terms || terms.join("") !== s) return { h: HP };
    if (dropC) {
      terms = terms.filter(function (x) { return x !== "+c" && x !== "c"; });
      if (!terms.length) return { h: "「x^3/3+2x」のように入力してください (積分定数 C は省略可)" };
    }
    var o = {};
    for (i = 0; i < terms.length; i++) {
      var t = /^([+-]?)(\d+(?:\.\d+)?)?(?:\/(\d+))?((?:[a-z](?:\^\d+)?)*)(?:\/(\d+))?$/.exec(terms[i]);
      if (!t || (t[2] === undefined && !t[4]) || (t[3] !== undefined && t[5] !== undefined)) return { h: HP };
      var dd = t[3] !== undefined ? t[3] : t[5];
      if (dd !== undefined && t[2] !== undefined && t[2].indexOf(".") >= 0) return { h: HP };
      var c = t[2] !== undefined ? dec(t[2]) : [1, 1];
      if (dd !== undefined) {
        var dn = parseInt(dd, 10);
        if (dn === 0) return { h: "分母が0です" };
        if (t[2] !== undefined && gcd(parseInt(t[2], 10), dn) > 1) return { h: "約分してください" };
        c = [c[0], c[1] * dn];
      }
      c = frac(c[0], c[1]);
      var ex = {}, re = /([a-z])(?:\^(\d+))?/g, g;
      while ((g = re.exec(t[4] || "")) !== null) {
        var e = g[2] !== undefined ? parseInt(g[2], 10) : 1;
        if (e === 0) return { h: "指数に0は使いません" };
        ex[g[1]] = (ex[g[1]] || 0) + e;
      }
      var key = Object.keys(ex).sort().map(function (v) { return v + ex[v]; }).join("");
      if (o[key] !== undefined) return { h: "同類項をまとめてください" };
      if (t[1] === "-") c = [-c[0], c[1]];
      o[key] = c;
    }
    return { v: Object.keys(o).filter(function (k) { return o[k][0] !== 0; }).sort().map(function (k) { return [k, fstr(o[k])]; }) };
  }
  var HINT_C = "「3+2i」「-1/2+√3/2i」「(1±√3i)/2」のように入力してください";
  var HINT_RAD = "「5π/6」「2π」のように π を使って入力してください";
  function cnum(s) {
    var div = 1, m = /^\((.+)\)\/(\d+)$/.exec(s);
    if (m) { s = m[1]; div = parseInt(m[2], 10); if (div === 0) return { h: "分母が0です" }; }
    var terms = s.match(/[+-]?[^+-]+/g);
    if (!terms || terms.join("") !== s) return { h: HINT_C };
    var out = {}, coefs = [];
    for (var i = 0; i < terms.length; i++) {
      var t = /^([+-]?)(\d+)?(?:√(\d+))?(i)?(?:\/(\d+))?(i)?$/.exec(terms[i]);
      if (!t) return { h: HINT_C };
      if ((t[4] && t[6]) || (t[2] === undefined && t[3] === undefined && !t[4] && !t[6])) return { h: HINT_C };
      var a = t[2] !== undefined ? parseInt(t[2], 10) : 1, d = t[5] !== undefined ? parseInt(t[5], 10) : 1;
      var rr = t[3] !== undefined ? parseInt(t[3], 10) : 1;
      if (d === 0) return { h: "分母が0です" };
      if (t[3] !== undefined && (rr <= 1 || !isSquareFree(rr))) return { h: "√の中をできるだけ小さい自然数にしてください" };
      if (div !== 1 && d !== 1) return { h: HINT_C };
      if (d !== 1 && gcd(a, d) > 1) return { h: "約分してください" };
      var key = ((t[4] || t[6]) ? "1" : "0") + ":" + rr;
      if (out[key] !== undefined) return { h: "同じ種類の項はまとめてください" };
      out[key] = [t[1] === "-" ? -a : a, d];
      coefs.push(a);
    }
    if (div !== 1) {
      var g = 0; coefs.forEach(function (c) { g = gcd(g, c); });
      if (gcd(g, div) > 1) return { h: "約分してください" };
    }
    var parts = [[], []];
    Object.keys(out).forEach(function (k) {
      var p = k.split(":"), q = frac(out[k][0], out[k][1] * div);
      if (q[0] !== 0) parts[+p[0]].push([+p[1], fstr(q)]);
    });
    parts.forEach(function (x) { x.sort(function (u, v) { return u[0] - v[0]; }); });
    return { v: parts };
  }
  function radP(s) {
    s = s.replace(/pi/g, "π");
    if (/^[+-]?0$/.test(s)) return { v: [0, 1] };
    var m = /^([+-]?)(\d+)?π(?:\/(\d+))?$/.exec(s) || /^([+-]?)(\d+)\/(\d+)π$/.exec(s);
    if (!m) return { h: HINT_RAD };
    var a = m[2] !== undefined ? parseInt(m[2], 10) : 1, d = m[3] !== undefined ? parseInt(m[3], 10) : 1;
    if (d === 0) return { h: "分母が0です" };
    if (d !== 1 && gcd(a, d) > 1) return { h: "約分してください" };
    var q = frac(m[1] === "-" ? -a : a, d);
    return { v: q };
  }
  var HINT_INEQ = "「x>3」「-1<x<=4」「x<-2, 3<x」「すべての実数」「解なし」のように入力してください";
  function fv(st) { var p = st.split("/"); return [parseInt(p[0], 10), parseInt(p[1], 10)]; }
  function cmp(a, b) { var x = fv(a), y = fv(b); var l = x[0] * y[1], r = y[0] * x[1]; return l < r ? -1 : (l > r ? 1 : 0); }
  function ineqPiece(p) {
    var toks = p.match(/<=|>=|!=|<|>|=|[a-z]|[+-]?\d+(?:\.\d+)?(?:\/\d+)?/g);
    if (!toks || toks.join("") !== p) return { h: HINT_INEQ };
    var kinds = toks.map(function (t) { return /^[a-z]$/.test(t) ? "v" : (["<", "<=", ">", ">=", "=", "!="].indexOf(t) >= 0 ? "o" : "n"); });
    if (kinds.filter(function (k) { return k === "v"; }).length !== 1) return { h: HINT_INEQ };
    var vals = [];
    for (var i = 0; i < toks.length; i++) {
      if (kinds[i] === "n") { var r = num(toks[i]); if (r.h) return r; vals.push(fstr(r.v)); } else vals.push(toks[i]);
    }
    var ks = kinds.join(""), op, a;
    if (ks === "von") { op = vals[1]; a = vals[2]; }
    else if (ks === "nov") { op = { "<": ">", "<=": ">=", ">": "<", ">=": "<=", "=": "=", "!=": "!=" }[vals[1]]; a = vals[0]; }
    else if (ks === "novon") {
      var o1 = vals[1], o2 = vals[3];
      if ((o1 === "<" || o1 === "<=") && (o2 === "<" || o2 === "<=")) return { v: [[vals[0], o1 === "<=", vals[4], o2 === "<="]] };
      if ((o1 === ">" || o1 === ">=") && (o2 === ">" || o2 === ">=")) return { v: [[vals[4], o2 === ">=", vals[0], o1 === ">="]] };
      return { h: HINT_INEQ };
    } else return { h: HINT_INEQ };
    return { v: { "<": [[null, false, a, false]], "<=": [[null, false, a, true]], ">": [[a, false, null, false]],
      ">=": [[a, true, null, false]], "=": [[a, true, a, true]], "!=": [[null, false, a, false], [a, false, null, false]] }[op] };
  }
  function ineqNorm(iv) {
    function key(x, y) {   // Python の ineq_norm と同じ並べ方
      if (x[0] === null || y[0] === null) return (x[0] === null ? 0 : 1) - (y[0] === null ? 0 : 1);
      var c = cmp(x[0], y[0]); if (c) return c;
      return (x[1] ? 0 : 1) - (y[1] ? 0 : 1);
    }
    var sorted = iv.map(function (x, i) { return [x, i]; }).sort(function (p, q) { return key(p[0], q[0]) || (p[1] - q[1]); }).map(function (p) { return p[0]; });
    var out = [];
    sorted.forEach(function (a) {
      var lo = a[0], lc = a[1], hi = a[2], hc = a[3];
      if (lo !== null && hi !== null && (cmp(hi, lo) < 0 || (cmp(hi, lo) === 0 && !(lc && hc)))) return;
      if (out.length) {
        var p = out[out.length - 1];
        if (p[2] === null) return;
        if (lo === null || cmp(lo, p[2]) < 0 || (cmp(lo, p[2]) === 0 && (p[3] || lc))) {
          if (hi === null || cmp(hi, p[2]) > 0) out[out.length - 1] = [p[0], p[1], hi, hc];
          else if (cmp(hi, p[2]) === 0) out[out.length - 1] = [p[0], p[1], p[2], p[3] || hc];
          return;
        }
      }
      out.push([lo, lo !== null ? lc : false, hi, hi !== null ? hc : false]);
    });
    return out;
  }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  // ---------------------------------------------------------------- 表示
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function htmlEl(tag, cls, html) { var e = el(tag, cls); e.innerHTML = html; return e; }

  function renderQ(q, lessonId, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(htmlEl("div", "qt", q.q));
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "単元: " + q.lessonTitle));
    var fb = el("div", "fb");
    var answered = false;
    function finish(ok) {
      if (answered) return; answered = true;
      record(q, lessonId, ok);
      fb.className = "fb " + (ok ? "ok" : "ng");
      fb.innerHTML = "";
      var head = el("div", "fbh");
      if (ok) head.textContent = "正解！ ";
      else { head.appendChild(document.createTextNode("不正解。正解は ")); head.appendChild(htmlEl("span", "fa", q.ah + (q.unit ? q.unit : ""))); }
      fb.appendChild(head);
      if (q.ex) fb.appendChild(htmlEl("div", "fbx", q.ex));
      onDone(ok);
    }
    if (q.type === "choice") {
      var opts = el("div", "opts");
      shuffle(q.choices.map(function (c, i) { return i; })).forEach(function (i) {
        var b = htmlEl("button", null, q.choices[i] + (q.unit ? "<span class=\"u\">" + q.unit + "</span>" : "")); b.type = "button";
        b.setAttribute("data-i", i);
        b.addEventListener("click", function () {
          if (answered) return;
          var ok = i === q.ans;
          Array.prototype.forEach.call(opts.children, function (x) {
            x.disabled = true;
            if (+x.getAttribute("data-i") === q.ans) x.className = "ok";
          });
          if (!ok) b.className = "ng";
          finish(ok);
        });
        opts.appendChild(b);
      });
      box.appendChild(opts);
    } else {
      var row = el("div", "inrow"), inputs = [];
      var labels = q.type === "pair" ? q.vars.map(function (v) { return v + " ="; }) : (q.type === "point" ? (q.labels || ["x 座標", "y 座標"]) : [null]);
      labels.forEach(function (lab) {
        var wrap = el("label", "inw");
        if (lab) wrap.appendChild(el("span", "lab", lab));
        var inp = el("input", "ans"); inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false;
        inp.setAttribute("autocapitalize", "off");
        inp.placeholder = (q.type === "pair" || q.type === "point") ? "例: -2 や 3/2" : q.ph;
        inp.setAttribute("aria-label", lab ? lab.replace(" =", " の値") : "答え");
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); judge(); } });
        wrap.appendChild(inp);
        if (q.unit) wrap.appendChild(el("span", "u", q.unit));
        row.appendChild(wrap); inputs.push(inp);
      });
      var tools = el("div", "tools");
      var keys = { surd: ["√"], poly: ["^2", "^3"], antider: ["^2", "^3", "^4"], ineq: ["<", "≦", ">", "≧", "≠", "解なし", "すべての実数"],
        cnum: ["i", "√"], cset: ["i", "√", "±"], rad: ["π"], radset: ["π"] }[q.type] || [];
      var lastFocus = inputs[0];
      inputs.forEach(function (inp) { inp.addEventListener("focus", function () { lastFocus = inp; }); });
      keys.forEach(function (k) {
        var b = el("button", "key", k); b.type = "button";
        b.addEventListener("click", function () {
          var inp = lastFocus, s = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
          inp.value = inp.value.slice(0, s) + k + inp.value.slice(inp.selectionEnd != null ? inp.selectionEnd : s);
          inp.focus(); inp.setSelectionRange(s + k.length, s + k.length);
        });
        tools.appendChild(b);
      });
      var go = el("button", "btn small", "判定"); go.type = "button";
      go.addEventListener("click", judge);
      tools.appendChild(go);
      function judge() {
        if (answered) return;
        var got;
        if (q.type === "pair" || q.type === "point") {
          got = [];
          for (var i = 0; i < inputs.length; i++) {
            var r = parseInput("num", inputs[i].value);
            if (r.h) { fb.className = "fb hint"; fb.textContent = labels[i].replace(" =", "") + ": " + r.h; return; }
            got.push(r.v);
          }
        } else {
          var r1 = parseInput(q.type, inputs[0].value);
          if (r1.h) { fb.className = "fb hint"; fb.textContent = r1.h; return; }
          got = r1.v;
        }
        inputs.forEach(function (x) { x.disabled = true; });
        go.disabled = true;
        finish(same(got, q.canon));
      }
      box.appendChild(row); box.appendChild(tools);
    }
    box.appendChild(fb);
    return box;
  }

  function lessonPage(data) {
    var root = document.getElementById("drills");
    var score = el("div", "score"), c = 0, n = 0, total = data.drills.length;
    function upd() {
      score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + total + " 問)";
      if (n === total) {
        score.textContent += " — 間違えた問題は復習ページに入りました";
        var d = load(DONE); d[data.lesson] = { c: c, n: total, at: Date.now() }; save(DONE, d);
      }
    }
    data.drills.forEach(function (q) {
      root.appendChild(renderQ(q, data.lesson, function (ok) { n++; if (ok) c++; upd(); }, false));
    });
    upd(); root.appendChild(score);
  }

  function reviewPage(all) {
    var root = document.getElementById("drills"), status = document.getElementById("review-status");
    var st = load(KEY), now = Date.now(), due = [], later = 0;
    Object.keys(st).forEach(function (id) {
      if (!all[id]) { delete st[id]; return; }
      if (st[id].due <= now) due.push(id); else later++;
    });
    save(KEY, st);
    due.sort(function (a, b) { return st[a].due - st[b].due; });
    if (!due.length) {
      status.textContent = later ? "今日復習する問題はありません。予約中: " + later + " 問。" :
        "復習リストは空です。各単元のドリルで間違えた問題がここに入ります。";
      return;
    }
    var c = 0, n = 0;
    status.textContent = "今日の復習: " + due.length + " 問 (予約中 " + later + " 問)";
    due.forEach(function (id) {
      var q = all[id];
      root.appendChild(renderQ(q, q.lesson, function (ok) {
        n++; if (ok) c++;
        status.textContent = "今日の復習: " + c + " / " + n + " 問正解 (全 " + due.length + " 問)";
      }, true));
    });
  }

  function markDone() {
    var d = load(DONE);
    Array.prototype.forEach.call(document.querySelectorAll("[data-lesson]"), function (li) {
      var r = d[li.getAttribute("data-lesson")];
      if (r) li.querySelector(".done").textContent = "済 " + r.c + "/" + r.n;
    });
  }

  // 確認用: ページ内の全問について、正解の入力例が正解と判定されるか
  window.mathDrillSelfTest = function () {
    var src = document.getElementById("review-data") || document.getElementById("drill-data");
    if (!src) return null;
    var data = JSON.parse(src.textContent), list = data.drills || Object.keys(data).map(function (k) { return data[k]; });
    var bad = [], n = 0;
    list.forEach(function (q) {
      if (q.type === "choice") return;
      n++;
      var got;
      if (q.type === "pair" || q.type === "point") got = q.typed.map(function (t) { return parseInput("num", t).v; });
      else got = parseInput(q.type, q.typed).v;
      if (!same(got, q.canon)) bad.push(q.id + " " + JSON.stringify(q.typed) + " → " + JSON.stringify(got) + " / " + JSON.stringify(q.canon));
    });
    return { checked: n, bad: bad };
  };
  window.mathDrillParse = parseInput;

  document.addEventListener("DOMContentLoaded", function () {
    var dd = document.getElementById("drill-data");
    if (dd) lessonPage(JSON.parse(dd.textContent));
    var rd = document.getElementById("review-data");
    if (rd) reviewPage(JSON.parse(rd.textContent));
    var reset = document.getElementById("review-reset");
    if (reset) reset.addEventListener("click", function () {
      if (window.confirm("復習リストを空にしますか？")) { localStorage.removeItem(KEY); location.reload(); }
    });
    markDone();
  });
})();
