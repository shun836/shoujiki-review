(function(){
  const day=864e5, now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const d=s=>{const [y,m,x]=s.split('-').map(Number);return new Date(y,m-1,x)};
  const left=s=>Math.round((d(s)-today)/day);
  document.querySelectorAll('[data-days]').forEach(el=>{
    const list=JSON.parse(el.dataset.days); // [[日付, 見出し]]
    const next=list.filter(x=>left(x[0])>=0).sort((a,b)=>a[0]<b[0]?-1:1)[0];
    if(!next){el.querySelector('b').textContent='終了';el.querySelector('span').textContent='掲載した日付は過ぎました。公式で次回を確認してください';return}
    const n=left(next[0]);
    el.querySelector('b').textContent=n===0?'今日':'あと'+n+'日';
    el.querySelector('span').textContent=next[1];
  });
  document.querySelectorAll('tr[data-end]').forEach(tr=>{ if(left(tr.dataset.end)<0) tr.hidden=true; });
  const f=document.getElementById('plan');
  if(f){
    const out=document.getElementById('plan-out');
    const calc=()=>{
      const ex=f.exam.value, total=+f.total.value, wd=+f.wd.value, we=+f.we.value;
      if(!ex){out.textContent='試験日を入れてください。';return}
      const n=left(ex);
      if(n<=0){out.textContent='今日より後の日付を入れてください。';return}
      let a=0,b=0;
      for(let i=0;i<n;i++){const w=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i).getDay(); (w===0||w===6)?b++:a++}
      const can=a*wd+b*we, r=v=>Math.round(v*10)/10;
      const md=k=>{const x=new Date(today.getFullYear(),today.getMonth(),today.getDate()+k);return (x.getMonth()+1)+'月'+x.getDate()+'日'};
      let s='<p>試験日まで <b>'+n+'日</b> (平日'+a+'日・土日'+b+'日)。今のペースで勉強できるのは約 <b>'+r(can)+'時間</b>です。</p>';
      if(total>0){
        s+=can>=total?'<p>目標の'+total+'時間に届きます (余り 約'+r(can-total)+'時間)。</p>'
          :'<p>目標の'+total+'時間まで 約<b>'+r(total-can)+'時間</b>足りません。毎日あと約'+Math.ceil((total-can)/n*60)+'分を足すと届きます。</p>';
      }
      s+='<p>区切り方の一例: テキスト '+md(0)+'〜'+md(Math.floor(n*0.4))+' → 問題演習 〜'+md(Math.floor(n*0.8))+' → 見直し 〜試験前日</p>';
      out.innerHTML=s;
    };
    f.addEventListener('input',calc); f.addEventListener('submit',e=>e.preventDefault()); calc();
  }
})();
