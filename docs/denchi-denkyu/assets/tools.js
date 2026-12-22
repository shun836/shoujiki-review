(function(){
var SIZE=[["単1","R20","D",34.2,61.5],["単2","R14","C",26.2,50.0],["単3","R6","AA",14.5,50.5],["単4","R03","AAA",10.5,44.5],["単5","R1","N",12.0,30.2]];
function nfkc(s){return String(s||"").normalize("NFKC").replace(/[\s\-_形]/g,"").toUpperCase();}
KTOOL("kigou",{fields:[{id:"code",label:"コイン電池の記号 (例 CR2032)",type:"text",value:"CR2032"}],
run:function(v){var m=/^(CR|BR)?(\d\d)(\d\d)$/.exec(nfkc(v.code));
if(!m)return "CR2032のように、CR(またはBR)と4けたの数字で入れてください。LR44やSR44の数字は寸法ではないので読み取れません。";
var d=Number(m[2]),t=Number(m[3])/10;
if(d<4||d>40||t<=0||t>=d)return "この数字はコイン形の寸法として読めません。印字をもう一度確かめてください。";
return "直径"+d+"mm、厚さ"+t.toFixed(1)+"mmと読みます。包装や説明書の指定と照らし合わせてください。";},
tests:[[{code:"CR2032"},"直径20mm、厚さ3.2mm"],[{code:"cr2016"},"厚さ1.6mm"],[{code:"ＣＲ２０２５"},"厚さ2.5mm"],[{code:"LR44"},"寸法ではない"],[{code:"CR2000"},"読めません"]]});
KTOOL("kanden",{fields:[{id:"name",label:"呼び方 (例 単3、R6、AA)",type:"text",value:"単3"}],
run:function(v){var k=nfkc(v.name).replace(/^L(?=R)/,"");
for(var i=0;i<SIZE.length;i++){var s=SIZE[i];if(k===s[0]||k===s[1]||k===s[2])return "日本: "+s[0]+"形 / 国際規格: "+s[1]+" (アルカリはL"+s[1]+") / 米国: "+s[2]+" / 寸法の最大値: 直径"+s[3].toFixed(1)+"mm、高さ"+s[4].toFixed(1)+"mm";}
return "単1〜単5、R20・R14・R6・R03・R1、D・C・AA・AAA・Nのどれかを入れてください。";},
tests:[[{name:"単3"},"国際規格: R6"],[{name:"LR03"},"単4形"],[{name:"AA"},"単3形"],[{name:"単１形"},"直径34.2mm"],[{name:"R1"},"高さ30.2mm"],[{name:"9V"},"どれかを入れて"]]});
KTOOL("enchou",{fields:[{id:"a",label:"機器1の消費電力 (W)",type:"number",value:"600"},{id:"b",label:"機器2 (W)",type:"number",value:"1200"},{id:"c",label:"機器3 (W)",type:"number",value:"0"},{id:"r",label:"コードの定格 (W) 15Aなら1500",type:"number",value:"1500"}],
run:function(v){var a=Number(v.a)||0,b=Number(v.b)||0,c=Number(v.c)||0,r=Number(v.r)||0;
if(a<0||b<0||c<0||r<=0)return "0以上の数字と、定格の値を入れてください。";
var s=a+b+c;
return "合計"+s+"W。"+(s>r?"定格"+r+"Wを"+(s-r)+"W超えています。同時に使わないでください。":"定格"+r+"Wまで残り"+(r-s)+"Wです。コードやプラグが熱くないかも確かめてください。");},
tests:[[{a:"600",b:"1200",c:"0",r:"1500"},"300W超えています"],[{a:"300",b:"500",c:"200",r:"1500"},"残り500W"],[{a:"1000",b:"500",c:"0",r:"1500"},"残り0W"],[{a:"100",b:"0",c:"0",r:"0"},"定格の値"]]});
})();
