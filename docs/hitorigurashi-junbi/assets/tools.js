/* 目安の数はすべて当サイトの仮定。tests の中身は JSON の書き方にそろえる (rules.py が読んで検算する) */
(function () {
  function pos() { return [].every.call(arguments, function (x) { return x > 0; }); }
  function nn() { return [].every.call(arguments, function (x) { return x >= 0; }); }
  KTOOL("nokori", {
    fields: [{ id: "pw", label: "置き場の幅 (cm)", value: 60 }, { id: "pd", label: "置き場の奥行き (cm)", value: 65 }, { id: "ph", label: "置き場の高さ (cm)", value: 180 },
      { id: "w", label: "置く物の幅 (cm)", value: 48 }, { id: "d", label: "置く物の奥行き (cm)", value: 58 }, { id: "h", label: "置く物の高さ (cm)", value: 150 },
      { id: "s", label: "左右に空ける合計 (cm・説明書の値)", value: 4 }, { id: "b", label: "背面に空ける (cm)", value: 5 }, { id: "t", label: "上に空ける (cm)", value: 5 }],
    run: function (v) {
      if (!pos(v.pw, v.pd, v.ph, v.w, v.d, v.h) || !nn(v.s, v.b, v.t)) return "寸法は0より大きい数、すき間は0以上で入れてください。";
      var a = v.pw - v.w - v.s, c = v.pd - v.d - v.b, e = v.ph - v.h - v.t;
      return [["幅の残り", a + "cm"], ["奥行きの残り", c + "cm"], ["高さの残り", e + "cm"], ["判定", a >= 0 && c >= 0 && e >= 0 ? "寸法の上では収まる" : "収まらない所がある"]];
    },
    tests: [[{"pw":60,"pd":65,"ph":180,"w":48,"d":58,"h":150,"s":4,"b":5,"t":5}, "幅の残り 8cm"], [{"pw":50,"pd":65,"ph":180,"w":48,"d":58,"h":150,"s":4,"b":5,"t":5}, "収まらない"]]
  });
  KTOOL("curtain", {
    fields: [{ id: "r", label: "レールの固定ランナーの間 (cm)", value: 180 }, { id: "m", label: "窓の形", type: "select", options: [["h", "床まである窓"], ["k", "腰の高さの窓"]] },
      { id: "l", label: "ランナーの輪の下から床 (腰窓は窓枠の下端) まで (cm)", value: 200 }],
    run: function (v) {
      if (!pos(v.r, v.l)) return "寸法は0より大きい数を入れてください。";
      var w = Math.ceil(v.r * 105 / 100), drop = v.m === "h" ? v.l - 1 : v.l + 15;
      return [["仕上がりの幅の合計", w + "cm以上"], ["2枚に分けると1枚", Math.ceil(w / 2) + "cm以上"], ["丈の目安", drop + "cm"]];
    },
    tests: [[{"r":180,"m":"h","l":200}, "1枚 95cm以上"], [{"r":180,"m":"h","l":200}, "丈の目安 199cm"], [{"r":100,"m":"k","l":90}, "丈の目安 105cm"]]
  });
  KTOOL("tap", {
    fields: [{ id: "a", label: "タップの定格 (A)", value: 15 }, { id: "p", label: "つなぐ物1 (W)", value: 1000 }, { id: "q", label: "つなぐ物2 (W)", value: 700 },
      { id: "r", label: "つなぐ物3 (W)", value: 0 }, { id: "s", label: "つなぐ物4 (W)", value: 0 }],
    run: function (v) {
      if (!pos(v.a) || !nn(v.p, v.q, v.r, v.s)) return "定格は0より大きく、電力は0以上で入れてください。";
      var max = v.a * 100, sum = v.p + v.q + v.r + v.s;
      return [["合計の電力", sum + "W"], ["定格で使える目安 (100V)", max + "W"], ["判定", sum > max ? "超えているので分ける" : "定格の範囲内 (熱を出す家電は壁の口へ)"]];
    },
    tests: [[{"a":15,"p":1000,"q":700,"r":0,"s":0}, "超えているので分ける"], [{"a":15,"p":300,"q":200,"r":0,"s":0}, "合計の電力 500W"], [{"a":12,"p":1200,"q":1,"r":0,"s":0}, "超えている"]]
  });
  KTOOL("kome", {
    fields: [{ id: "n", label: "1日に家でご飯を食べる回数", value: 1 }, { id: "g", label: "1食の量 (合)", value: 1 }, { id: "d", label: "日数", value: 30 }],
    run: function (v) {
      if (!nn(v.n, v.g, v.d)) return "0以上の数を入れてください。";
      var go = Math.round(v.n * v.g * v.d * 10) / 10;
      return [["米の量", go + "合"], ["重さの目安 (1合150g)", (go * 0.15).toFixed(2) + "kg"]];
    },
    tests: [[{"n":1,"g":1,"d":30}, "米の量 30合"], [{"n":1,"g":1,"d":30}, "4.50kg"], [{"n":2,"g":0.5,"d":30}, "米の量 30合"]]
  });
  KTOOL("reizou", {
    fields: [{ id: "p", label: "人数", value: 1 }, { id: "m", label: "まとめ買い・冷凍を多く使う", type: "select", options: [["n", "いいえ"], ["y", "はい"]] }],
    run: function (v) {
      if (!(v.p >= 1)) return "人数は1以上にしてください。";
      return "容量の目安は約" + (100 + 70 * v.p + (v.m === "y" ? 50 : 0)) + "L (当サイトの仮定)";
    },
    tests: [[{"p":1,"m":"n"}, "約170L"], [{"p":1,"m":"y"}, "約220L"], [{"p":2,"m":"n"}, "約240L"]]
  });
  KTOOL("gomi", {
    fields: [{ id: "v", label: "1日に出る量 (L)", value: 5 }, { id: "d", label: "収集の間隔 (日)", value: 4 }],
    run: function (v) {
      if (!pos(v.v, v.d)) return "0より大きい数を入れてください。";
      return "ごみ箱の容量の目安は" + Math.ceil(v.v * v.d * 12 / 10) + "L以上 (余裕2割)";
    },
    tests: [[{"v":5,"d":4}, "24L以上"], [{"v":3,"d":7}, "26L以上"]]
  });
  KTOOL("monohoshi", {
    fields: [{ id: "h", label: "ハンガーの服 (枚)", value: 5 }, { id: "t", label: "タオル (枚)", value: 3 }, { id: "p", label: "ピンチハンガー (個)", value: 1 }],
    run: function (v) {
      if (!nn(v.h, v.t, v.p)) return "0以上の数を入れてください。";
      return "物干しの長さは約" + Math.ceil((v.h * 25 + v.t * 45 + v.p * 40) * 12 / 10) + "cm (余裕2割を足した値)";
    },
    tests: [[{"h":5,"t":3,"p":1}, "約360cm"], [{"h":0,"t":0,"p":0}, "約0cm"]]
  });
  KTOOL("hako", {
    fields: [{ id: "w", label: "収納の内側の幅 (cm)", value: 80 }, { id: "d", label: "内側の奥行き (cm)", value: 55 }, { id: "h", label: "内側の高さ (cm)", value: 60 },
      { id: "a", label: "ケースの幅 (cm)", value: 39 }, { id: "b", label: "ケースの奥行き (cm)", value: 53 }, { id: "c", label: "ケースの高さ (cm)", value: 23 }],
    run: function (v) {
      if (!pos(v.w, v.d, v.h, v.a, v.b, v.c)) return "寸法は0より大きい数を入れてください。";
      if (v.b > v.d) return "奥行きが足りないので、このケースは扉に当たります。";
      var x = Math.floor(v.w / v.a), y = Math.floor(v.h / v.c);
      return "横に" + x + "個 × 縦に" + y + "段 = " + (x * y) + "個 (すき間は見ていない値)";
    },
    tests: [[{"w":80,"d":55,"h":60,"a":39,"b":53,"c":23}, "= 4個"], [{"w":80,"d":50,"h":60,"a":39,"b":53,"c":23}, "扉に当たります"]]
  });
  KTOOL("yotei", {
    fields: [{ id: "d", label: "入居する日", type: "date", value: "2027-03-27" }],
    run: function (v) {
      var t = Date.parse(v.d + "T00:00:00Z");
      if (isNaN(t)) return "日付を入れてください。";
      var W = "日月火水木金土";
      function f(n) { var x = new Date(t + n * 86400000); return (x.getUTCMonth() + 1) + "月" + x.getUTCDate() + "日(" + W[x.getUTCDay()] + ")"; }
      return [["予算と内見 (60日前)", f(-60)], ["大きい物を決める (30日前)", f(-30)], ["日用品の計画 (14日前)", f(-14)], ["手荷物の準備 (7日前)", f(-7)], ["入居日", f(0)], ["道具を足す (7日後)", f(7)], ["見直し (30日後)", f(30)]];
    },
    tests: [[{"d":"2027-03-27"}, "予算と内見 (60日前) 1月26日(火)"], [{"d":"2027-03-27"}, "入居日 3月27日(土)"], [{"d":"2027-03-27"}, "見直し (30日後) 4月26日(月)"]]
  });
  KTOOL("yosan", {
    fields: [{ id: "a", label: "初期費用 (円)", value: 0 }, { id: "b", label: "家具・家電 (円)", value: 0 }, { id: "c", label: "日用品 (円)", value: 0 }, { id: "d", label: "引っ越し (円)", value: 0 },
      { id: "r", label: "予備の割合 (%)", value: 10 }, { id: "s", label: "使える貯え (円)", value: 0 }],
    run: function (v) {
      if (!nn(v.a, v.b, v.c, v.d, v.r, v.s)) return "0以上の数を入れてください。";
      var sum = v.a + v.b + v.c + v.d, all = sum + Math.ceil(sum * v.r / 100), rest = v.s - all;
      return [["項目の合計", sum + "円"], ["予備を足した額", all + "円"], [rest >= 0 ? "残る額" : "足りない額", Math.abs(rest) + "円"]];
    },
    tests: [[{"a":1000,"b":2000,"c":300,"d":700,"r":10,"s":5000}, "予備を足した額 4400円"], [{"a":1000,"b":2000,"c":300,"d":700,"r":10,"s":4000}, "足りない額 400円"]]
  });
  KTOOL("kariru", {
    fields: [{ id: "p", label: "買う値段 (配達・設置込み・円)", value: 0 }, { id: "x", label: "手放すときの処分費 (円)", value: 0 }, { id: "u", label: "手放すときに戻る額 (円)", value: 0 },
      { id: "m", label: "月のレンタル料 (円)", value: 0 }, { id: "i", label: "レンタルの初回・返却の費用 (円)", value: 0 }, { id: "n", label: "使う月数", value: 12 }],
    run: function (v) {
      if (!nn(v.p, v.x, v.u, v.m, v.i, v.n)) return "0以上の数を入れてください。";
      var buy = v.p + v.x - v.u, rent = v.m * v.n + v.i;
      return [["買う場合の実質", buy + "円"], ["借りる場合の合計", rent + "円"], ["比べると", buy === rent ? "同じ" : (buy < rent ? "買うほうが" : "借りるほうが") + Math.abs(buy - rent) + "円少ない"]];
    },
    tests: [[{"p":30000,"x":3000,"u":5000,"m":2000,"i":1000,"n":12}, "借りるほうが3000円少ない"], [{"p":30000,"x":3000,"u":5000,"m":2000,"i":1000,"n":24}, "買うほうが21000円少ない"]]
  });
  KTOOL("atode", {
    fields: [{ id: "n", label: "1週間に使う回数", value: 1 }, { id: "o", label: "置き場を測ってある", type: "select", options: [["n", "いいえ"], ["y", "はい"]] },
      { id: "k", label: "代わりになる物がある", type: "select", options: [["y", "はい"], ["n", "いいえ"]] }],
    run: function (v) {
      if (!nn(v.n)) return "回数を入れてください。";
      var s = (v.n >= 3 ? 1 : 0) + (v.o === "y" ? 1 : 0) + (v.k === "n" ? 1 : 0);
      return s + "点。" + (s >= 2 ? "今買う候補です" : "暮らしてから決めても遅くありません");
    },
    tests: [[{"n":1,"o":"n","k":"y"}, "0点"], [{"n":5,"o":"y","k":"n"}, "3点。今買う候補"]]
  });
})();
