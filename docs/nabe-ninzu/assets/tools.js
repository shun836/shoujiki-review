function nabeSize(n) {
  if (n <= 2) return "直径18cm";
  if (n <= 3) return "直径21cm";
  if (n <= 5) return "直径24cm";
  if (n <= 6) return "直径27cm";
  if (n <= 8) return "直径30cm";
  return "鍋を2つに分ける";
}
KTOOL("ninzu", {
  fields: [{ id: "a", label: "大人の人数", value: "4" }, { id: "k", label: "子どもの人数", value: "0" }],
  run: function (v, f) {
    var a = v.a, k = v.k, n = a + k;
    if (!(a >= 0 && k >= 0 && n >= 1)) return "人数を入れてください";
    return [["鍋の目安", nabeSize(n)],
      ["肉", (a * 120 + k * 80) + "g"],
      ["野菜", (a * 250 + k * 150) + "g"],
      ["最初の汁", (a * 200 + k * 150) + "mL"],
      ["取り皿", Math.ceil(n * 1.5) + "枚"]];
  },
  tests: [[{"a": 4, "k": 0}, "直径24cm"], [{"a": 4, "k": 0}, "480g"], [{"a": 2, "k": 2}, "400g"], [{"a": 8, "k": 2}, "鍋を2つに分ける"]]
});
KTOOL("kishaku", {
  fields: [{ id: "v", label: "作りたい量(mL)", value: "900" }, { id: "r", label: "つゆ1に対する水の量", value: "8" }],
  run: function (v, f) {
    if (!(v.v > 0 && v.r >= 0)) return "量と割合を入れてください";
    var t = Math.round(v.v / (1 + v.r));
    return [["つゆ", t + "mL"], ["水", Math.round(v.v - t) + "mL"]];
  },
  tests: [[{"v": 900, "r": 8}, "100mL"], [{"v": 80, "r": 3}, "60mL"], [{"v": 1320, "r": 10}, "120mL"]]
});
KTOOL("takoyaki", {
  fields: [{ id: "n", label: "人数", value: "4" }, { id: "p", label: "1人の個数", value: "12" }, { id: "h", label: "穴の数", value: "24" }],
  run: function (v, f) {
    var c = v.n * v.p;
    if (!(c > 0 && v.h > 0)) return "人数と個数と穴の数を入れてください";
    return [["個数", c + "個"], ["たこ焼き粉", c * 5 + "g"], ["水", c * 15 + "mL"],
      ["卵", Math.ceil(c / 20) + "個"], ["焼く回数", Math.ceil(c / v.h) + "回"]];
  },
  tests: [[{"n": 4, "p": 12, "h": 24}, "240g"], [{"n": 4, "p": 12, "h": 24}, "2回"], [{"n": 1, "p": 20, "h": 16}, "300mL"]]
});
KTOOL("sumeshi", {
  fields: [{ id: "n", label: "人数", value: "4" }, { id: "g", label: "1人の米(合)", value: "0.5" }],
  run: function (v, f) {
    if (!(v.n > 0 && v.g > 0)) return "人数と合数を入れてください";
    var go = Math.ceil(v.n * v.g * 2 - 1e-9) / 2;
    return [["米", go + "合"], ["すし酢", "大さじ" + go * 2], ["すし酢(mL)", go * 30 + "mL"]];
  },
  tests: [[{"n": 4, "g": 0.5}, "2合"], [{"n": 3, "g": 0.5}, "大さじ3"], [{"n": 5, "g": 0.75}, "4合"]]
});
KTOOL("bombe", {
  fields: [{ id: "h", label: "使う時間(時間)", value: "3" },
    { id: "t", label: "こんろ", type: "select", value: "68", options: [["68", "達人スリムV(約68分)"], ["72", "エコプレミアムIII(約72分)"], ["110", "炎たこII(約110分)"], ["217", "やきまるII(約217分)"]] }],
  run: function (v, f) {
    var m = v.h * 60;
    if (!(m > 0)) return "使う時間を入れてください";
    var c = Math.ceil(m / Number(v.t) - 1e-9);
    return [["使い切る本数", c + "本"], ["予備を足した本数", (c + 1) + "本"]];
  },
  tests: [[{"h": 3, "t": "68"}, "4本"], [{"h": 1, "t": "72"}, "2本"], [{"h": 4, "t": "217"}, "3本"]]
});
KTOOL("ampere", {
  fields: [{ id: "a", label: "ホットプレート(W)", value: "1300" }, { id: "b", label: "もう1つの家電(W)", value: "1200" }, { id: "c", label: "3つ目の家電(W)", value: "0" }],
  run: function (v, f) {
    var w = v.a + v.b + v.c;
    if (!(v.a >= 0 && v.b >= 0 && v.c >= 0 && w > 0)) return "ワット数を入れてください";
    return [["合計", w + "W"], ["電流の目安", "約" + Math.round(w / 10) / 10 + "A"],
      ["15Aの口", w > 1500 ? "超えます" : "以内"]];
  },
  tests: [[{"a": 1300, "b": 1200, "c": 0}, "25A"], [{"a": 1350, "b": 0, "c": 0}, "13.5A"], [{"a": 1300, "b": 300, "c": 0}, "超えます"]]
});
