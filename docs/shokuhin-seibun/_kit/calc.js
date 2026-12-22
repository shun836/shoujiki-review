(function(){var F=window.F,s=document.getElementById("csel"),g=document.getElementById("cg"),b=document.getElementById("cbuy"),o=document.getElementById("cout");
var N=[["エネルギー","kcal",0],["たんぱく質","g",1],["脂質","g",1],["炭水化物","g",1],["食塩相当量","g",1]];
function f(){var r=F[s.value],w=parseFloat(g.value);if(!(w>=0)){o.textContent="重さを入れてください";return}
var eat=b&&b.checked?w*(100-r[0])/100:w,h="<p>食べる部分 "+Math.round(eat*10)/10+"g</p><ul>";
N.forEach(function(n,i){var v=r[i+1],x=parseFloat(v.replace(/[()]/g,"")),t;
if(v.indexOf("Tr")>=0)t="Tr（微量）";else if(isNaN(x))t="未測定";else t=(x*eat/100).toFixed(n[2])+n[1]+(v.charAt(0)=="("?"（推定値から）":"");
h+="<li>"+n[0]+" "+t+"</li>"});o.innerHTML=h+"</ul>"}
[s,g,b].forEach(function(x){if(x){x.addEventListener("input",f);x.addEventListener("change",f)}});f()})();
