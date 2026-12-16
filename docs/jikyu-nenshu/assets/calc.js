/* 時給・月給・年収の換算ノート: 換算の計算 (ブラウザと cscript の両方で動くよう ES3 の範囲で書く)
   verify.py が Windows の cscript でこのファイルを実行し、Python (lib.tool_calc) と tests/cases.json・全ページの値で照合する。
   端数処理: 途中では丸めず、表示する金額ごとに1円未満を四捨五入 (0.5円は切り上げ)。整数の割り算だけで計算する。 */
var WageCalc = (function () {
  function idiv(x, d) { return (x - x % d) / d; }              /* 0 以上の整数どうしの切り捨て割り算 */
  function rhu(num, den) { return idiv(2 * num + den, 2 * den); } /* num/den の四捨五入 (0.5 は切り上げ) */

  /* kind: "h" 時給 / "m" 月給 / "y" 年収 (円)。H2 = 1日の時間×2 (0.5時間単位)、days = 月の日数、bonus = 賞与の月数
     戻り値 [月給, 年収, 時給 (月給÷月の時間), 時給 (年収÷年間の時間), 日給, 25%増しの1時間, 残業10時間, 月の時間×10] */
  function convert(kind, amount, H2, days, bonus) {
    var mN, mD, k = 12 + bonus;
    if (kind === "h") { mN = amount * H2 * days; mD = 2; }
    else if (kind === "m") { mN = amount; mD = 1; }
    else { mN = amount; mD = k; }
    return [rhu(mN, mD), rhu(mN * k, mD), rhu(mN * 2, mD * H2 * days), rhu(mN * k * 2, mD * H2 * days * 12),
            rhu(mN, mD * days), rhu(mN * 10, mD * H2 * days * 4), rhu(mN * 100, mD * H2 * days * 4), idiv(H2 * days * 10, 2)];
  }

  /* 入力の確認。正しければ [kind, 円, H2, days, bonus]、だめならメッセージ */
  function parse(kind, amount, hours, days, bonus) {
    var a = Number(amount), h = Number(hours), d = Number(days), b = Number(bonus), max;
    if (kind !== "h" && kind !== "m" && kind !== "y") return "種類を選んでください。";
    max = kind === "h" ? 100000 : kind === "m" ? 10000000 : 100000000;
    if (!(a >= 1) || a > max || Math.round(a) !== a) return "金額は1円単位の整数で、1〜" + max + " (円) の範囲で入れてください。";
    if (!(h >= 0.5) || h > 24 || Math.round(h * 2) !== h * 2) return "1日の労働時間は 0.5〜24 (時間) の範囲で、0.5時間単位で入れてください。";
    if (!(d >= 1) || d > 31 || Math.round(d) !== d) return "月の勤務日数は 1〜31 の整数で入れてください。";
    if (!(b >= 0) || b > 12 || Math.round(b) !== b) return "賞与の月数は 0〜12 の整数で入れてください。";
    return [kind, a, Math.round(h * 2), d, b];
  }

  return { rhu: rhu, convert: convert, parse: parse };
})();
