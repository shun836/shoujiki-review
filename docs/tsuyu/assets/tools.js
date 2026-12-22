/* 式は rules.py の t_denki などと同じ。tests は rules.py が読んで解き直す */
(function () {
  var HEINEN = {"okinawa":[5,10],"amami":[5,12],"kyushu-nanbu":[5,30],"kyushu-hokubu":[6,4],"shikoku":[6,5],"chugoku":[6,6],"kinki":[6,6],"tokai":[6,6],"kanto-koshin":[6,7],"hokuriku":[6,11],"tohoku-nanbu":[6,12],"tohoku-hokubu":[6,15]};
  var REG = [["okinawa", "沖縄"], ["amami", "奄美"], ["kyushu-nanbu", "九州南部"], ["kyushu-hokubu", "九州北部"], ["shikoku", "四国"], ["chugoku", "中国"], ["kinki", "近畿"], ["tokai", "東海"], ["kanto-koshin", "関東甲信"], ["hokuriku", "北陸"], ["tohoku-nanbu", "東北南部"], ["tohoku-hokubu", "東北北部"]];
  function num(x, d) { var p = Math.pow(10, d === undefined ? 1 : d); return String(Math.round(x * p) / p); }
  function ok(x, lo, hi) { return typeof x === "number" && x >= lo && x <= hi; }

  KTOOL("denki", {
    fields: [{ id: "w", label: "除湿機の消費電力 (W。本体の表示か説明書の値)", value: "225" }, { id: "h", label: "1日に運転する時間", value: "4" },
      { id: "days", label: "日数", value: "30" }, { id: "t", label: "電力量の単価 (円/kWh。検針票の値に置き換えられます)", value: "31" }],
    run: function (v) {
      if (!ok(v.w, 1, 3000) || !ok(v.h, 0, 24) || !ok(v.days, 0, 366) || !ok(v.t, 0, 200)) return "消費電力は1〜3000、時間は0〜24で入れてください。";
      var kwh = v.w * v.h * v.days / 1000;
      return [["使う電力量", num(kwh, 2) + "kWh"], ["電気代の目安", "約" + Math.round(kwh * v.t) + "円"], ["1時間あたり", "約" + num(v.w * v.t / 1000) + "円"]];
    },
    tests: [[{"w":225,"h":4,"days":30,"t":31}, "電気代の目安 約837円"], [{"w":225,"h":8,"days":30,"t":31}, "使う電力量 54kWh"], [{"w":700,"h":4,"days":30,"t":31}, "電気代の目安 約2604円"], [{"w":225,"h":1,"days":1,"t":31}, "1時間あたり 約7円"]]
  });

  KTOOL("hoshi", {
    fields: [{ id: "shirt", label: "ハンガーで干すシャツなどの枚数", value: "10" }, { id: "pitch", label: "シャツ1枚ぶんの幅 (すき間こみ, cm)", value: "8.25" },
      { id: "towel", label: "竿に掛けるタオルの枚数", value: "4" }, { id: "tw", label: "タオル1枚の掛け幅 (cm)", value: "34" },
      { id: "gap", label: "タオルの間のすき間 (cm)", value: "10" }, { id: "pole", label: "竿や物干し1本の長さ (cm)", value: "150" }],
    run: function (v) {
      if (!ok(v.shirt, 0, 200) || !ok(v.towel, 0, 200) || !ok(v.pitch, 1, 100) || !ok(v.tw, 1, 200) || !ok(v.gap, 0, 100) || !ok(v.pole, 10, 1000)) return "枚数は0以上、長さは正の数で入れてください。";
      var len = v.shirt * v.pitch + v.towel * (v.tw + v.gap);
      return [["必要な長さ", "約" + num(len) + "cm"], ["竿の本数の目安", Math.ceil(len / v.pole) + "本"]];
    },
    tests: [[{"shirt":20,"pitch":8.25,"towel":0,"tw":34,"gap":10,"pole":165}, "必要な長さ 約165cm"], [{"shirt":10,"pitch":8.25,"towel":4,"tw":34,"gap":10,"pole":150}, "竿の本数の目安 2本"], [{"shirt":0,"pitch":8,"towel":3,"tw":40,"gap":10,"pole":150}, "必要な長さ 約150cm"]]
  });

  KTOOL("kasa", {
    fields: [{ id: "rib", label: "親骨の長さ (cm)", value: "58" }, { id: "curve", label: "傘の丸み (横から見た形)", type: "select", options: [["40", "浅い (平たい形)"], ["60", "中くらい"], ["90", "深い (ドーム形)"]], value: "60" },
      { id: "body", label: "荷物をふくむ体の横幅 (cm)", value: "50" }],
    run: function (v) {
      var phi = Number(v.curve) * Math.PI / 180;
      if (!ok(v.rib, 20, 100) || !ok(v.body, 10, 150)) return "親骨は20〜100cm、体の幅は10〜150cmで入れてください。";
      var dia = 2 * v.rib * Math.sin(phi) / phi;
      return [["広げた幅の計算値", "約" + Math.round(dia) + "cm"], ["体の左右の余り", "片側約" + Math.round((dia - v.body) / 2) + "cm"], ["親骨の2倍", num(2 * v.rib) + "cm"]];
    },
    tests: [[{"rib":60,"curve":"60","body":50}, "広げた幅の計算値 約99cm"], [{"rib":50,"curve":"40","body":50}, "広げた幅の計算値 約92cm"], [{"rib":58,"curve":"90","body":50}, "体の左右の余り 片側約12cm"]]
  });

  KTOOL("ato", {
    fields: [{ id: "r", label: "地域", type: "select", options: REG, value: "kanto-koshin" }, { id: "d", label: "今日の日付", type: "date", value: "2027-04-01" }],
    run: function (v) {
      var h = HEINEN[v.r], d = new Date(v.d + "T00:00:00Z");
      if (!h || isNaN(d.getTime())) return "地域と日付を入れてください。";
      var y = d.getUTCFullYear(), x = new Date(Date.UTC(y, h[0] - 1, h[1]));
      if (x < d) { y += 1; x = new Date(Date.UTC(y, h[0] - 1, h[1])); }
      return [["次の平年の梅雨入り", y + "年" + h[0] + "月" + h[1] + "日ごろ"], ["あと", Math.round((x - d) / 86400000) + "日"]];
    },
    tests: [[{"r":"kanto-koshin","d":"2027-04-01"}, "あと 67日"], [{"r":"okinawa","d":"2027-05-11"}, "次の平年の梅雨入り 2028年5月10日ごろ"], [{"r":"tohoku-hokubu","d":"2027-06-15"}, "あと 0日"]]
  });
})();
