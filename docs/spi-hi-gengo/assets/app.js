/* SPI非言語 練習ドリル: ドリル採点 (選択・数値入力)・復習 (localStorage)・進捗表示 */
(function () {
  "use strict";
  var KEY = "spidrill.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "spidrill.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];   // 正解ごとに次の出題までの日数

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(q, lessonId, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { l: lessonId, box: 0, due: now, miss: (e ? e.miss : 0) + 1 };
    } else if (e) {
      if (e.due > now) { save(KEY, st); return; }      // まだ期日前なら変えない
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

  // 数の入力を [分子, 分母] (BigInt) にする。整数・小数・分数・全角・カンマ・末尾の単位に対応
  function parseNum(str) {
    var t = String(str).replace(/[０-９．／－]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/[,，\s]/g, "").replace(/[^0-9.\/\-]+$/, "");
    var m = t.match(/^(-?)(\d+)(?:\.(\d+))?$/);
    if (m) {
      var d = m[3] || "";
      var num = BigInt(m[2] + d), den = BigInt("1" + "0".repeat(d.length));
      return [m[1] ? -num : num, den];
    }
    m = t.match(/^(-?)(\d+)\/(\d+)$/);
    if (m && BigInt(m[3]) !== 0n) { var n2 = BigInt(m[2]); return [m[1] ? -n2 : n2, BigInt(m[3])]; }
    return null;
  }
  function sameNum(a, b) { return a && b && a[0] * b[1] === b[0] * a[1]; }

  function tableEl(t) {
    var wrap = el("div", "tbl"), tb = el("table", "data");
    if (t.caption) tb.appendChild(el("caption", null, t.caption));
    var thead = el("thead"), tr = el("tr");
    t.head.forEach(function (h) { tr.appendChild(el("th", null, h)); });
    thead.appendChild(tr); tb.appendChild(thead);
    var tbody = el("tbody");
    t.rows.forEach(function (r) { var row = el("tr"); r.forEach(function (c) { row.appendChild(el("td", null, c)); }); tbody.appendChild(row); });
    tb.appendChild(tbody); wrap.appendChild(tb);
    return wrap;
  }

  function renderQ(q, lessonId, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    if (q.tbl) box.appendChild(tableEl(q.tbl));
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "単元: " + q.lessonTitle));
    var fb = el("div", "fb");
    var answered = false;
    function finish(ok) {
      if (answered) return; answered = true;
      record(q, lessonId, ok);
      fb.className = "fb " + (ok ? "ok" : "ng");
      fb.textContent = "";
      fb.appendChild(el("div", "fb-h", ok ? "正解！ 答え: " + q.answer_display : "不正解。正解は「" + q.answer_display + "」"));
      var ex = q.explain || [];
      if (typeof ex === "string") ex = [ex];
      if (ex.length) {
        var ol = el("ol", "fb-steps");
        ex.forEach(function (line) { ol.appendChild(el("li", null, line)); });
        fb.appendChild(ol);
      }
      onDone(ok);
    }
    if (q.type === "choice") {
      var opts = el("div", "opts");
      shuffle(q.choices).forEach(function (c) {
        var b = el("button", null, c); b.type = "button";
        b.addEventListener("click", function () {
          if (answered) return;
          var ok = c === q.answer;
          Array.prototype.forEach.call(opts.children, function (x) {
            x.disabled = true;
            if (x.textContent === q.answer) x.className = "ok";
          });
          if (!ok) b.className = "ng";
          finish(ok);
        });
        opts.appendChild(b);
      });
      box.appendChild(opts);
    } else if (q.type === "input") {
      var row = el("div", "inp");
      var inp = el("input"); inp.type = "text"; inp.setAttribute("inputmode", "decimal"); inp.setAttribute("autocomplete", "off");
      inp.setAttribute("aria-label", "答えを入力"); inp.placeholder = q.hint || "数を入力";
      row.appendChild(inp);
      if (q.unit) row.appendChild(el("span", "unit-l", q.unit));
      var chk = el("button", "btn small", "答え合わせ"); chk.type = "button";
      function check() {
        if (answered) return;
        var v = parseNum(inp.value);
        if (!v) { fb.className = "fb ng"; fb.textContent = "数として読めません。整数・小数 (1.5)・分数 (3/8) で入力してください。"; return; }
        inp.disabled = true; chk.disabled = true;
        var ok = sameNum(v, parseNum(q.answer));
        inp.className = ok ? "ok" : "ng";
        finish(ok);
      }
      chk.addEventListener("click", check);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); check(); } });
      row.appendChild(chk);
      box.appendChild(row);
    } else if (q.type === "order") {
      var ans = el("div", "tokens ans"), pool = el("div", "tokens");
      var order = shuffle(q.tokens);
      if (order.join("") === q.answer && order.length > 1) order.push(order.shift());
      order.forEach(function (t) {
        var b = el("button", null, t); b.type = "button";
        b.addEventListener("click", function () {
          if (answered) return;
          (b.parentNode === pool ? ans : pool).appendChild(b);
        });
        pool.appendChild(b);
      });
      var check = el("button", "btn small", "答え合わせ"); check.type = "button";
      check.addEventListener("click", function () {
        if (answered) return;
        if (pool.children.length) { fb.className = "fb ng"; fb.textContent = "すべての語を使って並べてください。"; return; }
        var s = Array.prototype.map.call(ans.children, function (x) { return x.textContent; }).join("");
        check.disabled = true;
        finish(s === q.answer);
      });
      box.appendChild(ans); box.appendChild(pool); box.appendChild(check);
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
      if (!all[id]) { delete st[id]; return; }    // データから消えた問題
      if (st[id].due <= now) due.push(id); else later++;
    });
    save(KEY, st);
    due.sort(function (a, b) { return st[a].due - st[b].due; });
    if (!due.length) {
      status.textContent = later ? "今日復習する問題はありません。予約中: " + later + " 問。" :
        "復習リストは空です。レッスンのドリルで間違えた問題がここに入ります。";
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
