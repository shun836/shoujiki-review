/* 成人式 (二十歳の集い) 日程ガイド: 生年月日から何年の式の対象かを判定する (入力は送信しない) */
(function () {
  "use strict";
  var WD = "日月火水木金土";
  // 4月2日〜翌年4月1日生まれが同じ学年。その年度に20歳になる人が、年度内の1月の式の対象。
  function ceremonyYear(y, m, d) { return y + ((m > 4 || (m === 4 && d > 1)) ? 21 : 20); }
  function rangeFor(Y) { return [(Y - 21) + "年4月2日", (Y - 20) + "年4月1日"]; }
  function fy(Y) { return "令和" + (Y - 1 - 2018) + "年度"; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function judge(data, v) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "");
    if (!p) return { ok: false, lines: ["生年月日を入力してください。"] };
    var y = +p[1], m = +p[2], d = +p[3];
    var dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return { ok: false, lines: ["存在しない日付です。"] };
    var Y = ceremonyYear(y, m, d), r = rangeFor(Y), lines = [];
    lines.push(Y + "年1月の式 (" + fy(Y) + ") の対象です。同じ回の対象は " + r[0] + "〜" + r[1] + " 生まれ。");
    if (m === 4 && d === 1) lines.push("4月1日生まれは、学年と同じく前の年度の回に入ります。");
    if (data.scope === "muni" && data.from) {
      var b = v;
      if (b >= data.from && b <= data.to) {
        lines.push(data.name + "の今回の式 (" + data.dates.join("・") + "、" + data.venue + ") の対象です。時刻・受付は上の表で確認してください。");
      } else if (Y < data.year) {
        lines.push(data.name + "の" + data.year + "年1月の式の対象ではありません (" + Y + "年1月の回はすでに終わっています)。");
      } else {
        lines.push(data.name + "の" + data.year + "年1月の式の対象ではありません。" + Y + "年1月の回の日程は、このページではまだ扱っていません。公式発表を確認してください。");
      }
    } else if (Y === data.year) {
      lines.push("市町村ごとの日程は都道府県のページから探せます。");
    }
    return { ok: true, lines: lines };
  }

  function init() {
    var dataEl = document.getElementById("tool-data"), inp = document.getElementById("bd"),
        btn = document.getElementById("bd-go"), out = document.getElementById("bd-out");
    if (!dataEl || !inp || !btn || !out) return;
    var data = JSON.parse(dataEl.textContent);
    function run() {
      var res = judge(data, inp.value);
      out.innerHTML = "";
      out.className = "out " + (res.ok ? "ok" : "ng");
      res.lines.forEach(function (t) { out.appendChild(el("p", null, t)); });
    }
    btn.addEventListener("click", run);
    inp.addEventListener("change", run);
  }
  if (typeof window !== "undefined") {
    window.SeijinTool = { ceremonyYear: ceremonyYear, judge: judge };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  }
  if (typeof module !== "undefined") module.exports = { ceremonyYear: ceremonyYear, judge: judge };
})();
