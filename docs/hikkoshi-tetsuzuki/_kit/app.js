(function () {
  "use strict";
  var KEY = "hikkoshi.review.v1", DAY = 86400000, INTERVALS = [1, 3, 7, 14];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function record(q, ok) {
    var st = load(), now = Date.now(), e = st[q.id];
    if (!ok) st[q.id] = { box: 0, due: now };
    else if (e && e.due <= now) {
      if (e.box >= INTERVALS.length - 1) delete st[q.id];
      else { e.due = now + INTERVALS[e.box] * DAY; e.box += 1; }
    }
    save(st);
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function renderQ(q, n, done) {
    var box = el("div", "k-quiz"); box.appendChild(el("div", "k-q", "問" + n + " " + q.q));
    var answered = false;
    q.choices.forEach(function (c) {
      var b = el("button", null, c); b.type = "button";
      b.addEventListener("click", function () {
        if (answered) return; answered = true;
        var ok = c === q.answer; record(q, ok);
        Array.prototype.forEach.call(box.querySelectorAll("button"), function (x) { x.disabled = true; if (x.textContent === q.answer) x.className = "ok"; });
        if (!ok) b.className = "ng";
        box.appendChild(el("div", "k-exp", (ok ? "正解です。" : "正解は「" + q.answer + "」です。") + q.explain));
        done(ok);
      });
      box.appendChild(b);
    });
    return box;
  }
  function quiz(list, root) {
    var score = el("p"), c = 0, n = 0;
    function upd() { score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + list.length + " 問)"; }
    list.forEach(function (q, i) { root.appendChild(renderQ(q, i + 1, function (ok) { n++; if (ok) c++; upd(); })); });
    upd(); root.appendChild(score);
  }
  // lib.py の plan() と同じ計算 (日付は UTC で扱う)
  function addDays(iso, n) { var d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function addMonths(iso, n) {
    var p = iso.split("-").map(Number), m = p[1] - 1 + n, y = p[0] + Math.floor(m / 12); m %= 12;
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m, Math.min(p[2], last))).toISOString().slice(0, 10);
  }
  function plan(tasks, move, flags) {
    return tasks.filter(function (t) { return !t.flag || flags.indexOf(t.flag) >= 0; }).map(function (t) {
      return { date: t.months ? addMonths(move, t.months) : addDays(move, t.days), kind: t.kind, name: t.name, page: t.page };
    }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  function label(iso) { var d = new Date(iso + "T00:00:00Z"); return d.getUTCFullYear() + "年" + (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日 (" + "日月火水木金土"[d.getUTCDay()] + ")"; }
  window.hikkoshiPlan = plan;

  var d = document.getElementById("drill-data");
  if (d) quiz(JSON.parse(d.textContent), document.getElementById("drills"));

  var r = document.getElementById("review-data");
  if (r) {
    var all = JSON.parse(r.textContent), st = load(), now = Date.now(), due = [], later = 0;
    Object.keys(st).forEach(function (id) { if (!all[id]) delete st[id]; else if (st[id].due <= now) due.push(all[id]); else later++; });
    save(st);
    document.getElementById("review-status").textContent = due.length ? "今日の復習: " + due.length + " 問 (予約中 " + later + " 問)" :
      (later ? "今日の復習はありません。予約中: " + later + " 問。" : "復習リストは空です。各ページのクイズで間違えた問題がここに入ります。");
    if (due.length) quiz(due, document.getElementById("drills"));
    document.getElementById("review-reset").addEventListener("click", function () { save({}); location.reload(); });
  }

  var t = document.getElementById("tool-data");
  if (t) {
    var cfg = JSON.parse(t.textContent), f = document.getElementById("tool"), out = document.getElementById("plan-out");
    function make() {
      out.textContent = "";
      var move = f.move.value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(move)) { out.appendChild(el("p", "k-warn", "引っ越し日を入力してください。")); return; }
      var flags = Array.prototype.filter.call(f.querySelectorAll("input[name=flag]"), function (c) { return c.checked; }).map(function (c) { return c.value; });
      var wrap = el("div", "k-table"), tb = el("table"), h = el("tr");
      ["日付", "区分", "すること"].forEach(function (x) { h.appendChild(el("th", null, x)); }); tb.appendChild(h);
      plan(cfg.tasks, move, flags).forEach(function (r) {
        var tr = el("tr"), td = el("td"), a = el("a", null, r.name);
        a.href = cfg.base + r.page + "/"; td.appendChild(a);
        tr.appendChild(el("td", null, label(r.date))); tr.appendChild(el("td", null, r.kind)); tr.appendChild(td); tb.appendChild(tr);
      });
      wrap.appendChild(tb); out.appendChild(wrap);
    }
    f.addEventListener("submit", function (e) { e.preventDefault(); make(); });
    make();
  }
})();
