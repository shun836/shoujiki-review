/* 干支の早見ノート: 西暦→干支、和暦→干支の計算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.py) の計算と全年で照合する。 */
var EtoCalc = (function () {
  var KAN = "甲乙丙丁戊己庚辛壬癸", SHI = "子丑寅卯辰巳午未申酉戌亥";
  var KAN_KUN = ["きのえ", "きのと", "ひのえ", "ひのと", "つちのえ", "つちのと", "かのえ", "かのと", "みずのえ", "みずのと"];
  var SHI_KUN = ["ね", "うし", "とら", "う", "たつ", "み", "うま", "ひつじ", "さる", "とり", "いぬ", "い"];
  /* [元号, 元年の西暦, この表で扱い始める日 (年, 月, 日)]。明治は改暦 (1873年1月1日) から */
  var ERAS = [["明治", 1868, 1873, 1, 1], ["大正", 1912, 1912, 7, 30], ["昭和", 1926, 1926, 12, 25],
              ["平成", 1989, 1989, 1, 8], ["令和", 2019, 2019, 5, 1]];
  var SOLAR_FROM = 1873;

  function key(y, m, d) { return y * 10000 + m * 100 + d; }
  function idx(y) { return ((y - 4) % 60 + 60) % 60; }
  function kanshi(y) { var i = idx(y); return KAN.charAt(i % 10) + SHI.charAt(i % 12); }
  function number(y) { return idx(y) + 1; }
  function kun(y) { var i = idx(y); return KAN_KUN[i % 10] + SHI_KUN[i % 12]; }

  function eraAt(y, m, d) {
    var i, e;
    for (i = ERAS.length - 1; i >= 0; i--) {
      e = ERAS[i];
      if (key(y, m, d) >= key(e[2], e[3], e[4])) return [e[0], y - e[1] + 1];
    }
    return null;
  }
  function label(w) { return w[0] + (w[1] === 1 ? "元" : String(w[1])) + "年"; }

  /* その年の和暦 (途中で改元した年は「昭和64年・平成元年」のように両方)。改暦前は "" */
  function warekiYear(y) {
    var pts = [[1, 1]], out = [], i, w, s;
    if (y < SOLAR_FROM) return "";
    for (i = 0; i < ERAS.length; i++) if (ERAS[i][2] === y && !(ERAS[i][3] === 1 && ERAS[i][4] === 1)) pts.push([ERAS[i][3], ERAS[i][4]]);
    pts.push([12, 31]);
    for (i = 0; i < pts.length; i++) {
      w = eraAt(y, pts[i][0], pts[i][1]);
      s = label(w);
      if (out.length === 0 || out[out.length - 1] !== s) out.push(s);
    }
    return out.join("・");
  }

  /* 元号の最後の年 (次の元号の元年と同じ年)。今の元号は 0 (上限なし) */
  function eraMax(era) {
    var i;
    for (i = 0; i < ERAS.length; i++) if (ERAS[i][0] === era) return i + 1 < ERAS.length ? ERAS[i + 1][1] - ERAS[i][1] + 1 : 0;
    return -1;
  }
  /* 和暦 → 西暦。範囲外は 0 */
  function seireki(era, n) {
    var i, mx = eraMax(era);
    if (mx < 0 || n < 1 || (mx > 0 && n > mx) || n !== Math.floor(n)) return 0;
    for (i = 0; i < ERAS.length; i++) if (ERAS[i][0] === era) return ERAS[i][1] + n - 1;
    return 0;
  }

  return { kanshi: kanshi, number: number, kun: kun, warekiYear: warekiYear, eraMax: eraMax, seireki: seireki, SOLAR_FROM: SOLAR_FROM };
})();
