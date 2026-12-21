(function(){
"use strict";
// 試験日までの日数
var cd=document.querySelector("[data-countdown]");
if(cd){var p=cd.getAttribute("data-countdown").split("-").map(Number),n=new Date();
  var d=Math.round((Date.UTC(p[0],p[1]-1,p[2])-Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);
  cd.textContent=d>0?"本試験1日目まで あと"+d+"日":(d===0?"今日は本試験1日目です":"この年度の本試験1日目は終了しました");}
// 持ち物チェック
var boxes=document.querySelectorAll("input[data-check]");
if(boxes.length){var K="kyotsu2027-check",s={};try{s=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
  var out=document.getElementById("check-count");
  var upd=function(){var c=0;boxes.forEach(function(b){if(b.checked)c++});out.textContent=c+" / "+boxes.length+" 個 準備できた"};
  boxes.forEach(function(b){b.checked=!!s[b.getAttribute("data-check")];b.addEventListener("change",function(){s[b.getAttribute("data-check")]=b.checked;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}upd()})});
  upd();
  document.getElementById("check-reset").addEventListener("click",function(){s={};try{localStorage.removeItem(K)}catch(e){}boxes.forEach(function(b){b.checked=false});upd()});}
// 時間配分
var tool=document.getElementById("haibun");
if(tool){
  var P=JSON.parse(document.getElementById("presets").textContent),sel=tool.querySelector("#subj"),rows=tool.querySelector("#rows"),res=tool.querySelector("#reserve"),out2=tool.querySelector("#result");
  var fmt=function(m){return Math.floor(m/60)+":"+("0"+(m%60)).slice(-2)};
  var addRow=function(name,pts){var tr=document.createElement("tr");
    tr.innerHTML='<td><input class="nm" aria-label="大問の名前"></td><td><input class="pt" type="number" min="0" inputmode="numeric" aria-label="配点"></td><td><button type="button" class="k-btn del">削除</button></td>';
    tr.querySelector(".nm").value=name;tr.querySelector(".pt").value=pts;
    tr.querySelector(".del").addEventListener("click",function(){tr.remove();calc()});
    tr.addEventListener("input",calc);rows.appendChild(tr)};
  var allocate=function(avail,pts){var sum=pts.reduce(function(a,b){return a+b},0);if(!(sum>0)||avail<=0)return null;
    var raw=pts.map(function(p){return avail*p/sum}),m=raw.map(Math.floor),left=avail-m.reduce(function(a,b){return a+b},0);
    raw.map(function(r,i){return [r-m[i],i]}).sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).slice(0,left).forEach(function(x){m[x[1]]++});return m};
  var calc=function(){var s=P[sel.value],r=Math.max(0,Math.floor(Number(res.value)||0));
    var trs=[].slice.call(rows.children),pts=trs.map(function(t){return Math.max(0,Number(t.querySelector(".pt").value)||0)});
    var m=allocate(s.solve-r,pts);
    out2.textContent="";
    if(!m){out2.textContent="配点を入れ、見直しの時間は解答時間（"+s.solve+"分）より短くしてください。";return}
    var h='<p><b>解答時間 '+s.solve+'分</b>（見直し '+r+'分を残して配分）</p><div class="k-table"><table><tr><th>順番</th><th>配点</th><th>使う時間</th>'+(s.start?'<th>時刻の目安</th>':'<th>経過</th>')+'</tr>',t=0;
    var base=0;if(s.start){var a=s.start.split(":");base=Number(a[0])*60+Number(a[1])}
    var clock=function(x){return s.start?fmt(base+x):x+"分"};
    trs.forEach(function(tr,i){h+="<tr><td></td><td>"+pts[i]+"点</td><td>"+m[i]+"分</td><td>"+clock(t)+" 〜 "+clock(t+m[i])+"</td></tr>";t+=m[i]});
    if(r)h+="<tr><td>見直し</td><td>－</td><td>"+r+"分</td><td>"+clock(t)+" 〜 "+clock(t+r)+"</td></tr>";
    out2.innerHTML=h+"</table></div>";
    var cells=out2.querySelectorAll("tr");trs.forEach(function(tr,i){cells[i+1].firstChild.textContent=tr.querySelector(".nm").value||("大問"+(i+1))})};
  var load=function(){var s=P[sel.value];rows.textContent="";s.rows.forEach(function(x){addRow(x[0],x[1])});res.value=s.reserve;calc()};
  sel.addEventListener("change",load);res.addEventListener("input",calc);
  tool.querySelector("#add").addEventListener("click",function(){addRow("大問"+(rows.children.length+1),10);calc()});
  var q=new URLSearchParams(location.search).get("s");if(q&&P[q])sel.value=q;
  load();
}
// 選べる組合せ
var cb=document.getElementById("combo");
if(cb){var T=JSON.parse(document.getElementById("combo-data").textContent),a=cb.querySelector("#c1"),b=cb.querySelector("#c2"),o=cb.querySelector("#combo-out");
  var run=function(){var x=+a.value,y=+b.value;
    if(x===y){o.textContent="同じ科目を2回は選べません（第2解答科目が0点になります）。";o.className="k-warn";return}
    var ok=T.ok.indexOf(Math.min(x,y)+"-"+Math.max(x,y))>=0;
    o.textContent=T.names[x]+" と "+T.names[y]+" は"+(ok?"組み合わせて受験できます（大学側の指定は募集要項で確認してください）。":"組み合わせて受験できません。");o.className=ok?"k-point":"k-warn"};
  a.addEventListener("change",run);b.addEventListener("change",run);run();}
})();
