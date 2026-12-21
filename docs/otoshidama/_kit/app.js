(function(){
"use strict";
var calc=document.getElementById("calc");
if(calc){
  var body=calc.querySelector("tbody"),out=document.getElementById("calc-out"),no10=document.getElementById("no10");
  var names=[[10000,"一万円札","枚"],[5000,"五千円札","枚"],[1000,"千円札","枚"],[500,"500円玉","個"],[100,"100円玉","個"],[50,"50円玉","個"],[10,"10円玉","個"],[5,"5円玉","個"],[1,"1円玉","個"]];
  var run=function(){
    var total=0,people=0,cnt={};
    [].forEach.call(body.rows,function(tr){
      var a=Math.max(0,Math.floor(+tr.querySelector(".amt").value||0)),p=Math.max(0,Math.floor(+tr.querySelector(".num").value||0));
      if(!a||!p)return;total+=a*p;people+=p;var rest=a;
      names.forEach(function(n){var v=n[0];if(v===10000&&no10.checked)return;var k=Math.floor(rest/v);rest-=k*v;if(k)cnt[v]=(cnt[v]||0)+k*p;});
    });
    var list=names.filter(function(n){return cnt[n[0]];}).map(function(n){return "<li>"+n[1]+" <b>"+cnt[n[0]]+n[2]+"</b></li>";}).join("");
    out.innerHTML="<p>合計 <b class='o-big'>"+total.toLocaleString("ja-JP")+"円</b> (ポチ袋 "+people+"枚)</p><ul>"+(list||"<li>金額と人数を入れてください</li>")+"</ul>";
  };
  calc.addEventListener("input",run);no10.addEventListener("change",run);
  document.getElementById("calc-add").addEventListener("click",function(){
    var tr=body.rows[0].cloneNode(true);[].forEach.call(tr.querySelectorAll("input"),function(i){i.value="";});body.appendChild(tr);run();});
  run();
}
var fit=document.getElementById("fit");
if(fit){
  var w=document.getElementById("fit-w"),h=document.getElementById("fit-h"),r=document.getElementById("fit-out");
  var f=function(){
    var W=+w.value,H=+h.value;if(!W||!H){r.textContent="袋の内側の寸法を入れてください。";return;}
    var res=[["千円札",150],["五千円札",156],["一万円札",160]].map(function(n){
      var ok=[["三つ折り",n[1]/3,76],["四つ折り",n[1]/4,76]].filter(function(x){return (x[1]<W&&x[2]<H)||(x[1]<H&&x[2]<W);}).map(function(x){return x[0];});
      return "<li>"+n[0]+": <b>"+(ok.length?ok.join("・")+"が寸法上は入ります":"この寸法には入りません")+"</b></li>";}).join("");
    r.innerHTML="<ul>"+res+"</ul>";
  };
  fit.addEventListener("input",f);f();
}
var KEY="otoshidama.quiz.v1";
var load=function(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}};
var score=document.getElementById("score"),done=0,good=0,quizzes=document.querySelectorAll(".k-quiz");
[].forEach.call(quizzes,function(q){
  var ans=q.getAttribute("data-a"),exp=q.querySelector(".k-exp"),btns=q.querySelectorAll("button");
  [].forEach.call(btns,function(b){b.addEventListener("click",function(){
    if(q.dataset.done)return;q.dataset.done="1";var ok=b.textContent===ans;
    [].forEach.call(btns,function(x){x.disabled=true;if(x.textContent===ans)x.className="ok";});
    if(!ok)b.className="ng";exp.hidden=false;
    var st=load();if(ok)delete st[q.id];else st[q.id]=1;try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}
    done++;if(ok)good++;if(score)score.textContent=done+"問中"+good+"問正解";
  });});
});
var only=document.getElementById("only-ng");
if(only){only.addEventListener("click",function(){
  var st=load();
  if(!Object.keys(st).length){score.textContent="間違えた問題の記録はありません。";return;}
  [].forEach.call(quizzes,function(q){q.hidden=!st[q.id];q.dataset.done="";q.querySelector(".k-exp").hidden=true;
    [].forEach.call(q.querySelectorAll("button"),function(b){b.disabled=false;b.className="";});});
  done=0;good=0;score.textContent="間違えた問題だけを表示しています。";
});}
})();
