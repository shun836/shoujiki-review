(function () {
  var bs = document.querySelectorAll(".s-copy");
  function done(b, ok) {
    b.textContent = ok ? "コピーしました" : "文を選んでコピーしてください";
    setTimeout(function () { b.textContent = "この文例をコピー"; }, 2000);
  }
  function fallback(el) {
    var r = document.createRange(); r.selectNodeContents(el);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    try { return document.execCommand("copy"); } catch (e) { return false; }
  }
  Array.prototype.forEach.call(bs, function (b) {
    b.addEventListener("click", function () {
      var el = b.parentNode.querySelector(".s-text");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(el.textContent).then(function () { done(b, true); }, function () { done(b, fallback(el)); });
      } else { done(b, fallback(el)); }
    });
  });
})();
