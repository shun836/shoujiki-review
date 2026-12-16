/* 元号の一覧とドリル: ドリル採点・復習 (localStorage)・進捗表示 */
(function () {
  "use strict";
  var KEY = "gengo.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "gengo.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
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
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "元号: " + q.lessonTitle));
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
      if (order.join(" → ") === q.answer && order.length > 1) order.push(order.shift());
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
        var s = Array.prototype.map.call(ans.children, function (x) { return x.textContent; }).join(" → ");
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
        "復習リストは空です。各元号のドリルで間違えた問題がここに入ります。";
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

/* 和暦 ⇔ 西暦 変換 (henkan ページ) */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var src = document.getElementById("henkan-data");
    if (!src) return;
    var H = JSON.parse(src.textContent);   // {base, now, eras: [{n, k, id, y0, last, lastN, line, lineLabel, sm, sd, sw, ew, ewa}]}
    var eras = H.eras;
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function link(e, text) { var a = el("a", null, text); a.href = H.base + e.id + "/"; return a; }
    function nen(n) { return n === 1 ? "元年" : n + "年"; }
    function lastOf(e) { return e.last === null ? H.now : e.last; }
    function lastNOf(e) { return e.lastN === null ? H.now - e.y0 + 1 : e.lastN; }

    function toWa(y) {
      var out = document.getElementById("wa-out"); out.innerHTML = "";
      if (!(y >= 1 && y <= 9999)) { out.textContent = "西暦の年を数字で入れてください。"; return; }
      var hit = eras.filter(function (e) { return e.y0 <= y && y <= lastOf(e); });
      if (y > H.now) { out.textContent = "未来の年です。今の元号がこのまま続けば 令和" + (y - 2018) + "年 にあたります。"; return; }
      if (!hit.length) {
        out.textContent = y < 645 ? "645年 (大化) より前には元号がありません。" : "この年は元号が使われていなかった時期です (白雉のあと朱鳥まで、朱鳥のあと大宝まで)。";
        return;
      }
      var ul = el("ul", "res");
      hit.forEach(function (e) {
        var li = el("li");
        var n = y - e.y0 + 1;
        li.appendChild(link(e, e.n + nen(n)));
        li.appendChild(document.createTextNode(" (" + e.k + ")" + (e.lineLabel ? " ・" + e.lineLabel : "")));
        var notes = [];
        if (n === 1) notes.push("この年の" + e.sm + "月" + (e.sd ? e.sd + "日" : "") + " (西暦 " + e.sw + ") に改元");
        if (e.last !== null && y === e.last) notes.push(e.ewa + " (西暦 " + e.ew + ") " + (e.nd ? "まで (翌日から次の元号)" : "に次の元号へ改元"));
        if (notes.length) li.appendChild(el("div", "fnote", notes.join("。") + "。"));
        ul.appendChild(li);
      });
      out.appendChild(ul);
      if (hit.length > 1) out.appendChild(el("p", "hint", "途中で改元された年や南北朝の時期は、複数の元号が出ます。どちらになるかは月日で決まります (旧暦の月日)。"));
    }

    function toWest(name, n) {
      var out = document.getElementById("west-out"); out.innerHTML = "";
      var e = eras.filter(function (x) { return x.n === name; })[0];
      if (!e) { out.textContent = "元号を選んでください。"; return; }
      if (!(n >= 1)) { out.textContent = "年を1以上の数字で入れてください (元年は1)。"; return; }
      var N = lastNOf(e);
      if (n > N && e.last === null) { out.textContent = "このツールは" + e.n + nen(N) + " (" + H.now + "年) までを扱っています。今の元号が続けば西暦" + (e.y0 + n - 1) + "年にあたります。"; return; }
      if (n > N) { out.textContent = e.n + "は" + nen(N) + "までです (" + e.n + nen(N) + " = 西暦" + (e.y0 + N - 1) + "年)。"; return; }
      var p = el("p", "big-ans");
      p.appendChild(link(e, e.n + nen(n)));
      p.appendChild(document.createTextNode(" は 西暦" + (e.y0 + n - 1) + "年"));
      out.appendChild(p);
      out.appendChild(el("p", "hint", "和暦の年は旧暦の正月 (今の1月下旬〜2月中旬ごろ) から始まるので、西暦の年とは1か月ほどずれます。明治6年 (1873年) からは新暦です。"));
    }

    var f1 = document.getElementById("f-wa"), f2 = document.getElementById("f-west");
    f1.addEventListener("submit", function (ev) { ev.preventDefault(); toWa(parseInt(document.getElementById("in-y").value, 10)); });
    var sel = document.getElementById("in-era");
    eras.forEach(function (e) { var o = el("option", null, e.n + " (" + e.k + ")" + (e.lineLabel ? " " + e.lineLabel : "")); o.value = e.n; sel.appendChild(o); });
    f2.addEventListener("submit", function (ev) { ev.preventDefault(); toWest(sel.value, parseInt(document.getElementById("in-n").value, 10)); });
    var q = location.hash.match(/^#y=(\d+)$/);
    if (q) { document.getElementById("in-y").value = q[1]; toWa(parseInt(q[1], 10)); }
  });
})();
