/* 市町村の耐震診断・改修補助ガイド: 補助額の目安を計算する (lib.py の calc と同じ式) */
(function () {
  "use strict";
  function num(v) { return v === "" || v == null ? null : Number(v); }

  function exactRate(r) {
    for (var d = 1; d <= 16; d++) { var n = Math.round(r * d); if (Math.abs(n / d - r) < 5e-4) return n / d; }
    return r;
  }
  function calc(p0, cost, len, h) {
    if (p0.fixed_yen != null) return p0.fixed_yen;
    var p = {}; for (var k in p0) p[k] = p0[k];
    if (p.rate != null) p.rate = exactRate(p.rate);
    var c = [];
    if (p.rate != null && cost != null) c.push(cost * p.rate);
    if (p.unit_yen_per_m != null && len != null) {
      var v = len * p.unit_yen_per_m;
      c.push(p.unit_times_rate && p.rate != null ? v * p.rate : v);
    }
    if (p.unit_yen_per_m2 != null && len != null && h != null) c.push(len * h * p.unit_yen_per_m2);
    if (p.rate == null && cost != null && p.unit_yen_per_m == null && p.unit_yen_per_m2 == null) c.push(cost);
    if (p.cap_yen != null) c.push(p.cap_yen);
    if (!c.length) return null;
    var r = Math.floor(Math.min.apply(null, c) + 1e-9);
    if (p.round_down_yen) r = Math.floor(r / p.round_down_yen) * p.round_down_yen;
    return r;
  }
  window.taishinCalc = calc;

  function yen(v) { return v.toLocaleString("ja-JP") + "円"; }

  function setup(box) {
    var progs = JSON.parse(box.querySelector("script[type='application/json']").textContent);
    var sel = box.querySelector("select"), cost = box.querySelector("[name=cost]"),
        len = box.querySelector("[name=len]"), h = box.querySelector("[name=h]"),
        out = box.querySelector(".calc-out"), note = box.querySelector(".calc-note");
    function current() { return progs[Number(sel.value)]; }
    function toggle() {
      var p = current();
      box.querySelector(".f-len").hidden = p.unit_yen_per_m == null && p.unit_yen_per_m2 == null;
      box.querySelector(".f-h").hidden = p.unit_yen_per_m2 == null;
      box.querySelector(".f-cost").hidden = p.fixed_yen != null;
      note.textContent = p.rule + (p.calc_note ? " ※" + p.calc_note : "");
      run();
    }
    function run() {
      var p = current();
      var cv = num(cost.value), lv = num(len.value), hv = num(h.value);
      var needLen = p.unit_yen_per_m != null || p.unit_yen_per_m2 != null;
      if (p.fixed_yen == null && cv == null) { out.textContent = "費用を入れると目安を表示します。"; return; }
      if (needLen && lv == null) { out.textContent = "塀の長さ (m) も入れてください。"; return; }
      if (p.unit_yen_per_m2 != null && hv == null) { out.textContent = "塀の高さ (m) も入れてください。"; return; }
      if ((cv != null && cv < 0) || (lv != null && lv < 0) || (hv != null && hv < 0)) { out.textContent = "0以上の数を入れてください。"; return; }
      var r = calc(p, cv, lv, hv);
      out.innerHTML = "";
      var strong = document.createElement("strong");
      strong.textContent = "補助額の目安: " + yen(r);
      out.appendChild(strong);
      if (cv != null && p.fixed_yen == null) {
        var s = document.createElement("span");
        s.textContent = " (自己負担の目安 " + yen(Math.max(0, cv - r)) + ")";
        out.appendChild(s);
      }
    }
    sel.addEventListener("change", toggle);
    [cost, len, h].forEach(function (i) { i.addEventListener("input", run); });
    toggle();
  }

  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.forEach.call(document.querySelectorAll(".calc"), setup);
  });
})();
