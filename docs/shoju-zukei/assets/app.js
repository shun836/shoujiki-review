/* 「できた / もういちど」の記録と、間隔をあけた復習 */
(function () {
  "use strict";
  var BASE = document.body.dataset.base, KEY = "k-review:" + BASE, DAY = 86400000, INT = [1, 3, 7];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function list(q, d) { return [].slice.call((d || document).querySelectorAll(q)); }
  function record(id, ok, url) {
    var st = load(), e = st[id], now = Date.now();
    if (!ok) st[id] = { box: 0, due: now, url: url };
    else if (e && e.due <= now) {
      if (e.box >= INT.length) delete st[id];
      else { e.due = now + INT[e.box] * DAY; e.box += 1; }
    }
    return save(st);
  }
  function wire(q, url) {
    list("button[data-r]", q).forEach(function (b) {
      b.addEventListener("click", function () {
        var ok = b.dataset.r === "1", saved = record(q.dataset.id, ok, url);
        list("button[data-r]", q).forEach(function (x) { x.disabled = true; });
        b.classList.add(ok ? "ok" : "ng");
        q.querySelector(".s-done").textContent = !saved ? "この端末では記録できませんでした。" : ok ? "できました。" : "復習に入れました。";
      });
    });
  }
  list("main > .k-quiz").forEach(function (q) { wire(q, location.pathname); });
  list(".s-print").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });
  var rv = document.getElementById("review");
  if (!rv) return;
  var st = load(), pages = {};
  Object.keys(st).forEach(function (id) {
    var u = String(st[id].url || "");
    if (st[id].due <= Date.now() && u.indexOf(BASE) === 0) (pages[u] = pages[u] || []).push(id);
  });
  var failed = 0;
  Promise.all(Object.keys(pages).map(function (u) {
    return fetch(u).then(function (r) { if (!r.ok) throw r.status; return r.text(); }).then(function (t) {
      return list(".k-quiz", new DOMParser().parseFromString(t, "text/html")).filter(function (q) { return pages[u].indexOf(q.dataset.id) >= 0; }).map(function (q) { return [q, u]; });
    }).catch(function () { failed++; return []; });
  })).then(function (all) {
    rv.textContent = "";
    var n = 0;
    all.forEach(function (l) { l.forEach(function (x) {
      var q = document.importNode(x[0], true), p = document.createElement("p"), a = document.createElement("a");
      a.href = x[1]; a.textContent = "もとのページを読む"; p.className = "hint"; p.appendChild(a); q.appendChild(p);
      rv.appendChild(q); wire(q, x[1]); n++;
    }); });
    if (!n) rv.textContent = failed ? "問題を読み込めませんでした。通信を確かめて開き直してください。" : "いま復習する問題はありません。";
  });
})();
