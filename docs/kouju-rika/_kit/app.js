(function(){
var KEY="kouju_rika_review",DONE="kouju_rika_done",STEP=[1,3,7,14],DAY=864e5;
function load(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function record(id,ok){var s=load(KEY),it=s[id];
 if(!ok){s[id]={n:0,due:Date.now()}}
 else if(it){if(it.n>=STEP.length){delete s[id]}else{s[id]={n:it.n+1,due:Date.now()+STEP[it.n]*DAY}}}
 save(KEY,s)}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function wire(box,done){
 var bs=[].slice.call(box.querySelectorAll("button")),p=bs[0].parentNode,exp=box.querySelector(".k-exp"),ans=false;
 shuffle(bs.slice()).forEach(function(b){p.appendChild(b)});
 bs.forEach(function(b){b.addEventListener("click",function(){
  if(ans)return;ans=true;var ok=b.hasAttribute("data-ok");
  bs.forEach(function(x){x.disabled=true;if(x.hasAttribute("data-ok"))x.className="ok"});
  if(!ok)b.className="ng";
  exp.hidden=false;exp.insertAdjacentHTML("afterbegin",ok?"<b>正解！</b> ":"<b>ざんねん。</b> ");
  record(box.getAttribute("data-qid"),ok);done(ok)})})}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
document.addEventListener("DOMContentLoaded",function(){
 var les=document.getElementById("quiz");
 if(les){var bx=[].slice.call(les.querySelectorAll(".k-quiz")),n=0,c=0,sc=document.getElementById("score");
  bx.forEach(function(b){wire(b,function(ok){n++;if(ok)c++;sc.textContent="採点: "+c+" / "+n+" 問正解 (全"+bx.length+"問)";
   if(n===bx.length){var d=load(DONE);d[les.getAttribute("data-lesson")]={c:c,n:n};save(DONE,d)}})})}
 var rd=document.getElementById("review-data");
 if(rd){var all=JSON.parse(rd.textContent),st=load(KEY),now=Date.now(),due=[],later=0,root=document.getElementById("rv"),s=document.getElementById("score");
  Object.keys(st).forEach(function(id){if(!all[id]){delete st[id];return}if(st[id].due<=now)due.push(id);else later++});save(KEY,st);
  if(!due.length){s.textContent=later?"今日の復習はありません。予約中: "+later+"問":"復習リストは空です。ドリルで間違えた問題がここに入ります。"}
  else{var n2=0,c2=0;s.textContent="今日の復習: "+due.length+"問 (予約中 "+later+"問)";
   due.forEach(function(id){var q=all[id],b=el("div","k-quiz");b.setAttribute("data-qid",id);
    b.appendChild(el("div","k-q",q.q));var w=el("div");q.c.forEach(function(t,i){var bt=el("button",null,t);bt.type="button";if(i===0)bt.setAttribute("data-ok","1");w.appendChild(bt)});
    b.appendChild(w);var x=el("div","k-exp",q.e+' <a href="'+q.u+'">解説ページ: '+q.t+'</a>');x.hidden=true;b.appendChild(x);root.appendChild(b);
    wire(b,function(ok){n2++;if(ok)c2++;s.textContent="今日の復習: "+c2+" / "+n2+" 問正解 (全"+due.length+"問)"})})}
  document.getElementById("reset").addEventListener("click",function(){localStorage.removeItem(KEY);location.reload()})}
 var d=load(DONE);[].forEach.call(document.querySelectorAll("[data-card]"),function(a){var r=d[a.getAttribute("data-card")];if(r)a.querySelector("small").textContent="済 "+r.c+"/"+r.n})
});
})();
