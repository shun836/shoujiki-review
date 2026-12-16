/* 何日後・何日前 早見ノート 2027: 日付の計算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、2027年の全日付 × 全日数で Python の計算と照合する。
   Date オブジェクトは使わない (時差・夏時間の影響を受けないよう、暦の日付を通し日番号に直して計算する)。
   祝日・休日の印は hol.js (build.py が /hizuke-2027/ の祝日データから書き出す) の NANGO_HOL を使う。 */
var NangoCalc = (function () {
  var WEEK = "月火水木金土日";
  var CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

  function fdiv(a, b) { return Math.floor(a / b); }
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function monthLen(y, m) { return m === 2 ? (isLeap(y) ? 29 : 28) : ((m === 4 || m === 6 || m === 9 || m === 11) ? 30 : 31); }
  function valid(y, m, d) { return y >= 1 && y <= 9999 && m >= 1 && m <= 12 && d >= 1 && d <= monthLen(y, m); }
  /* 1年1月1日を0とする通し日番号 (グレゴリオ暦をさかのぼって使う) */
  function daysBeforeYear(y) { var p = y - 1; return 365 * p + fdiv(p, 4) - fdiv(p, 100) + fdiv(p, 400); }
  function serial(y, m, d) { return daysBeforeYear(y) + CUM[m - 1] + ((m > 2 && isLeap(y)) ? 1 : 0) + d - 1; }
  function fromSerial(s) {
    var y = fdiv(s, 366) + 1, m = 1, r;
    while (daysBeforeYear(y + 1) <= s) y++;
    r = s - daysBeforeYear(y);
    while (r >= monthLen(y, m)) { r -= monthLen(y, m); m++; }
    return [y, m, r + 1];
  }
  /* 月曜=0 … 日曜=6 (1年1月1日は月曜日) */
  function weekday(y, m, d) { return ((serial(y, m, d) % 7) + 7) % 7; }
  function add(t, n) { return fromSerial(serial(t[0], t[1], t[2]) + n); }
  function after(t, n) { return add(t, n); }
  function before(t, n) { return add(t, -n); }
  function nth(t, n) { return add(t, n - 1); }
  function diff(a, b) { return serial(b[0], b[1], b[2]) - serial(a[0], a[1], a[2]); }
  function hol(t) {
    if (typeof NANGO_HOL === "undefined" || t[0] !== NANGO_HOL.year) return "";
    var h = NANGO_HOL.days[t[1] + "-" + t[2]];
    return h ? h[0] : "";
  }
  function holName(t) {
    if (typeof NANGO_HOL === "undefined" || t[0] !== NANGO_HOL.year) return "";
    var h = NANGO_HOL.days[t[1] + "-" + t[2]];
    return h ? h[1] : "";
  }
  function label(t) {
    var h = hol(t);
    return t[0] + "年" + t[1] + "月" + t[2] + "日(" + WEEK.charAt(weekday(t[0], t[1], t[2])) + (h ? "・" + h : "") + ")";
  }
  function comma(n) { var s = String(n), r = ""; while (s.length > 3) { r = "," + s.substring(s.length - 3) + r; s = s.substring(0, s.length - 3); } return s + r; }

  return { WEEK: WEEK, isLeap: isLeap, monthLen: monthLen, valid: valid, serial: serial, fromSerial: fromSerial, weekday: weekday,
           add: add, after: after, before: before, nth: nth, diff: diff, hol: hol, holName: holName, label: label, comma: comma };
})();
