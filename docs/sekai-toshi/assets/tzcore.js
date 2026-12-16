/* 時刻換算の計算部分 (ES3 で書く: verify.py が Windows の cscript で同じ関数を動かし、Python の zoneinfo と照合する)。
   tr = [[UTCミリ秒, UTCからのずれ(分)], ...] 。期間の初めの値と、期間内に変わる時点だけを持つ (ビルド時に zoneinfo から作る)。 */
var TZCORE = (function () {
  var JST = 540, MIN = 60000;
  function offsetAt(tr, utc) {
    var o = null, i;
    for (i = 0; i < tr.length; i++) { if (tr[i][0] <= utc) { o = tr[i][1]; } else { break; } }
    return o;
  }
  function inRange(tr, utc, end) { return utc >= tr[0][0] && utc < end; }
  function fields(ms) {
    var d = new Date(ms);
    return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()];
  }
  /* 日本時間 → 現地時間。戻り値: 現地の [年,月,日,時,分, ずれ(分)]、範囲外は null */
  function jpToLocal(tr, end, y, mo, d, h, mi) {
    var utc = Date.UTC(y, mo - 1, d, h, mi) - JST * MIN;
    if (!inRange(tr, utc, end)) { return null; }
    var o = offsetAt(tr, utc);
    var f = fields(utc + o * MIN); f.push(o); return f;
  }
  /* 現地時間 → 日本時間。戻り値: 候補の配列 (0件 = その時刻は存在しない、2件 = 同じ時刻が2回ある)。範囲外は null */
  function localToJp(tr, end, y, mo, d, h, mi) {
    var wall = Date.UTC(y, mo - 1, d, h, mi), seen = {}, offs = [], i, j, out = [], o, utc, f;
    for (i = 0; i < tr.length; i++) { if (!seen[tr[i][1]]) { seen[tr[i][1]] = 1; offs.push(tr[i][1]); } }
    var utcs = [];
    for (i = 0; i < offs.length; i++) {
      o = offs[i]; utc = wall - o * MIN;
      if (!inRange(tr, utc, end)) { continue; }
      if (offsetAt(tr, utc) === o) { utcs.push(utc); }
    }
    if (!utcs.length && !inRange(tr, wall - offs[0] * MIN, end)) { return null; }
    utcs.sort(function (a, b) { return a - b; });
    for (i = 0; i < utcs.length; i++) {
      f = fields(utcs[i] + JST * MIN); f.push(offsetAt(tr, utcs[i])); out.push(f);
    }
    return out;
  }
  return { offsetAt: offsetAt, jpToLocal: jpToLocal, localToJp: localToJp };
})();
