/* 粗大ごみ手数料の合計 (ES3 で書く: verify.py が cscript でも同じ関数を試す) */
function sodaiTotal(items, qty) {
  var lo = 0, hi = 0;
  for (var i = 0; i < items.length; i++) {
    var q = parseInt(qty[i], 10);
    if (isNaN(q) || q < 0) q = 0;
    var y = items[i].yen;
    var m = (items[i].yen_max !== null && items[i].yen_max !== undefined) ? items[i].yen_max : y;
    lo += q * y;
    hi += q * m;
  }
  return {min: lo, max: hi};
}
function sodaiYen(n) {
  var s = String(n), out = "";
  while (s.length > 3) { out = "," + s.slice(s.length - 3) + out; s = s.slice(0, s.length - 3); }
  return s + out + "円";
}
