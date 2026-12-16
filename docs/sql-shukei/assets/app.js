/* SQL 集計・結合ドリル: ドリル採点 (選択式・並べ替え)・復習 (localStorage・間隔反復)・進捗表示 */
(function () {
  "use strict";
  var KEY = "sqlshukei.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "sqlshukei.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];    // 正解ごとに次の出題までの日数

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(q, lessonId, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { l: lessonId, box: 0, due: now + DAY, miss: (e ? e.miss : 0) + 1 };
      if (!e) st[q.id].due = now;                     // 初めて間違えた問題はすぐ復習に出す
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

  function codeBox(code, label) {
    var box = el("div", "codebox");
    box.appendChild(el("div", "fname", label));
    var pre = el("pre", "code"), c = el("code");
    code.split("\n").forEach(function (line) { c.appendChild(el("span", "l", line === "" ? " " : line)); });
    pre.appendChild(c); box.appendChild(pre);
    return box;
  }
  /* 選択肢の形 ("a | b / c | d"、"(0行)"、"エラー") を表にする */
  function miniTable(text, cols) {
    if (text === "(0行)" || text === "エラー" || text === "(結果の表なし)") return el("span", "plain", text === "(0行)" ? "(0行 = 結果なし)" : text);
    var rows = text.split(" / ").map(function (r) { return r.split(" | "); });
    if (rows.length === 1 && rows[0].length === 1) return el("span", "plain", text);
    var t = el("table", "mini");
    if (cols && cols.length === rows[0].length) {
      var hr = el("tr");
      cols.forEach(function (c) { hr.appendChild(el("th", null, c)); });
      var th = el("thead"); th.appendChild(hr); t.appendChild(th);
    }
    var tb = el("tbody");
    rows.forEach(function (r) {
      var tr = el("tr");
      r.forEach(function (c) { tr.appendChild(el("td", c === "NULL" ? "null" : null, c)); });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    return t;
  }

  function header(q, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "単元: " + q.lessonTitle));
    if (q.sql) box.appendChild(codeBox(q.sql, "SQL"));
    if (q.expect != null) {
      var ex = el("div", "outbox res");
      ex.appendChild(el("div", "fname", "目標の結果"));
      var w = el("div", "tbl rt"); w.appendChild(miniTable(q.expect, q.cols)); ex.appendChild(w);
      box.appendChild(ex);
    } else if (q.type === "choice" && q.cols && q.cols.length) {
      box.appendChild(el("div", "cols", "結果の列: " + q.cols.join(" | ")));
    }
    return box;
  }

  function renderChoice(q, lessonId, onDone, showSrc) {
    var box = header(q, showSrc);
    var fb = el("div", "fb"), answered = false;
    var opts = el("div", "opts" + (q.code_choices ? " code" : ""));
    shuffle(q.choices).forEach(function (c) {
      var b = el("button"); b.type = "button";
      b.setAttribute("data-v", c);
      if (q.code_choices) { var pre = el("pre", "sqlopt", c); b.appendChild(pre); }
      else if (q.expect != null) b.appendChild(el("span", "plain", c));
      else b.appendChild(miniTable(c, q.cols));
      b.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        var ok = c === q.answer;
        Array.prototype.forEach.call(opts.children, function (x) {
          x.disabled = true;
          if (x.getAttribute("data-v") === q.answer) x.className = "ok";
        });
        if (!ok) b.className = "ng";
        record(q, lessonId, ok);
        fb.className = "fb " + (ok ? "ok" : "ng");
        fb.textContent = (ok ? "正解！ " : "不正解。正解は緑の選択肢です。 ") + (q.explain || "");
        onDone(ok);
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
    box.appendChild(fb);
    return box;
  }

  /* 並べ替え: 行をタップした順に 1, 2, 3 … と番号がつき、全部つけたら採点 */
  function renderOrder(q, lessonId, onDone, showSrc) {
    var box = header(q, showSrc);
    var picked = [], answered = false;
    var wrap = el("div", "tbl rt");
    var t = el("table", "mini order");
    var hr = el("tr"); hr.appendChild(el("th", "num", "順"));
    q.cols.forEach(function (c) { hr.appendChild(el("th", null, c)); });
    var th = el("thead"); th.appendChild(hr); t.appendChild(th);
    var tb = el("tbody"), trs = [];
    q.rows.forEach(function (r, i) {
      var tr = el("tr", "pick"); tr.tabIndex = 0; tr.setAttribute("role", "button");
      var num = el("td", "num", "");
      tr.appendChild(num);
      r.forEach(function (c) { tr.appendChild(el("td", c === "NULL" ? "null" : null, c)); });
      function pick() {
        if (answered || picked.indexOf(i) >= 0) return;
        picked.push(i);
        num.textContent = String(picked.length);
        tr.className = "pick on";
        if (picked.length === q.rows.length) finish();
      }
      tr.addEventListener("click", pick);
      tr.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(); } });
      tb.appendChild(tr); trs.push(tr);
    });
    t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
    var reset = el("button", "btn ghost small", "選び直す"); reset.type = "button";
    reset.addEventListener("click", function () {
      if (answered) return;
      picked = [];
      trs.forEach(function (tr) { tr.className = "pick"; tr.firstChild.textContent = ""; });
    });
    box.appendChild(reset);
    var fb = el("div", "fb");
    function finish() {
      answered = true; reset.disabled = true;
      var ok = picked.every(function (v, k) { return v === q.order[k]; });
      q.order.forEach(function (rowIdx, k) {
        var tr = trs[rowIdx], mine = picked.indexOf(rowIdx) + 1;
        tr.firstChild.textContent = mine === k + 1 ? String(mine) : mine + " → " + (k + 1);
        tr.className = "pick " + (mine === k + 1 ? "good" : "bad");
      });
      record(q, lessonId, ok);
      fb.className = "fb " + (ok ? "ok" : "ng");
      fb.textContent = (ok ? "正解！ " : "不正解。「あなたの番号 → 正しい番号」を表示しています。 ") + (q.explain || "");
      onDone(ok);
    }
    box.appendChild(fb);
    return box;
  }

  function renderQ(q, lessonId, onDone, showSrc) {
    return q.type === "order" ? renderOrder(q, lessonId, onDone, showSrc) : renderChoice(q, lessonId, onDone, showSrc);
  }

  function lessonPage(data) {
    var root = document.getElementById("drills");
    var score = el("div", "score"), c = 0, n = 0, total = data.drills.length;
    function upd() {
      score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + total + " 問)";
      if (n === total) {
        score.textContent += (c === total ? " — 全問正解！" : " — 間違えた問題は復習ページに入りました");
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
        "復習リストは空です。単元のドリルで間違えた問題がここに入ります。";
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
