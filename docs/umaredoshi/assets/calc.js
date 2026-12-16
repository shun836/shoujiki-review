/* 生まれ年 早見表: 年齢・和暦・干支・学年・成人の日の計算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.py) の計算と全日付で照合する。 */
var UmareCalc = (function () {
  var ERAS = [["大正", 1912, 7, 30], ["昭和", 1926, 12, 25], ["平成", 1989, 1, 8], ["令和", 2019, 5, 1]];
  var KAN = "甲乙丙丁戊己庚辛壬癸", SHI = "子丑寅卯辰巳午未申酉戌亥";
  var SCHOOL_LAW_YEAR = 1947;

  function key(y, m, d) { return y * 10000 + m * 100 + d; }
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }

  /* 満年齢: 誕生日 (2月29日生まれは平年は3月1日) を迎えたら1つ増える */
  function age(by, bm, bd, y, m, d) {
    var a = y - by;
    if (key(0, m, d) < key(0, bm, bd)) a--;
    return a;
  }
  function kazoe(by, y) { return y - by + 1; }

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

  function eto(y) {
    var i = ((y - 4) % 60 + 60) % 60;
    return KAN.charAt(i % 10) + SHI.charAt(i % 12);
  }

  /* 小学校に入学する年 (4月): 4月1日生まれまでは生まれた年+6、4月2日生まれからは+7 */
  function entryYear(by, bm, bd) {
    return key(0, bm, bd) <= key(0, 4, 1) ? by + 6 : by + 7;
  }

  function gradeCode(by, bm, bd, y, m, d) {
    var e = entryYear(by, bm, bd), sy, g;
    if (e < SCHOOL_LAW_YEAR) return "OLD";
    sy = m >= 4 ? y : y - 1;
    g = sy - e + 1;
    if (g <= 0) return "PRE";
    if (g <= 6) return "E" + g;
    if (g <= 9) return "J" + (g - 6);
    if (g <= 12) return "H" + (g - 9);
    return "GRAD";
  }
  function gradeLabel(code) {
    var c = code.charAt(0), n = code.substring(1);
    if (code === "OLD") return "学校教育法の施行前に入学した世代 (学年表の対象外)";
    if (code === "PRE") return "小学校入学前";
    if (code === "GRAD") return "高校卒業の学年を過ぎている";
    if (c === "E") return "小学" + n + "年生の学年";
    if (c === "J") return "中学" + n + "年生の学年";
    if (c === "H") return "高校" + n + "年生の学年";
    return "";
  }

  function birthdayOf(by, bm, bd, n) {
    var y = by + n;
    if (bm === 2 && bd === 29 && !isLeap(y)) return [y, 3, 1];
    return [y, bm, bd];
  }

  /* 成年に達する日と、その日の満年齢 (民法改正 2022年4月1日施行) */
  function seinen(by, bm, bd) {
    var k = key(by, bm, bd), b;
    if (k <= 20020401) { b = birthdayOf(by, bm, bd, 20); return [b[0], b[1], b[2], 20]; }
    if (k <= 20040401) return [2022, 4, 1, age(by, bm, bd, 2022, 4, 1)];
    b = birthdayOf(by, bm, bd, 18);
    return [b[0], b[1], b[2], 18];
  }

  function validDate(y, m, d) {
    var dim = [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return m >= 1 && m <= 12 && d >= 1 && d <= dim[m - 1];
  }

  return {
    age: age, kazoe: kazoe, wareki: wareki, warekiLabel: warekiLabel, eto: eto,
    entryYear: entryYear, gradeCode: gradeCode, gradeLabel: gradeLabel,
    seinen: seinen, isLeap: isLeap, validDate: validDate
  };
})();
