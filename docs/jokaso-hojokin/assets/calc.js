/* 浄化槽の補助金ガイド: 補助額の計算ツール。規則は lib.py の calc() と同じ。 */
(function () {
  "use strict";
  var box = document.getElementById("calc");
  var src = document.getElementById("calc-data");
  if (!box || !src) return;
  var D = JSON.parse(src.textContent);
  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function amountOf(a, ninso, fromKey) {
    if (a.amount_by_from) return fromKey && a.amount_by_from[fromKey] != null ? a.amount_by_from[fromKey] : null;
    if (a.amount != null && typeof a.amount === "object") return a.amount[ninso] != null ? a.amount[ninso] : null;
    return a.amount != null ? a.amount : null;
  }
  function calc(cat, ninso, fromKey) {
    var items = [];
    if (cat.base) {
      if (cat.base[ninso] == null) return null;
      items.push({ label: "本体の補助額", amount: cat.base[ninso], kind: "表の額" });
    }
    if (cat.from && cat.from.length && !fromKey) fromKey = cat.from[0].key;
    (cat.adders || []).forEach(function (a) {
      var v = amountOf(a, ninso, fromKey);
      if (v != null) items.push({ label: a.label, amount: v, kind: a.kind || "" });
    });
    var total = 0, capped = false;
    items.forEach(function (i) { total += i.amount; if (i.kind === "上限") capped = true; });
    return { items: items, total: total, capped: capped };
  }
  window.jokasoCalc = calc;

  var cats = D.categories || [];
  var form = el("div", { "class": "calc-form" });
  var selCat = null, selFrom = null;
  if (cats.length) {
    var l1 = el("label", { "for": "c-cat" }, "区分 (転換の有無など)");
    selCat = el("select", { id: "c-cat" });
    cats.forEach(function (c, i) { selCat.appendChild(el("option", { value: String(i) }, c.label)); });
    form.appendChild(l1); form.appendChild(selCat);
  }
  var l2 = el("label", { "for": "c-ninso" }, "人槽");
  var selN = el("select", { id: "c-ninso" });
  D.ninso.forEach(function (n) { selN.appendChild(el("option", { value: n }, n === "5" ? "5人槽" : n === "7" ? "7人槽 (6〜7人槽)" : "10人槽 (8〜10人槽)")); });
  form.appendChild(l2); form.appendChild(selN);
  var fromWrap = el("div", { "class": "c-from" });
  form.appendChild(fromWrap);
  var out = el("div", { "class": "calc-out", "aria-live": "polite" });
  box.appendChild(form); box.appendChild(out);

  function refreshFrom() {
    fromWrap.innerHTML = ""; selFrom = null;
    var c = selCat ? cats[+selCat.value] : null;
    if (c && c.from && c.from.length) {
      fromWrap.appendChild(el("label", { "for": "c-from" }, "転換前の設備・撤去の方法"));
      selFrom = el("select", { id: "c-from" });
      c.from.forEach(function (f) { selFrom.appendChild(el("option", { value: f.key }, f.label)); });
      selFrom.addEventListener("change", render);
      fromWrap.appendChild(selFrom);
    }
  }
  function render() {
    out.innerHTML = "";
    var n = selN.value;
    if (selCat) {
      var c = cats[+selCat.value];
      var r = calc(c, n, selFrom ? selFrom.value : null);
      if (!r) {
        out.appendChild(el("p", { "class": "c-na" }, "この区分の" + n + "人槽の金額は公式ページに載っていません。"));
      } else {
        var ul = el("ul", { "class": "c-items" });
        r.items.forEach(function (i) {
          var t = i.label + ": " + yen(i.amount) + (i.kind === "上限" ? " (上限)" : i.kind === "記載なし" ? " (上限か定額かの記載なし)" : "");
          ul.appendChild(el("li", null, t));
        });
        out.appendChild(ul);
        var tot = el("p", { "class": "c-total" });
        tot.appendChild(document.createTextNode(r.capped ? "合計 (最大) " : "合計 "));
        tot.appendChild(el("strong", { "data-total": String(r.total) }, yen(r.total)));
        out.appendChild(tot);
        if (r.capped) out.appendChild(el("p", { "class": "c-note" }, "「上限」の項目は実際の工事費がそれより少なければ、その額までになります。"));
      }
    }
    if (D.municipal && D.municipal.charges[n] != null) {
      out.appendChild(el("p", { "class": "c-muni" }, D.municipal.label + ": " + yen(D.municipal.charges[n])));
    }
  }
  if (selCat) selCat.addEventListener("change", function () { refreshFrom(); render(); });
  selN.addEventListener("change", render);
  refreshFrom(); render();
})();
