/* ローマ字入力の早見とタイピング練習: クイズ採点・復習 (localStorage)・進捗表示・タイピング練習 */
(function () {
  "use strict";
  var KEY = "romaji.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "romaji.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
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

  function renderQ(q, lessonId, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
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
      var opts = el("div", q.mono ? "opts mono" : "opts");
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
        "復習リストは空です。各ページのクイズで間違えた問題がここに入ります。";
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


  /* ---- タイピング練習 ---- */
  var PDONE = "romaji.practice.v1";   // { pageId: {n: 語数, miss: ミス数, at: ms} }
  function practice(root) {
    var R = window.RomajiEngine;
    if (!R) return;
    var data = JSON.parse(root.querySelector(".pr-data").textContent);
    var items = data.items, idx = 0, typed = "", miss = 0, wordMiss = 0, done = 0, t0 = null;
    var $ = function (c) { return root.querySelector(c); };
    var input = $(".pr-input"), msg = $(".pr-msg");
    function show() {
      var it = items[idx], k = it.k;
      $(".pr-count").textContent = (idx + 1) + " / " + items.length;
      $(".pr-stat").textContent = "ミス " + miss;
      $(".pr-word").textContent = it.w;
      var nk = R.doneKana(k, typed), kana = $(".pr-kana");
      kana.innerHTML = "";
      kana.appendChild(el("span", "ok", k.slice(0, nk)));
      kana.appendChild(el("span", "rest", k.slice(nk)));
      var g = R.complete(k, typed) || typed, guide = $(".pr-guide");
      guide.innerHTML = "";
      guide.appendChild(el("span", "ok", g.slice(0, typed.length)));
      guide.appendChild(el("span", "rest", g.slice(typed.length)));
    }
    function next(skipped) {
      if (!skipped) done++;
      idx++; typed = ""; wordMiss = 0; input.value = "";
      if (idx >= items.length) {
        var sec = t0 ? Math.round((Date.now() - t0) / 1000) : 0;
        msg.className = "pr-msg fin";
        msg.textContent = "おつかれさまでした。" + done + " 語を打ちました (ミス " + miss + " 回、" + sec + " 秒)。「最初から」でもう一度。";
        var st = load(PDONE); st[data.id] = { n: done, miss: miss, at: Date.now() }; save(PDONE, st);
        idx = items.length - 1; input.disabled = true;
        return;
      }
      show();
    }
    input.addEventListener("compositionstart", function () {
      msg.className = "pr-msg ng"; msg.textContent = "日本語入力 (IME) がオンになっています。オフにして半角英字で打ってください。";
    });
    input.addEventListener("input", function () {
      if (input.disabled) return;
      var v = input.value.toLowerCase();
      if (v === typed) return;
      if (/[^a-z0-9'\-,.\/\[\]!?]/.test(v)) {
        input.value = typed;
        msg.className = "pr-msg ng"; msg.textContent = "半角英字で打ってください (日本語入力をオフに)。";
        return;
      }
      if (t0 === null) t0 = Date.now();
      // 1文字ずつ判定 (まとめて入った場合も先頭から順に)
      var cur = typed;
      for (var i = typed.length; i < v.length; i++) {
        var cand = cur + v.charAt(i);
        if (v.slice(0, typed.length) !== typed) { cand = null; }
        if (cand !== null && R.isPrefix(items[idx].k, cand)) { cur = cand; }
        else { miss++; wordMiss++; root.classList.add("err"); setTimeout(function () { root.classList.remove("err"); }, 180);
               msg.className = "pr-msg ng"; msg.textContent = "「" + v.charAt(i) + "」は違います。案内の色の薄い部分を見て打ってください。"; break; }
      }
      typed = cur; input.value = typed;
      if (cur === v) { msg.className = "pr-msg"; msg.textContent = ""; }
      if (R.accepts(items[idx].k, typed)) {
        msg.className = "pr-msg ok"; msg.textContent = "OK: " + items[idx].w + " = " + typed + (wordMiss ? " (ミス " + wordMiss + ")" : "");
        next(false);
        return;
      }
      show();
    });
    $(".pr-skip").addEventListener("click", function () { if (!input.disabled) { next(true); input.focus(); } });
    $(".pr-restart").addEventListener("click", function () {
      idx = 0; typed = ""; miss = 0; wordMiss = 0; done = 0; t0 = null; input.disabled = false; input.value = "";
      msg.className = "pr-msg"; msg.textContent = ""; show(); input.focus();
    });
    show();
  }

  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.forEach.call(document.querySelectorAll("[data-practice]"), practice);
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
