// 補助額の目安を計算する (data-calc の率・上限・端数切り捨て単位を使う)
(function () {
  function part(price, p) {
    var raw = Math.floor(price * p.rate + 1e-9);
    var unit = p.unit || 1;
    raw = Math.floor(raw / unit) * unit;
    return Math.max(0, Math.min(raw, p.cap));
  }
  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }
  window.hochokiCalc = function (price, option) {
    var parts = option.parts.map(function (p) { return part(price, p); });
    return { total: parts.reduce(function (a, b) { return a + b; }, 0), parts: parts };
  };
  document.querySelectorAll(".calc[data-calc]").forEach(function (box, idx) {
    var c = JSON.parse(box.getAttribute("data-calc"));
    var id = "calc" + idx;
    var html = '<label for="' + id + 'p">' + c.label + '</label><input id="' + id + 'p" type="number" inputmode="numeric" min="0" step="1" placeholder="例: 100000">';
    if (c.options.length > 1) {
      html += '<label for="' + id + 'o">補助の種類</label><select id="' + id + 'o">' +
        c.options.map(function (o, i) { return '<option value="' + i + '">' + o.label + "</option>"; }).join("") + "</select>";
    }
    html += '<div class="res" aria-live="polite"></div><div class="brk"></div>';
    box.innerHTML = html;
    var inp = box.querySelector("input"), sel = box.querySelector("select");
    var res = box.querySelector(".res"), brk = box.querySelector(".brk");
    function update() {
      var price = parseInt(inp.value, 10);
      var o = c.options[sel ? parseInt(sel.value, 10) : 0];
      if (!(price > 0)) { res.textContent = "購入額を入れると補助額の目安が出ます"; brk.textContent = ""; return; }
      var r = window.hochokiCalc(price, o);
      res.textContent = "補助額の目安: " + yen(r.total) + " (自己負担の目安: " + yen(Math.max(0, price - r.total)) + ")";
      brk.textContent = o.parts.length > 1 ? o.parts.map(function (p, i) { return p.name + " " + yen(r.parts[i]); }).join(" ＋ ") : "";
    }
    inp.addEventListener("input", update);
    if (sel) sel.addEventListener("change", update);
    update();
  });
})();
