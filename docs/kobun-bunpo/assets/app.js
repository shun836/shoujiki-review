(function () {
  "use strict";
  var KEY = "kobun.review.v1", DAY = 86400000, INT = [1, 3, 7, 14];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function record(id, ok) {
    var st = load(), e = st[id], now = Date.now();
    if (!ok) st[id] = { box: 0, due: now };
    else if (e && e.due <= now) {
      if (e.box >= INT.length - 1) delete st[id];
      else { e.due = now + INT[e.box] * DAY; e.box++; }
    }
    save(st);
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function render(root, q, label, done) {
    var box = el("div", "k-quiz");
    box.appendChild(el("div", "k-q", label + "　" + q.q));
    var exp = el("div", "k-exp"); exp.hidden = true; exp.setAttribute("role", "status");
    shuffle([q.a].concat(q.w)).forEach(function (c) {
      var b = el("button", null, c); b.type = "button";
      b.addEventListener("click", function () {
        if (!exp.hidden) return;
        var ok = c === q.a;
        Array.prototype.forEach.call(box.querySelectorAll("button"), function (x) { x.disabled = true; if (x.textContent === q.a) x.className = "ok"; });
        if (!ok) b.className = "ng";
        exp.textContent = (ok ? "⭕ 正解。" : "✖ 正解は「" + q.a + "」。") + q.why;
        exp.hidden = false;
        record(q.id, ok);
        done(ok);
      });
      box.appendChild(b);
    });
    box.appendChild(exp);
    root.appendChild(box);
  }
  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("drills"), d = document.getElementById("quiz-data");
    if (!root || !d) return;
    var qs = JSON.parse(d.textContent), score = document.getElementById("score");
    var review = root.getAttribute("data-mode") === "review";
    if (review) {
      var st = load(), now = Date.now();
      var later = Object.keys(st).filter(function (k) { return st[k].due > now; }).length;
      qs = qs.filter(function (q) { return st[q.id] && st[q.id].due <= now; }).slice(0, 20);
      if (!qs.length) { score.textContent = later ? "今日の復習はありません。予約中: " + later + " 問。" : "復習リストは空です。ドリルで間違えた問題がここに入ります。"; return; }
    }
    var c = 0, n = 0;
    function upd() { score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + qs.length + " 問)"; }
    qs.forEach(function (q, i) { render(root, q, "問" + (i + 1), function (ok) { n++; if (ok) c++; upd(); }); });
    upd();
  });
})();
