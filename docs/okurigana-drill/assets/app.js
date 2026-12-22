/* 送り仮名ドリル: ドリル採点・復習 (localStorage)・進捗表示・ランダム練習 */
(function () {
  "use strict";
  var KEY = "okurigana.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "okurigana.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];   // 正解ごとに次の出題までの日数

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(q, lessonId, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { l: lessonId, box: 0, due: now, miss: (e ? e.miss : 0) + 1, q: q };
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
      if (!all[id] && st[id].q) all[id] = Object.assign({ lesson: st[id].l, lessonTitle: "" }, st[id].q);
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


  function practicePage(all) {
    var root = document.getElementById("drills"), status = document.getElementById("pr-status");
    function start() {
      var range = document.getElementById("pr-range").value;
      var pool = all.filter(function (q) {
        if (range === "all") return true;
        var t = range.charAt(0), v = range.slice(2);
        if (t === "t") return q.t === v;
        return false;
      });
      var set = shuffle(pool).slice(0, 10), c = 0, n = 0;
      root.innerHTML = "";
      status.textContent = "全 " + set.length + " 問。選ぶとすぐ採点されます。";
      set.forEach(function (q) {
        root.appendChild(renderQ(q, q.lesson, function (ok) {
          n++; if (ok) c++;
          status.textContent = c + " / " + n + " 問正解 (全 " + set.length + " 問)" + (n === set.length ? " — 間違えた問題は復習ページに入りました" : "");
        }, true));
      });
    }
    document.getElementById("pr-start").addEventListener("click", start);
  }

  function kana(s) { return s.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/[\s「」]/g, ""); }

  function findWords(query) {
    var v = kana(query), hit = [];
    if (!v) return hit;
    (window.OKI || []).forEach(function (w) {
      var keys = w[2].split("|"), score = 9;
      keys.forEach(function (k) {
        var s = k === v ? 0 : k.indexOf(v) === 0 ? 2 : k.indexOf(v) > 0 ? 3 : k.length > 2 && v.indexOf(k) === 0 ? 5 : 9;
        if (s < score) score = s;
      });
      if (w[0] === v) score = -1;
      if (score < 9) hit.push([score, w[0].length, w]);
    });
    hit.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    return hit.slice(0, 30).map(function (h) { return h[2]; });
  }

  function searchBox() {
    var input = document.getElementById("sq"), list = document.getElementById("sr");
    if (!input) return;
    function show() {
      list.innerHTML = "";
      var res = findWords(input.value);
      res.forEach(function (w) {
        var li = el("li"), a = el("a", null, w[0]);
        a.href = window.OKI_BASE + w[1];
        li.appendChild(a);
        if (w[3]) li.appendChild(el("span", "y", w[3]));
        list.appendChild(li);
      });
      if (input.value && !res.length) list.appendChild(el("li", null, "見つかりませんでした。短い形やひらがなで試してください。"));
    }
    input.addEventListener("input", show);
    if (input.value) show();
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
    searchBox();
  });
})();
