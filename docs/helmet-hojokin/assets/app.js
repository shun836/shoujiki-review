/* 自転車ヘルメット購入補助ガイド: 補助額の計算 (1個あたり = 購入額×率 を端数切り捨て、上限まで。合計 = 1個あたり × 人数) */
(function () {
  "use strict";
  function calcOne(price, rate, cap, unit) {
    if (!(price > 0)) return 0;
    var v = Math.floor(price * rate / unit + 1e-9) * unit;
    return cap ? Math.min(v, cap) : v;
  }
  function fmt(n) { return n.toLocaleString("ja-JP") + "円"; }
  window.helmetCalc = calcOne;
  var boxes = document.querySelectorAll(".calc");
  Array.prototype.forEach.call(boxes, function (box) {
    var rate = parseFloat(box.getAttribute("data-rate"));
    var baseCap = parseInt(box.getAttribute("data-cap"), 10);
    var unit = parseInt(box.getAttribute("data-unit"), 10) || 1;
    var price = box.querySelector(".c-price"), n = box.querySelector(".c-n");
    var vsel = box.querySelector(".c-var"), out = box.querySelector(".c-out");
    function update() {
      var cap = vsel ? parseInt(vsel.value, 10) : baseCap;
      var r = vsel ? parseFloat(vsel.options[vsel.selectedIndex].getAttribute("data-rate")) || rate : rate;
      var p = Math.floor(Number(price.value));
      var k = Math.max(0, Math.floor(Number(n.value)));
      if (!(p > 0) || !(k > 0)) { out.textContent = "購入額と人数を入れてください。"; return; }
      var one = calcOne(p, r, cap, unit);
      out.innerHTML = "";
      var s = document.createElement("strong");
      s.textContent = "補助額の合計: " + fmt(one * k);
      out.appendChild(s);
      out.appendChild(document.createTextNode(" (1個あたり " + fmt(one) + " × " + k + "人。自己負担は合計 " + fmt((p - one) * k) + ")"));
    }
    [price, n, vsel].forEach(function (e) { if (e) { e.addEventListener("input", update); e.addEventListener("change", update); } });
    update();
  });
})();
