/* 簿記3級 仕訳ドリル: ドリル採点 (選択・仕訳)・復習 (localStorage)・進捗表示 */
(function () {
  "use strict";
  var KEY = "boki3drill.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "boki3drill.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];
  var SCOPE = { until2026: "2027年3月までの試験の範囲", from2027: "2027年4月からの試験で追加" };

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
  function yen(n) { return Number(n).toLocaleString("ja-JP"); }
  function parseAmount(s) {
    s = String(s || "").replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/[,，、円\s]/g, "");
    if (!s) return null;
    return /^\d+$/.test(s) ? parseInt(s, 10) : NaN;
  }
  function entryText(dr, cr) {
    var f = function (rows) { return rows.map(function (r) { return r[0] + " " + yen(r[1]); }).join("、"); };
    return "(借方) " + f(dr) + " / (貸方) " + f(cr);
  }
  function sameLines(got, want) {
    if (got.length !== want.length) return false;
    var a = got.map(function (r) { return r[0] + "|" + r[1]; }).sort();
    var b = want.map(function (r) { return r[0] + "|" + r[1]; }).sort();
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  function journalInput(q, box, fb, finish) {
    var tbl = el("table", "jin"), head = el("tr");
    ["借方科目", "金額", "貸方科目", "金額"].forEach(function (h) { head.appendChild(el("th", null, h)); });
    var thead = el("thead"); thead.appendChild(head); tbl.appendChild(thead);
    var tbody = el("tbody"), inputs = [];
    function sel(label) {
      var s = el("select"); s.setAttribute("aria-label", label);
      s.appendChild(el("option", null, "")).value = "";
      q.accounts.forEach(function (a) { var o = el("option", null, a); o.value = a; s.appendChild(o); });
      return s;
    }
    function amt(label) { var i = el("input"); i.type = "text"; i.inputMode = "numeric"; i.setAttribute("aria-label", label); i.placeholder = "0"; return i; }
    for (var r = 0; r < q.rows; r++) {
      var tr = el("tr"), row = {};
      row.da = sel("借方科目 " + (r + 1)); row.dn = amt("借方金額 " + (r + 1));
      row.ca = sel("貸方科目 " + (r + 1)); row.cn = amt("貸方金額 " + (r + 1));
      [row.da, row.dn, row.ca, row.cn].forEach(function (x) { var td = el("td"); td.appendChild(x); tr.appendChild(td); });
      tbody.appendChild(tr); inputs.push(row);
    }
    tbl.appendChild(tbody);
    var wrap = el("div", "tbl"); wrap.appendChild(tbl); box.appendChild(wrap);
    var check = el("button", "btn small", "答え合わせ"); check.type = "button";
    check.addEventListener("click", function () {
      var dr = [], cr = [], bad = "";
      inputs.forEach(function (row) {
        [[row.da, row.dn, dr, "借方"], [row.ca, row.cn, cr, "貸方"]].forEach(function (p) {
          var a = p[0].value, n = parseAmount(p[1].value);
          if (!a && n === null) return;
          if (!a || n === null) { bad = p[3] + "の科目と金額は両方入れてください。"; return; }
          if (isNaN(n) || n <= 0) { bad = "金額は数字 (正の整数) で入れてください。"; return; }
          p[2].push([a, n]);
        });
      });
      if (!bad && (!dr.length || !cr.length)) bad = "借方と貸方の両方に1行以上入れてください。";
      if (bad) { fb.className = "fb ng"; fb.textContent = bad; return; }
      check.disabled = true;
      inputs.forEach(function (row) { [row.da, row.dn, row.ca, row.cn].forEach(function (x) { x.disabled = true; }); });
      var ok = sameLines(dr, q.dr) && sameLines(cr, q.cr);
      finish(ok, ok ? "" : "正解: " + entryText(q.dr, q.cr) + "。");
    });
    box.appendChild(check);
  }

  function renderQ(q, lessonId, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    var qt = el("div", "qt", q.q);
    if (q.scope && SCOPE[q.scope]) { qt.appendChild(document.createTextNode(" ")); qt.appendChild(el("span", "scope s-" + q.scope, SCOPE[q.scope])); }
    box.appendChild(qt);
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "単元: " + q.lessonTitle));
    var fb = el("div", "fb");
    var answered = false;
    function finish(ok, extra) {
      if (answered) return; answered = true;
      record(q, lessonId, ok);
      fb.className = "fb " + (ok ? "ok" : "ng");
      fb.textContent = (ok ? "正解！ " : "不正解。" + (extra || "")) + " " + (q.explain || "");
      onDone(ok);
    }
    if (q.type === "choice") {
      var opts = el("div", "opts");
      var order = q.kind === "cat" ? q.choices : shuffle(q.choices);
      order.forEach(function (c) {
        var b = el("button", null, c); b.type = "button";
        b.addEventListener("click", function () {
          if (answered) return;
          var ok = c === q.answer;
          Array.prototype.forEach.call(opts.children, function (x) {
            x.disabled = true;
            if (x.textContent === q.answer) x.className = "ok";
          });
          if (!ok) b.className = "ng";
          finish(ok, "正解は「" + q.answer + "」。");
        });
        opts.appendChild(b);
      });
      box.appendChild(opts);
    } else if (q.type === "journal") {
      journalInput(q, box, fb, finish);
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
