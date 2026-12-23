(function () {
  // 入力を UTF-8 のバイトにして、ブラウザの TextDecoder で読み違える。Shift_JIS の逆向きは TextDecoder で表を作る
  var sjis = null;
  function table() {
    if (sjis) return sjis;
    sjis = {};
    var d = new TextDecoder("shift_jis", { fatal: true }), h, l, c;
    for (l = 0; l < 128; l++) sjis[String.fromCharCode(l)] = [l];
    for (l = 0xA1; l <= 0xDF; l++) sjis[d.decode(new Uint8Array([l]))] = [l];
    for (h = 0x81; h <= 0xFC; h++) {
      if (h > 0x9F && h < 0xE0) continue;
      for (l = 0x40; l <= 0xFC; l++) {
        try { c = d.decode(new Uint8Array([h, l])); } catch (e) { continue; }
        if (c.length === 1 && !sjis[c]) sjis[c] = [h, l];
      }
    }
    return sjis;
  }
  function read(enc, bytes) {
    return new TextDecoder(enc, { ignoreBOM: true }).decode(new Uint8Array(bytes)).replace(/[\u0000-\u001f\u007f-\u009f]/g, "·");
  }
  function run(v) {
    var s = v.s || "";
    if (!s) return "文字を入力してください。";
    if (s.length > 200) return "200字以内で入力してください。";
    var u = Array.from(new TextEncoder().encode(s)), t = table(), sj = [], miss = [];
    Array.from(s).forEach(function (c) { if (t[c]) sj = sj.concat(t[c]); else miss.push(c); });
    return [
      ["UTF-8 のバイト", u.map(function (b) { return ("0" + b.toString(16)).slice(-2); }).join(" ")],
      ["UTF-8 を Shift_JIS で読む", read("shift_jis", u)],
      ["UTF-8 を Windows-1252 で読む", read("windows-1252", u)],
      ["UTF-8 を EUC-JP で読む", read("euc-jp", u)],
      ["Shift_JIS を UTF-8 で読む", miss.length ? "Shift_JIS にない字があります: " + miss.join("") : read("utf-8", sj)],
      ["URL エンコード", encodeURIComponent(s)]
    ];
  }
  KTOOL("bake", {
    fields: [{ id: "s", label: "調べたい文字", type: "text", value: "ひらがな" }],
    run: run,
    tests: [
      [{ s: "ひらがな" }, "縺ｲ繧峨′縺ｪ"],
      [{ s: "café" }, "cafÃ©"],
      [{ s: "日本" }, "%E6%97%A5%E6%9C%AC"],
      [{ s: "あ" }, "e3 81 82"]
    ]
  });
})();
