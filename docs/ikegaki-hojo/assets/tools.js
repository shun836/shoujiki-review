// src/gen.py が tools_spec.json から書き出す
(function () {
  function yen(n) { return n.toLocaleString("en-US") + "円"; }
  function calc(t, len, cost) {
    var r = t.num / t.den, v;
    if (t.kind === "lower") v = Math.min(cost, t.perm * len) * r;
    else if (t.kind === "lower_after") v = Math.min(cost * r, t.perm * len);
    else if (t.kind === "cost") v = cost * r;
    else if (t.kind === "len") v = t.perm * len;
    else v = Math.min(cost, t.base) + Math.max(0, cost - t.base) * r;
    if (t.cap) v = Math.min(v, t.cap);
    v = Math.floor(v + 1e-6);
    if (t.unit) v = Math.floor(v / t.unit) * t.unit;
    return v;
  }
  function answer(t, len, cost) {
    var needLen = t.kind === "len" || t.perm || t.minlen, needCost = t.kind !== "len";
    if ((needLen && !(len > 0)) || (needCost && !(cost > 0))) return "数字を入れてください。";
    if (t.minlen && len < t.minlen) return "長さが条件の " + t.minlen + "m に届かないため、対象外です。";
    var v = calc(t, len, cost);
    if (t.min && v < t.min) return "計算上の額が下限の " + yen(t.min) + " に届かないため、交付されません。";
    return "補助額の目安は " + yen(v) + (t.unit ? "" : " (端数の扱いは窓口で確認)");
  }
  function make(name, t) {
    var fields = [];
    if (t.kind === "len" || t.perm || t.minlen) fields.push({ id: "l", label: t.llabel || "生垣の長さ (m)", type: "number", value: t.cases[0][0] });
    if (t.kind !== "len") fields.push({ id: "c", label: t.clabel || "設置にかかる費用 (円)", type: "number", value: t.cases[0][1] });
    KTOOL(name, {
      fields: fields,
      run: function (v) { return answer(t, Number(v.l), Number(v.c)); },
      tests: t.cases.map(function (c) { return [{ l: c[0], c: c[1] }, c[2] ? yen(c[2]) : (t.min && !(t.minlen && c[0] < t.minlen) ? "下限" : "対象外")]; })
    });
  }
  make("t_toyota", {"base": 0, "cap": 5000000, "cases": [[20, 300000, 100000], [30, 500000, 150000], [10, 500000, 0]], "den": 2, "head": "豊田市の補助額を計算(個人申請・都心中心部以外)", "kind": "lower_after", "min": 100000, "minlen": 15, "num": 1, "perm": 5000, "unit": 0});
  make("t_ichinomiya", {"base": 0, "cap": 5000000, "cases": [[20, 240000, 100000], [16, 100000, 50000], [15, 50000, 0]], "den": 2, "head": "一宮市の生垣補助額を計算", "kind": "lower_after", "min": 30000, "minlen": 15, "num": 1, "perm": 5000, "unit": 0});
  make("t_kitanagoya", {"base": 0, "cap": 5000000, "cases": [[20, 240000, 100000], [15, 75000, 37000], [15, 50000, 0]], "den": 2, "head": "北名古屋市の生垣補助額を計算", "kind": "lower_after", "min": 30000, "minlen": 15, "num": 1, "perm": 5000, "unit": 1000});
  make("t_taketoyo", {"base": 0, "cap": 5000000, "cases": [[20, 240000, 100000], [30, 500000, 150000], [15, 300000, 0]], "den": 2, "head": "武豊町の生垣補助額を計算", "kind": "lower_after", "min": 100000, "minlen": 15, "num": 1, "perm": 5000, "unit": 0});
  make("t_shinshiro", {"base": 0, "cap": 5000000, "cases": [[24, 300000, 120000], [40, 300000, 150000], [18, 150000, 0]], "den": 2, "head": "新城市の生垣補助額を計算", "kind": "lower_after", "min": 100000, "minlen": 15, "num": 1, "perm": 5000, "unit": 0});
  make("t_nishio", {"base": 0, "cap": 5000000, "cases": [[24, 300000, 120000], [30, 401500, 150000], [16, 150000, 0]], "den": 2, "head": "西尾市の生垣補助額を計算", "kind": "lower_after", "min": 100000, "minlen": 15, "num": 1, "perm": 5000, "unit": 1000});
  make("t_fujieda", {"base": 0, "cap": 333000, "cases": [[5, 300000, 200000], [10, 600000, 333000], [2, 100000, 0]], "den": 3, "head": "藤枝市の補助額を計算", "kind": "cost", "min": 0, "minlen": 3, "num": 2, "perm": 0, "unit": 0});
  make("t_yaizu", {"base": 0, "cap": 50000, "cases": [[5, 63000, 22000], [20, 300000, 50000], [1, 30000, 0]], "den": 2, "head": "焼津市の補助額を計算(新たに設置)", "kind": "lower", "min": 0, "minlen": 2, "num": 1, "perm": 9000, "unit": 1000});
  make("t_fuji", {"base": 0, "cap": 100000, "cases": [[5, 60000, 40000], [8, 200000, 100000], [2, 60000, 0]], "clabel": "植栽の経費 (円・標準工事費の方が低ければ下がります)", "den": 3, "head": "富士市の補助額の上限目安を計算", "kind": "cost", "min": 0, "minlen": 3, "num": 2, "perm": 0, "unit": 1000});
  make("t_fujinomiya", {"base": 0, "cap": 333000, "cases": [[10, 200000, 133333], [30, 900000, 333000], [2, 100000, 0]], "den": 3, "head": "富士宮市の道路沿いの補助額を計算", "kind": "lower", "min": 0, "minlen": 3, "num": 2, "perm": 38400, "unit": 0});
  make("t_shimada", {"base": 30000, "cap": 70000, "cases": [[5, 25000, 25000], [10, 90000, 60000], [10, 200000, 70000]], "clabel": "苗木などの費用 (円)", "den": 2, "head": "島田市の補助額を計算", "kind": "material", "min": 0, "minlen": 3, "num": 1, "perm": 0, "unit": 0});
  make("t_yoshida", {"base": 30000, "cap": 50000, "cases": [[4, 20000, 20000], [6, 60000, 45000], [8, 150000, 50000]], "clabel": "新設の経費 (円)", "den": 2, "head": "吉田町の補助額を計算", "kind": "material", "min": 0, "minlen": 3, "num": 1, "perm": 0, "unit": 1000});
  make("t_kosai", {"base": 0, "cap": 164000, "cases": [[3, 100000, 66666], [10, 500000, 164000], [2, 50000, 33333]], "den": 3, "head": "湖西市の改善(生け垣)の補助額の参考計算", "kind": "lower", "min": 0, "minlen": 0, "num": 2, "perm": 38400, "unit": 0});
  make("t_numazu", {"base": 0, "cap": 0, "cases": [[5, 200000, 200000], [10, 700000, 560000], [3, 500000, 168000]], "clabel": "事業費 (円・工事費と設計費)", "den": 1, "head": "沼津市の生垣への改善の補助額を計算", "kind": "lower", "min": 0, "minlen": 0, "num": 1, "perm": 56000, "unit": 0});
  make("t_nagaizumi", {"base": 0, "cap": 333000, "cases": [[3, 100000, 66666], [20, 900000, 333000], [2, 150000, 51200]], "clabel": "改善工事の経費 (円)", "den": 3, "head": "長泉町の改善(緑化あり)の補助額を計算", "kind": "lower", "min": 0, "minlen": 0, "num": 2, "perm": 38400, "unit": 0});
  make("t_iwata", {"base": 0, "cap": 0, "cases": [[5, 200000, 100000], [2, 200000, 47600], [4, 400000, 95200]], "clabel": "建替えの費用 (円・上限額は窓口で確認)", "den": 2, "head": "磐田市の通学路の建替えの参考計算", "kind": "lower", "min": 0, "minlen": 0, "num": 1, "perm": 47600, "unit": 0});
  make("t_ogaki", {"base": 0, "cap": 70000, "cases": [[6, 100000, 50000], [10, 200000, 70000], [4, 100000, 0]], "den": 2, "head": "大垣市の補助額を計算(新設)", "kind": "cost", "min": 0, "minlen": 5, "num": 1, "perm": 0, "unit": 1000});
  make("t_gifu", {"base": 0, "cap": 30000, "cases": [[5, 0, 10000], [20, 0, 30000], [4, 0, 0]], "den": 1, "head": "岐阜市の新設(公道に面する)の補助額を計算", "kind": "len", "min": 0, "minlen": 5, "num": 1, "perm": 2000, "unit": 0});
  make("t_tajimi", {"base": 0, "cap": 100000, "cases": [[10, 0, 20000], [60, 0, 100000], [3, 0, 0]], "den": 1, "head": "多治見市の補助額を計算", "kind": "len", "min": 0, "minlen": 5, "num": 1, "perm": 2000, "unit": 0});
  make("t_kasamatsu", {"base": 0, "cap": 40000, "cases": [[10, 0, 10800], [50, 0, 40000], [2, 0, 0]], "den": 1, "head": "笠松町の生け垣の助成額を計算", "kind": "len", "min": 0, "minlen": 3, "num": 1, "perm": 1080, "unit": 0});
  make("t_kani", {"base": 0, "cap": 50000, "cases": [[10, 60000, 20000], [40, 200000, 50000], [2, 50000, 0]], "den": 2, "head": "可児市の助成額を計算(業者に頼む場合)", "kind": "lower_after", "min": 0, "minlen": 3, "num": 1, "perm": 2000, "unit": 1000});
  make("t_kakamigahara", {"base": 0, "cap": 100000, "cases": [[10, 100000, 40000], [30, 300000, 100000], [4, 30000, 0]], "den": 2, "head": "各務原市の生け垣の補助額を計算", "kind": "lower", "min": 20000, "minlen": 3, "num": 1, "perm": 8000, "unit": 100});
  make("t_takayama", {"base": 0, "cap": 90000, "cases": [[6, 120000, 40000], [12, 400000, 90000], [4, 100000, 0]], "den": 3, "head": "高山市の生けがきの補助額を計算", "kind": "cost", "min": 0, "minlen": 5, "num": 1, "perm": 0, "unit": 1000});
  make("t_mitake", {"base": 0, "cap": 100000, "cases": [[0, 100000, 50000], [0, 300000, 100000], [0, 80000, 40000]], "clabel": "生け垣の新設にかかる費用 (円)", "den": 2, "head": "御嵩町の生け垣の新設の補助額を計算", "kind": "cost", "min": 0, "minlen": 0, "num": 1, "perm": 0, "unit": 0});
  make("t_motosu", {"base": 0, "cap": 80000, "cases": [[5, 90000, 20000], [30, 600000, 80000], [2, 30000, 8000]], "clabel": "生垣の設置費用 (円)", "den": 3, "head": "本巣市の改修(生垣)の補助額を計算", "kind": "lower", "llabel": "生垣の長さ (m・撤去した塀以内)", "min": 0, "minlen": 1, "num": 1, "perm": 12000, "unit": 0});
})();
