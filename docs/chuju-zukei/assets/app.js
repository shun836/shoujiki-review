/* 図形ドリル: 採点と復習 (localStorage)。復習は 1,3,7,14日後 */
(function () {
  "use strict";
  var KEY = "chuju.zukei.review.v1", DAY = 86400000, IV = [1, 3, 7, 14];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function record(id, ok) {
    var s = load(), e = s[id], now = Date.now();
    if (!ok) s[id] = { box: 0, due: now };
    else if (e && e.due <= now) {
      if (e.box >= IV.length) delete s[id];
      else { e.due = now + IV[e.box] * DAY; e.box += 1; }
    }
    save(s);
  }
  // 全角の数字・小数点を半角にし、単位や空白を外して数にする
  function num(v) {
    v = String(v).replace(/[０-９．]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
      .replace(/[\s,、]/g, "").replace(/(cm²|cm³|m²|cm|度|°|秒後|分後|角形|m|秒|分)$/, "");
    return /^\d+(\.\d+)?$/.test(v) ? parseFloat(v) : null;
  }
  function wire(box) {
    var res = box.querySelector(".res"), exp = box.querySelector(".k-exp"), a = box.getAttribute("data-a"), done = false;
    function show(ok, btn) {
      res.textContent = ok ? "正解" : "不正解。正しい答え: " + a;
      res.style.color = ok ? "var(--ok)" : "var(--ng)";
      if (btn) btn.className = "ch " + (ok ? "ok" : "ng");
      exp.hidden = false;
      if (!done) { record(box.getAttribute("data-id"), ok); done = true; }
    }
    Array.prototype.forEach.call(box.querySelectorAll("button.ch"), function (b) {
      b.addEventListener("click", function () { show(b.textContent === a, b); });
    });
    var go = box.querySelector("button.go"), inp = box.querySelector("input");
    if (go) {
      var check = function () {
        var n = num(inp.value);
        if (n === null) { res.textContent = "数字で入力してください"; res.style.color = "var(--ng)"; return; }
        show(Math.abs(n - parseFloat(a)) < 1e-9);
      };
      go.addEventListener("click", check);
      inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") check(); });
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll(".k-quiz"), wire);

  var root = document.getElementById("review");
  if (!root) return;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  fetch("/chuju-zukei/assets/q.json").then(function (r) { return r.json(); }).then(function (all) {
    var s = load(), now = Date.now();
    var ids = Object.keys(s).filter(function (k) { return all[k]; });
    var due = ids.filter(function (k) { return s[k].due <= now; });
    root.textContent = "";
    root.appendChild(el("p", "", "今日の復習 " + due.length + "問 (登録 " + ids.length + "問)"));
    due.forEach(function (id, i) {
      var d = all[id], box = el("div", "k-quiz");
      box.setAttribute("data-id", id); box.setAttribute("data-a", d.a);
      box.appendChild(el("div", "k-q", "問" + (i + 1) + "　" + d.q));
      if (d.svg) { var f = el("div", "k-fig"); f.innerHTML = d.svg; box.appendChild(f); }
      var row = el("div", "qrow");
      if (d.c) d.c.forEach(function (c) { var b = el("button", "ch", c); b.type = "button"; row.appendChild(b); });
      else {
        var inp = el("input"); inp.type = "text"; inp.setAttribute("inputmode", "decimal"); inp.setAttribute("aria-label", "答え");
        row.appendChild(inp); row.appendChild(document.createTextNode(d.u + " "));
        var go = el("button", "go", "答え合わせ"); go.type = "button"; row.appendChild(go);
      }
      row.appendChild(el("span", "res")); box.appendChild(row);
      var ex = el("div", "k-exp", d.e); ex.hidden = true; box.appendChild(ex);
      var a = el("a", "", d.pt + " のページへ"); a.href = "/chuju-zukei/" + d.page + "/"; box.appendChild(a);
      root.appendChild(box); wire(box);
    });
  }).catch(function () { root.textContent = "読み込めませんでした。"; });
})();
