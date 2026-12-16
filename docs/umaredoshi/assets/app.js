/* 生まれ年 早見表: ドリル採点・復習 (localStorage)・進捗表示・年齢計算ツール */
(function () {
  "use strict";
  var KEY = "umaredoshi.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "umaredoshi.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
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


  /* 年齢計算ツール (calc.js の UmareCalc を使う) */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function todayStr() { var t = new Date(); return t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate()); }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    return UmareCalc.validDate(y, mo, d) ? [y, mo, d] : null;
  }
  function initTool(form) {
    var out = form.querySelector(".tool-out");
    var fixedYear = form.getAttribute("data-year");
    var refIn = form.querySelector("[name=ref]");
    if (refIn && !refIn.value) refIn.value = todayStr();
    function run() {
      var b, r = parseDate(refIn.value);
      if (fixedYear) {
        var mo = +form.querySelector("[name=bm]").value, d = +form.querySelector("[name=bd]").value;
        b = UmareCalc.validDate(+fixedYear, mo, d) ? [+fixedYear, mo, d] : null;
      } else {
        b = parseDate(form.querySelector("[name=birth]").value);
      }
      out.innerHTML = "";
      if (!b || !r) { out.textContent = "日付を正しく入れてください (存在しない日付は計算できません)。"; return; }
      if (r[0] * 10000 + r[1] * 100 + r[2] < b[0] * 10000 + b[1] * 100 + b[2]) { out.textContent = "基準日が生年月日より前です。"; return; }
      var s = UmareCalc.seinen(b[0], b[1], b[2]);
      var rows = [
        ["満年齢", UmareCalc.age(b[0], b[1], b[2], r[0], r[1], r[2]) + "歳"],
        ["数え年", UmareCalc.kazoe(b[0], r[0]) + "歳"],
        ["生年月日の和暦", UmareCalc.warekiLabel(b[0], b[1], b[2]) + b[1] + "月" + b[2] + "日"],
        ["干支", UmareCalc.eto(b[0])],
        ["基準日の学年", UmareCalc.gradeLabel(UmareCalc.gradeCode(b[0], b[1], b[2], r[0], r[1], r[2]))],
        ["小学校入学", UmareCalc.entryYear(b[0], b[1], b[2]) < 1947 ? "学年表の対象外 (学校教育法の施行前)" : UmareCalc.entryYear(b[0], b[1], b[2]) + "年4月"],
        ["成年になる日", s[0] + "年" + s[1] + "月" + s[2] + "日 (" + s[3] + "歳)"]
      ];
      var tb = document.createElement("table");
      rows.forEach(function (x) {
        var tr = document.createElement("tr");
        tr.appendChild(el("th", null, x[0])); tr.appendChild(el("td", null, x[1]));
        tb.appendChild(tr);
      });
      out.appendChild(tb);
    }
    form.addEventListener("submit", function (ev) { ev.preventDefault(); run(); });
    form.addEventListener("change", run);
    run();
  }

  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.forEach.call(document.querySelectorAll("form.tool"), initTool);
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
