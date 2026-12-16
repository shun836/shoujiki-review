/* 高校数学III・C 計算ドリル: 採点 (assets/judge.js の MathJudge)・復習 (localStorage)・進捗表示 */
(function () {
  "use strict";
  var KEY = "math3c.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "math3c.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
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

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function htmlEl(tag, cls, html) { var e = el(tag, cls); e.innerHTML = html; return e; }

  var KEYS = { val: ["√", "π", "e", "log", "^", "∞"], multi: ["√", "π", "e", "log", "^"], tuple: ["√", "(", ")", ","],
    set: ["√", "i", "±", "(", ")", ","], fx: ["√", "^", "sin", "cos", "e^", "log", "π"], anti: ["√", "^", "sin", "cos", "e^", "log"] };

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
      else { head.appendChild(document.createTextNode("不正解。正解は ")); head.appendChild(htmlEl("span", "fa", q.ah)); }
      fb.appendChild(head);
      if (q.ex) fb.appendChild(htmlEl("div", "fbx", q.ex));
      onDone(ok);
    }
    if (q.j.type === "choice") {
      var opts = el("div", "opts");
      shuffle(q.choices.map(function (c, i) { return i; })).forEach(function (i) {
        var b = htmlEl("button", null, q.choices[i]); b.type = "button";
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
      var labels = q.j.type === "multi" ? q.j.parts.map(function (p) { return p.label; }) : [q.lab || null];
      labels.forEach(function (lab) {
        var wrap = el("label", "inw");
        if (lab) wrap.appendChild(htmlEl("span", "lab", lab));
        var inp = el("input", "ans"); inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false;
        inp.setAttribute("autocapitalize", "off");
        inp.placeholder = q.ph || "";
        inp.setAttribute("aria-label", lab ? lab.replace(/<[^>]+>/g, "") : "答え");
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); judge(); } });
        wrap.appendChild(inp);
        row.appendChild(wrap); inputs.push(inp);
      });
      var tools = el("div", "tools");
      var lastFocus = inputs[0];
      inputs.forEach(function (inp) { inp.addEventListener("focus", function () { lastFocus = inp; }); });
      (KEYS[q.j.type] || []).forEach(function (k) {
        var b = el("button", "key", k); b.type = "button";
        b.addEventListener("click", function () {
          var inp = lastFocus, s = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
          var ins = k === "sin" || k === "cos" || k === "log" ? k + "(" : k;
          inp.value = inp.value.slice(0, s) + ins + inp.value.slice(inp.selectionEnd != null ? inp.selectionEnd : s);
          inp.focus(); inp.setSelectionRange(s + ins.length, s + ins.length);
        });
        tools.appendChild(b);
      });
      var go = el("button", "btn small", "判定"); go.type = "button";
      go.addEventListener("click", judge);
      tools.appendChild(go);
      function judge() {
        if (answered) return;
        var r;
        try { r = MathJudge.judge(q.j, inputs.map(function (x) { return x.value; })); } catch (e) { r = { h: "式として読めませんでした" }; }
        if (r.h) { fb.className = "fb hint"; fb.textContent = r.h; return; }
        inputs.forEach(function (x) { x.disabled = true; });
        go.disabled = true;
        finish(r.ok);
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

  // 確認用: ページ内の全問で、正解の入力例が正解と判定されるか
  window.mathDrillSelfTest = function () {
    var src = document.getElementById("review-data") || document.getElementById("drill-data");
    if (!src) return null;
    var data = JSON.parse(src.textContent), list = data.drills || Object.keys(data).map(function (k) { return data[k]; });
    var bad = [], n = 0;
    list.forEach(function (q) {
      if (q.j.type === "choice") return;
      n++;
      var r = MathJudge.judge(q.j, q.typed);
      if (!r.ok) bad.push(q.id + " " + JSON.stringify(q.typed) + " → " + JSON.stringify(r));
    });
    return { checked: n, bad: bad };
  };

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
