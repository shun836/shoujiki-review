/* 採点・復習 (間隔反復)・コピー・索引の絞り込み・計算ツールの差し込み口 */
(function () {
  "use strict";
  var BASE = document.body.dataset.base, KEY = "k-review:" + BASE, DAY = 86400000, INT = [1, 3, 7];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }
  function list(q, d) { return [].slice.call((d || document).querySelectorAll(q)); }
  function record(id, ok, url) {
    var st = load(), e = st[id], now = Date.now();
    if (!ok) st[id] = { box: 0, due: now, url: url };
    else if (e && e.due <= now) {
      if (e.box >= INT.length) delete st[id];
      else { e.due = now + INT[e.box] * DAY; e.box += 1; }
    }
    save(st);
  }
  function wire(d, url) {
    var bs = list("button", d), exp = d.querySelector(".k-exp");
    bs.forEach(function (b) {
      b.addEventListener("click", function () {
        if (!exp.hidden) return;
        var good = d.querySelector("[data-ok]"), ok = b === good;
        good.className = "ok";
        if (!ok) b.className = "ng";
        exp.insertBefore(el("b", "", ok ? "⭕ 正解。" : "❌ 正解は「" + good.textContent + "」。"), exp.firstChild);
        exp.hidden = false;
        record(d.dataset.id, ok, url);
        score();
      });
    });
  }
  var qs = list("main > .k-quiz"), sc;
  function score() {
    var done = qs.filter(function (d) { return !d.querySelector(".k-exp").hidden; });
    if (!qs.length || done.length < qs.length) return;
    if (!sc) { sc = el("p", "k-point"); sc.setAttribute("role", "status"); qs[qs.length - 1].after(sc); }
    sc.textContent = qs.length + "問中 " + done.filter(function (d) { return !d.querySelector(".ng"); }).length + "問 正解でした。";
  }
  qs.forEach(function (d) { wire(d, location.pathname); });

  // 復習: いま公開されているページから問題を読むので、あとで直した内容が必ず出る
  var rv = document.getElementById("review");
  if (rv) {
    var st = load(), pages = {};
    Object.keys(st).forEach(function (id) {
      var u = String(st[id].url || "");
      if (st[id].due <= Date.now() && u.indexOf(BASE) === 0) (pages[u] = pages[u] || []).push(id);
    });
    var failed = 0;
    Promise.all(Object.keys(pages).map(function (u) {
      return fetch(u).then(function (r) { if (!r.ok) throw r.status; return r.text(); }).then(function (t) {
        var doc = new DOMParser().parseFromString(t, "text/html"), h = doc.querySelector("h1");
        return list(".k-quiz", doc).filter(function (d) { return pages[u].indexOf(d.dataset.id) >= 0; })
          .map(function (d) { return [d, u, h ? h.textContent.trim() : ""]; });
      }).catch(function () { failed++; return []; });
    })).then(function (all) {
      rv.textContent = "";
      var n = 0;
      all.forEach(function (l) { l.forEach(function (x) {
        var d = document.importNode(x[0], true), a = el("a", "", "もとのページを読む");
        rv.appendChild(d); wire(d, x[1]); n++;
        if (x[2]) d.insertBefore(el("p", "hint", x[2]), d.firstChild);
        a.href = x[1]; d.appendChild(el("p", "hint")).appendChild(a);
      }); });
      if (!n) rv.textContent = failed ? "問題を読み込めませんでした。通信を確かめて開き直してください。" : "いま復習する問題はありません。";
    });
  }

  function fallback(text) {
    var t = el("textarea"), ok = false; t.value = text; document.body.appendChild(t); t.select();
    try { ok = document.execCommand("copy"); } catch (e) {}
    t.remove(); return ok;
  }
  list("button.copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.closest(".ex").querySelector(".ex-t").textContent;
      function done(ok) { b.textContent = ok ? "コピーしました" : "長押しでコピーしてください"; setTimeout(function () { b.textContent = "コピー"; }, 2000); }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback(text)); });
      else done(fallback(text));
    });
  });

  var fi = document.getElementById("filter");
  if (fi) {
    var rows = list("#filter-t tr").slice(1), fn = document.getElementById("filter-n");
    fi.addEventListener("input", function () {
      var ws = fi.value.trim().split(/\s+/), n = 0;
      rows.forEach(function (r) { var ok = ws.every(function (w) { return r.textContent.indexOf(w) >= 0; }); r.hidden = !ok; if (ok) n++; });
      fn.textContent = n + "件";
    });
  }

  /* 計算ツール。サイトの assets/tools.js の書き方は README.md。コンソールで KTOOL.test() を実行すると tests を確かめる */
  var defs = {};
  function facts(name) { var d = document.querySelector('.k-tool[data-tool="' + name + '"]'); return d ? JSON.parse(d.dataset.facts || "{}") : {}; }
  window.KTOOL = function (name, def) {
    defs[name] = def;
    list('.k-tool[data-tool="' + name + '"]').forEach(function (box) {
      box.textContent = "";
      var inp = {}, out = el("div", "out"), f = facts(name);
      out.setAttribute("aria-live", "polite");
      def.fields.forEach(function (d) {
        var l = el("label", "", d.label), i = el(d.type === "select" ? "select" : "input", "k-in");
        if (d.type === "select") d.options.forEach(function (o) { var x = el("option", "", o[1]); x.value = o[0]; i.appendChild(x); });
        else { i.type = d.type || "number"; if (i.type === "number") i.inputMode = "decimal"; }
        if (d.value != null) i.value = d.value;
        l.appendChild(i); box.appendChild(l); inp[d.id] = i; i.addEventListener("input", go);
      });
      box.appendChild(out);
      function go() {
        var v = {}, r;
        Object.keys(inp).forEach(function (k) { v[k] = inp[k].type === "number" ? (inp[k].value === "" ? NaN : Number(inp[k].value)) : inp[k].value; });
        try { r = def.run(v, f); } catch (e) { r = "入力を確かめてください。"; }
        out.textContent = "";
        if (Array.isArray(r)) { var t = el("table"); r.forEach(function (x) { var tr = el("tr"); tr.appendChild(el("th", "", x[0])); tr.appendChild(el("td", "", x[1])); t.appendChild(tr); }); out.appendChild(t); }
        else out.textContent = r;
      }
      go();
    });
  };
  window.KTOOL.test = function () {
    var ng = [], n = 0;
    Object.keys(defs).forEach(function (k) { (defs[k].tests || []).forEach(function (t) {
      n++;
      var r = defs[k].run(t[0], facts(k)); r = Array.isArray(r) ? r.map(function (x) { return x.join(" "); }).join("\n") : String(r);
      if (r.indexOf(t[1]) < 0) ng.push([k, t, r]);
    }); });
    return { tests: n, ng: ng };
  };
})();
