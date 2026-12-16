/* 市町村の移住支援ガイド: 支援金の目安計算 */
(function () {
  "use strict";
  function calcOne(c, n, k) {
    if (n < 1) return 0;
    if (n === 1 && !c.base_single) return 0;
    var base = n === 1 ? (c.base_single || 0) : (c.base_household || 0);
    var total = base + (c.per_extra_member || 0) * (n - 1);
    var kk = n > 1 ? Math.min(k, n - 1) : 0;
    if (c.max_children !== null && c.max_children !== undefined) kk = Math.min(kk, c.max_children);
    total += (c.per_child || 0) * kk;
    if (c.cap !== null && c.cap !== undefined) total = Math.min(total, c.cap);
    return total;
  }
  function calcTotal(calc, n, k, opts) {
    var s = 0;
    calc.forEach(function (c, i) {
      if (c.optional && opts.indexOf(i) < 0) return;
      s += calcOne(c, n, k);
    });
    return s;
  }
  window.IJU_CALC = { calcOne: calcOne, calcTotal: calcTotal };
  function yen(v) {
    if (v % 10000 === 0) return (v / 10000).toLocaleString("ja-JP") + "万円";
    return v.toLocaleString("ja-JP") + "円";
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function intOf(inp, min, max) {
    var v = parseInt(inp.value, 10);
    if (isNaN(v)) v = min;
    return Math.max(min, Math.min(max, v));
  }
  document.querySelectorAll("[data-calc]").forEach(function (box) {
    var data = JSON.parse(box.querySelector(".calc-data").textContent);
    var nIn = box.querySelector("[data-n]"), kIn = box.querySelector("[data-k]"), out = box.querySelector("[data-out]");
    function render() {
      var n = intOf(nIn, 1, 12), k = intOf(kIn, 0, 10);
      var opts = [];
      box.querySelectorAll("[data-opt]").forEach(function (cb) { if (cb.checked) opts.push(parseInt(cb.getAttribute("data-opt"), 10)); });
      out.innerHTML = "";
      var total = calcTotal(data.calc, n, k, opts);
      var p = el("p");
      p.appendChild(document.createTextNode("目安の合計 "));
      p.appendChild(el("span", "total", yen(total)));
      out.appendChild(p);
      if (k > n - 1) out.appendChild(el("p", "hint", "子どもの数は世帯の人数より少なくしてください (本人を除いた人数までで計算しています)。"));
      var ul = el("ul");
      data.calc.forEach(function (c, i) {
        if (c.optional && opts.indexOf(i) < 0) return;
        var v = calcOne(c, n, k);
        var li = el("li", null, c.label + ": " + yen(v) + (v === 0 && n === 1 && !c.base_single ? " (単身は対象外)" : ""));
        ul.appendChild(li);
      });
      out.appendChild(ul);
    }
    [nIn, kIn].forEach(function (i) { i.addEventListener("input", render); });
    box.querySelectorAll("[data-opt]").forEach(function (cb) { cb.addEventListener("change", render); });
    render();
  });
})();
