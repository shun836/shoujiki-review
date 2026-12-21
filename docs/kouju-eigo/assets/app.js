/* 高校受験 英文法ドリル: 採点・復習 (localStorage、間隔反復) */
(function () {
  "use strict";
  var KEY = "kouju-eigo.review.v1", DONE = "kouju-eigo.done.v1", DAY = 86400000, IV = [1, 3, 7, 14];
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function record(id, ok) {
    var st = load(KEY), e = st[id], now = Date.now();
    if (!ok) st[id] = { box: 0, due: now };
    else if (e && e.due <= now) {
      if (e.box >= IV.length - 1) delete st[id]; else { e.due = now + IV[e.box] * DAY; e.box++; }
    }
    save(KEY, st);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function render(q, no, done) {
    var box = el("div", "k-quiz"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "k-q", "問" + no + "　" + (q.type === "order" ? "並べ替え: " + q.ja : q.q)));
    var exp = el("div", "k-exp"); exp.hidden = true; exp.setAttribute("role", "status");
    var answered = false;
    function finish(ok) {
      answered = true; record(q.id, ok);
      var right = q.type === "order" ? q.answers[0] + q.end : q.a;
      exp.textContent = (ok ? "⭕ 正解。" : "✕ 不正解。正解は「" + right + "」。") + " " + q.why;
      exp.hidden = false; done(ok);
    }
    if (q.type === "choice") {
      shuffle(q.choices).forEach(function (c) {
        var b = el("button", null, c); b.type = "button";
        b.addEventListener("click", function () {
          if (answered) return;
          box.querySelectorAll("button").forEach(function (x) { x.disabled = true; if (x.textContent === q.a) x.className = "ok"; });
          if (c !== q.a) b.className = "ng";
          finish(c === q.a);
        });
        box.appendChild(b);
      });
    } else {
      var ans = el("div", "ke-line"), pool = el("div", "ke-pool");
      ans.appendChild(el("span", "ke-fixed", q.head));
      var slot = el("span", "ke-slot"); ans.appendChild(slot); ans.appendChild(el("span", "ke-end", q.end));
      var rest = q.chunks.slice(1), order = shuffle(rest);
      if (order.join(" ") === rest.join(" ")) order.push(order.shift());
      var btns = order.map(function (t) {
        var b = el("button", null, t); b.type = "button";
        b.addEventListener("click", function () { if (!answered) (b.parentNode === pool ? slot : pool).appendChild(b); exp.hidden = true; });
        pool.appendChild(b); return b;
      });
      var check = el("button", "k-btn k-btn-main", "答え合わせ"); check.type = "button";
      check.addEventListener("click", function () {
        if (answered) return;
        if (pool.children.length) { exp.textContent = "すべてのかたまりを押して並べてください。"; exp.hidden = false; return; }
        var s = [q.head].concat(Array.prototype.map.call(slot.children, function (x) { return x.textContent; })).join(" ");
        var ok = q.answers.indexOf(s) >= 0;
        check.disabled = true; btns.forEach(function (b) { b.disabled = true; });
        ans.className = "ke-line " + (ok ? "ok" : "ng");
        finish(ok);
      });
      box.appendChild(ans); box.appendChild(pool); box.appendChild(check);
    }
    box.appendChild(exp);
    return box;
  }

  function lesson(data) {
    var root = document.getElementById("drills"), score = el("p", "ke-score"), c = 0, n = 0, total = data.drills.length;
    function upd() {
      score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + total + " 問)";
      if (n === total) { var d = load(DONE); d[data.page] = c + "/" + total; save(DONE, d); if (c < total) score.textContent += " 間違えた問題は復習ページに入りました。"; }
    }
    data.drills.forEach(function (q, i) { root.appendChild(render(q, i + 1, function (ok) { n++; if (ok) c++; upd(); })); });
    root.appendChild(score); upd();
  }

  function review(all) {
    var root = document.getElementById("drills"), status = document.getElementById("review-status");
    var st = load(KEY), now = Date.now(), due = [], later = 0;
    Object.keys(st).forEach(function (id) { if (!all[id]) delete st[id]; else if (st[id].due <= now) due.push(id); else later++; });
    save(KEY, st);
    if (!due.length) { status.textContent = later ? "今日復習する問題はありません。予約中: " + later + " 問。" : "復習する問題はまだありません。ドリルで間違えた問題がここに入ります。"; return; }
    var c = 0, n = 0;
    status.textContent = "今日の復習: " + due.length + " 問";
    due.forEach(function (id, i) {
      var box = render(all[id], i + 1, function (ok) { n++; if (ok) c++; status.textContent = "今日の復習: " + c + " / " + n + " 問正解 (全 " + due.length + " 問)"; });
      var a = el("a", null, "ページ: " + all[id].title); a.href = all[id].url; box.appendChild(a);
      root.appendChild(box);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var a = document.getElementById("drill-data"), b = document.getElementById("review-data");
    if (a) lesson(JSON.parse(a.textContent));
    if (b) review(JSON.parse(b.textContent));
    var d = load(DONE);
    document.querySelectorAll("[data-page]").forEach(function (x) { var r = d[x.getAttribute("data-page")]; if (r) x.querySelector(".ke-done").textContent = " 済 " + r; });
    var reset = document.getElementById("review-reset");
    if (reset) reset.addEventListener("click", function () { if (window.confirm("復習リストを空にしますか？")) { localStorage.removeItem(KEY); location.reload(); } });
  });
})();
