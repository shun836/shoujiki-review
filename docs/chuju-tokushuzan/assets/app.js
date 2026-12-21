(function () {
  "use strict";
  var KEY = "chuju-tokushuzan-review", DAY = 86400000, GAP = [1, 3, 7, 14];
  var box = document.getElementById("quiz"), dataEl = document.getElementById("qdata");
  if (!box || !dataEl) return;
  var data = JSON.parse(dataEl.textContent);
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  // "40/7" "5と5/7" "5 5/7" "8.5" を [分子, 分母] にする
  function parse(raw) {
    var s = String(raw).normalize("NFKC").trim().replace(/,/g, "").replace(/\s*と\s*|\s+/g, " ").replace(/\s*\/\s*/g, "/"), m;
    if ((m = s.match(/^(\d+) (\d+)\/(\d+)$/))) return +m[3] ? [+m[1] * +m[3] + +m[2], +m[3]] : null;
    if ((m = s.match(/^(\d+)\/(\d+)$/))) return +m[2] ? [+m[1], +m[2]] : null;
    if ((m = s.match(/^(\d+)(?:\.(\d+))?$/))) { var d = Math.pow(10, (m[2] || "").length); return [+m[1] * d + +(m[2] || 0), d]; }
    return null;
  }
  function record(id, ok) {
    var s = load(), r = s[id];
    if (!ok) s[id] = { step: 0, due: Date.now() + GAP[0] * DAY };
    else if (r) {
      if (data.mode !== "review" && Date.now() < r.due) return;
      r.step += 1;
      if (r.step >= GAP.length) delete s[id]; else r.due = Date.now() + GAP[r.step] * DAY;
    }
    save(s);
  }
  function card(q, n) {
    var c = el("div", "k-quiz"); c.id = q.id;
    var h = el("div", "k-q"); h.appendChild(el("span", "lv", data.mode === "review" ? q.t : q.lv));
    h.appendChild(document.createTextNode("問" + n + "　" + q.q)); c.appendChild(h);
    var res = el("div", "res"), exp = el("div", "k-exp");
    res.setAttribute("aria-live", "polite"); exp.hidden = true;
    function show(ok) {
      res.textContent = ok ? "⭕ 正解" : "✖ ちがいます";
      exp.textContent = "正解は「" + q.a + q.u + "」。" + q.why; exp.hidden = false;
      record(q.id, ok);
    }
    if (q.c) {
      q.c.forEach(function (t) {
        var b = el("button", "", t); b.type = "button";
        b.onclick = function () {
          if (!exp.hidden) return;
          var ok = t === q.a;
          Array.prototype.forEach.call(c.querySelectorAll("button"), function (x) { if (x.textContent === q.a) x.className = "ok"; });
          if (!ok) b.className = "ng";
          show(ok);
        };
        c.appendChild(b);
      });
    } else {
      var f = el("form"), i = el("input"), b = el("button", "k-btn", "答え合わせ");
      i.setAttribute("aria-label", "問" + n + "の答え"); i.autocomplete = "off"; b.type = "submit";
      f.appendChild(i); f.appendChild(document.createTextNode(q.u + " ")); f.appendChild(b);
      f.onsubmit = function (ev) {
        ev.preventDefault();
        var v = parse(i.value), a = parse(q.a);
        if (!v) { res.textContent = "数字で入れてください (例: 12、8.5、40/7)"; return; }
        show(v[0] * a[1] === a[0] * v[1]);
      };
      c.appendChild(f);
    }
    c.appendChild(res); c.appendChild(exp);
    return c;
  }
  var list = data.qs;
  if (data.mode === "review") {
    var s = load(), now = Date.now();
    var all = list.filter(function (q) { return s[q.id]; });
    list = all.filter(function (q) { return s[q.id].due <= now; });
    var later = all.length - list.length;
    document.getElementById("status").textContent = "今日の復習: " + list.length + "問" + (later ? " / 次の日以降: " + later + "問" : "");
    if (!all.length) box.appendChild(el("p", "", "まちがえた問題はまだありません。"));
    document.getElementById("reset").onclick = function () {
      if (window.confirm("復習の記録をすべて消しますか？")) { save({}); location.reload(); }
    };
  }
  box.textContent = data.mode === "review" && !list.length ? box.textContent : "";
  list.forEach(function (q, i) { box.appendChild(card(q, i + 1)); });
})();
