// src/gen.py が書き出す
(function () {
  function yen(n) { return n.toLocaleString("en-US") + "円"; }
  function fl(v, u) { return u ? Math.floor(v / u) * u : Math.floor(v); }
  function calc(t, p, c, s) {
    var cap = t.cap, v;
    if (t.kind === "flat") { v = 0; t.by.forEach(function (x) { if (c >= x[0]) v = x[1]; }); return v; }
    if (t.kind === "sakura") { return c < 100 ? 0 : fl(Math.min(c * 100, p / 2, 50000), 100); }
    if (t.kind === "setagaya") { return Math.min(fl(p / 2, 100) + Math.min(fl(c / 2, 100), 5000), 35000); }
    if (t.kind === "musashino") { v = fl(p * 3 / 4 + Math.min(c * 3 / 4, 14000), 1000); return Math.min(v, s >= 150 ? 60000 : 40000); }
    if (t.by) { if (c < t.by[0][0]) return 0; t.by.forEach(function (x) { if (c >= x[0]) cap = x[1]; }); }
    return Math.min(fl(p * t.num / t.den, t.unit), cap);
  }
  function make(name, t, fields, tests) {
    KTOOL(name, {
      fields: fields,
      run: function (v) {
        var p = Number(v.p || 0), c = Number(v.c || 0), s = Number(v.s || 0);
        var miss = fields.some(function (f) { return f.id !== "c" || t.kind !== "musashino" && t.kind !== "setagaya" ? !(Number(v[f.id]) > 0) : Number(v[f.id]) < 0 || v[f.id] === ""; });
        if (miss) return "数字を入れてください。";
        var r = calc(t, p, c, s);
        if (r === 0) return "入力した容量は、補助の対象の下限に届きません。";
        var more = t.unit || t.kind !== "rate" ? "" : "(端数の扱いは窓口で確認)";
        return "補助額の目安は " + yen(r) + more + (t.note ? "。" + t.note : "");
      },
      tests: tests.map(function (x) { return [x[0], yen(x[1])]; })
    });
  }
  make("hojo_ageo", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "購入費と設置費の合計(税込み・円)", "type": "number", "value": 37800}], [[{"p": 37800}, 18000], [{"p": 80000}, 30000]]);
  make("hojo_asaka", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 20000, "by": null, "note": "令和8年度の条件です。受付は終了しています。"}, [{"id": "p", "label": "雨水貯留槽の設置費用(円・戸建て)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 50000}, 20000]]);
  make("hojo_kawaguchi", {"kind": "rate", "num": 1, "den": 2, "unit": 100, "cap": 24000, "by": null, "note": "市内業者を使う場合の目安です。それ以外は上限20,000円です。"}, [{"id": "p", "label": "設置費(円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 60000}, 24000]]);
  make("hojo_kawagoe", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 19000, "by": null, "note": "2基の場合は合計の限度額が38,000円です。"}, [{"id": "p", "label": "小型貯留槽1基の設置工事の経費(円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 60000}, 19000]]);
  make("hojo_sayama", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "設置工事に要した経費(円)", "type": "number", "value": 40000}], [[{"p": 40000}, 20000], [{"p": 90000}, 30000]]);
  make("hojo_satte", {"kind": "rate", "num": 1, "den": 2, "unit": 100, "cap": 20000, "by": null, "note": null}, [{"id": "p", "label": "貯留槽1基の購入と設置の費用(円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 70000}, 20000]]);
  make("hojo_shiki", {"kind": "rate", "num": 2, "den": 3, "unit": null, "cap": 50000, "by": null, "note": null}, [{"id": "p", "label": "工事に要した費用(円)", "type": "number", "value": 30000}], [[{"p": 30000}, 20000], [{"p": 90000}, 50000]]);
  make("hojo_toda", {"kind": "rate", "num": 1, "den": 2, "unit": 100, "cap": 50000, "by": null, "note": null}, [{"id": "p", "label": "設置の経費(円)", "type": "number", "value": 85300}], [[{"p": 85300}, 42600], [{"p": 130000}, 50000]]);
  make("hojo_niiza", {"kind": "rate", "num": 1, "den": 2, "unit": 100, "cap": 10000, "by": null, "note": null}, [{"id": "p", "label": "設置に要した額(円)", "type": "number", "value": 15000}], [[{"p": 15000}, 7500], [{"p": 40000}, 10000]]);
  make("hojo_hasuda", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 20000, "by": null, "note": null}, [{"id": "p", "label": "設置にかかった費用(円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 60000}, 20000]]);
  make("hojo_hanyu", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "購入費と工事費の合計(円)", "type": "number", "value": 45000}], [[{"p": 45000}, 22000], [{"p": 80000}, 30000]]);
  make("hojo_fujimi", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "設置に要した費用(円)", "type": "number", "value": 25000}], [[{"p": 25000}, 12000], [{"p": 90000}, 30000]]);
  make("hojo_yashio", {"kind": "rate", "num": 2, "den": 3, "unit": null, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "市販の貯留槽の費用(円)", "type": "number", "value": 30000}], [[{"p": 30000}, 20000], [{"p": 90000}, 30000]]);
  make("hojo_wako", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 20000, "by": null, "note": null}, [{"id": "p", "label": "設置に要した費用(円・戸建て)", "type": "number", "value": 15000}], [[{"p": 15000}, 7000], [{"p": 60000}, 20000]]);
  make("hojo_warabi", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 50000, "by": null, "note": null}, [{"id": "p", "label": "本体額と工事費の合計(税込み・円)", "type": "number", "value": 60000}], [[{"p": 60000}, 30000], [{"p": 130000}, 50000]]);
  make("hojo_misato", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 35000, "by": null, "note": null}, [{"id": "p", "label": "転用工事費(円)", "type": "number", "value": 50000}], [[{"p": 50000}, 25000], [{"p": 100000}, 35000]]);
  make("hojo_chiba", {"kind": "flat", "num": 1, "den": 1, "unit": null, "cap": 25000, "by": [[100, 18000], [200, 25000]], "note": null}, [{"id": "c", "label": "タンクの容量(L)", "type": "number", "value": 150}], [[{"c": 150}, 18000], [{"c": 200}, 25000]]);
  make("hojo_ichikawa", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 25000, "by": null, "note": null}, [{"id": "p", "label": "雨どい取付型の購入費と設置費(円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 70000}, 25000]]);
  make("hojo_funabashi", {"kind": "rate", "num": 1, "den": 1, "unit": 1000, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "経費(消費税を除く・円)", "type": "number", "value": 22800}], [[{"p": 22800}, 22000], [{"p": 50000}, 30000]]);
  make("hojo_matsudo", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 30000, "by": [[100, 20000], [300, 30000]], "note": null}, [{"id": "p", "label": "購入・設置の費用(円)", "type": "number", "value": 33500}, {"id": "c", "label": "タンクの容量(L)", "type": "number", "value": 140}], [[{"p": 33500, "c": 140}, 16000], [{"p": 65000, "c": 500}, 30000]]);
  make("hojo_noda", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 50000, "by": [[100, 20000], [300, 30000], [1000, 50000]], "note": null}, [{"id": "p", "label": "設置に要する費用(1基・円)", "type": "number", "value": 30000}, {"id": "c", "label": "タンクの容量(L)", "type": "number", "value": 200}], [[{"p": 30000, "c": 200}, 15000], [{"p": 90000, "c": 500}, 30000]]);
  make("hojo_mobara", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 25000, "by": null, "note": null}, [{"id": "p", "label": "設備材料費と工事費の合計(1基・円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 80000}, 25000]]);
  make("hojo_narita", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "購入・設置の費用(円)", "type": "number", "value": 25000}], [[{"p": 25000}, 12000], [{"p": 80000}, 30000]]);
  make("hojo_sakura", {"kind": "sakura", "num": 1, "den": 2, "unit": 100, "cap": 50000, "by": null, "note": null}, [{"id": "p", "label": "設置費(円)", "type": "number", "value": 30000}, {"id": "c", "label": "貯留量(L)", "type": "number", "value": 200}], [[{"p": 30000, "c": 200}, 15000], [{"p": 40000, "c": 100}, 10000]]);
  make("hojo_abiko", {"kind": "rate", "num": 1, "den": 1, "unit": 1000, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "1基の設置費用(円)", "type": "number", "value": 18500}], [[{"p": 18500}, 18000], [{"p": 60000}, 30000]]);
  make("hojo_yokohama", {"kind": "rate", "num": 1, "den": 2, "unit": 100, "cap": 20000, "by": null, "note": null}, [{"id": "p", "label": "タンクと付属品の購入価格(税込み・円)", "type": "number", "value": 36500}], [[{"p": 36500}, 18200], [{"p": 70000}, 20000]]);
  make("hojo_kawasaki", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 40000, "by": null, "note": null}, [{"id": "p", "label": "購入費用(消費税を除く・円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 100000}, 40000]]);
  make("hojo_fujisawa", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 15000, "by": null, "note": "令和8年度の条件です。受付は終了しています。"}, [{"id": "p", "label": "本体購入金額(円)", "type": "number", "value": 20000}], [[{"p": 20000}, 10000], [{"p": 50000}, 15000]]);
  make("hojo_yamato", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 15000, "by": null, "note": "令和8年度の条件です。受付は終了しています。"}, [{"id": "p", "label": "本体価格(税込み・円)", "type": "number", "value": 25000}], [[{"p": 25000}, 12000], [{"p": 40000}, 15000]]);
  make("hojo_setagaya", {"kind": "setagaya", "num": 1, "den": 2, "unit": 100, "cap": 35000, "by": null, "note": null}, [{"id": "p", "label": "本体購入費(円)", "type": "number", "value": 30000}, {"id": "c", "label": "設置経費(円・自分で付けるなら0)", "type": "number", "value": 4000}], [[{"p": 30000, "c": 4000}, 17000], [{"p": 80000, "c": 20000}, 35000]]);
  make("hojo_ota", {"kind": "rate", "num": 2, "den": 3, "unit": 100, "cap": 40000, "by": null, "note": null}, [{"id": "p", "label": "小型タンクの本体と工事の税込み合計(円・個人)", "type": "number", "value": 30000}], [[{"p": 30000}, 20000], [{"p": 90000}, 40000]]);
  make("hojo_sumida", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 50000, "by": null, "note": null}, [{"id": "p", "label": "本体価格と設置経費の合計(消費税・配送費を除く・円)", "type": "number", "value": 60000}], [[{"p": 60000}, 30000], [{"p": 150000}, 50000]]);
  make("hojo_itabashi", {"kind": "rate", "num": 1, "den": 2, "unit": 1000, "cap": 22000, "by": null, "note": null}, [{"id": "p", "label": "タンクと架台の購入額(税込み・円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 60000}, 22000]]);
  make("hojo_nerima", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 25000, "by": null, "note": null}, [{"id": "p", "label": "本体価格(消費税込み・円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 60000}, 25000]]);
  make("hojo_meguro", {"kind": "rate", "num": 1, "den": 1, "unit": null, "cap": 56000, "by": null, "note": null}, [{"id": "p", "label": "タンクの工事に要した額(円)", "type": "number", "value": 40000}], [[{"p": 40000}, 40000], [{"p": 90000}, 56000]]);
  make("hojo_kita", {"kind": "rate", "num": 1, "den": 2, "unit": 100, "cap": 25000, "by": null, "note": null}, [{"id": "p", "label": "1台の設置工事の額(消費税込・円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 70000}, 25000]]);
  make("hojo_suginami", {"kind": "rate", "num": 1, "den": 2, "unit": null, "cap": 20000, "by": null, "note": null}, [{"id": "p", "label": "本体価格(税抜・値引き後・円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 50000}, 20000]]);
  make("hojo_koganei", {"kind": "rate", "num": 1, "den": 2, "unit": 10, "cap": 30000, "by": null, "note": null}, [{"id": "p", "label": "購入金額(税込み・送料と工事費を除く・円)", "type": "number", "value": 25000}], [[{"p": 25000}, 12500], [{"p": 80000}, 30000]]);
  make("hojo_musashino", {"kind": "musashino", "num": 3, "den": 4, "unit": 1000, "cap": 60000, "by": null, "note": null}, [{"id": "p", "label": "本体価格(税抜・円)", "type": "number", "value": 40000}, {"id": "c", "label": "設置費(税抜・円。無ければ0)", "type": "number", "value": 10000}, {"id": "s", "label": "貯水量(L)", "type": "number", "value": 200}], [[{"p": 40000, "c": 10000, "s": 200}, 37000], [{"p": 100000, "c": 40000, "s": 100}, 40000]]);
  make("hojo_chofu", {"kind": "rate", "num": 1, "den": 2, "unit": 100, "cap": 35000, "by": null, "note": null}, [{"id": "p", "label": "購入費と設置費(消費税を除く・円)", "type": "number", "value": 41500}], [[{"p": 41500}, 20700], [{"p": 83000}, 35000]]);
  make("hojo_fuchu", {"kind": "rate", "num": 1, "den": 4, "unit": 1000, "cap": 10000, "by": null, "note": "令和8年度の条件です。受付は終了しています。"}, [{"id": "p", "label": "本体と架台の購入費(円)", "type": "number", "value": 30000}], [[{"p": 30000}, 7000], [{"p": 80000}, 10000]]);
  make("hojo_hachioji", {"kind": "rate", "num": 1, "den": 2, "unit": 100, "cap": 25000, "by": null, "note": null}, [{"id": "p", "label": "本体と部品の購入価格(税込み・円)", "type": "number", "value": 30000}], [[{"p": 30000}, 15000], [{"p": 80000}, 25000]]);
  make("hojo_musashimurayama", {"kind": "rate", "num": 3, "den": 4, "unit": null, "cap": 35000, "by": null, "note": null}, [{"id": "p", "label": "本体購入価格(円)", "type": "number", "value": 20000}], [[{"p": 20000}, 15000], [{"p": 80000}, 35000]]);
})();
