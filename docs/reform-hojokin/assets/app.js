// 補助額の目安を計算する。式は lib.py の calc_amount と同じ。
function calcAmount(c, cost) {
  cost = Math.floor(Number(cost) || 0);
  if (cost <= 0) return 0;
  if (c.min && cost < c.min) return 0;
  var base = c.costCap ? Math.min(cost, c.costCap) : cost;
  var amt = Math.floor(base * c.num / c.den);
  amt = Math.floor(amt / c.round) * c.round;
  if (c.cap) amt = Math.min(amt, c.cap);
  return amt;
}
function yen(v) { return v.toLocaleString("ja-JP") + "円"; }
(function () {
  var box = document.getElementById("calc");
  var data = document.getElementById("calc-data");
  if (!box || !data) return;
  var items = JSON.parse(data.textContent);
  var input = document.getElementById("calc-cost");
  function run() {
    var cost = Math.floor(Number(String(input.value).replace(/[,，円\s]/g, "")) || 0);
    items.forEach(function (c, i) {
      var cell = document.getElementById("calc-r" + i);
      if (!cell) return;
      if (cost <= 0) { cell.textContent = "—"; return; }
      if (c.min && cost < c.min) { cell.textContent = "対象外 (" + yen(c.min) + "以上が対象)"; return; }
      cell.textContent = "約 " + yen(calcAmount(c, cost));
    });
  }
  input.addEventListener("input", run);
  run();
})();
