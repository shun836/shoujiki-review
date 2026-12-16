/* 日付の計算ノート: 日付の差・〇日後・曜日・年の何日目・ISO週番号 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、tests/cases.json と2027年の全日付で Python の計算と照合する。
   Date オブジェクトは使わない (時差・夏時間の影響を受けないよう、暦の日付を整数の日数に直して計算する)。 */
var HizukeCalc = (function () {
  var WEEK = "月火水木金土日";

  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function monthLen(y, m) { return m === 2 ? (isLeap(y) ? 29 : 28) : ((m === 4 || m === 6 || m === 9 || m === 11) ? 30 : 31); }
  function fdiv(a, b) { return Math.floor(a / b); }

  /* 1970年1月1日からの日数 (グレゴリオ暦。3月はじまりの年に直して数える) */
  function toDays(y, m, d) {
    var yy = m <= 2 ? y - 1 : y;
    var era = fdiv(yy, 400);
    var yoe = yy - era * 400;
    var mp = (m + 9) % 12;
    var doy = fdiv(153 * mp + 2, 5) + d - 1;
    var doe = yoe * 365 + fdiv(yoe, 4) - fdiv(yoe, 100) + doy;
    return era * 146097 + doe - 719468;
  }
  function fromDays(z) {
    z += 719468;
    var era = fdiv(z, 146097);
    var doe = z - era * 146097;
    var yoe = fdiv(doe - fdiv(doe, 1460) + fdiv(doe, 36524) - fdiv(doe, 146096), 365);
    var y = yoe + era * 400;
    var doy = doe - (365 * yoe + fdiv(yoe, 4) - fdiv(yoe, 100));
    var mp = fdiv(5 * doy + 2, 153);
    var d = doy - fdiv(153 * mp + 2, 5) + 1;
    var m = mp < 10 ? mp + 3 : mp - 9;
    return [m <= 2 ? y + 1 : y, m, d];
  }
  /* 月曜=0 … 日曜=6 (1970年1月1日は木曜日) */
  function weekday(y, m, d) { return ((toDays(y, m, d) + 3) % 7 + 7) % 7; }
  function diff(a, b) { return toDays(b[0], b[1], b[2]) - toDays(a[0], a[1], a[2]); }
  function addDays(y, m, d, n) { return fromDays(toDays(y, m, d) + n); }
  function dayOfYear(y, m, d) { return toDays(y, m, d) - toDays(y, 1, 1) + 1; }
  function yearLen(y) { return isLeap(y) ? 366 : 365; }
  /* ISO 8601 の週: その週の木曜日が属する年がその週の年 */
  function isoWeek(y, m, d) {
    var z = toDays(y, m, d), thu = z - weekday(y, m, d) + 3, ty = fromDays(thu)[0];
    return [ty, fdiv(thu - toDays(ty, 1, 1), 7) + 1];
  }
  /* 満年齢 (誕生日当日に1つ増える一般的な数え方) */
  function age(by, bm, bd, y, m, d) {
    var a = y - by;
    if (m * 100 + d < bm * 100 + bd) a--;
    return a;
  }
  function valid(y, m, d) {
    return y >= 1 && y <= 9999 && m >= 1 && m <= 12 && d >= 1 && d <= monthLen(y, m);
  }
  function label(t) { return t[0] + "年" + t[1] + "月" + t[2] + "日(" + WEEK.charAt(weekday(t[0], t[1], t[2])) + ")"; }

  return { isLeap: isLeap, monthLen: monthLen, toDays: toDays, fromDays: fromDays, weekday: weekday, diff: diff,
           addDays: addDays, dayOfYear: dayOfYear, yearLen: yearLen, isoWeek: isoWeek, age: age, valid: valid, label: label, WEEK: WEEK };
})();

/* ページの計算ツール (ブラウザだけ) */
(function () {
  if (typeof document === "undefined") return;
  function parse(s) {
    var m = /^(\d{1,4})-(\d{1,2})-(\d{1,2})$/.exec(s || "");
    if (!m) return null;
    var t = [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)];
    return HizukeCalc.valid(t[0], t[1], t[2]) ? t : null;
  }
  function info(t) {
    var iso = HizukeCalc.isoWeek(t[0], t[1], t[2]);
    var doy = HizukeCalc.dayOfYear(t[0], t[1], t[2]);
    return HizukeCalc.label(t) + " ・ 年の" + doy + "日目 (残り" + (HizukeCalc.yearLen(t[0]) - doy) + "日) ・ ISO週 " + iso[0] + "年の第" + iso[1] + "週";
  }
  function row(tb, k, v) {
    var tr = document.createElement("tr"), th = document.createElement("th"), td = document.createElement("td");
    th.appendChild(document.createTextNode(k)); td.appendChild(document.createTextNode(v));
    tr.appendChild(th); tr.appendChild(td); tb.appendChild(tr);
  }
  function out(id, rows) {
    var box = document.getElementById(id);
    while (box.firstChild) box.removeChild(box.firstChild);
    var t = document.createElement("table"), tb = document.createElement("tbody"), i;
    for (i = 0; i < rows.length; i++) row(tb, rows[i][0], rows[i][1]);
    t.appendChild(tb); box.appendChild(t);
  }
  function runDiff() {
    var a = parse(document.getElementById("da").value), b = parse(document.getElementById("db").value);
    if (!a || !b) { out("diff-out", [["エラー", "日付を正しく入れてください"]]); return; }
    var n = HizukeCalc.diff(a, b), abs = n < 0 ? -n : n;
    out("diff-out", [
      ["開始日", info(a)], ["終了日", info(b)],
      ["差", (n >= 0 ? n + "日後" : abs + "日前") + " (開始日を0日目として数える)"],
      ["両端を含めると", (abs + 1) + "日間"],
      ["週と日", Math.floor(abs / 7) + "週と" + (abs % 7) + "日"]
    ]);
  }
  function runAdd() {
    var a = parse(document.getElementById("aa").value), n = parseInt(document.getElementById("an").value, 10);
    if (!a || isNaN(n) || n > 100000 || n < -100000) { out("add-out", [["エラー", "日付と日数 (−100000〜100000) を正しく入れてください"]]); return; }
    var t = HizukeCalc.addDays(a[0], a[1], a[2], n);
    out("add-out", [["もとの日", info(a)], [(n >= 0 ? n + "日後" : (-n) + "日前"), info(t)]]);
  }
  function init() {
    var bd = document.getElementById("diff-go"), ba = document.getElementById("add-go");
    if (bd) { bd.onclick = runDiff; runDiff(); }
    if (ba) { ba.onclick = runAdd; runAdd(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
