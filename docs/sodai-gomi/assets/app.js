(function () {
  var box = document.getElementById("calc");
  var dataEl = document.getElementById("calc-data");
  if (!box || !dataEl) return;
  var items = JSON.parse(dataEl.textContent).items;
  var inputs = [];
  var list = document.createElement("div");
  items.forEach(function (it, i) {
    var row = document.createElement("label");
    row.className = "row";
    var inp = document.createElement("input");
    if (it.unit === "visit") {
      inp.type = "checkbox";
    } else {
      inp.type = "number"; inp.min = "0"; inp.max = "50"; inp.value = "0"; inp.inputMode = "numeric";
    }
    inp.setAttribute("aria-label", it.name);
    inp.dataset.i = i;
    var nm = document.createElement("span"); nm.className = "nm";
    nm.textContent = it.name + (it.unit === "per10kg" ? " (10kg単位で入力)" : "");
    var pr = document.createElement("span"); pr.className = "pr";
    pr.textContent = it.label + (it.unit === "visit" ? " / 回" : it.unit === "per10kg" ? " / 10kg" : "");
    row.appendChild(inp); row.appendChild(nm); row.appendChild(pr);
    list.appendChild(row);
    inputs.push(inp);
    inp.addEventListener("input", update);
    inp.addEventListener("change", update);
  });
  var total = document.createElement("div"); total.className = "total"; total.setAttribute("aria-live", "polite");
  box.innerHTML = "";
  box.appendChild(list); box.appendChild(total);
  function update() {
    var qty = inputs.map(function (inp) { return inp.type === "checkbox" ? (inp.checked ? 1 : 0) : inp.value; });
    var r = sodaiTotal(items, qty);
    total.textContent = "合計 " + (r.min === r.max ? sodaiYen(r.min) : sodaiYen(r.min) + "〜" + sodaiYen(r.max));
    total.dataset.min = r.min; total.dataset.max = r.max;
  }
  update();
})();
