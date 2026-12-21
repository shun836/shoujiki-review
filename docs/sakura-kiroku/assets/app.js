(function(){
  var el=document.getElementById('sk-data'); if(!el) return;
  var d=JSON.parse(el.textContent), sel=document.getElementById('sk-st'), inp=document.getElementById('sk-date'), out=document.getElementById('sk-out');
  function md(n){var t=new Date(Date.UTC(d.year,0,1+n));return (t.getUTCMonth()+1)+'月'+t.getUTCDate()+'日'}
  function rel(x){return x===0?'の当日':(x<0?'の'+(-x)+'日前':'の'+x+'日後')}
  function run(){
    var p=/^(\d{4})-(\d\d)-(\d\d)$/.exec(inp.value);
    if(!p||+p[1]!==d.year){out.textContent=d.year+'年の日付を入れてください。';return}
    var t=Date.UTC(+p[1],p[2]-1,+p[3]), n=Math.round((t-Date.UTC(d.year,0,1))/864e5), s=d.st[sel.value], w='日月火水木金土'[new Date(t).getUTCDay()];
    out.textContent=md(n)+'('+w+')は、'+sel.value+'の開花の平年日 ('+md(s[0])+') '+rel(n-s[0])+'、満開の平年日 ('+md(s[1])+') '+rel(n-s[1])+'です。今年の実際の咲き方を予想するものではありません。';
  }
  sel.addEventListener('change',run); inp.addEventListener('input',run); run();
})();
