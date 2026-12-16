/* 防犯カメラ・防犯機器の補助金ガイド: 補助額の計算ツールと一覧表の並べかえ */
(function () {
  "use strict";
  function fmt(n) { return n.toLocaleString("ja-JP") + "円"; }
  // 補助額 = floor(購入額 × num / den) を round 単位で切り捨て、上限 cap と比べて小さい方
  function subsidy(price, num, den, cap, round) {
    if (!(price > 0)) return 0;
    var amt = Math.floor(price * num / den);
    amt = Math.floor(amt / round) * round;
    if (cap !== null && amt > cap) amt = cap;
    return amt;
  }
  window.bouhanSubsidy = subsidy;
  Array.prototype.forEach.call(document.querySelectorAll(".calc"), function (box) {
    var sel = box.querySelector(".c-prog"), inp = box.querySelector(".c-price"), out = box.querySelector(".c-out");
    function update() {
      var o = sel.options[sel.selectedIndex];
      var price = parseInt(inp.value, 10);
      if (!(price > 0)) { out.textContent = "金額を入れると補助額の目安が出ます。"; return; }
      var cap = o.getAttribute("data-cap") === "" ? null : parseInt(o.getAttribute("data-cap"), 10);
      var a = subsidy(price, parseInt(o.getAttribute("data-num"), 10), parseInt(o.getAttribute("data-den"), 10), cap, parseInt(o.getAttribute("data-round"), 10));
      var self = price - a;
      out.textContent = "補助額の目安: " + fmt(a) + " (自己負担 " + fmt(self) + ")" + (cap !== null && a === cap ? " ※上限額です" : "");
    }
    sel.addEventListener("change", update);
    inp.addEventListener("input", update);
  });
  Array.prototype.forEach.call(document.querySelectorAll("table.sortable th[data-sort]"), function (th) {
    var desc = true;
    th.addEventListener("click", function () {
      var table = th.closest("table"), idx = Array.prototype.indexOf.call(th.parentNode.children, th);
      var tbody = table.tBodies[0], rows = Array.prototype.slice.call(tbody.rows);
      rows.sort(function (a, b) {
        var x = parseInt(a.cells[idx].getAttribute("data-v") || "0", 10), y = parseInt(b.cells[idx].getAttribute("data-v") || "0", 10);
        return desc ? y - x : x - y;
      });
      rows.forEach(function (r) { tbody.appendChild(r); });
      desc = !desc;
    });
  });
})();
