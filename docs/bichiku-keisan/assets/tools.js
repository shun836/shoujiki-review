function bkNum(x) { return Number.isFinite(x) && x >= 0 && x <= 99; }
KTOOL("bichiku", {
  fields: [{ id: "a", label: "大人の人数", value: 2 }, { id: "s", label: "高齢の家族の人数", value: 0 }, { id: "k", label: "幼児・子どもの人数", value: 0 },
    { id: "b", label: "乳児の人数", value: 0 }, { id: "p", label: "ペットの頭数", value: 0 }, { id: "d", label: "備える日数", value: 3 }],
  run: function (v, f) {
    if (![v.a, v.s, v.k, v.b, v.p, v.d].every(bkNum) || v.d < 1 || v.a + v.s + v.k + v.b < 1) return "人数と日数を0以上の数で入れてください。";
    var n = v.a + v.s + v.k, all = n + v.b, L = all * Number(f.water) * v.d, hon = Math.ceil(L / 2);
    var r = [["水 (飲料と調理)", L + "L"], ["2Lボトル", hon + "本 (6本入りで" + Math.ceil(hon / 6) + "箱)"],
      ["食事 (1日3食で数えた場合)", n * 3 * v.d + "食"], ["携帯トイレ", n * Number(f.toilet) * v.d + "回分"],
      ["カセットボンベ", Math.ceil(n * Number(f.bombe) * v.d / 7) + "本"]];
    if (v.b > 0) r.push(["乳児の分", "ミルクと離乳食は別に2週間分。調乳の水も多めに"]);
    if (v.b > 0 || v.s > 0) r.push(["配慮が要る家族", "食品は少なくとも2週間分が推奨"]);
    if (v.p > 0) r.push(["ペットのフードと水", v.p + "頭分を" + Math.max(v.d, Number(f.petmin)) + "日分 (できれば" + Math.max(v.d, Number(f.petgood)) + "日分以上)"]);
    return r;
  },
  tests: [[{ a: 2, s: 0, k: 0, b: 0, p: 0, d: 7 }, "2Lボトル 21本"], [{ a: 2, s: 0, k: 0, b: 0, p: 0, d: 7 }, "カセットボンベ 12本"],
    [{ a: 1, s: 0, k: 0, b: 0, p: 0, d: 3 }, "携帯トイレ 15回分"], [{ a: 2, s: 0, k: 0, b: 1, p: 1, d: 3 }, "水 (飲料と調理) 27L"],
    [{ a: 1, s: 0, k: 0, b: 0, p: 1, d: 3 }, "1頭分を5日分"], [{ a: 0, s: 0, k: 0, b: 0, p: 0, d: 3 }, "入れてください"]]
});
KTOOL("omosa", {
  fields: [{ id: "h", label: "2Lボトルの本数", value: 24 }, { id: "g", label: "500mLボトルの本数", value: 0 }, { id: "c", label: "分けて置く場所の数", value: 3 }],
  run: function (v) {
    if (![v.h, v.g].every(function (x) { return Number.isFinite(x) && x >= 0; }) || !(v.c >= 1)) return "本数と場所の数を入れてください。";
    var L = v.h * 2 + v.g * 0.5;
    return [["水の量", L + "L"], ["中身の重さの目安", "約" + L + "kg (容器は別)"], ["1か所あたり", "約" + Math.ceil(L / v.c) + "kg"]];
  },
  tests: [[{ h: 24, g: 0, c: 3 }, "約48kg"], [{ h: 24, g: 0, c: 3 }, "約16kg"], [{ h: 1, g: 2, c: 1 }, "3L"]]
});
KTOOL("kigen", {
  fields: [{ id: "e", label: "賞味期限", type: "date", value: "2028-06-30" }, { id: "m", label: "何か月前から食べ始めるか", value: 3 }],
  run: function (v) {
    var t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v.e || "");
    if (!t || !(v.m >= 0 && v.m <= 120) || v.m % 1) return "期限の日付と月数を入れてください。";
    var y = +t[1], mo = +t[2] - 1 - v.m, last = new Date(y, mo + 1, 0).getDate(), x = new Date(y, mo, Math.min(+t[3], last));
    return [["食べ始める日", x.getFullYear() + "年" + (x.getMonth() + 1) + "月" + x.getDate() + "日"], ["買い足す日", "食べ始めた週の買い物で同じ数"]];
  },
  tests: [[{ e: "2028-06-30", m: 3 }, "2028年3月30日"], [{ e: "2028-05-31", m: 3 }, "2028年2月29日"], [{ e: "2028-01-15", m: 2 }, "2027年11月15日"]]
});
