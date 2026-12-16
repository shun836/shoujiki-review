/* 海外の都市ガイド: クイズ採点・復習 (localStorage)・時刻の換算ツール (計算は tzcore.js) */
(function () {
  "use strict";
  var KEY = "sekaitoshi.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "sekaitoshi.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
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
  function elh(tag, cls, h) { var e = el(tag, cls); e.innerHTML = h; return e; }

  function renderQ(q, lessonId, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "単元: " + q.lessonTitle));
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
        if (c === q.answer) b.setAttribute("data-ok", "1");
        b.addEventListener("click", function () {
          if (answered) return;
          var ok = c === q.answer;
          Array.prototype.forEach.call(opts.children, function (x) {
            x.disabled = true;
            if (x.getAttribute("data-ok")) x.className = "ok";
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
        "復習リストは空です。各ページのドリルで間違えた問題がここに入ります。";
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
      if (r && li.querySelector(".done")) li.querySelector(".done").textContent = "済 " + r.c + "/" + r.n;
    });
  }


  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dstr(f) { return f[0] + "年" + f[1] + "月" + f[2] + "日 " + f[3] + ":" + pad(f[4]); }
  function utcs(o) { var s = o < 0 ? "−" : "+", a = Math.abs(o); return "UTC" + s + Math.floor(a / 60) + (a % 60 ? ":" + pad(a % 60) : ""); }
  function converter(box) {
    var d = JSON.parse(box.getAttribute("data-tz"));
    var out = box.querySelector(".conv-out");
    function run() {
      var dir = box.querySelector("input[name=dir]:checked").value;
      var dv = box.querySelector(".conv-d").value, tv = box.querySelector(".conv-t").value;
      var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dv), tm = /^(\d{1,2}):(\d{2})/.exec(tv);
      if (!dm || !tm) { out.textContent = "日付と時刻を入れてください。"; return; }
      var a = [+dm[1], +dm[2], +dm[3], +tm[1], +tm[2]];
      if (dir === "j2l") {
        var r = TZCORE.jpToLocal(d.tr, d.end, a[0], a[1], a[2], a[3], a[4]);
        out.textContent = r ? "日本の " + dstr(a) + " は、" + d.name + "の " + dstr(r) + " (" + utcs(r[5]) + ")" : "この換算ツールの対象期間外です。";
      } else {
        var rs = TZCORE.localToJp(d.tr, d.end, a[0], a[1], a[2], a[3], a[4]);
        if (rs === null) { out.textContent = "この換算ツールの対象期間外です。"; }
        else if (!rs.length) { out.textContent = d.name + "の " + dstr(a) + " は、時計を進める切り替えで飛ばされるため存在しない時刻です。"; }
        else if (rs.length === 1) { out.textContent = d.name + "の " + dstr(a) + " (" + utcs(rs[0][5]) + ") は、日本の " + dstr(rs[0]) + " です。"; }
        else { out.textContent = d.name + "の " + dstr(a) + " は時計を戻す切り替えで2回あります: 1回目は日本の " + dstr(rs[0]) + "、2回目は日本の " + dstr(rs[1]) + "。"; }
      }
    }
    box.querySelector(".conv-go").addEventListener("click", run);
    run();
  }
  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.forEach.call(document.querySelectorAll(".conv"), converter);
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
