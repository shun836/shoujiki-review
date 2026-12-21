(function () {
  "use strict";
  var KEY = "osoji.review.v1", DAY = 86400000, INTERVALS = [1, 3, 7, 14];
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
  function plan(items, days, cap) {
    var order = items.map(function (_, i) { return i; }).sort(function (a, b) { return items[a].prio - items[b].prio || a - b; });
    var used = [], sched = [], over = [];
    for (var k = 0; k < days; k++) { used.push(0); sched.push([]); }
    order.forEach(function (i) {
      for (var k = 0; k < days; k++) if (used[k] + items[i].mins <= cap) { used[k] += items[i].mins; sched[k].push(items[i].id); return; }
      over.push(items[i].id);
    });
    return { sched: sched, over: over };
  }
  window.osojiPlan = plan;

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
    var cfg = JSON.parse(t.textContent), by = {};
    cfg.items.forEach(function (x) { by[x.id] = x; });
    var f = document.getElementById("tool"), out = document.getElementById("plan-out");
    var today = new Date(), base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var left = Math.round((new Date(cfg.year, 11, 31) - base) / DAY) + 1;
    if (left >= 1 && left <= 31) f.days.value = left;
    function make() {
      var days = Math.min(31, Math.max(1, parseInt(f.days.value, 10) || 1)), cap = parseInt(f.cap.value, 10);
      var items = Array.prototype.filter.call(f.querySelectorAll("input[name=p]"), function (c) { return c.checked; }).map(function (c) { return by[c.value]; });
      var res = plan(items, days, cap);
      out.textContent = "";
      if (!items.length) { out.appendChild(el("p", null, "場所を1つ以上選んでください。")); return; }
      var wrap = el("div", "k-table"), tb = el("table"), h = el("tr");
      ["日", "する所 (作業の目安)", "合計"].forEach(function (x) { h.appendChild(el("th", null, x)); }); tb.appendChild(h);
      res.sched.forEach(function (ids, k) {
        if (!ids.length) return;
        var tr = el("tr"), label = (k + 1) + "日目";
        if (days === left) { var dt = new Date(base.getTime() + k * DAY); label = (dt.getMonth() + 1) + "/" + dt.getDate() + " (" + "日月火水木金土"[dt.getDay()] + ")"; }
        tr.appendChild(el("td", null, label));
        tr.appendChild(el("td", null, ids.map(function (i) { return by[i].name + " " + by[i].mins + "分 (乾燥: " + by[i].dry + ")"; }).join(" / ")));
        tr.appendChild(el("td", null, ids.reduce(function (s, i) { return s + by[i].mins; }, 0) + "分"));
        tb.appendChild(tr);
      });
      wrap.appendChild(tb); out.appendChild(wrap);
      if (res.over.length) out.appendChild(el("p", "k-warn", "入りきらない所 (年明けに回すか、時間を増やす): " + res.over.map(function (i) { return by[i].name; }).join("、")));
    }
    f.addEventListener("submit", function (e) { e.preventDefault(); make(); });
    make();
  }
})();
