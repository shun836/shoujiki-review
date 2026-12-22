// gen.py が書き出す。num/den が null は「購入額と上限の小さい方」。unit は切り捨ての単位
(function () {
  function yen(n) { return n.toLocaleString("en-US") + "円"; }
  function make(name, num, den, cap, unit, label, cases) {
    function calc(p) {
      var v = num ? p * num / den : p;
      if (unit && (num || v < cap)) v = Math.floor(v / unit) * unit;
      else v = Math.floor(v);
      return Math.min(v, cap);
    }
    KTOOL(name, {
      fields: [{ id: "p", label: label, type: "number", value: cases[0][0] }],
      run: function (v) {
        var p = Number(v.p);
        if (!(p > 0)) return "購入額を数字で入れてください。";
        return "補助額の目安は " + yen(calc(p)) + (num && !unit ? "(端数の扱いは窓口で確認)" : "");
      },
      tests: cases.map(function (c) { return [{ p: c[0] }, yen(c[1])]; })
    });
  }
  make("hojo_minamimaki",null,null,10000,null,"チャイルドシートの購入額(円・送料を除く)",[[8000, 8000], [30000, 10000]]);
  make("hojo_aoki",1,2,10000,null,"購入費(円)",[[15000, 7500], [24000, 10000]]);
  make("hojo_shimojo",1,2,15000,null,"購入費用(円)",[[20000, 10000], [40000, 15000]]);
  make("hojo_matsukawa",1,3,10000,100,"消費税を除いた購入価格(円)",[[20000, 6600], [45000, 10000]]);
  make("hojo_ogawa",1,2,15000,null,"購入費(円)",[[18000, 9000], [36000, 15000]]);
  make("hojo_agematsu",null,null,10000,100,"購入費(円)",[[8450, 8400], [22000, 10000]]);
  make("hojo_kahoku",1,3,10000,null,"購入費(円)",[[15000, 5000], [39000, 10000]]);
  make("hojo_kawakita",null,null,20000,null,"購入費(円)",[[12000, 12000], [35000, 20000]]);
  make("hojo_tsubata",1,2,10000,1000,"チャイルドシート単体の購入金額(円)",[[15800, 7000], [30000, 10000]]);
  make("hojo_nakanoto",1,2,10000,1000,"購入費(円)",[[5000, 2000], [21000, 10000]]);
  make("hojo_naraha",1,2,10000,100,"割引・ポイント使用後の支払額(円)",[[9990, 4900], [40000, 10000]]);
  make("hojo_futaba",1,2,10000,100,"購入金額(円)",[[17700, 8800], [30000, 10000]]);
  make("hojo_hirono",1,2,10000,100,"購入価格(円)",[[7777, 3800], [26000, 10000]]);
  make("hojo_tenei",1,2,10000,100,"購入額(円)",[[12340, 6100], [30000, 10000]]);
  make("hojo_okuma",1,2,10000,100,"購入価格(円)",[[17700, 8800], [30000, 10000]]);
})();
