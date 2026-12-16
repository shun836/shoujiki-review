/* 四字熟語ドリル: クイズ採点・ランダム練習・復習 (localStorage)・進捗表示 */
(function () {
  "use strict";
  var KEY = "yojidrill.review.v1";   // { qid: {l: slug, box: 0-3, due: ms, miss: n} }
  var DONE = "yojidrill.done.v1";    // { slug: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];     // 正解ごとに次の出題までの日数
  var KIND = { yomi: "yomi", imi: "imi", rev: "imi", rui: "imi", tai: "imi", blank: "blank", ngfind: "ng", ngwrite: "ng" };

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(q, slug, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { l: slug, box: 0, due: now, miss: (e ? e.miss : 0) + 1 };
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

  function renderQ(q, slug, onDone, base) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    var fb = el("div", "fb"), answered = false;
    var opts = el("div", "opts");
    shuffle(q.choices).forEach(function (c) {
      var b = el("button", null, c); b.type = "button";
      b.addEventListener("click", function () {
        if (answered) return; answered = true;
        var ok = c === q.answer;
        Array.prototype.forEach.call(opts.children, function (x) {
          x.disabled = true;
          if (x.textContent === q.answer) x.className = "ok";
        });
        if (!ok) b.className = "ng";
        record(q, slug, ok);
        fb.className = "fb " + (ok ? "ok" : "ng");
        fb.textContent = (ok ? "正解！ " : "不正解。正解は「" + q.answer + "」。 ") + (q.explain || "");
        if (base && q.lesson) {
          var a = el("a", null, "「" + q.lessonTitle + "」のページへ");
          a.href = base + "words/" + q.lesson + "/";
          fb.appendChild(document.createTextNode(" "));
          fb.appendChild(a);
        }
        onDone(ok);
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
    box.appendChild(fb);
    return box;
  }

  function wordPage(data) {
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
      root.appendChild(renderQ(q, data.lesson, function (ok) { n++; if (ok) c++; upd(); }, null));
    });
    upd(); root.appendChild(score);
  }

  function fetchQs(root, cb, status) {
    var src = root.getAttribute("data-qs");
    var base = src.replace(/qs\.json$/, "");
    fetch(src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (all) { cb(all, base); })
      .catch(function () { status.textContent = "問題を読み込めませんでした。ページを再読み込みしてください。"; });
  }

  function reviewPage(root) {
    var status = document.getElementById("review-status");
    fetchQs(root, function (all, base) {
      var st = load(KEY), now = Date.now(), due = [], later = 0;
      Object.keys(st).forEach(function (id) {
        if (!all[id]) { delete st[id]; return; }
        if (st[id].due <= now) due.push(id); else later++;
      });
      save(KEY, st);
      due.sort(function (a, b) { return st[a].due - st[b].due; });
      if (!due.length) {
        status.textContent = later ? "今日復習する問題はありません。予約中: " + later + " 問。" :
          "復習リストは空です。各ページのクイズやランダム練習で間違えた問題がここに入ります。";
        return;
      }
      var c = 0, n = 0;
      status.textContent = "今日の復習: " + due.length + " 問 (予約中 " + later + " 問)";
      due.forEach(function (id) {
        var q = all[id];
        root.appendChild(renderQ(q, q.lesson, function (ok) {
          n++; if (ok) c++;
          status.textContent = "今日の復習: " + c + " / " + n + " 問正解 (全 " + due.length + " 問)";
        }, base));
      });
    }, status);
  }

  function practicePage(root) {
    var status = document.getElementById("practice-status");
    var form = document.getElementById("practice-form");
    var params = new URLSearchParams(location.search);
    if (params.get("cat")) form.range.value = "c:" + params.get("cat");
    if (params.get("type")) form.type.value = params.get("type");
    fetchQs(root, function (all, base) {
      var ids = Object.keys(all);
      function run() {
        var t = form.type.value, r = form.range.value;
        var pool = ids.filter(function (id) {
          var q = all[id];
          if (t && KIND[q.kind] !== t) return false;
          if (r && r.charAt(0) === "g" && q.g !== r.slice(2)) return false;
          if (r && r.charAt(0) === "c" && q.c !== r.slice(2)) return false;
          return true;
        });
        var pick = shuffle(pool).slice(0, 10), c = 0, n = 0;
        root.innerHTML = "";
        if (!pick.length) { status.textContent = "条件に合う問題がありません。"; return; }
        status.textContent = "全 " + pool.length + " 問から " + pick.length + " 問を出題しました。";
        pick.forEach(function (id) {
          var q = all[id];
          root.appendChild(renderQ(q, q.lesson, function (ok) {
            n++; if (ok) c++;
            status.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + pick.length + " 問)" +
              (n === pick.length ? " — もう一度「10問出す」で次の10問" : "");
          }, base));
        });
      }
      form.addEventListener("submit", function (ev) { ev.preventDefault(); run(); window.scrollTo(0, form.offsetTop); });
      run();
    }, status);
  }

  function markDone() {
    var d = load(DONE);
    Array.prototype.forEach.call(document.querySelectorAll("[data-lesson]"), function (row) {
      var r = d[row.getAttribute("data-lesson")], s = row.querySelector(".done");
      if (r && s) s.textContent = "済 " + r.c + "/" + r.n;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var dd = document.getElementById("drill-data");
    if (dd) wordPage(JSON.parse(dd.textContent));
    var root = document.getElementById("drills");
    if (root && document.getElementById("review-status")) reviewPage(root);
    if (root && document.getElementById("practice-form")) practicePage(root);
    var reset = document.getElementById("review-reset");
    if (reset) reset.addEventListener("click", function () {
      if (window.confirm("復習リストを空にしますか？")) { localStorage.removeItem(KEY); location.reload(); }
    });
    markDone();
  });
})();
