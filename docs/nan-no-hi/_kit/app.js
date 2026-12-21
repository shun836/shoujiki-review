(function(){
"use strict";
var KEY="nannohi-review",GAP=[1,3,7,14,30],DAY=864e5;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function card(q,n,done){
  var box=el("div","k-quiz");box.appendChild(el("div","k-q","問"+n+"　"+q.q));
  var bs=[];
  q.choices.forEach(function(c){var b=el("button",null,c);b.type="button";b.onclick=function(){
    if(box.dataset.done)return;box.dataset.done=1;var ok=c===q.answer;
    bs.forEach(function(x){if(x.textContent===q.answer)x.className="ok"});if(!ok)b.className="ng";
    box.appendChild(el("div","k-exp",(ok?"⭕ 正解。":"❌ 正解は「"+q.answer+"」。")+q.explain));done(q,ok)};
    bs.push(b);box.appendChild(b)});
  return box}
var data=document.getElementById("qdata"),qb=document.getElementById("quizbox");
if(data&&qb){var d=JSON.parse(data.textContent);d.qs.forEach(function(q,i){qb.appendChild(card(q,i+1,function(q,ok){
  var s=load();if(!ok){s[q.id]={q:q,step:0,due:Date.now()};save(s)}}))})}
var rv=document.getElementById("review");
if(rv){var s=load(),ids=Object.keys(s),due=ids.filter(function(k){return s[k].due<=Date.now()});
  rv.appendChild(el("p",null,"登録 "+ids.length+"問 ・ 今日の復習 "+due.length+"問"));
  due.forEach(function(k,i){rv.appendChild(card(s[k].q,i+1,function(q,ok){var t=load(),it=t[q.id];if(!it)return;
    if(!ok){it.step=0;it.due=Date.now()}else if(it.step>=GAP.length){delete t[q.id]}else{it.due=Date.now()+GAP[it.step]*DAY;it.step++}save(t)}))})}
var f=document.getElementById("filter");
if(f){var rows=[].slice.call(document.querySelectorAll("#idx tr")).slice(1);
  f.oninput=function(){var v=f.value.trim();rows.forEach(function(r){var hit=!v||r.cells[1].textContent.indexOf(v)>=0||(/^\d+月\d*日?$/.test(v)?r.cells[0].textContent.indexOf(v)===0:r.cells[0].textContent.indexOf(v)>=0);r.hidden=!hit})}}
})();
