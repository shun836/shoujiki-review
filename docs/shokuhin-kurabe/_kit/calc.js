(function(){var C=window.C,w=[document.getElementById("w0"),document.getElementById("w1")],o=document.getElementById("cout");
function el(t,s){var x=document.createElement(t);if(s!==undefined)x.textContent=s;return x}
function val(v,g,u){if(!(g>=0))return "—";if(v.indexOf("Tr")>=0)return "Tr";var x=parseFloat(v.replace(/[()]/g,""));if(isNaN(x))return "未測定";
var y=x*g/100,d=u=="kcal"?0:(y!=0&&y<1?2:1);return y.toFixed(d)+u+(v.charAt(0)=="("?"（推定）":"")}
function f(){var g=w.map(function(i){return parseFloat(i.value)});o.textContent="";if(!(g[0]>=0)&&!(g[1]>=0))return;
var t=el("table"),r=el("tr");["成分",C.n[0],C.n[1]].forEach(function(s){r.appendChild(el("th",s))});t.appendChild(r);
C.c.forEach(function(c,i){var r=el("tr");r.appendChild(el("th",c[0]));[0,1].forEach(function(k){r.appendChild(el("td",val(C.v[k][i],g[k],c[1])))});t.appendChild(r)});o.appendChild(t)}
w.forEach(function(i){i.addEventListener("input",f)});f()})();
