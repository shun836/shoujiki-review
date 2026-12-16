/* パソコンのショートカットキー早見とドリル: クイズ採点・復習 (localStorage)・進捗表示・キーを押す練習 */
(function () {
  "use strict";
  var KEY = "shortcut.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "shortcut.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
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


  /* ---- キーを押す練習 ---- */
  var PDONE = "shortcut.practice.v1";   // { pageId: {os: "win"|"mac", c: 正解数, n: 問題数, at: ms} }
  var OSKEY = "shortcut.os.v1";
  var MODNAME = {win: {ctrl: "Ctrl", alt: "Alt", shift: "Shift", meta: "Win"}, mac: {ctrl: "control", alt: "option", shift: "shift", meta: "command"}};
  var ORDER = {win: ["meta", "ctrl", "alt", "shift"], mac: ["ctrl", "alt", "shift", "meta"]};
  function guessOS() {
    try { var s = localStorage.getItem(OSKEY); if (s === "win" || s === "mac") return s; } catch (e) {}
    var p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    return /mac/i.test(p) ? "mac" : "win";
  }
  function pressed(ev, os) {
    var parts = [];
    ORDER[os].forEach(function (m) { if (ev[m + "Key"]) parts.push(MODNAME[os][m]); });
    var k = ev.key || "";
    if (["Control", "Shift", "Alt", "Meta", "OS"].indexOf(k) < 0) {
      if (k === " ") k = "スペース";
      else if (k === "Backspace" && os === "mac") k = "delete";
      else if (k.length === 1) k = k.toUpperCase();
      else if (k === "Process" || k === "Unidentified") k = ev.code || k;
      parts.push(k);
    }
    return parts.join(" + ");
  }
  function practice(root) {
    var KM = window.KeyMatch;
    var all = JSON.parse(root.querySelector(".pr-data").textContent);
    var os = guessOS(), items = [], idx = 0, c = 0, n = 0, answered = false;
    var $ = function (s) { return root.querySelector(s); };
    var cap = $(".pr-cap"), msg = $(".pr-msg"), area = $(".pr-area");
    function setOS(o) {
      os = o;
      try { localStorage.setItem(OSKEY, o); } catch (e) {}
      Array.prototype.forEach.call(root.querySelectorAll(".pr-os button"), function (b) {
        b.className = b.getAttribute("data-os") === o ? "on" : "";
        b.setAttribute("aria-pressed", b.getAttribute("data-os") === o ? "true" : "false");
      });
      items = all.items.filter(function (it) { return it.os === o; });
      idx = 0; c = 0; n = 0; show();
    }
    function finish(ok, text) {
      if (answered) return;
      answered = true; n++; if (ok) c++;
      msg.className = "pr-msg " + (ok ? "ok" : "ng");
      msg.textContent = text;
      $(".pr-next").disabled = false;
      $(".pr-stat").textContent = "正解 " + c + " / " + n;
      if (n === items.length) {
        var st = load(PDONE); st[all.id] = {os: os, c: c, n: n, at: Date.now()}; save(PDONE, st);
      }
    }
    function show() {
      answered = false; msg.className = "pr-msg"; msg.textContent = "";
      $(".pr-next").disabled = true;
      area.innerHTML = "";
      if (!items.length) {
        $(".pr-count").textContent = "";
        $(".pr-q").textContent = all.empty[os];
        cap.hidden = true; $(".pr-next").hidden = true;
        return;
      }
      $(".pr-next").hidden = false;
      if (idx >= items.length) {
        $(".pr-q").textContent = "おつかれさまでした。" + items.length + " 問中 " + c + " 問正解です。「最初から」でもう一度できます。";
        cap.hidden = true; $(".pr-next").disabled = true; $(".pr-count").textContent = "";
        return;
      }
      var it = items[idx];
      $(".pr-count").textContent = (idx + 1) + " / " + items.length;
      $(".pr-stat").textContent = "正解 " + c + " / " + n;
      if (it.type === "key") {
        $(".pr-q").textContent = (os === "win" ? "Windows" : "Mac") + " で「" + it.func + "」のキーを押してください。";
        cap.hidden = false; cap.textContent = "ここをクリック (タップ) してから、キーを押す";
      } else {
        $(".pr-q").textContent = (os === "win" ? "Windows" : "Mac") + " で「" + it.func + "」のキーはどれ? (ブラウザーや OS の操作と重なるので選んで答えます)";
        cap.hidden = true;
        var opts = el("div", "opts mono");
        shuffle(it.choices).forEach(function (ch) {
          var b = el("button", null, ch); b.type = "button";
          b.addEventListener("click", function () {
            if (answered) return;
            Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; if (x.textContent === it.answer) x.className = "ok"; });
            if (ch !== it.answer) b.className = "ng";
            finish(ch === it.answer, ch === it.answer ? "正解！ " + it.answer : "不正解。正解は " + it.answer);
          });
          opts.appendChild(b);
        });
        area.appendChild(opts);
      }
    }
    cap.addEventListener("keydown", function (ev) {
      var it = items[idx];
      if (!it || it.type !== "key") return;
      if (ev.key === "Tab" && !ev.ctrlKey && !ev.metaKey && !ev.altKey) return;   // Tab だけはフォーカス移動に使う
      ev.preventDefault();
      if (answered) return;
      var r = KM.match(ev, it.spec);
      if (r === "wait") { cap.textContent = "押しているキー: " + pressed(ev, os) + " …"; return; }
      cap.textContent = "押したキー: " + pressed(ev, os);
      if (r === "ok") finish(true, "正解！ " + it.label + " (" + it.func + ")");
      else finish(false, "違います。押したのは " + pressed(ev, os) + "。「" + it.func + "」は " + it.label + " です。");
    });
    Array.prototype.forEach.call(root.querySelectorAll(".pr-os button"), function (b) {
      b.addEventListener("click", function () { setOS(b.getAttribute("data-os")); });
    });
    $(".pr-next").addEventListener("click", function () { idx++; show(); if (!cap.hidden) cap.focus(); });
    $(".pr-restart").addEventListener("click", function () { idx = 0; c = 0; n = 0; show(); });
    setOS(os);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.KeyMatch) Array.prototype.forEach.call(document.querySelectorAll("[data-practice]"), practice);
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
