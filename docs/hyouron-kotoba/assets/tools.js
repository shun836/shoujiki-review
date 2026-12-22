KTOOL("jisuu", {
  fields: [{ id: "n", label: "制限字数 (上限)", value: 80 }, { id: "k", label: "入れる要素の数 (1〜5)", value: 2 }, { id: "e", label: "文末と接続の字数 (「こと」「から」など)", value: 6 }],
  run: function (v) {
    if (![v.n, v.k, v.e].every(Number.isInteger) || v.n < 10 || v.n > 400 || v.k < 1 || v.k > 5 || v.e < 0 || v.e >= v.n) return "制限字数は10〜400、要素は1〜5、文末の字数は0以上で制限より小さい整数を入れてください。";
    return [["要素1つの上限", Math.floor((v.n - v.e) / v.k) + "字まで"], ["書く量の目安", Math.ceil(v.n * 0.8) + "〜" + v.n + "字"]];
  },
  tests: [[{ n: 80, k: 2, e: 6 }, "37字まで"], [{ n: 80, k: 2, e: 6 }, "64〜80字"], [{ n: 100, k: 3, e: 10 }, "30字まで"], [{ n: 5, k: 2, e: 1 }, "入れてください"]]
});
KTOOL("jikan", {
  fields: [{ id: "t", label: "国語の試験時間 (分)", value: 60 }, { id: "o", label: "古文・漢文など他の分野に使う時間 (分)", value: 20 }, { id: "c", label: "見直しに残す時間 (分)", value: 5 }, { id: "m", label: "現代文の文章の数", value: 2 }],
  run: function (v) {
    if (![v.t, v.o, v.c, v.m].every(Number.isInteger) || v.t < 1 || v.o < 0 || v.c < 0 || v.m < 1 || v.o + v.c >= v.t) return "0以上の整数で、他の分野と見直しの合計が試験時間より短くなるように入れてください。";
    var each = Math.floor((v.t - v.o - v.c) / v.m);
    return [["1つの文章の目安", each + "分"], ["読む時間の目安", Math.floor(each / 2) + "分"]];
  },
  tests: [[{ t: 60, o: 20, c: 5, m: 2 }, "17分"], [{ t: 60, o: 14, c: 6, m: 2 }, "20分"], [{ t: 80, o: 30, c: 10, m: 2 }, "10分"], [{ t: 30, o: 25, c: 10, m: 1 }, "入れてください"]]
});
