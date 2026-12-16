/* ことわざ・慣用句ドリル: ドリル採点・復習 (localStorage)・進捗表示・ランダム練習 */
(function () {
  "use strict";
  var KEY = "kotowaza.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "kotowaza.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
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
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "出題元: " + q.lessonTitle));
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


  function practicePage(words) {
    var root = document.getElementById("drills"), status = document.getElementById("pr-status");
    function pick(range) {
      return words.filter(function (w) {
        if (range === "all") return true;
        var t = range.charAt(0), v = range.slice(2);
        if (t === "k") return w.k === v;
        if (t === "p") return w.p.indexOf(v) >= 0;
        if (t === "a") return w.a.length > 0;
        if (t === "n") return w.n.length > 0;
        return false;
      });
    }
    function others(w, key, pool) {
      // 類・対・まちがえやすい語 (w.u) と同じ値は選択肢にしない
      var out = [], seen = {}, ng = {}; seen[w[key]] = 1;
      w.u.forEach(function (x) { ng[x] = 1; });
      var cand = shuffle(pool.filter(function (x) { return x.k === w.k; })).concat(shuffle(words));
      for (var i = 0; i < cand.length && out.length < 3; i++) {
        var x = cand[i], v = x[key];
        if (x.s !== w.s && !ng[x.s] && !seen[v]) { seen[v] = 1; out.push(v); }
      }
      return out;
    }
    function make(w, mode, pool) {
      if (mode === "m2w") return { id: w.s + "-go", type: "choice", q: "次の意味を表す言葉はどれ？\n「" + w.m + "」",
        choices: [w.w].concat(others(w, "w", pool)), answer: w.w, lessonTitle: w.w, explain: "正解は「" + w.w + "」(" + w.y + ")。" };
      if (mode === "w2m") return { id: w.s + "-imi", type: "choice", q: "「" + w.w + "」の意味は？",
        choices: [w.m].concat(others(w, "m", pool)), answer: w.m, lessonTitle: w.w, explain: "「" + w.w + "」(" + w.y + ") は、" + w.m };
      return { id: w.s + "-kuu", type: "choice", q: "空欄に入る語は？\n「" + w.bq + "」\n(意味: " + w.m + ")",
        choices: [w.b].concat(w.d), answer: w.b, lessonTitle: w.w, explain: "正しくは「" + w.w + "」。" };
    }
    function start() {
      var mode = document.getElementById("pr-mode").value, range = document.getElementById("pr-range").value;
      var pool = pick(range), set = shuffle(pool).slice(0, 10), c = 0, n = 0;
      root.innerHTML = "";
      status.textContent = "全 " + set.length + " 問。選ぶとすぐ採点されます。";
      set.forEach(function (w) {
        root.appendChild(renderQ(make(w, mode, pool), "w-" + w.s, function (ok) {
          n++; if (ok) c++;
          status.textContent = c + " / " + n + " 問正解 (全 " + set.length + " 問)" + (n === set.length ? " — 間違えた語は復習ページに入りました" : "");
        }, true));
      });
    }
    document.getElementById("pr-start").addEventListener("click", start);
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
    var pd = document.getElementById("practice-data");
    if (pd) practicePage(JSON.parse(pd.textContent));
    var reset = document.getElementById("review-reset");
    if (reset) reset.addEventListener("click", function () {
      if (window.confirm("復習リストを空にしますか？")) { localStorage.removeItem(KEY); location.reload(); }
    });
    markDone();
  });
})();
