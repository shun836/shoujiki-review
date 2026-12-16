/* ローン返済の計算ノート: 返済額の計算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.py) の計算と全ページ・テストケースで照合する。
   端数処理: 毎月返済額 (元利均等) と毎月の利息は1円未満切り捨て。元金均等の毎月の元金も切り捨て。最終回で残高を調整。 */
var LoanCalc = (function () {
  var DEN = 120000; /* 月利 = r100 / 120000 (r100 = 年利% x 100) */

  function idiv(x, d) { return (x - x % d) / d; }          /* 0 以上の整数どうしの切り捨て割り算 */
  function interest(bal, r100) { return idiv(bal * r100, DEN); }

  function monthly(P, r100, n) {
    if (r100 === 0) return idiv(P, n);
    var r = r100 / DEN, x = Math.pow(1 + r, n);
    return Math.floor(P * r * x / (x - 1));
  }

  /* 元利均等: rows = [回, 返済額, 元金, 利息, 残高] */
  function equalPayment(P, r100, n) {
    var M = monthly(P, r100, n), rows = [], bal = P, k, i, prin;
    for (k = 1; k <= n; k++) {
      i = interest(bal, r100);
      prin = (k === n || bal + i <= M) ? bal : M - i;   /* 最終回 (利息の切り捨てが積み重なって早く終わる場合も) */
      bal -= prin;
      rows.push([k, prin + i, prin, i, bal]);
      if (bal === 0) break;
    }
    return summarize(rows, M);
  }

  /* 元金均等 */
  function equalPrincipal(P, r100, n) {
    var q = idiv(P, n), rows = [], bal = P, k, i, prin;
    for (k = 1; k <= n; k++) {
      i = interest(bal, r100);
      prin = (k === n) ? bal : q;
      bal -= prin;
      rows.push([k, prin + i, prin, i, bal]);
    }
    return summarize(rows, rows[0][1]);
  }

  function summarize(rows, M) {
    var t = 0, it = 0, j;
    for (j = 0; j < rows.length; j++) { t += rows[j][1]; it += rows[j][3]; }
    return { m: M, rows: rows, total: t, interest: it, first: rows[0][1], last: rows[rows.length - 1][1] };
  }

  function yearly(rows) {
    var out = [], y, j, a, b, c, end;
    for (y = 0; y * 12 < rows.length; y++) {
      a = 0; b = 0; c = 0;
      for (j = y * 12; j < Math.min(rows.length, (y + 1) * 12); j++) { a += rows[j][1]; b += rows[j][2]; c += rows[j][3]; end = rows[j][4]; }
      out.push([y + 1, a, b, c, end]);
    }
    return out;
  }

  /* 期間短縮型の繰上げ返済: t 回目の直後に X 円。戻り値 [残りの回数, 短縮した回数, 減った利息, 最終回の額] */
  function prepay(P, r100, n, t, X) {
    var ep = equalPayment(P, r100, n), M = ep.m, bal = ep.rows[t - 1][4] - X, paid = 0, j, cnt = 0, ia = 0, i, last = 0;
    for (j = 0; j < t; j++) paid += ep.rows[j][3];
    while (bal > 0) {
      i = interest(bal, r100); cnt++; ia += i;
      if (bal + i <= M) { last = bal + i; bal = 0; } else { bal -= M - i; }
    }
    return [cnt, n - t - cnt, ep.interest - paid - ia, last];
  }

  /* 入力 (万円, 年利%, 年) の確認。正しければ [P円, r100, n回]、だめならメッセージ */
  function parse(amtMan, ratePct, years) {
    var a = Number(amtMan), r = Number(ratePct), y = Number(years), r100;
    if (!(a > 0) || a > 100000) return "借入額は 1〜100000 (万円) の範囲で入れてください。";
    if (Math.round(a * 10000) !== a * 10000 && Math.abs(Math.round(a * 10000) - a * 10000) > 1e-6) return "借入額は1円単位までにしてください。";
    if (!(r >= 0) || r > 20) return "年利は 0〜20 (%) の範囲で入れてください。";
    r100 = Math.round(r * 100);
    if (Math.abs(r100 - r * 100) > 1e-6) return "年利は小数第2位まで (例: 0.75) で入れてください。";
    if (!(y >= 1) || y > 50 || Math.round(y) !== y) return "期間は 1〜50 (年) の整数で入れてください。";
    return [Math.round(a * 10000), r100, y * 12];
  }

  return { monthly: monthly, interest: interest, equalPayment: equalPayment, equalPrincipal: equalPrincipal,
           yearly: yearly, prepay: prepay, parse: parse };
})();
