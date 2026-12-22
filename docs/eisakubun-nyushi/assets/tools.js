/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す)。入力は画面の中だけで扱う */
(function () {
  function int(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi && Math.floor(x) === x; }
  function clean(s) { return String(s).replace(/[\u2018\u2019]/g, "'"); }

  KTOOL("gosuu", {
    fields: [
      { id: "x", label: "数えたい英文 (この端末の中だけで数えます)", type: "text", value: "I don't like it." },
      { id: "c", label: "短縮形 (don't など)", type: "select", value: "1", options: [["1", "1語と数える"], ["2", "2語と数える"]] },
      { id: "h", label: "ハイフンでつないだ語", type: "select", value: "1", options: [["1", "1語と数える"], ["2", "分けて数える"]] },
      { id: "n", label: "数字だけの語", type: "select", value: "1", options: [["1", "数える"], ["0", "数えない"]] }
    ],
    run: function (v) {
      var total = 0;
      clean(v.x).split(/\s+/).forEach(function (w) {
        w = w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "");
        if (!w) return;
        if (/^[0-9][0-9.,:]*$/.test(w)) { total += v.n === "1" ? 1 : 0; return; }
        var parts = v.h === "2" ? w.split("-").filter(Boolean) : [w];
        parts.forEach(function (p) {
          total += 1;
          if (v.c === "2" && /(n't|'m|'re|'ve|'ll|'d)$|^(it|he|she|that|there|what|who|where|here|let)'s$/i.test(p)) total += 1;
        });
      });
      return "語数 " + total + "語";
    },
    tests: [
      [{ "x": "I don't like it.", "c": "1", "h": "1", "n": "1" }, "語数 4語"],
      [{ "x": "I don't like it.", "c": "2", "h": "1", "n": "1" }, "語数 5語"],
      [{ "x": "She is a well-known singer.", "c": "1", "h": "2", "n": "1" }, "語数 6語"],
      [{ "x": "We have 3 dogs, and Ken's cat.", "c": "2", "h": "1", "n": "0" }, "語数 6語"]
    ]
  });

  KTOOL("haibun", {
    fields: [{ id: "n", label: "指定の語数", value: 80 }, { id: "t", label: "使える時間(分)", value: 20 }],
    run: function (v) {
      if (!int(v.n, 20, 500)) return "語数は20〜500の整数を入れてください。";
      if (!int(v.t, 5, 90)) return "時間は5〜90の整数を入れてください。";
      var a = Math.floor(v.n * 3 / 20), m = Math.round(v.t / 5);
      return "主題文 約" + a + "語 / 理由と例 約" + (v.n - a * 2) + "語 / 結び 約" + a + "語 ・ 構想 " + m + "分 / 書く " + (v.t - m * 2) + "分 / 見直し " + m + "分";
    },
    tests: [
      [{ "n": 80, "t": 20 }, "主題文 約12語 / 理由と例 約56語 / 結び 約12語 ・ 構想 4分 / 書く 12分 / 見直し 4分"],
      [{ "n": 60, "t": 15 }, "主題文 約9語 / 理由と例 約42語 / 結び 約9語 ・ 構想 3分 / 書く 9分 / 見直し 3分"],
      [{ "n": 150, "t": 30 }, "主題文 約22語 / 理由と例 約106語 / 結び 約22語 ・ 構想 6分 / 書く 18分 / 見直し 6分"]
    ]
  });

  KTOOL("tankshuku", {
    fields: [{ id: "x", label: "短縮形を含む英文", type: "text", value: "I'm sure it's fine. We don't mind." }],
    run: function (v) {
      var keep = function (src, out) { return src.charAt(0) === src.charAt(0).toUpperCase() ? out.charAt(0).toUpperCase() + out.slice(1) : out; };
      var s = clean(v.x)
        .replace(/\bcan't\b/gi, function (m) { return keep(m, "cannot"); })
        .replace(/\bwon't\b/gi, function (m) { return keep(m, "will not"); })
        .replace(/\bshan't\b/gi, function (m) { return keep(m, "shall not"); })
        .replace(/\blet's\b/gi, function (m) { return keep(m, "let us"); })
        .replace(/n't\b/gi, " not")
        .replace(/\bI'm\b/gi, "I am")
        .replace(/'re\b/gi, " are")
        .replace(/'ve\b/gi, " have")
        .replace(/'ll\b/gi, " will")
        .replace(/\b(I|you|he|she|it|we|they)'d\b/gi, "$1 [would/had]")
        .replace(/\b(it|he|she|that|there|what|who|where)'s\b/gi, "$1 [is/has]")
        .replace(/\bhere's\b/gi, function (m) { return keep(m, "here is"); });
      return s;
    },
    tests: [
      [{ "x": "I'm sure it's fine. We don't mind." }, "I am sure it [is/has] fine. We do not mind."],
      [{ "x": "You can't park here. They'll wait." }, "You cannot park here. They will wait."],
      [{ "x": "Let's see Tom's new bike." }, "Let us see Tom's new bike."]
    ]
  });

  var VERBS = "like want play go have do study live make take get know think need look work say teach watch speak eat drink help use enjoy love swim sing write try walk practice don't".split(" ");
  var SKIP = "can will would could should may might must does did doesn't didn't can't won't wouldn't couldn't shouldn't let make makes made see saw watch watched hear heard help helps and".split(" ");
  var ADV = "always usually often sometimes also never really".split(" ");
  function third(w) {
    if (w === "have") return "has";
    if (w === "don't") return "doesn't";
    if (/(ch|sh|s|x|o)$/.test(w)) return w + "es";
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
    return w + "s";
  }
  KTOOL("santan", {
    fields: [{ id: "x", label: "調べたい英文", type: "text", value: "My sister is busy. She study English every day." }],
    run: function (v) {
      var hits = [];
      clean(v.x).split(/[.!?;,\n]+/).forEach(function (sent) {
        var w = sent.toLowerCase().split(/\s+/).map(function (s) { return s.replace(/[^a-z']/g, ""); }).filter(Boolean);
        for (var i = 0; i < w.length; i++) {
          if (w[i] !== "he" && w[i] !== "she" && w[i] !== "it") continue;
          if (i > 0 && SKIP.indexOf(w[i - 1]) >= 0) continue;
          var j = i + 1;
          while (ADV.indexOf(w[j]) >= 0) j++;
          if (VERBS.indexOf(w[j]) >= 0) hits.push(w[i] + " " + w[j] + " → " + w[i] + " " + third(w[j]));
        }
      });
      if (!hits.length) return "この簡易チェックでは見つかりませんでした (誤りがないという意味ではありません)。";
      return "気になる箇所 " + hits.length + "件: " + hits.join(" / ");
    },
    tests: [
      [{ "x": "My sister is busy. She study English every day." }, "気になる箇所 1件: she study → she studies"],
      [{ "x": "He always go by bus, but it don't stop here." }, "気になる箇所 2件: he go → he goes / it don't → it doesn't"],
      [{ "x": "Can he swim? Let it go." }, "この簡易チェックでは見つかりませんでした"]
    ]
  });

  KTOOL("nittei", {
    fields: [{ id: "d", label: "本番までの日数", value: 56 }, { id: "w", label: "週に書ける本数", value: 2 }],
    run: function (v) {
      if (!int(v.d, 1, 730) || !int(v.w, 1, 14)) return "日数は1〜730、本数は1〜14の整数で入れてください。";
      var total = Math.max(1, Math.floor(v.d * v.w / 7));
      var plan = v.d > 28 ? "型の練習と書き直しを中心に" : v.d > 7 ? "時間を計って書き、直す" : "新しい型は増やさず、直した答案を読み返す";
      return "書ける本数の目安 " + total + "本 (書き直しの日も別に取る) / " + plan;
    },
    tests: [
      [{ "d": 56, "w": 2 }, "書ける本数の目安 16本 (書き直しの日も別に取る) / 型の練習と書き直しを中心に"],
      [{ "d": 14, "w": 3 }, "書ける本数の目安 6本 (書き直しの日も別に取る) / 時間を計って書き、直す"],
      [{ "d": 5, "w": 1 }, "書ける本数の目安 1本"]
    ]
  });

  /* 英文は1行の欄だと貼りにくいので、複数行の欄に置きかえて中身を写す */
  [].forEach.call(document.querySelectorAll('.k-tool[data-tool="gosuu"],.k-tool[data-tool="tankshuku"],.k-tool[data-tool="santan"]'), function (box) {
    var one = box.querySelector("input"), area = document.createElement("textarea");
    area.className = "k-in"; area.value = one.value; area.autocomplete = "off"; one.style.display = "none";
    one.parentNode.appendChild(area);
    area.addEventListener("input", function () { one.value = area.value.replace(/\n/g, " "); one.dispatchEvent(new Event("input")); });
  });
})();
