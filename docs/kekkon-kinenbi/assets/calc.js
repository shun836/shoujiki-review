/* 結婚記念日・周年の早見ノート: 経過日数・周年・和暦の計算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.py) の計算と全日付で照合する。 */
var KekkonCalc = (function () {
  var ERAS = [["大正", 1912, 7, 30], ["昭和", 1926, 12, 25], ["平成", 1989, 1, 8], ["令和", 2019, 5, 1]];
  var MS = [[1, "紙婚式"], [5, "木婚式"], [10, "錫婚式"], [15, "水晶婚式"], [20, "磁器婚式"], [25, "銀婚式"], [30, "真珠婚式"],
            [35, "珊瑚婚式"], [40, "ルビー婚式"], [45, "サファイア婚式"], [50, "金婚式"], [55, "エメラルド婚式"],
            [60, "ダイヤモンド婚式"], [70, "プラチナ婚式"]];
  var WEEK = "日月火水木金土";

  function key(y, m, d) { return y * 10000 + m * 100 + d; }
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function validDate(y, m, d) {
    var dim = [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return m >= 1 && m <= 12 && d >= 1 && d <= dim[m - 1];
  }

  /* 西暦1年1月1日からの通し日数 (グレゴリオ暦) */
  function dayNum(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  function fromDayNum(j) {
    var a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    var d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return [100 * b + d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1];
  }

  /* 経過日数 (結婚した日を0日目とする) */
  function days(w, r) { return dayNum(r[0], r[1], r[2]) - dayNum(w[0], w[1], w[2]); }
  function plusDays(w, n) { return fromDayNum(dayNum(w[0], w[1], w[2]) + n); }
  function weekday(y, m, d) { return WEEK.charAt(((dayNum(y, m, d) + 1) % 7 + 7) % 7); }

  /* n周年の記念日。2月29日の結婚は、平年は3月1日 */
  function annivDate(w, n) {
    var y = w[0] + n;
    if (w[1] === 2 && w[2] === 29 && !isLeap(y)) return [y, 3, 1];
    return [y, w[1], w[2]];
  }
  /* 基準日までに迎えた記念日の回数 */
  function shunen(w, r) {
    var n = r[0] - w[0];
    if (key(0, r[1], r[2]) < key(0, w[1], w[2])) n--;
    return n;
  }
  function nextAnniv(w, r) {
    var n = shunen(w, r) + 1;
    return { n: n, date: annivDate(w, n) };
  }
  function msName(n) {
    for (var i = 0; i < MS.length; i++) if (MS[i][0] === n) return MS[i][1];
    return "";
  }

  function wareki(y, m, d) {
    var i, e;
    for (i = ERAS.length - 1; i >= 0; i--) {
      e = ERAS[i];
      if (key(y, m, d) >= key(e[1], e[2], e[3])) return [e[0], y - e[1] + 1];
    }
    return null;
  }
  function warekiLabel(y, m, d) {
    var w = wareki(y, m, d);
    if (!w) return "";
    return w[0] + (w[1] === 1 ? "元" : String(w[1])) + "年";
  }
  function comma(n) {
    var s = String(Math.abs(n)), out = "";
    while (s.length > 3) { out = "," + s.substring(s.length - 3) + out; s = s.substring(0, s.length - 3); }
    return (n < 0 ? "-" : "") + s + out;
  }

  return {
    isLeap: isLeap, validDate: validDate, days: days, plusDays: plusDays, weekday: weekday, annivDate: annivDate,
    shunen: shunen, nextAnniv: nextAnniv, msName: msName, wareki: wareki, warekiLabel: warekiLabel, comma: comma, MS: MS
  };
})();
