/* 補助額の目安計算。lib.py の calc_total と同じ仕様 (変えるときは両方を変える)。 */
(function () {
  "use strict";
  var EQUIPS = ["solar", "battery", "v2h", "enefarm", "solar_thermal"];
  function fl(x) { return Math.floor(Math.round(x * 1e6) / 1e6); }
  function frac(c) {
    if (c.frac) return c.frac[0] / c.frac[1];
    if (c.pct != null) return c.pct / 100;
    return 1;
  }
  function partValue(c, equip, inp) {
    var local = !!inp.local, v = 0, q, mx;
    if (c.kind === "fixed") v = c.amount;
    else if (c.kind === "per_kw" || c.kind === "per_kwh") {
      q = Number(c.kind === "per_kw" ? inp.solar_kw : inp.battery_kwh) || 0;
      if (c.kw_decimals != null) { var p = Math.pow(10, c.kw_decimals); q = Math.floor(q * p + 1e-9) / p; }
      mx = c.kind === "per_kw" ? ((local && c.max_kw_local != null) ? c.max_kw_local : c.max_kw) : c.max_kwh;
      if (mx != null) q = Math.min(q, mx);
      v = ((local && c.rate_local != null) ? c.rate_local : c.rate) * q * frac(c);
    } else if (c.kind === "pct_cost") v = (Number(inp[equip + "_cost"]) || 0) * frac(c);
    else if (c.kind === "tier_kw") {
      var kw = Number(inp.solar_kw) || 0;
      c.tiers.forEach(function (t) { if (kw >= t[0]) v = t[1]; });
    } else if (c.kind === "min") v = Math.min.apply(null, c.parts.map(function (p2) { return partValue(p2, equip, inp); }));
    var cap = (local && c.cap_local != null) ? c.cap_local : c.cap;
    if (cap != null) v = Math.min(v, cap);
    return v;
  }
  function selected(e, inp) { return e === "solar" ? (Number(inp.solar_kw) || 0) > 0 : !!inp[e]; }
  function itemValue(c, equip, inp) {
    if (!selected(equip, inp)) return 0;
    if (c.requires && !c.requires.every(function (e) { return selected(e, inp); })) return 0;
    if (c.requires_any && !c.requires_any.some(function (e) { return selected(e, inp); })) return 0;
    if (c.excludes && c.excludes.some(function (e) { return selected(e, inp); })) return 0;
    var kw = Number(inp.solar_kw) || 0, kwh = Number(inp.battery_kwh) || 0;
    if (c.min_kw != null && kw < c.min_kw) return 0;
    if (c.max_kw_excl != null && kw >= c.max_kw_excl) return 0;
    if (c.min_kwh != null && kwh < c.min_kwh) return 0;
    var v = fl(partValue(c, equip, inp));
    if (c.round_down) v = Math.floor(v / c.round_down) * c.round_down;
    return Math.max(0, v);
  }
  function calcTotal(def, inp) {
    var vals = {};
    def.items.forEach(function (it) {
      if (!it.calc || EQUIPS.indexOf(it.equip) < 0) return;
      vals[it.equip] = (vals[it.equip] || 0) + itemValue(it.calc, it.equip, inp);
    });
    (def.combos || []).forEach(function (cb) {
      if (cb.all.every(function (e) { return (vals[e] || 0) > 0; })) {
        cb.all.forEach(function (e) { vals[e] = 0; });
        vals[cb.all.join("+")] = cb.amount;
      }
    });
    var nums = Object.keys(vals).map(function (k) { return vals[k]; }).sort(function (a, b) { return b - a; });
    if (def.max_items) nums = nums.slice(0, def.max_items);
    var total = nums.reduce(function (a, b) { return a + b; }, 0);
    if (def.calc_total_cap != null) total = Math.min(total, def.calc_total_cap);
    return { total: total, vals: vals };
  }
  window.TaiyoCalc = { calcTotal: calcTotal };

  var LABEL = { solar: "太陽光", battery: "蓄電池", v2h: "V2H", enefarm: "エネファーム", solar_thermal: "太陽熱" };
  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }
  document.querySelectorAll("form.calc").forEach(function (form) {
    var def = JSON.parse(document.getElementById(form.getAttribute("data-def")).textContent);
    var out = form.querySelector(".calc-out");
    function read() {
      var inp = {};
      form.querySelectorAll("[name]").forEach(function (el) {
        inp[el.name] = el.type === "checkbox" ? el.checked : el.value;
      });
      return inp;
    }
    function render() {
      var inp = read();
      form.querySelectorAll("[data-show]").forEach(function (el) {
        el.hidden = !inp[el.getAttribute("data-show")];
      });
      var r = calcTotal(def, inp);
      var lines = Object.keys(r.vals).filter(function (k) { return r.vals[k] > 0; }).map(function (k) {
        return k.split("+").map(function (e) { return LABEL[e] || e; }).join("+") + " " + yen(r.vals[k]);
      });
      out.innerHTML = "";
      var b = document.createElement("strong");
      b.textContent = "補助額の目安: " + yen(r.total);
      out.appendChild(b);
      if (lines.length) {
        var s = document.createElement("div");
        s.className = "calc-break";
        s.textContent = "内訳: " + lines.join(" / ");
        out.appendChild(s);
      }
    }
    form.addEventListener("input", render);
    form.addEventListener("change", render);
    form.addEventListener("submit", function (e) { e.preventDefault(); render(); });
    render();
  });
})();
