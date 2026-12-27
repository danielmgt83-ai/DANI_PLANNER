/* v294: نوشتن سریع در «افزودن به برنامه»: در خانهٔ فعالیت بنویس «ریاضی ۱۶ تا ۱۷:۳۰» یا «مطالعه عصر ۵ ۴۵ دقیقه»
   و با خروج از خانه، ساعت شروع/پایان/هدف خودکار پر می‌شود (بدون صفحه یا دکمهٔ تازه). */
(function(){
const dg=s=>String(s).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
const p2=n=>String(n).padStart(2,'0');
function parse(raw){
  let s=' '+dg(raw).replace(/[،,]/g,' ')+' ';let pm=/(عصر|بعد\s*از\s*ظهر|بعدازظهر|شب|pm)/i.test(s),am=/(صبح|am)/i.test(s);
  s=s.replace(/(عصر|بعد\s*از\s*ظهر|بعدازظهر|شب|صبح|ظهر|pm|am)/ig,' ');
  const T=(h,m)=>{h=+h;m=+(m||0);if(h>23||m>59)return null;if(pm&&h<12)h+=12;if(am&&h===12)h=0;return p2(h)+':'+p2(m)};
  let st='',en='',goal=0,m;
  if(m=s.match(/(?:ساعت\s*)?(\d{1,2})(?::(\d{2}))?\s*(?:تا|الی|-|–)\s*(?:ساعت\s*)?(\d{1,2})(?::(\d{2}))?/)){st=T(m[1],m[2]);en=T(m[3],m[4]);if(st&&en&&en<=st&&pm===false&&+m[3]<12){const e2=T(+m[3]+12,m[4]);if(e2>st)en=e2}s=s.replace(m[0],' ')}
  else if(m=s.match(/(?:ساعت\s*)?(\d{1,2}):(\d{2})/)||s.match(/ساعت\s*(\d{1,2})()/)){st=T(m[1],m[2]);s=s.replace(m[0],' ')}
  if(m=s.match(/(\d+(?:\.\d+)?)\s*(دقیقه|دقیقه‌ای|ساعت|min|h)/i)){goal=Math.round(+m[1]*(/ساعت|h/i.test(m[2])?60:1));s=s.replace(m[0],' ')}
  const name=s.replace(/\s+/g,' ').trim();
  return{name,st,en,goal}}
window.daniNlq=parse;
document.addEventListener('change',e=>{const el=e.target;if(!el||el.id!=='pa')return;
  const r=parse(el.value);if(!r.st&&!r.goal)return;if(!r.name)return;
  const set=(id,v)=>{const x=document.getElementById(id);if(x&&v&&!x.value)x.value=v};
  el.value=r.name;set('p1',r.st);set('p2',r.en);set('p3',r.goal||'');
  try{toast((window.daniT||((a,b)=>a))('ساعت و مدت از نوشته‌ات پر شد','Time and duration filled from your text'))}catch(x){}
},true);

/* v296: 🎤 تایپ با صدا کنار «افزودن به برنامه» و «یادداشت جلسه» (فقط اندروید؛ از تشخیص گفتار خود گوشی) */
const D=()=>{try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins.DaniNative&&C.Plugins.DaniNative.speech?C.Plugins.DaniNative:null}catch(e){return null}};
H.nlq_mic=async e=>{const id=e.dataset.t,el=document.getElementById(id),d=D();if(!el||!d)return;
  try{const fa=(window.daniT||((a,b)=>a))('1','0')==='1',r=await d.speech({lang:fa?'fa-IR':'en-US'});
    if(!r||!r.text){if(r&&r.ok===false)toast((window.daniT||((a,b)=>a))('تشخیص گفتار روی این گوشی در دسترس نیست','Speech recognition is not available on this phone'));return}
    el.value=(el.value?el.value+' ':'')+r.text;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}catch(x){}};
function mics(){if(!D())return;['pa','tx-note'].forEach(id=>{const el=document.getElementById(id);if(!el||document.getElementById('mic-'+id))return;const b=document.createElement('button');b.id='mic-'+id;b.type='button';b.className='chip';b.setAttribute('data-a','nlq_mic');b.setAttribute('data-t',id);b.textContent='🎤';b.title=(window.daniT||((a,b)=>a))('تایپ با صدا','Dictate');el.insertAdjacentElement('afterend',b)})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{mics()}catch(e){}return r}}
setInterval(()=>{try{mics()}catch(e){}},1500);
})();
