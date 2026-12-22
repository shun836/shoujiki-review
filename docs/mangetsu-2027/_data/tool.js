(function(){
var M=window.MOON;
function next(v){for(var i=0;i<M.moons.length;i++){if(M.moons[i].night>=v)return i}return -1}
function ja(s){var p=s.split('-');return (+p[1])+'月'+(+p[2])+'日'}
var tn=document.getElementById('tn-date');
if(tn){var a=function(){var i=next(tn.value),o=document.getElementById('tn-out');
if(!tn.value){o.textContent='日付を選んでください。';return}
if(i<0){o.textContent='2027年の満月は終わっています。';return}
var m=M.moons[i];o.textContent='次は'+ja(m.night)+'の夕方の満月 ('+m.name+')。満月の瞬間は'+m.full+'です。'};
tn.addEventListener('input',a);a()}
var box=document.getElementById('tool-city'),d=document.getElementById('tc-date');
if(box&&d){var s=document.getElementById('tc-city'),b=function(){var o=document.getElementById('tc-out');
if(!d.value){o.textContent='日付を選んでください。';return}
var i=next(d.value);if(i<0){o.textContent='2027年の満月は終わっています。';return}
var k=s?s.value:box.getAttribute('data-city'),c=M.cities[k],r=c.v[i];
o.textContent=c.n+': '+ja(M.moons[i].night)+'の月の出は'+r[0]+'ごろ、'+r[1]+'の空。20時の高さは'+r[2]+'です。'};
d.addEventListener('input',b);if(s)s.addEventListener('change',b);b()}
})();
