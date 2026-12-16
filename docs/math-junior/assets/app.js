/* 中学数学 計算ドリル: 入力の正規化と採点・復習 (localStorage)・進捗表示
   入力の正規化は lib/mathcore.py の parse_input と同じ規則 (verify.py が Python 版で、ブラウザでは
   window.mathDrillSelfTest() が全問の正解入力を確かめる)。 */
(function () {
  "use strict";
  var KEY = "mathjh.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "mathjh.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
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
    var s = String(raw).replace(/²/g, "^2").replace(/³/g, "^3");
    s = s.normalize ? s.normalize("NFKC") : s;
    s = s.replace(/[−－ー‐–—]/g, "-");
    s = s.replace(/ルート/g, "√").replace(/sqrt/g, "√").replace(/、/g, ",").replace(/[×*]/g, "");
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
    var terms;
    if (kind === "surd") {
      s = stripLhs(s).replace(/√\((\d+)\)/g, "√$1");
      if (s.indexOf("/√") >= 0) return { h: "分母に√が残っています。有理化してください" };
      terms = s.match(/[+-]?[^+-]+/g);
      var H = "「2√3」「√6/3」「4+2√3」のように入力してください";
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
      var keys = Object.keys(out).map(Number).sort(function (x, y) { return x - y; });
      return { v: keys.filter(function (k) { return out[k][0] !== 0; }).map(function (k) { return [k, fstr(out[k])]; }) };
    }
    if (kind === "poly") {
      s = stripLhs(s);
      if (/[()]/.test(s)) return { h: "かっこを外して (展開して) 答えてください" };
      terms = s.match(/[+-]?[^+-]+/g);
      var HP = "「x^2+5x+6」のように入力してください";
      if (!terms || terms.join("") !== s) return { h: HP };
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
    return { h: "?" };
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
      var labels = q.type === "pair" ? q.vars.map(function (v) { return v + " ="; }) : [null];
      labels.forEach(function (lab) {
        var wrap = el("label", "inw");
        if (lab) wrap.appendChild(el("span", "lab", lab));
        var inp = el("input", "ans"); inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false;
        inp.setAttribute("autocapitalize", "off");
        inp.placeholder = q.type === "pair" ? "例: -2" : q.ph;
        inp.setAttribute("aria-label", lab ? lab.replace(" =", " の値") : "答え");
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); judge(); } });
        wrap.appendChild(inp);
        if (q.unit) wrap.appendChild(el("span", "u", q.unit));
        row.appendChild(wrap); inputs.push(inp);
      });
      var tools = el("div", "tools");
      var keys = q.type === "surd" ? ["√"] : (q.type === "poly" ? ["^2", "^3"] : []);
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
        if (q.type === "pair") {
          got = [];
          for (var i = 0; i < inputs.length; i++) {
            var r = parseInput("num", inputs[i].value);
            if (r.h) { fb.className = "fb hint"; fb.textContent = q.vars[i] + ": " + r.h; return; }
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
      if (q.type === "pair") got = q.typed.map(function (t) { return parseInput("num", t).v; });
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
