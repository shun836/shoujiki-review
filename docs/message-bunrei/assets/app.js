(function () {
  "use strict";
  var KEY = "nenmatsu.review.v1", DAY = 86400000, INT = [1, 3, 7];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function record(id, ok) {
    var st = load(), e = st[id], now = Date.now();
    if (!ok) st[id] = { box: 0, due: now };
    else if (e && e.due <= now) {
      if (e.box >= INT.length) delete st[id];
      else { e.due = now + INT[e.box] * DAY; e.box += 1; }
    }
    save(st);
  }
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }
  function render(box, q, n) {
    var d = el("div", "k-quiz"), bs = [], exp = el("div", "k-exp");
    d.appendChild(el("div", "k-q", "問" + n + "　" + q.q));
    exp.hidden = true;
    q.choices.forEach(function (c, i) {
      var b = el("button", "", c); b.type = "button"; bs.push(b); d.appendChild(b);
      b.addEventListener("click", function () {
        if (!exp.hidden) return;
        var ok = i === q.answer;
        bs[q.answer].className = "ok"; if (!ok) b.className = "ng";
        exp.textContent = (ok ? "⭕ 正解。" : "❌ もう一方がよい言い方です。") + q.why; exp.hidden = false;
        record(q.id, ok);
      });
    });
    d.appendChild(exp); box.appendChild(d);
  }
  function fallback(text) {
    var t = el("textarea"); t.value = text; document.body.appendChild(t); t.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    t.remove(); return ok;
  }
  document.querySelectorAll("button.copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.closest(".ex").querySelector(".ex-t").textContent;
      function done(ok) { b.textContent = ok ? "コピーしました" : "長押しでコピーしてください"; setTimeout(function () { b.textContent = "コピー"; }, 2000); }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback(text)); });
      else done(fallback(text));
    });
  });
  var data = document.getElementById("drill-data");
  if (data) {
    var box = document.getElementById("drills"); box.textContent = "";
    JSON.parse(data.textContent).forEach(function (q, i) { render(box, q, i + 1); });
  }
  var rv = document.getElementById("review-data");
  if (rv) {
    var all = JSON.parse(rv.textContent), st = load(), out = document.getElementById("review");
    var ids = Object.keys(st).filter(function (id) { return all[id] && st[id].due <= Date.now(); });
    if (!ids.length) out.textContent = "いま復習する問題はありません。";
    ids.forEach(function (id, i) { render(out, all[id], i + 1); });
  }
})();
