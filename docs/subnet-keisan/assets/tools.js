KTOOL("cidr", {
  fields: [{ id: "ip", label: "IPアドレス", type: "text", value: "192.168.10.77" }, { id: "n", label: "接頭辞 (0〜32)", type: "number", value: "27" }],
  run: function (v) {
    var p = String(v.ip).trim().split("."), n = Number(v.n);
    if (p.length !== 4 || !p.every(function (x) { return /^\d{1,3}$/.test(x) && +x <= 255; }) || String(v.n).trim() === "" || !(n >= 0 && n <= 32 && n % 1 === 0)) return "IPアドレスと接頭辞を確かめてください。";
    var a = p.reduce(function (s, x) { return s * 256 + +x; }, 0), size = Math.pow(2, 32 - n), lo = Math.floor(a / size) * size, hi = lo + size - 1;
    var d = function (x) { return [24, 16, 8, 0].map(function (s) { return Math.floor(x / Math.pow(2, s)) % 256; }).join("."); };
    var s = "マスク " + d(4294967296 - size) + " / ";
    if (n === 32) return s + "アドレス " + d(lo) + " の1個だけ";
    if (n === 31) return s + "2台に使う番号 " + d(lo) + " と " + d(hi);
    return s + "ネットワーク " + d(lo) + " / ホスト " + d(lo + 1) + "〜" + d(hi - 1) + " / ブロードキャスト " + d(hi);
  },
  tests: [[{ ip: "192.168.10.77", n: "27" }, "マスク 255.255.255.224 / ネットワーク 192.168.10.64 / ホスト 192.168.10.65〜192.168.10.94 / ブロードキャスト 192.168.10.95"],
          [{ ip: "203.0.113.11", n: "31" }, "マスク 255.255.255.254 / 2台に使う番号 203.0.113.10 と 203.0.113.11"],
          [{ ip: "10.1.2.3", n: "32" }, "マスク 255.255.255.255 / アドレス 10.1.2.3 の1個だけ"],
          [{ ip: "10.1.2.3", n: "" }, "IPアドレスと接頭辞を確かめてください。"]]
});
