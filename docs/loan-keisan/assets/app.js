/* ローン返済の計算ノート: 計算ツール・クイズ採点・復習 (localStorage)・進捗表示 */
(function () {
  "use strict";
  var KEY = "loankeisan.review.v1";   // { qid: {q: 問題, l: ページid, t: ページ名, box: 0-3, due: ms, miss: n} }
  var DONE = "loankeisan.done.v1";    // { pageId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function yen(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "円"; }

  function record(q, lessonId, lessonTitle, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { q: q, l: lessonId, t: lessonTitle, box: 0, due: now, miss: (e ? e.miss : 0) + 1 };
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

  function renderQ(q, lessonId, lessonTitle, onDone, linkBase) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    if (linkBase && lessonTitle) {
      var s = el("div", "src"); s.appendChild(document.createTextNode("ページ: "));
      var a = el("a", null, lessonTitle); a.href = linkBase + lessonId + "/"; s.appendChild(a); box.appendChild(s);
    }
    var fb = el("div", "fb"), answered = false, opts = el("div", "opts");
    shuffle(q.choices).forEach(function (c) {
      var b = el("button", null, c); b.type = "button";
      b.addEventListener("click", function () {
        if (answered) return; answered = true;
        var ok = c === q.answer;
        Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; if (x.textContent === q.answer) x.className = "ok"; });
        if (!ok) b.className = "ng";
        record(q, lessonId, lessonTitle, ok);
        fb.className = "fb " + (ok ? "ok" : "ng");
        fb.textContent = (ok ? "正解！ " : "不正解。正解は「" + q.answer + "」。 ") + (q.explain || "");
        onDone(ok);
      });
      opts.appendChild(b);
    });
    box.appendChild(opts); box.appendChild(fb);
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
      root.appendChild(renderQ(q, data.lesson, data.title, function (ok) { n++; if (ok) c++; upd(); }, null));
    });
    upd(); root.appendChild(score);
  }

  function reviewPage(base) {
    var root = document.getElementById("drills"), status = document.getElementById("review-status");
    var st = load(KEY), now = Date.now(), due = [], later = 0;
    Object.keys(st).forEach(function (id) {
      if (!st[id].q) { delete st[id]; return; }
      if (st[id].due <= now) due.push(id); else later++;
    });
    save(KEY, st);
    due.sort(function (a, b) { return st[a].due - st[b].due; });
    if (!due.length) {
      status.textContent = later ? "今日復習する問題はありません。予約中: " + later + " 問。" :
        "復習リストは空です。各ページのクイズで間違えた問題がここに入ります。";
      return;
    }
    var c = 0, n = 0;
    status.textContent = "今日の復習: " + due.length + " 問 (予約中 " + later + " 問)";
    due.forEach(function (id) {
      var e = st[id];
      root.appendChild(renderQ(e.q, e.l, e.t, function (ok) {
        n++; if (ok) c++;
        status.textContent = "今日の復習: " + c + " / " + n + " 問正解 (全 " + due.length + " 問)";
      }, base));
    });
  }

  function markDone() {
    var d = load(DONE);
    Array.prototype.forEach.call(document.querySelectorAll("[data-lesson]"), function (li) {
      var r = d[li.getAttribute("data-lesson")], s = li.querySelector(".done");
      if (r && s) s.textContent = "済 " + r.c + "/" + r.n;
    });
  }

  /* ---- 計算ツール ---- */
  function table(head, rows) {
    var wrap = el("div", "tbl"), t = el("table"), th = el("thead"), tr = el("tr"), tb = el("tbody");
    head.forEach(function (h) { tr.appendChild(el("th", null, h)); });
    th.appendChild(tr); t.appendChild(th);
    rows.forEach(function (r) {
      var x = el("tr");
      r.forEach(function (v) { x.appendChild(el("td", null, v)); });
      tb.appendChild(x);
    });
    t.appendChild(tb); wrap.appendChild(t);
    return wrap;
  }

  function runTool(form) {
    var out = form.querySelector(".tool-out");
    out.innerHTML = "";
    var p = LoanCalc.parse(form.amt.value, form.rate.value, form.years.value);
    if (typeof p === "string") { out.appendChild(el("p", "fb ng", p)); return; }
    var P = p[0], r100 = p[1], n = p[2];
    var ep = LoanCalc.equalPayment(P, r100, n), pp = LoanCalc.equalPrincipal(P, r100, n);
    out.appendChild(table(["方式", "毎月の返済額", "総返済額", "利息総額"], [
      ["元利均等", yen(ep.m) + " (最終回 " + yen(ep.last) + ")", yen(ep.total), yen(ep.interest)],
      ["元金均等", "1回目 " + yen(pp.first) + " → 最終回 " + yen(pp.last), yen(pp.total), yen(pp.interest)]
    ]));
    var yr = LoanCalc.yearly(ep.rows), rows = [];
    yr.forEach(function (r) { rows.push([r[0] + "年目", yen(r[1]), yen(r[2]), yen(r[3]), yen(r[4])]); });
    var det = el("details"), sm = el("summary", null, "元利均等の年ごとの返済表を見る");
    det.appendChild(sm); det.appendChild(table(["年", "返済額", "うち元金", "うち利息", "年末の残高"], rows));
    out.appendChild(det);
    out.appendChild(el("p", "hint", "端数処理はこのサイトの方式 (1円未満切り捨て、最終回で調整) です。実際の返済額は金融機関の計算方法や手数料で変わります。"));
  }

  document.addEventListener("DOMContentLoaded", function () {
    var dd = document.getElementById("drill-data");
    if (dd) lessonPage(JSON.parse(dd.textContent));
    var rd = document.getElementById("review-status");
    if (rd) reviewPage(rd.getAttribute("data-base"));
    var reset = document.getElementById("review-reset");
    if (reset) reset.addEventListener("click", function () {
      if (window.confirm("復習リストを空にしますか？")) { localStorage.removeItem(KEY); location.reload(); }
    });
    Array.prototype.forEach.call(document.querySelectorAll("form.tool"), function (f) {
      f.addEventListener("submit", function (ev) { ev.preventDefault(); runTool(f); });
      runTool(f);
    });
    markDone();
  });
})();
