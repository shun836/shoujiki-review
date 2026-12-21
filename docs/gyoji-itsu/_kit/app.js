(function(){
var KEY="gyoji-review",GAP=[1,3,7,14];
function day(){var n=new Date();return Math.floor((n.getTime()-n.getTimezoneOffset()*60000)/86400000)}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function record(id,ok){var s=load();if(!ok){s[id]={b:0,due:day()+1}}else if(s[id]){s[id].b++;if(s[id].b>=GAP.length)delete s[id];else s[id].due=day()+GAP[s[id].b]}save(s)}
function wire(q){var done=false;q.querySelectorAll("button").forEach(function(b){b.addEventListener("click",function(){if(done)return;done=true;var ok=b.hasAttribute("data-a");b.className=ok?"ok":"ng";if(!ok)q.querySelector("[data-a]").className="ok";q.querySelector(".k-exp").hidden=false;record(q.getAttribute("data-id"),ok)})})}
document.querySelectorAll(".k-quiz").forEach(wire);
var t=new Date(),today=Date.UTC(t.getFullYear(),t.getMonth(),t.getDate());
document.querySelectorAll(".cd").forEach(function(p){var list=p.getAttribute("data-dates").split(",");for(var i=0;i<list.length;i++){var a=list[i].split("-"),u=Date.UTC(+a[0],a[1]-1,+a[2]);if(u>=today){var n=Math.round((u-today)/86400000),name=p.getAttribute("data-name");p.textContent=(n===0?"今日は"+name+"の日です":"次の"+name+"まで あと"+n+"日")+" ("+a[0]+"年"+(+a[1])+"月"+(+a[2])+"日)";return}}p.textContent="この表の範囲より先の日付は、まだ載せていません。"});
document.querySelectorAll(".copy").forEach(function(b){b.addEventListener("click",function(){var x=b.getAttribute("data-text");(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(function(){b.textContent="コピーしました"},function(){b.textContent="長押しで選択してください"})})});
var box=document.getElementById("review");
if(box){var data=JSON.parse(document.getElementById("qdata").textContent),s=load(),ids=Object.keys(s).filter(function(k){return data[k]&&s[k].due<=day()}),wait=Object.keys(s).filter(function(k){return data[k]}).length-ids.length;
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
box.appendChild(el("p","","今日の復習: "+ids.length+"問 (後日分 "+wait+"問)"));
ids.forEach(function(id){var d=data[id],q=el("div","k-quiz");q.setAttribute("data-id",id);q.appendChild(el("div","k-q",d[1]+": "+d[2]));[d[3]].concat(d[4]).sort().forEach(function(c){var b=el("button","",c);b.type="button";if(c===d[3])b.setAttribute("data-a","1");q.appendChild(b)});var x=el("div","k-exp","正解は「"+d[3]+"」。"+d[5]);x.hidden=true;q.appendChild(x);box.appendChild(q);wire(q)})}
})();
