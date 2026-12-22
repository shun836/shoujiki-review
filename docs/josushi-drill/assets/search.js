/* ものの名前の検索 (名前・かな) */
(function () {
  "use strict";
  var q = document.getElementById("q"), out = document.getElementById("q-result"), el = document.getElementById("search-data");
  if (!q || !out || !el) return;
  var data = JSON.parse(el.textContent);
  function norm(s) {
    return s.trim().toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/の?(数え方|かぞえかた|単位)$/, "").trim();
  }
  q.addEventListener("input", function () {
    var k = norm(q.value);
    out.textContent = "";
    if (!k) return;
    var hit = data.filter(function (d) { return norm(d[0]).indexOf(k) >= 0 || norm(d[1]).indexOf(k) >= 0; });
    hit.sort(function (a, b) { return a[0].length - b[0].length; });
    hit.slice(0, 20).forEach(function (d) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = q.getAttribute("data-base") + d[3] + "/";
      a.textContent = d[0] + " — 「" + d[2] + "」";
      li.appendChild(a); out.appendChild(li);
    });
    if (!hit.length) { var li = document.createElement("li"); li.textContent = "見つかりません。一覧や五十音からも探せます。"; out.appendChild(li); }
  });
})();
