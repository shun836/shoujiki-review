/* 目安の数はすべて当サイトの仮定 */
KTOOL("hakosu", {
  fields: [{ id: "r", label: "部屋の数 (台所は含めない)", value: 1 }, { id: "p", label: "人数", value: 1 }, { id: "b", label: "本・雑誌 (冊)", value: 60 },
    { id: "c", label: "服 (着)", value: 80 }, { id: "d", label: "食器・コップ (点)", value: 40 }],
  run: function (v) {
    var a = [v.r, v.p, v.b, v.c, v.d];
    if (a.some(function (x) { return !(x >= 0); }) || v.p < 1) return "0以上の数を入れ、人数は1以上にしてください。";
    var s = Math.ceil(v.b / 30) + Math.ceil(v.d / 25), l = Math.ceil(v.c / 30), m = v.r * 4 + v.p * 3, t = s + m + l, y = Math.ceil(t / 10);
    return [["小さい箱 (本・食器)", s + "箱"], ["中くらいの箱 (雑貨)", m + "箱"], ["大きい箱 (服)", l + "箱"], ["合計", t + "箱"], ["予備を足すと", (t + y) + "箱"]];
  },
  tests: [[{ r: 1, p: 1, b: 60, c: 80, d: 40 }, "合計 14箱"], [{ r: 1, p: 1, b: 60, c: 80, d: 40 }, "予備を足すと 16箱"], [{ r: 0, p: 1, b: 0, c: 0, d: 0 }, "合計 3箱"], [{ r: 1, p: 0, b: 0, c: 0, d: 0 }, "人数は1以上"]]
});
KTOOL("omosa", {
  fields: [{ id: "w", label: "箱の内寸 よこ (cm)", value: 36 }, { id: "d", label: "おく (cm)", value: 27 }, { id: "h", label: "高さ (cm)", value: 26 },
    { id: "k", label: "本の種類", type: "select", options: [["b", "文庫"], ["t", "単行本"], ["m", "A4の雑誌"]] }],
  run: function (v) {
    if (!(v.w > 0 && v.d > 0 && v.h > 0)) return "内寸は0より大きい数を入れてください。";
    var B = { b: [10.5 * 14.8 * 1.5, 0.15], t: [13 * 19 * 2.5, 0.35], m: [21 * 30 * 0.8, 0.45] }[v.k];
    var n = Math.floor(v.w * v.d * v.h * 0.85 / B[0]), kg = n * B[1], max = Math.floor(15 / B[1] + 1e-9);
    var out = [["入る冊数の目安", n + "冊"], ["中身の重さの目安", "約" + kg.toFixed(1) + "kg"]];
    out.push(["15kgまでにするなら", kg > 15 ? max + "冊で止めて、残りは別の箱へ" : "この箱はいっぱいまで入れても超えない見込み"]);
    return out;
  },
  tests: [[{ w: 36, d: 27, h: 26, k: "b" }, "92冊"], [{ w: 36, d: 27, h: 26, k: "b" }, "超えない"], [{ w: 50, d: 40, h: 40, k: "m" }, "33冊で止めて"], [{ w: 0, d: 1, h: 1, k: "b" }, "0より大きい"]]
});
KTOOL("sanpen", {
  fields: [{ id: "w", label: "よこ (cm)", value: 40 }, { id: "d", label: "おく (cm)", value: 30 }, { id: "h", label: "高さ (cm)", value: 30 }],
  run: function (v) {
    if (!(v.w > 0 && v.d > 0 && v.h > 0)) return "3つの長さを入れてください。";
    return [["3辺の合計", (v.w + v.d + v.h) + "cm"], ["体積", (v.w * v.d * v.h / 1000).toFixed(1) + "L"]];
  },
  tests: [[{ w: 40, d: 30, h: 30 }, "100cm"], [{ w: 40, d: 30, h: 30 }, "36.0L"]]
});
