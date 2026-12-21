/* 高校物理基礎 計算ドリル: 答えの入力 (数値) を読み取って採点する部分。
   古い JavaScript (ES3) でも動く書き方にしてあり、verify.py が Windows の cscript で全問の採点を確かめる。
   入力を数として読み (全角数字・−・×10^n・e 表記・末尾の単位を受けつける)、
   正解 (問題で指定した桁で四捨五入した値) との差が許容誤差 (最後の桁の半分) 以内なら正解。 */
var PhysJudge = (function () {
  var HINT_EMPTY = "答えを入力してください";
  var HINT_NUM = "数として読めません。数だけを入力してください (例: 14、-2.5、0.50、1.2×10^3)";
  var WIDE = "０１２３４５６７８９．－＋，";
  var NARROW = "0123456789.-+,";

  function trim(s) { return s.replace(/^\s+|\s+$/g, ""); }

  function normalize(s, units) {
    var out = "", i, c, k;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      k = WIDE.indexOf(c);
      if (k >= 0) c = NARROW.charAt(k);
      else if (c === "−" || c === "–" || c === "—") c = "-";
      else if (c === "　") c = " ";
      out += c;
    }
    out = trim(out);
    // 末尾の単位 (長いものから)
    var us = (units || []).slice(0);
    us.sort(function (a, b) { return b.length - a.length; });
    for (i = 0; i < us.length; i++) {
      var u = us[i];
      if (u && out.length > u.length && out.substring(out.length - u.length) === u) {
        out = trim(out.substring(0, out.length - u.length));
        break;
      }
    }
    // 上付きの指数
    var SUPS = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6",
      "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
    var o2 = "";
    for (i = 0; i < out.length; i++) {
      c = out.charAt(i);
      if (SUPS[c] !== undefined) {
        if (o2.charAt(o2.length - 1) !== "^" && !/\^-?\d*$/.test(o2)) o2 += "^";
        o2 += SUPS[c];
      } else o2 += c;
    }
    out = o2.replace(/\s+/g, "");
    // 3桁区切りのカンマ
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(out)) out = out.replace(/,/g, "");
    return out;
  }

  function toNumber(s) {
    var m, x;
    if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return parseFloat(s);
    m = /^([+-]?(?:\d+\.?\d*|\.\d+))[×xX*]10\^\(?([+-]?\d+)\)?$/.exec(s);
    if (m) return parseFloat(m[1]) * Math.pow(10, parseInt(m[2], 10));
    m = /^10\^\(?([+-]?\d+)\)?$/.exec(s);
    if (m) return Math.pow(10, parseInt(m[1], 10));
    m = /^([+-]?\d+)\/(\d+)$/.exec(s);
    if (m && parseInt(m[2], 10) !== 0) return parseInt(m[1], 10) / parseInt(m[2], 10);
    return null;
  }

  function judge(q, inputs) {
    var raw = inputs && inputs.length ? String(inputs[0]) : "";
    if (!trim(raw)) return { h: HINT_EMPTY };
    var s = normalize(raw, q.us);
    var x = toNumber(s);
    if (x === null || isNaN(x)) return { h: HINT_NUM };
    var ok = Math.abs(x - q.v) <= q.tol * (1 + 1e-9) + 1e-12 * Math.abs(q.v);
    return { ok: ok, x: x };
  }

  return { judge: judge, normalize: normalize, toNumber: toNumber };
})();
