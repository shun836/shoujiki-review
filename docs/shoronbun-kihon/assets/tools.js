/* 計算の式は rules.py と同じ。tests は JSON の書き方にそろえる (rules.py が読んで解き直す)。入力は画面の中だけで扱う */
(function () {
  function int(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi && Math.floor(x) === x; }

  KTOOL("jisuu", {
    fields: [{ id: "n", label: "指定の字数", value: 800 }],
    run: function (v) {
      if (!int(v.n, 100, 4000)) return "100〜4000の整数を入れてください。";
      var a = Math.round(v.n * 2 / 10), b = v.n - a * 2;
      return "序論 約" + a + "字 / 本論 約" + b + "字 / 結論 約" + a + "字 (8割は" + Math.ceil(v.n * 8 / 10) + "字)";
    },
    tests: [
      [{ "n": 800 }, "序論 約160字 / 本論 約480字 / 結論 約160字 (8割は640字)"],
      [{ "n": 600 }, "本論 約360字"],
      [{ "n": 1200 }, "序論 約240字 / 本論 約720字"]
    ]
  });
  KTOOL("jikan", {
    fields: [{ id: "t", label: "試験の時間(分)", value: 60 }, { id: "k", label: "問題の型", type: "select", value: "n", options: [["n", "課題文なし"], ["y", "長い課題文あり"]] }],
    run: function (v) {
      if (!int(v.t, 20, 240)) return "20〜240の整数を入れてください。";
      var a = Math.round(v.t * (v.k === "y" ? 35 : 25) / 100), c = Math.floor(v.t * 15 / 100);
      return "読み・構想 " + a + "分 / 書く " + (v.t - a - c) + "分 / 見直し " + c + "分";
    },
    tests: [
      [{ "t": 60, "k": "n" }, "読み・構想 15分 / 書く 36分 / 見直し 9分"],
      [{ "t": 90, "k": "n" }, "読み・構想 23分 / 書く 54分 / 見直し 13分"],
      [{ "t": 120, "k": "n" }, "読み・構想 30分 / 書く 72分 / 見直し 18分"],
      [{ "t": 60, "k": "y" }, "読み・構想 21分 / 書く 30分 / 見直し 9分"]
    ]
  });
  KTOOL("hanashi", {
    fields: [{ id: "s", label: "話す時間(秒)", value: 60 }, { id: "n", label: "原稿の字数(分かれば)", value: 300 }],
    run: function (v) {
      if (!int(v.s, 10, 600)) return "秒は10〜600の整数を入れてください。";
      var out = v.s + "秒の目安は約" + (v.s * 5) + "字";
      if (int(v.n, 1, 5000)) out += " / " + v.n + "字を話す時間の目安は約" + Math.round(v.n / 5) + "秒";
      return out;
    },
    tests: [
      [{ "s": 60, "n": 300 }, "60秒の目安は約300字 / 300字を話す時間の目安は約60秒"],
      [{ "s": 30, "n": 450 }, "30秒の目安は約150字 / 450字を話す時間の目安は約90秒"],
      [{ "s": 90, "n": 600 }, "90秒の目安は約450字 / 600字を話す時間の目安は約120秒"]
    ]
  });
  KTOOL("bun", {
    fields: [{ id: "x", label: "調べたい文章(この端末の中だけで調べます)", type: "text", value: "私は賛成だ。理由は二つあります。" }],
    run: function (v) {
      var list = String(v.x).split(/[。！？!?\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!list.length) return "文章を入れてください。";
      var max = 0, long = 0, desu = 0, dearu = 0;
      list.forEach(function (s) {
        var t = s.replace(/[」』)）]+$/, ""), n = s.length;
        if (n > max) max = n;
        if (n > 60) long++;
        if (/(です|ます|でした|ました|ません|でしょう|ましょう)(か|ね|よ)?$/.test(t)) desu++;
        else if (/(だ|である|だった|であった|ない|だろう|であろう|る|た|い)$/.test(t)) dearu++;
      });
      var mix = desu && dearu ? "混ざっています" : desu ? "です・ます調" : dearu ? "だ・である調" : "判定できません";
      return "文の数 " + list.length + " / いちばん長い文 " + max + "字 / 60字を超える文 " + long + " / 文末: " + mix + " (です・ます " + desu + "、だ・である " + dearu + ")";
    },
    tests: [
      [{ "x": "私は賛成だ。理由は二つあります。" }, "文の数 2 / いちばん長い文 9字 / 60字を超える文 0 / 文末: 混ざっています (です・ます 1、だ・である 1)"],
      [{ "x": "私は賛成である。理由は二つある。" }, "文末: だ・である調"],
      [{ "x": "私は賛成です。理由は二つあります。" }, "文末: です・ます調"]
    ]
  });
  KTOOL("nittei", {
    fields: [{ id: "d", label: "本番までの日数", value: 28 }, { id: "w", label: "週に書ける本数", value: 2 }],
    run: function (v) {
      if (!int(v.d, 1, 365) || !int(v.w, 1, 14)) return "日数は1〜365、本数は1〜14の整数で入れてください。";
      var total = Math.max(1, Math.floor(v.d * v.w / 7)), last = Math.min(7, v.d);
      var plan = v.d > 14 ? "前半は型の練習、残り14日から時間を計る" : v.d > 7 ? "すぐに時間を計って書き、直す" : "新しい型は増やさず、直しを読み返す";
      return "書ける本数の目安 " + total + "本 / 最後の" + last + "日は見直し中心 / " + plan;
    },
    tests: [
      [{ "d": 28, "w": 2 }, "書ける本数の目安 8本 / 最後の7日は見直し中心 / 前半は型の練習"],
      [{ "d": 10, "w": 3 }, "書ける本数の目安 4本 / 最後の7日は見直し中心 / すぐに時間を計って書き"],
      [{ "d": 3, "w": 2 }, "書ける本数の目安 1本 / 最後の3日は見直し中心 / 新しい型は増やさず"]
    ]
  });

  /* 文章チェックは1行の入力欄だと貼りにくいので、複数行の欄に置きかえて中身を写す */
  [].forEach.call(document.querySelectorAll('.k-tool[data-tool="bun"]'), function (box) {
    var one = box.querySelector("input"), area = document.createElement("textarea");
    area.className = "k-in"; area.value = one.value; area.autocomplete = "off"; one.hidden = true; one.style.display = "none";
    one.parentNode.appendChild(area);
    area.addEventListener("input", function () { one.value = area.value.replace(/\n/g, "。"); one.dispatchEvent(new Event("input")); });
  });
})();
