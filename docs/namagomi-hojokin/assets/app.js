/* 生ごみ処理機・コンポスト補助金ガイド: 補助額の目安の計算 (lib.py の calc_amount と同じ規則) */
(function () {
  "use strict";
  function calc(c, price) {
    if (c.type === "fixed") return c.amount;
    if (c.type !== "rate") return null;
    var r = c.round || 1, v;
    if (c.round_mode === "round") v = Math.floor(price * c.num / (c.den * r) + 0.5) * r;
    else v = Math.floor(price * c.num / (c.den * r)) * r;
    if (typeof c.cap === "number") v = Math.min(v, c.cap);
    return Math.max(v, 0);
  }
  window.hojoCalc = calc;
  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }
  var box = document.getElementById("calc");
  var dataEl = document.getElementById("calc-data");
  if (!box || !dataEl) return;
  var items = JSON.parse(dataEl.textContent);
  var sel = box.querySelector("select"), inp = box.querySelector("input"), out = box.querySelector(".out"), how = box.querySelector(".how");
  function update() {
    var it = items[+sel.value];
    var raw = (inp.value || "").replace(/[,，円\s]/g, "").replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0xFEE0); });
    var c = it.calc;
    how.textContent = it.rule;
    if (c.type === "fixed") { out.textContent = "補助額の目安: " + yen(c.amount) + " (定額)"; return; }
    if (!/^\d+$/.test(raw)) { out.textContent = raw ? "金額は数字で入力してください" : "購入金額を入力してください"; return; }
    var v = calc(c, parseInt(raw, 10));
    out.textContent = "補助額の目安: " + yen(v);
  }
  sel.addEventListener("change", update);
  inp.addEventListener("input", update);
  update();
})();
