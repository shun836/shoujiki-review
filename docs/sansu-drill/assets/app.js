/* 小学生の算数ドリル: 入力式ドリルの採点・自動出題・復習 (localStorage)・進捗表示
   出題と採点の規則は gen.js (SANSU) にある。 */
(function () {
  "use strict";
  var KEY = "sansu.review.v1";   // { qid: {l, t, box, due, miss, s?} }  s = 自動出題の問題そのもの
  var DONE = "sansu.done.v1";    // { lessonId: {c, n, at} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(q, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { l: q.lesson, t: q.lessonTitle, box: 0, due: now, miss: (e ? e.miss : 0) + 1 };
      if (q.auto) st[q.id].s = { q: q.q, f: q.f, e: q.e, svg: q.svg };
    } else if (e) {
      if (e.due > now) return;
      if (e.box >= INTERVALS.length - 1) delete st[q.id];
      else { e.due = now + INTERVALS[e.box] * DAY; e.box += 1; }
    }
    save(KEY, st);
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  // [3/4] や [1 2/3] を縦の分数にする
  function rich(s) {
    return esc(s).replace(/\[(?:(\d+) )?(\d+)\/(\d+)\]/g, function (_, w, n, d) {
      return (w ? '<span class="fw">' + w + "</span>" : "") +
        '<span class="fr"><span class="fn">' + n + '</span><span class="fd">' + d + "</span></span>";
    });
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function input(mode, ph, label) {
    var i = el("input", "in");
    i.type = "text"; i.setAttribute("inputmode", mode); i.setAttribute("autocomplete", "off");
    i.setAttribute("aria-label", label);
    if (ph) i.placeholder = ph;
    return i;
  }
  function ansText(f) {
    var a = f[2];
    if (f[1] === "frac" || f[1] === "fracx") a = a.indexOf("/") >= 0 ? rich("[" + a + "]") : esc(a);
    else a = esc(a);
    return (f[0] ? rich(f[0]) + " " : "") + a + esc(f[3] || "");
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); }

  // 1問を描く。onDone(ok) は採点が確定したときだけ呼ぶ
  function renderQ(q, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    var qt = el("div", "qt"); qt.innerHTML = rich(q.q); box.appendChild(qt);
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "単元: " + q.lessonTitle));
    if (q.svg) { var fig = el("div", "qfig"); fig.innerHTML = q.svg; box.appendChild(fig); }
    var row = el("div", "fields"), getters = [], inputs = [];
    q.f.forEach(function (f, k) {
      var wrap = el("label", "field");
      if (f[0]) { var lb = el("span", "flabel"); lb.innerHTML = rich(f[0]); wrap.appendChild(lb); }
      var name = (f[0] || "答え") + (f[3] ? " (" + f[3] + ")" : "");
      if (f[1] === "frac" || f[1] === "fracx") {
        var fin = el("span", "fin"), w = null;
        if (f[1] === "frac") { w = input("numeric", "", name + " 整数部分 (帯分数のとき)"); w.className += " w"; fin.appendChild(w); }
        var st = el("span", "stack"), n = input("numeric", "", name + " 分子"), d = input("numeric", "", name + " 分母");
        st.appendChild(n); st.appendChild(el("span", "bar")); st.appendChild(d); fin.appendChild(st);
        wrap.appendChild(fin);
        [w, n, d].forEach(function (x) { if (x) inputs.push(x); });
        getters.push(function () {
          var wv = w ? w.value.trim() : "", nv = n.value.trim(), dv = d.value.trim();
          if (nv || dv) return (wv ? wv + " " : "") + nv + "/" + dv;
          return wv;
        });
      } else {
        var i = input(f[1] === "dec" ? "decimal" : "numeric", "", name);
        wrap.appendChild(i); inputs.push(i);
        getters.push(function () { return i.value; });
      }
      if (f[3]) wrap.appendChild(el("span", "suffix", f[3]));
      row.appendChild(wrap);
    });
    box.appendChild(row);
    var btn = el("button", "btn small", "答え合わせ"); btn.type = "button";
    box.appendChild(btn);
    var fb = el("div", "fb"); fb.setAttribute("aria-live", "polite");
    box.appendChild(fb);
    var answered = false;
    function check() {
      if (answered) return;
      var res = q.f.map(function (f, k) { return window.SANSU.check(f[1], getters[k](), f[2]); });
      if (res.indexOf("blank") >= 0) { fb.className = "fb warn"; fb.textContent = "答えを入れてから「答え合わせ」をおしてください。"; return; }
      if (res.indexOf("format") >= 0) {
        fb.className = "fb warn";
        fb.textContent = "書き方を確かめてください (数字だけ。分数は分子と分母の両方)。";
        return;
      }
      answered = true;
      var ok = res.every(function (r) { return r === "ok"; });
      inputs.forEach(function (x) { x.disabled = true; });
      btn.disabled = true;
      box.className = "q " + (ok ? "is-ok" : "is-ng");
      record(q, ok);
      var html = ok ? "<strong>正解！</strong> " :
        "<strong>ざんねん。</strong>" + (res.indexOf("reduce") >= 0 ? "約分できます。" : "") +
        "正解は " + q.f.map(ansText).join("、") + "。 ";
      fb.className = "fb " + (ok ? "ok" : "ng");
      fb.innerHTML = html + rich(q.e || "");
      onDone(ok);
    }
    btn.addEventListener("click", check);
    inputs.forEach(function (x) {
      x.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); check(); } });
    });
    return box;
  }

  function lessonPage(data) {
    var root = document.getElementById("drills");
    var score = el("div", "score"), c = 0, n = 0, total = data.drills.length;
    function upd() {
      score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + total + " 問)";
      if (n === total) {
        score.textContent += " — まちがえた問題は復習ページに入りました";
        var d = load(DONE); d[data.lesson] = { c: c, n: total, at: Date.now() }; save(DONE, d);
      }
    }
    data.drills.forEach(function (q) {
      q.lesson = data.lesson; q.lessonTitle = data.title;
      root.appendChild(renderQ(q, function (ok) { n++; if (ok) c++; upd(); }, false));
    });
    upd(); root.appendChild(score);
  }

  function autoBlocks(data) {
    var root = document.getElementById("auto");
    data.blocks.forEach(function (blk, bi) {
      var sec = el("section", "auto-blk");
      sec.appendChild(el("h3", null, blk.title));
      var opts = el("div", "auto-opts"), list = el("div", "drills"), score = el("div", "score small");
      var cur = 0, c = 0, n = 0, qs = [];
      function gen() {
        var seed = Math.floor(Math.random() * 2147483646) + 1;
        var spec = blk.options[cur].spec;
        qs = window.SANSU.genSet(spec, seed, blk.n || 5);
        list.innerHTML = ""; c = 0; n = 0;
        qs.forEach(function (g) {
          var key = g.q + "|" + g.svg + "|" + g.f.map(function (f) { return f[2]; }).join("|");
          var q = { id: "a-" + spec.g + "-" + hash(key), q: g.q, f: g.f, e: g.e, svg: g.svg, auto: true,
            lesson: data.lesson, lessonTitle: data.title };
          list.appendChild(renderQ(q, function (ok) { n++; if (ok) c++; upd(); }, false));
        });
        upd();
      }
      function upd() {
        score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + qs.length + " 問)" + (n === qs.length ? " — 「新しい問題」で次へ" : "");
      }
      if (blk.options.length > 1) {
        blk.options.forEach(function (o, k) {
          var b = el("button", "opt", o.label); b.type = "button";
          b.setAttribute("aria-pressed", k === cur ? "true" : "false");
          b.addEventListener("click", function () {
            cur = k;
            Array.prototype.forEach.call(opts.children, function (x, j) { x.setAttribute("aria-pressed", j === k ? "true" : "false"); });
            gen();
          });
          opts.appendChild(b);
        });
        sec.appendChild(opts);
      }
      var again = el("button", "btn small ghost", "新しい問題を出す"); again.type = "button";
      again.addEventListener("click", gen);
      sec.appendChild(list); sec.appendChild(score); sec.appendChild(again);
      root.appendChild(sec);
      gen();
    });
  }

  function reviewPage(all) {
    var root = document.getElementById("drills"), status = document.getElementById("review-status");
    var st = load(KEY), now = Date.now(), due = [], later = 0;
    Object.keys(st).forEach(function (id) {
      if (!all[id] && !st[id].s) { delete st[id]; return; }
      if (st[id].due <= now) due.push(id); else later++;
    });
    save(KEY, st);
    due.sort(function (a, b) { return st[a].due - st[b].due; });
    if (!due.length) {
      status.textContent = later ? "今日復習する問題はありません。予約中: " + later + " 問。" :
        "復習リストは空です。ドリルでまちがえた問題がここに入ります。";
      return;
    }
    var c = 0, n = 0;
    status.textContent = "今日の復習: " + due.length + " 問 (予約中 " + later + " 問)";
    due.forEach(function (id) {
      var e = st[id], base = all[id] || e.s;
      var q = { id: id, q: base.q, f: base.f, e: base.e, svg: base.svg || "", auto: !all[id],
        lesson: e.l, lessonTitle: (all[id] && all[id].lessonTitle) || e.t };
      root.appendChild(renderQ(q, function (ok) {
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
    var ad = document.getElementById("auto-data");
    if (ad) autoBlocks(JSON.parse(ad.textContent));
    var rd = document.getElementById("review-data");
    if (rd) reviewPage(JSON.parse(rd.textContent));
    var reset = document.getElementById("review-reset");
    if (reset) reset.addEventListener("click", function () {
      if (window.confirm("復習リストを空にしますか？")) { localStorage.removeItem(KEY); location.reload(); }
    });
    markDone();
  });
})();
