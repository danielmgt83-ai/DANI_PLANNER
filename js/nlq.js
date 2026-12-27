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
})();
