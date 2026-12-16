/* 空き家補助金まとめ: 補助額の目安計算 */
(function () {
  "use strict";
  // 補助額 = min(工事費 × 補助率, 上限)。対象経費の下限未満は0。千円未満切り捨ての制度は切り捨て。
  function calc(cost, num, den, cap, min, floor1000) {
    if (!(cost > 0)) return 0;
    if (min && cost < min) return 0;
    var v = Math.floor(cost * num / den);
    if (floor1000) v = Math.floor(v / 1000) * 1000;
    return Math.min(v, cap);
  }
  window.akiyaCalc = calc;
  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }
  document.addEventListener("DOMContentLoaded", function () {
    var box = document.getElementById("calc");
    if (!box) return;
    var sel = box.querySelector("select"), inp = box.querySelector("input"),
        out = box.querySelector(".out"), fm = box.querySelector(".formula");
    function upd() {
      var o = sel.options[sel.selectedIndex];
      var num = parseInt(o.getAttribute("data-num"), 10), den = parseInt(o.getAttribute("data-den"), 10), cap = parseInt(o.getAttribute("data-cap"), 10),
          min = parseInt(o.getAttribute("data-min") || "0", 10), fl = o.getAttribute("data-floor") === "1";
      var cost = parseInt(String(inp.value).replace(/[^0-9]/g, ""), 10) || 0;
      var v = calc(cost, num, den, cap, min, fl);
      out.textContent = "補助額の目安: " + yen(v);
      var t = "計算: 対象経費 " + yen(cost) + " × " + o.getAttribute("data-rate-label") + " (上限 " + yen(cap) + ")";
      if (min) t += "。対象経費 " + yen(min) + " 以上が条件";
      if (fl) t += "。千円未満切り捨て";
      if (min && cost > 0 && cost < min) t += " → 下限に届かないため0円";
      fm.textContent = t + "。加算・対象外経費は含みません。";
    }
    sel.addEventListener("change", upd); inp.addEventListener("input", upd); upd();
  });
})();
