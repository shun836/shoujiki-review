/* 独自給付の合計の目安 (lib.py の calc_total と同じ規則) */
(function () {
  var el = document.getElementById("calc-data");
  if (!el) return;
  var D = JSON.parse(el.textContent);
  var nSel = document.getElementById("calc-n");
  var kids = document.getElementById("calc-kids");
  var out = document.getElementById("calc-out");

  function applies(at, stage) {
    if (at === "birth") return stage === 0;
    if (typeof at === "number") return stage < at;
    return stage < { es: 6, jhs: 7, hs: 8 }[at];
  }
  function amountFor(am, order) {
    if (am[String(order)] != null) return am[String(order)];
    var best = null;
    Object.keys(am).forEach(function (k) {
      if (k.slice(-1) === "+") {
        var n = parseInt(k, 10);
        if (n <= order && (best === null || n > best[0])) best = [n, am[k]];
      }
    });
    if (best) return best[1];
    return am.all || 0;
  }
  function calc(stages) {
    var idx = stages.map(function (_, i) { return i; });
    idx.sort(function (a, b) { return stages[b] - stages[a] || a - b; });
    var rank = {};
    idx.forEach(function (i, r) { rank[i] = r + 1; });
    var total = 0, rows = [];
    stages.forEach(function (st, i) {
      D.benefits.forEach(function (b) {
        b.calc.forEach(function (c) {
          if (applies(c.at, st)) {
            var a = amountFor(c.amounts, rank[i]);
            if (a) { total += a; rows.push([i, b.name, c.at, a]); }
          }
        });
      });
    });
    return { total: total, rows: rows, rank: rank };
  }
  window.kosodateCalc = calc;
  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }

  function renderKids() {
    var n = parseInt(nSel.value, 10), prev = readStages();
    var h = "";
    for (var i = 0; i < n; i++) {
      var v = prev[i] != null ? prev[i] : 0;
      h += '<label class="kid">' + (i + 1) + "人目 <select data-k=\"" + i + '">';
      D.stages.forEach(function (s, j) { h += '<option value="' + j + '"' + (j === v ? " selected" : "") + ">" + s + "</option>"; });
      h += "</select></label>";
    }
    kids.innerHTML = h;
    update();
  }
  function readStages() {
    return Array.prototype.map.call(kids.querySelectorAll("select"), function (s) { return parseInt(s.value, 10); });
  }
  function update() {
    var st = readStages(), r = calc(st);
    var h = '<p class="total">' + D.muni + "の独自給付の目安: <strong>" + yen(r.total) + "</strong></p>";
    if (r.rows.length) {
      h += "<ul>";
      r.rows.forEach(function (x) {
        h += "<li>" + (x[0] + 1) + "人目 (第" + r.rank[x[0]] + "子): " + x[1] + " (" + D.atLabel[String(x[2])] + ") " + yen(x[3]) + "</li>";
      });
      h += "</ul>";
    } else {
      h += "<p>選んだ年齢では、これから受け取る独自給付は見つかりません。</p>";
    }
    h += '<p class="hint">公式に書かれた金額の合計です。条件 (居住期間など) を満たさない場合は受け取れません。</p>';
    out.innerHTML = h;
  }
  nSel.addEventListener("change", renderKids);
  kids.addEventListener("change", update);
  renderKids();
})();
