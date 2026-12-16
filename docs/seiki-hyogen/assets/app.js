/* 正規表現ドリル: ドリル採点・復習 (localStorage・間隔反復)・進捗表示・JS 正規表現テスター */
(function () {
  "use strict";
  var KEY = "rxdrill.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "rxdrill.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];   // 正解ごとに次の出題までの日数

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
  function outBox(text, label) {
    var box = el("div", "outbox");
    box.appendChild(el("div", "fname", label));
    box.appendChild(el("pre", "out", text));
    return box;
  }

  function renderQ(q, lessonId, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "単元: " + q.lessonTitle));
    if (q.rows && q.rows.length) {
      var t = el("table", "qrows");
      q.rows.forEach(function (r) {
        var tr = el("tr"); tr.appendChild(el("th", null, r[0]));
        var td = el("td"); td.appendChild(el("code", null, r[1])); tr.appendChild(td); t.appendChild(tr);
      });
      box.appendChild(t);
    }
    var fb = el("div", "fb");
    var answered = false;
    var opts = el("div", "opts");
    shuffle(q.choices).forEach(function (c) {
      var b = el("button", null, c); b.type = "button";
      b.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        var ok = c === q.answer;
        Array.prototype.forEach.call(opts.children, function (x) {
          x.disabled = true;
          if (x.textContent === q.answer) x.className = "ok";
        });
        if (!ok) b.className = "ng";
        record(q, lessonId, ok);
        fb.className = "fb " + (ok ? "ok" : "ng");
        fb.textContent = (ok ? "正解！ " : "不正解。正解は緑の選択肢です。 ") + (q.explain || "");
        onDone(ok);
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
    box.appendChild(fb);
    return box;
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


  /* ---------------- テスター (Worker で実行し、1秒で打ち切る) ---------------- */
  var WORKER_SRC = [
    "onmessage = function (ev) {",
    "  var d = ev.data, out = {};",
    "  try {",
    "    var re = new RegExp(d.p, d.f), g = d.f.indexOf('g') >= 0;",
    "    var list = [], m, n = 0;",
    "    if (g) { re.lastIndex = 0; while ((m = re.exec(d.s)) !== null && n < 1000) { list.push({i: m.index, t: m[0], g: m.slice(1), n: m.groups || null}); if (m[0] === '') re.lastIndex += (d.f.indexOf('u') >= 0 && d.s.codePointAt(re.lastIndex) > 0xffff) ? 2 : 1; n++; } }",
    "    else { m = re.exec(d.s); if (m) list.push({i: m.index, t: m[0], g: m.slice(1), n: m.groups || null}); }",
    "    out.list = list.map(function (x) { return {i: x.i, t: x.t, g: x.g.map(function (v) { return v === undefined ? null : v; }), n: x.n ? JSON.parse(JSON.stringify(x.n, function (k, v) { return v === undefined ? null : v; })) : null}; });",
    "    if (d.m === 'sub') out.sub = d.s.replace(new RegExp(d.p, d.f), d.r);",
    "    if (d.m === 'split') out.split = d.s.split(new RegExp(d.p, d.f.replace('g', '')));",
    "  } catch (e) { out.err = e.name + ': ' + e.message; }",
    "  postMessage(out);",
    "};"].join("\n");
  var workerUrl = null;
  function runRegex(job, cb) {
    if (!window.Worker || !window.Blob) { cb({err: "このブラウザーではテスターを使えません。"}); return; }
    if (!workerUrl) workerUrl = URL.createObjectURL(new Blob([WORKER_SRC], {type: "text/javascript"}));
    var w = new Worker(workerUrl), done = false;
    var timer = setTimeout(function () { if (!done) { done = true; w.terminate(); cb({err: "1秒以内に終わらなかったので打ち切りました (くり返しが重なるパターンは非常に遅くなることがあります)。"}); } }, 1000);
    w.onmessage = function (ev) { if (done) return; done = true; clearTimeout(timer); w.terminate(); cb(ev.data); };
    w.onerror = function (e) { if (done) return; done = true; clearTimeout(timer); w.terminate(); cb({err: String(e.message || e)}); };
    w.postMessage(job);
  }
  function showWs(s) {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === "\n") { frag.appendChild(el("span", "ws", "↵")); frag.appendChild(document.createTextNode("\n")); }
      else if (c === "\t") frag.appendChild(el("span", "ws", "⇥"));
      else if (c === "　") frag.appendChild(el("span", "zs", c));
      else frag.appendChild(document.createTextNode(c));
    }
    return frag;
  }
  function tester(root) {
    var P = root.querySelector("#t-p"), S = root.querySelector("#t-s"), R = root.querySelector("#t-r"), O = root.querySelector("#t-out");
    var flags = root.querySelectorAll(".t-flags input"), modes = root.querySelectorAll(".t-modes input"), replRow = root.querySelector(".t-repl");
    var seq = 0, tm = null;
    function mode() { var v = "match"; Array.prototype.forEach.call(modes, function (x) { if (x.checked) v = x.value; }); return v; }
    function fl() { var f = ""; Array.prototype.forEach.call(flags, function (x) { if (x.checked) f += x.value; }); return f; }
    function render(r, job) {
      O.textContent = "";
      if (r.err) { O.appendChild(el("p", "t-err", "エラー: " + r.err)); return; }
      var list = r.list || [];
      O.appendChild(el("p", "t-sum", list.length ? ("マッチ " + list.length + " 件" + (list.length >= 1000 ? " (1000件で打ち切り)" : "") + (job.f.indexOf("g") < 0 ? " (g なしなので最初の1件だけ)" : "")) : "マッチしません"));
      var pre = el("pre", "subject"), last = 0;
      list.forEach(function (x) {
        pre.appendChild(showWs(job.s.slice(last, x.i)));
        var mk = el("mark", x.t === "" ? "empty" : null); mk.appendChild(showWs(x.t)); pre.appendChild(mk);
        last = x.i + x.t.length;
      });
      pre.appendChild(showWs(job.s.slice(last)));
      O.appendChild(pre);
      if (list.length) {
        var t = el("table", "small t-list"), hd = el("tr");
        ["#", "位置", "マッチ", "グループ"].forEach(function (h) { hd.appendChild(el("th", null, h)); });
        t.appendChild(hd);
        list.slice(0, 200).forEach(function (x, k) {
          var tr = el("tr");
          tr.appendChild(el("td", null, String(k + 1)));
          tr.appendChild(el("td", null, String(x.i)));
          var td = el("td"); td.appendChild(el("code", null, JSON.stringify(x.t))); tr.appendChild(td);
          var gs = x.g.map(function (v, j) { return "$" + (j + 1) + "=" + (v === null ? "undefined" : JSON.stringify(v)); });
          if (x.n) Object.keys(x.n).forEach(function (k2) { gs.push("<" + k2 + ">=" + (x.n[k2] === null ? "undefined" : JSON.stringify(x.n[k2]))); });
          tr.appendChild(el("td", null, gs.join("  ") || "—"));
          t.appendChild(tr);
        });
        var wrap = el("div", "tbl"); wrap.appendChild(t); O.appendChild(wrap);
      }
      if (r.sub != null) { O.appendChild(el("p", "t-l", "置換の結果")); var p1 = el("pre", "subject"); p1.appendChild(showWs(r.sub)); O.appendChild(p1); }
      if (r.split) { O.appendChild(el("p", "t-l", "分割の結果")); O.appendChild(el("pre", "subject", JSON.stringify(r.split))); }
    }
    function update() {
      clearTimeout(tm);
      tm = setTimeout(function () {
        var job = {p: P.value, f: fl(), s: S.value.slice(0, 5000), r: R.value, m: mode()};
        replRow.style.display = job.m === "sub" ? "" : "none";
        var my = ++seq;
        runRegex(job, function (r) { if (my === seq) render(r, job); });
      }, 150);
    }
    [P, S, R].forEach(function (x) { x.addEventListener("input", update); });
    Array.prototype.forEach.call(flags, function (x) { x.addEventListener("change", update); });
    Array.prototype.forEach.call(modes, function (x) { x.addEventListener("change", update); });
    Array.prototype.forEach.call(document.querySelectorAll("button.try"), function (b) {
      b.addEventListener("click", function () {
        P.value = b.getAttribute("data-p"); S.value = b.getAttribute("data-s"); R.value = b.getAttribute("data-r");
        var f = b.getAttribute("data-f"), m = b.getAttribute("data-m");
        Array.prototype.forEach.call(flags, function (x) { x.checked = f.indexOf(x.value) >= 0; });
        Array.prototype.forEach.call(modes, function (x) { x.checked = x.value === m; });
        update();
        root.scrollIntoView({behavior: "smooth", block: "start"});
      });
    });
    update();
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
    var tr = document.getElementById("tester");
    if (tr) tester(tr);
  });
})();
