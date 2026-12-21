/* CSS レイアウトドリル: ドリル採点 (選択式)・答えたあとの描画表示・復習 (localStorage・間隔反復)・進捗表示 */
(function () {
  "use strict";
  var KEY = "csslayoutdrill.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "csslayoutdrill.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];    // 正解ごとに次の出題までの日数

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(q, lessonId, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { l: lessonId, box: 0, due: now + DAY, miss: (e ? e.miss : 0) + 1 };
      if (!e) st[q.id].due = now;                     // 初めて間違えた問題はすぐ復習に出す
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

  function codeBox(code, label) {
    var box = el("div", "codebox");
    box.appendChild(el("div", "fname", label));
    var pre = el("pre", "code"), c = el("code");
    code.split("\n").forEach(function (line) { c.appendChild(el("span", "l", line === "" ? " " : line)); });
    pre.appendChild(c); box.appendChild(pre);
    return box;
  }
  function makeDoc(html, css, head) {
    return '<!DOCTYPE html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<style>body { margin: 0; }</style>' + (head ? "\n" + head : "") +
      (css ? "\n<style>\n" + css + "\n</style>" : "") + "\n</head>\n<body>\n" + html + "\n</body>\n</html>";
  }
  var OUTLINE = "<style>body * { outline: 1px dashed rgba(220, 90, 0, 0.7); outline-offset: -1px; background-color: rgba(30, 110, 220, 0.12); }</style>";
  function previewBox(q) {
    var fill = function (t) { return q.blank ? t.replace("___", q.fill) : t; };
    var box = el("details", "pvq");
    box.appendChild(el("summary", null, q.blank ? "正解を入れたコードの表示を見る" : "このコードの表示を見る (要素の外形を点線で表示)"));
    var sc = el("div", "pvscroll"), f = document.createElement("iframe");
    f.className = "pv"; f.setAttribute("sandbox", ""); f.title = "ドリルのコードの表示";
    f.style.width = q.w + "px"; f.style.height = q.h + "px";
    f.srcdoc = makeDoc(fill(q.html), fill(q.css || ""), OUTLINE + (q.head ? "\n" + q.head : ""));
    sc.appendChild(f); box.appendChild(sc);
    return box;
  }

  function header(q, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "単元: " + q.lessonTitle));
    if (q.head) box.appendChild(codeBox(q.head, "HTML (head の中)"));
    box.appendChild(codeBox(q.html, "HTML (body の中)"));
    if (q.css) box.appendChild(codeBox(q.css, "CSS (<style> の中)"));
    box.appendChild(el("div", "cols", "画面の大きさ: " + q.w + " × " + q.h + "px" + (q.sy ? " (下へ " + q.sy + "px スクロールした状態で測る)" : "") + "・body の margin は 0"));
    return box;
  }

  function renderChoice(q, lessonId, onDone, showSrc) {
    var box = header(q, showSrc);
    var fb = el("div", "fb"), answered = false;
    var opts = el("div", "opts");
    shuffle(q.choices).forEach(function (c) {
      var b = el("button"); b.type = "button";
      b.setAttribute("data-v", c);
      if (q.swatch) { var sw = el("span", "sw"); sw.style.background = c; b.appendChild(sw); }
      b.appendChild(el("span", "plain", c));
      b.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        var ok = c === q.answer;
        Array.prototype.forEach.call(opts.children, function (x) {
          x.disabled = true;
          if (x.getAttribute("data-v") === q.answer) x.className = "ok";
        });
        if (!ok) b.className = "ng";
        record(q, lessonId, ok);
        fb.className = "fb " + (ok ? "ok" : "ng");
        fb.textContent = (ok ? "正解！ " : "不正解。正解は緑の選択肢です。 ") + (q.explain || "");
        box.appendChild(previewBox(q));
        onDone(ok);
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
    box.appendChild(fb);
    return box;
  }

  function renderQ(q, lessonId, onDone, showSrc) {
    return renderChoice(q, lessonId, onDone, showSrc);
  }

  function lessonPage(data) {
    var root = document.getElementById("drills");
    var score = el("div", "score"), c = 0, n = 0, total = data.drills.length;
    function upd() {
      score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + total + " 問)";
      if (n === total) {
        score.textContent += (c === total ? " — 全問正解！" : " — 間違えた問題は復習ページに入りました");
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
