/* v248: دکمه‌ی برگشتِ گوشی/مرورگر برای همه‌جای برنامه.
   هر تغییرِ «جایگاه» (صفحه، زبانه‌ها، دوره/درس) یک ورودی در history می‌سازد؛ برگشت = رفتن به جایگاهِ قبلی با همان اسکرول.
   باز شدن پنجره‌ی مودال هم یک ورودی است؛ برگشت اول مودال را می‌بندد. در ریشه (خانه) برگشت مثل همیشه برنامه را می‌بندد. */
(function(){
if(typeof render!=='function'||!window.history||!history.pushState)return;
const ST=[];let last='',RS=false,ign=0,modalOn=false;
const g=(f,d)=>{try{const v=f();return v===undefined?d:v}catch(e){return d}};
function snap(){const CRs=g(()=>window.daniCourses&&window.daniCourses.state,null),ac=g(()=>window.daniAcd3&&window.daniAcd3.AH,null),p2=g(()=>window.daniP2St&&window.daniP2St.get(),null);
 return{page:g(()=>page,'home'),stt:g(()=>stt,undefined),ssub:window.daniSetSub,vd:g(()=>vd,undefined),p2,tl:g(()=>window.daniTL&&window.daniTL.open,null),tls:g(()=>db.set.tls&&db.set.tls.tab,undefined),
  zt:g(()=>zMS.acd.tab,undefined),ah:ac?!!ac.home:undefined,cr:CRs?{c:CRs.courseId||'',l:CRs.lessonId||'',t:(CRs.quiz||CRs.tab==='quiz')?'quiz':(CRs.tab||''),q:0}:undefined,y:0}}
const keyOf=s=>{const o=Object.assign({},s);delete o.y;return JSON.stringify(o)};
function restore(s){RS=true;try{
  page=s.page;if(window.daniTL)window.daniTL.open=s.tl||null;if(s.stt!==undefined&&typeof stt!=='undefined')stt=s.stt;if('ssub' in s)window.daniSetSub=s.ssub;
  if(s.p2&&window.daniP2St)window.daniP2St.set(s.p2);
  if(s.tls!==undefined&&db.set.tls&&typeof db.set.tls==='object')db.set.tls.tab=s.tls;
  if(s.ah!==undefined&&window.daniAcd3&&window.daniAcd3.AH)window.daniAcd3.AH.home=s.ah;
  if(s.page==='acd'&&s.cr&&window.daniCourses&&window.daniCourses.nav){zMS.acd.tab=s.zt;window.daniCourses.nav.restore({zt:s.zt,tab:s.cr.t==='quiz'?'courses':s.cr.t,c:s.cr.c,l:s.cr.l,y:0,rq:''})}
  else{if(s.zt!==undefined)zMS.acd.tab=s.zt;_render.call(window)}
  setTimeout(()=>{try{window.scrollTo(0,s.y||0)}catch(e){}},70);
 }catch(e){console.error('backnav',e)}
 last=keyOf(snap());RS=false}
const _render=render;
render=function(){const r=_render.apply(this,arguments);if(RS)return r;try{const s=snap(),k=keyOf(s);
  if(!ST.length){ST.push(s);history.replaceState({dnv:0},'');last=k;return r}
  if(k===last)return r;
  const prev=ST[ST.length-2];
  if(!modalOn&&prev&&keyOf(prev)===k){/* دکمه‌ی «بازگشت» داخل صفحه: به‌جای ورودی تازه، یک قدم عقب برو */ ST.pop();ign++;try{history.back()}catch(e){ign--}last=k;return r}
  ST[ST.length-1].y=window.scrollY||0;ST.push(s);last=k;history.pushState({dnv:ST.length-1},'')}catch(e){}return r};
if(typeof modal==='function'&&typeof closeM==='function'){const _m=modal,_c=closeM;
 modal=function(){const was=!!(document.getElementById('ovl')&&document.getElementById('ovl').innerHTML.trim());const r=_m.apply(this,arguments);if(!was&&ST.length){try{ST.push(Object.assign({modal:1},ST[ST.length-1]));history.pushState({dnv:ST.length-1},'');modalOn=true}catch(e){}}return r};
 closeM=function(){const r=_c.apply(this,arguments);if(modalOn){modalOn=false;if(ST.length&&ST[ST.length-1].modal){ST.pop();ign++;try{history.back()}catch(e){ign--}}}return r}}
window.addEventListener('popstate',e=>{if(ign>0){ign--;return}const i=e.state&&e.state.dnv;if(i===undefined||i===null||!ST.length)return;if(i>=ST.length-1)return;
 let closed=false;while(ST.length-1>i){const p=ST.pop();if(p.modal){closed=true;modalOn=false;try{document.getElementById('ovl').innerHTML=''}catch(x){}}}
 const t=ST[ST.length-1];if(!t)return;if(closed&&keyOf(t)===keyOf(snap())){last=keyOf(t);return}restore(t)});
/* v251: برای دکمه‌ی برگشتِ بومیِ اندروید (MainActivity): اگر قدمی برای برگشت هست انجامش بده و true بده؛ وگرنه false = برنامه بسته شود. بدون تکیه بر history مرورگر. */
window.daniBackNative=function(){try{
 const o=document.getElementById('ovl');if(modalOn&&o&&o.innerHTML.trim()){closeM();return true}
 {const ov=document.getElementById('ovl');const open=!!(ov&&ov.innerHTML.trim());if(!open)while(ST.length>1&&ST[ST.length-1].modal)ST.pop()}/* ورودیِ مودالِ مانده/بسته‌شده قدمِ اضافه نشود */
 if(ST.length>1){const p=ST.pop();const t=ST[ST.length-1];if(p&&p.modal){try{document.getElementById('ovl').innerHTML=''}catch(x){}modalOn=false;if(keyOf(t)===keyOf(snap())){last=keyOf(t);return true}}restore(t);return true}
 }catch(e){console.error('backnative',e)}return false};
window.daniBack={stack:()=>ST.length,peek:()=>ST.slice()};
})();
