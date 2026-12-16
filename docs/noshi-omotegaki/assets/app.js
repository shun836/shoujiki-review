/* のし袋・表書きの書き方ノート: ドリル採点・復習 (localStorage)・進捗表示・大字の変換 */
(function () {
  "use strict";
  var KEY = "noshi.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "noshi.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var SEP = " → ";        // 並べ替えの答えのつなぎ (lib.ORDER_SEP と同じ)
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

  function renderQ(q, lessonId, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    if (q.svg) { var fig = el("div", "qsym"); fig.innerHTML = q.svg; box.appendChild(fig); }
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "ページ: " + q.lessonTitle));
    var fb = el("div", "fb");
    var answered = false;
    function finish(ok) {
      if (answered) return; answered = true;
      record(q, lessonId, ok);
      fb.className = "fb " + (ok ? "ok" : "ng");
      fb.textContent = (ok ? "正解！ " : "不正解。正解は「" + q.answer + "」。 ") + (q.explain || "");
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
    } else if (q.type === "order") {
      var ans = el("div", "tokens ans"), pool = el("div", "tokens");
      var order = shuffle(q.tokens);
      if (order.join(SEP) === q.answer && order.length > 1) order.push(order.shift());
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
        var s = Array.prototype.map.call(ans.children, function (x) { return x.textContent; }).join(SEP);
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


  // 金額の大字 (lib.to_daiji と同じ規則: 壱弐参四伍六七八九・拾百阡・萬・圓、拾百阡の前の壱は省き、萬の前の壱は書く)
  var DG = ["", "壱", "弐", "参", "四", "伍", "六", "七", "八", "九"];
  function under(k) {
    var s = "", units = [[1000, "阡"], [100, "百"], [10, "拾"]];
    units.forEach(function (u) { var d = Math.floor(k / u[0]); k = k % u[0]; if (d) s += (d === 1 ? "" : DG[d]) + u[1]; });
    if (k) s += DG[k];
    return s;
  }
  function toDaiji(n) {
    if (!(n >= 1 && n <= 1000000 && Math.floor(n) === n)) return null;
    var man = Math.floor(n / 10000), rest = n % 10000, s = "";
    if (man) s += (man === 1 ? "壱" : under(man)) + "萬";
    return "金" + s + under(rest) + "圓";
  }
  window.noshiToDaiji = toDaiji;
  function converter() {
    var inp = document.getElementById("conv-in"), out = document.getElementById("conv-out");
    if (!inp || !out) return;
    function upd() {
      var n = Number(inp.value), d = toDaiji(n);
      out.textContent = d ? n.toLocaleString("ja-JP") + "円 → " + d : "1〜1,000,000 の整数を入れてください";
    }
    inp.addEventListener("input", upd); upd();
    var t = document.getElementById("daiji-tests");
    if (t) {
      var bad = [], tests = JSON.parse(t.textContent);
      Object.keys(tests).forEach(function (k) { if (toDaiji(Number(k)) !== tests[k]) bad.push(k); });
      if (bad.length) console.error("大字の変換が lib.to_daiji と違う:", bad.join(","));
    }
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
    converter();
  });
})();
