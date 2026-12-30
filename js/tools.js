"use strict";
/* DANI · tools.js (v166) — صفحه‌ی «Tools / ابزارها» (آیتم منو، بعد از «برنامه»).
   سه ابزار، هر کدام فقط همین‌جا: مسیر روشن (Clear Path؛ از صفحه‌ی خانه آمد)، ماتریس آیزنهاور، قانون ۲ دقیقه.
   «بلوک زمانی» جدا ساخته نشد: خط زمانی «برنامه‌ی روز» همین کار را می‌کند.
   داده: db.set.tls={tab:'cp'|'ei'|'two', ei:[{id,t,q:1..4,done}], two:[{id,t,done}]} فقط روی همین دستگاه (در پشتیبان هم می‌آید).
   روی صفحه‌ی خانه فقط یک چیپ کوچک «ابزارها» می‌ماند (بخش wp در «شخصی‌سازی امروز»؛ قابل پنهان‌کردن). */
(function(){'use strict';
const T=window.daniT||function(a){return a};
const say=(m,b)=>{try{toast(m,b)}catch(e){}};
const S=()=>{const s=db.set;if(!s.tls||typeof s.tls!=='object')s.tls={};const o=s.tls;if(!['home','cp','ei','two','dc'].includes(o.tab))o.tab='home';if(!Array.isArray(o.ei))o.ei=[];if(!Array.isArray(o.two))o.two=[];return o};
const E=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=[null,['🔥',T('همین حالا','Do now'),T('فوری + مهم','Urgent + important')],['📌',T('برنامه‌ریزی','Schedule'),T('مهم، غیرفوری','Important, not urgent')],['🤝',T('واگذار / کوتاه','Delegate / quick'),T('فوری، کم‌اهمیت','Urgent, less important')],['🗑',T('حذف','Drop'),T('نه فوری، نه مهم','Neither')]];
const TL={sel:'',addq:2,imp:0,tm:null,iv:0};
const MAXI=120;
/* ---------- نمایش ---------- */
const TOOLS=[['dc','⏳','#6366f1','My Day','ساعت‌های من'],['cp','🧭','#10b981','Clear Path','مسیر روشن'],['ei','🔲','#f59e0b','Eisenhower','ماتریس اولویت'],['two','⚡','#3b82f6','2-minute rule','قانون ۲ دقیقه']];
function toolStat(k){try{if(k==='dc'){const D=window.daniDayCanvas;if(D&&D.state().date){const f=D.stats().free;return T('آزاد ','Free ')+fa(Math.floor(f/60))+':'+fa(String(f%60).padStart(2,'0'))}return T('۲۴ ساعتت را بچین','Lay out your 24 h')}
  if(k==='ei'){const n=S().ei.filter(x=>!x.done&&x.q===1).length;return n?T(fa(n)+' کار فوری',n+' urgent'):T('کار فوری نداری','Nothing urgent')}
  if(k==='two'){const n=S().two.filter(x=>!x.done).length;return n?T(fa(n)+' مورد باز',n+' open'):T('خالی','Empty')}
  if(k==='cp')return T('نگهبان مسیر','Path guardian')}catch(e){}return''}
const tabs=()=>{const o=S();
 if(o.tab==='home')return'<div class="c tlhd">'+daniH('🧰','ابزارها','Tools')+'<p class="m">'+T('یک ابزار را لمس کن؛ صفحه‌ی خودش باز می‌شود.','Tap a tool to open its own page.')+'</p></div><div class="tlgrid">'+TOOLS.map(t=>'<button class="tltile" data-a="tl_tab" data-k="'+t[0]+'"><span class="tlico" style="background:'+t[2]+'">'+t[1]+'</span><b>'+t[3]+'</b><span class="m">'+t[4]+'</span><span class="tlst">'+E(toolStat(t[0]))+'</span></button>').join('')+'</div>';
 const t=TOOLS.find(x=>x[0]===o.tab)||TOOLS[0];
 return'<div class="row tlbar"><button class="tlbk" data-a="tl_tab" data-k="home" aria-label="'+E(T('برگشت','Back'))+'">'+(T('›','‹'))+'</button><span class="tlico sm" style="background:'+t[2]+'">'+t[1]+'</span><b>'+t[3]+'</b> <span class="m">/ '+t[4]+'</span></div>'};function eiHTML(){const o=S(),L=o.ei;
 let h='<div class="c">'+daniH('🔲','ماتریس آیزنهاور','Eisenhower matrix')+'<p class="m">'+T('کارها را بر اساس «فوری» و «مهم» در چهار خانه بچین. اول خانه‌ی 🔥، بعد برنامه‌ریزی 📌.','Sort tasks by “urgent” and “important”. Start with 🔥, then schedule 📌.')+'</p><div class="tlq">';
 for(let q=1;q<=4;q++){const it=L.filter(x=>x.q===q);
  h+='<div class="tlc tlq'+q+'" data-q="'+q+'"><div class="row" style="width:100%;justify-content:space-between"><b>'+Q[q][0]+' '+Q[q][1]+'</b><button class="chip sm" data-a="tl_qadd" data-q="'+q+'" aria-label="+">＋</button></div><span class="m">'+Q[q][2]+'</span>'+(it.length?it.map(x=>'<button class="chip tlit '+(x.done?'tldn':'')+(TL.sel===x.id?' on':'')+'" data-a="tl_sel" data-id="'+x.id+'" dir="auto">'+E(x.t)+'</button>').join(''):'<span class="m tlempty">—</span>')+'</div>'}
 h+='</div>';
 const s=L.find(x=>x.id===TL.sel);
 if(s)h+='<div class="tlsel"><div class="m" dir="auto">«'+E(s.t)+'»</div><div class="row">'+[1,2,3,4].map(q=>'<button class="chip sm '+(s.q===q?'on':'')+'" data-a="tl_mv" data-q="'+q+'" title="'+E(Q[q][1])+'">'+Q[q][0]+'</button>').join('')+'<button class="chip sm" data-a="tl_dn">'+(s.done?'↩':'✓')+'</button><button class="chip sm" data-a="tl_plan">🗓 '+T('به برنامه‌ی امروز','To today')+'</button><button class="chip sm" data-a="tl_del">🗑</button></div></div>';
 h+='<div class="row tladd"><input id="tl-in" dir="auto" maxlength="80" class="grow" placeholder="'+E(T('کار تازه…','New task…'))+'"><button class="p" data-a="tl_add">＋</button></div>'
  +'<div class="row">'+[1,2,3,4].map(q=>'<button class="chip sm '+(TL.addq===q?'on':'')+'" data-a="tl_aq" data-q="'+q+'" title="'+E(Q[q][1])+'">'+Q[q][0]+'</button>').join('')+'<span class="m">'+T('خانه‌ی کار تازه','Box for the new task')+'</span></div>'
  +'<div class="row"><button class="chip sm" data-a="tl_imp">'+(TL.imp?'▾':'▸')+' '+T('از موعدها','From deadlines')+'</button>'+(L.some(x=>x.done)?'<button class="chip sm" data-a="tl_clr">'+T('پاک‌کردن انجام‌شده‌ها','Clear done')+'</button>':'')+'</div>';
 if(TL.imp){let D=[];try{D=zDL().items.filter(x=>!x.done&&!x.arch&&!L.some(y=>y.src===x.id)).slice(0,12)}catch(e){}
  h+=D.length?'<div class="tlimp">'+D.map(x=>'<div class="row" style="margin:3px 0"><button class="chip sm" data-a="tl_impo" data-id="'+E(x.id)+'" style="flex:1;text-align:start" dir="auto">＋ '+E(x.title)+(x.dt?' · '+E(typeof fmtD==='function'?fmtD(x.dt):x.dt):'')+'</button></div>').join('')+'</div>':'<p class="m">'+T('موعد بازی نیست که اضافه شود.','No open deadline to add.')+'</p>'}
 return h+'</div>'}
function twoHTML(){const o=S(),L=o.two,tm=TL.tm;
 let h='<div class="c">'+daniH('⚡','قانون ۲ دقیقه','Two-minute rule')+'<p class="m">'+T('کاری که کمتر از ۲ دقیقه طول می‌کشد را همین الان انجام بده، نه بعداً. بیشتر شد؟ به آیزنهاور بفرست.','If it takes under 2 minutes, do it now. Longer? Send it to the Eisenhower matrix.')+'</p>';
 h+=L.length?L.map(x=>{const run=tm&&tm.id===x.id;return'<div class="tltw '+(x.done?'tldn':'')+'"><span class="grow" dir="auto">'+E(x.t)+'</span>'+(x.done?'':(run?'<b class="tlcd" id="tl-cd">'+cd()+'</b>':'<button class="chip sm" data-a="tl_go" data-id="'+x.id+'">▶ ۲:۰۰</button>')+'<button class="chip sm" data-a="tl_ok" data-id="'+x.id+'">✓</button><button class="chip sm" data-a="tl_big" data-id="'+x.id+'" title="'+E(T('بیشتر از ۲ دقیقه → آیزنهاور','Over 2 min → Eisenhower'))+'">🔲</button>')+'<button class="chip sm" data-a="tl_td" data-id="'+x.id+'">🗑</button></div>'}).join(''):'<p class="m">'+T('هنوز کار کوچکی ننوشته‌ای.','No small task yet.')+'</p>';
 h+='<div class="row tladd"><input id="tl-in2" dir="auto" maxlength="80" class="grow" placeholder="'+E(T('یک کار خیلی کوچک…','A very small task…'))+'"><button class="p" data-a="tl_add2">＋</button></div>';
 if(L.some(x=>x.done))h+='<div class="row"><button class="chip sm" data-a="tl_clr2">'+T('پاک‌کردن انجام‌شده‌ها','Clear done')+'</button></div>';
 return h+'</div>'}
function cd(){if(!TL.tm)return'';const s=Math.max(0,Math.ceil((TL.tm.end-Date.now())/1000));return fa(Math.floor(s/60))+':'+fa(String(s%60).padStart(2,'0'))}
function tick(){const el=document.getElementById('tl-cd');if(!TL.tm){clearInterval(TL.iv);TL.iv=0;return}
 if(!el&&page!=='tools'){clearInterval(TL.iv);TL.iv=0;TL.tm=null;return}
 if(Date.now()>=TL.tm.end){const id=TL.tm.id;TL.tm=null;clearInterval(TL.iv);TL.iv=0;try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}say(T('۲ دقیقه تمام شد؛ انجام شد؟ ✓ بزن، یا 🔲 برای آیزنهاور','2 minutes are up — done? Tap ✓, or 🔲 for Eisenhower'));if(page==='tools')render();return}
 if(el)el.textContent=cd()}
PG.tools=function(){const o=S();
 let h=tabs();
 if(o.tab==='home')return h;
 if(o.tab==='cp'){try{h+=window.daniClearPath?window.daniClearPath.card():''}catch(e){console.error('tools cp',e)}}
 else if(o.tab==='ei')h+=eiHTML();else if(o.tab==='dc'){try{h+=window.daniDayCanvas?window.daniDayCanvas.html():''}catch(e){console.error('tools dc',e)}}else h+=twoHTML();
 return h};
/* ---------- رویدادها ---------- */
const val=id=>{const e=document.getElementById(id);return e?String(e.value||'').trim().slice(0,80):''};
H.tl_tab=e=>{S().tab=e.dataset.k;if(TL.tm&&S().tab!=='two'){TL.tm=null}save();render()};
H.tl_sel=e=>{TL.sel=TL.sel===e.dataset.id?'':e.dataset.id;render()};
H.tl_aq=e=>{TL.addq=+e.dataset.q;const v=val('tl-in');render();const i=document.getElementById('tl-in');if(i&&v)i.value=v};
H.tl_add=()=>{const t=val('tl-in');if(!t)return say(T('یک کار بنویس','Write a task'),1);const L=S().ei;if(L.length>=MAXI)return say(T('حداکثر ۱۲۰ کار','Up to 120 tasks'),1);L.push({id:'e'+uid(),t,q:TL.addq,done:0});save();render()};
H.tl_mv=e=>{const s=S().ei.find(x=>x.id===TL.sel);if(!s)return;s.q=+e.dataset.q;save();render()};
/* v314: یک «انجام شد» برای همه‌جا — کار آیزنهاور ↔ موعدِ واردشده ↔ بلوک برنامه. فقط پیوند با شناسه (src / tk)، هرگز با اسم.
   هر طرف آخرین وضعیت هماهنگ‌شده را نگه می‌دارد؛ طرفی که تغییر کرده برنده است و طرفِ تازه‌وصل‌شده فقط وضعیت را می‌گیرد. */
let linking=false;
window.daniLinkSync=()=>{if(linking)return;linking=true;try{const L=(db.set.tls&&db.set.tls.ei)||[];if(!L.length)return;
  const blocks={};Object.values(db.plans||{}).forEach(a=>(a||[]).forEach(b=>{if(b.tk&&(b.status==='done'||b.status==='todo'||!b.status))(blocks[b.tk]=blocks[b.tk]||[]).push(b)}));
  let dl=null;if(L.some(x=>x.src)){try{dl=zDL().items}catch(e){}}
  L.forEach(x=>{const d=x.src&&dl?dl.find(i=>i.id===x.src):null,bs=blocks[x.id]||[];if(!d&&!bs.length)return;
    const me=!!x.done;let v;
    if(x.ls===undefined)v=me||!!(d&&d.done)||bs.some(b=>b.status==='done');
    else{const was=!!x.ls,changed=me!==was||(d&&x.sd&&!!d.done!==was)||bs.some(b=>b.tkd!==undefined&&(b.status==='done')!==was);v=changed?!was:was}
    x.done=v?1:0;x.ls=v?1:0;if(d){d.done=v;x.sd=1}
    bs.forEach(b=>{if(v)b.status='done';else if(b.status==='done')b.status='todo';b.tkd=v?1:0})})}finally{linking=false}};
H.tl_dn=()=>{const s=S().ei.find(x=>x.id===TL.sel);if(!s)return;s.done=s.done?0:1;save();render()};
H.tl_del=()=>{const L=S().ei,i=L.findIndex(x=>x.id===TL.sel);if(i>=0)L.splice(i,1);TL.sel='';save();render()};
H.tl_plan=()=>{const s=S().ei.find(x=>x.id===TL.sel);if(!s||!window.daniClearPath)return;window.daniClearPath.planSend(s.t,0,s.id)};
H.tl_clr=()=>{const o=S();o.ei=o.ei.filter(x=>!x.done);TL.sel='';save();render()};
H.tl_imp=()=>{TL.imp=TL.imp?0:1;render()};
H.tl_impo=e=>{let d;try{d=zDL().items.find(x=>x.id===e.dataset.id)}catch(x){}if(!d)return;const L=S().ei;if(L.length>=MAXI)return say(T('حداکثر ۱۲۰ کار','Up to 120 tasks'),1);
 let urgent=false;try{if(d.dt){const n=Math.round((new Date(d.dt+'T00:00:00')-new Date(todayISO()+'T00:00:00'))/864e5);urgent=n<=2}}catch(x){}
 L.push({id:'e'+uid(),t:String(d.title||'').slice(0,80),q:urgent?1:2,done:0,src:d.id});save();render()};
H.tl_add2=()=>{const t=val('tl-in2');if(!t)return say(T('یک کار بنویس','Write a task'),1);const L=S().two;if(L.length>=MAXI)return say(T('حداکثر ۱۲۰ کار','Up to 120 tasks'),1);L.push({id:'w'+uid(),t,done:0});save();render()};
H.tl_go=e=>{TL.tm={id:e.dataset.id,end:Date.now()+120000};if(TL.iv)clearInterval(TL.iv);TL.iv=setInterval(tick,500);render()};
H.tl_ok=e=>{const x=S().two.find(y=>y.id===e.dataset.id);if(!x)return;x.done=1;if(TL.tm&&TL.tm.id===x.id)TL.tm=null;save();render();say(T('آفرین ✓','Nice ✓'))};
H.tl_big=e=>{const o=S(),i=o.two.findIndex(y=>y.id===e.dataset.id);if(i<0)return;const x=o.two.splice(i,1)[0];if(TL.tm&&TL.tm.id===x.id)TL.tm=null;if(o.ei.length<MAXI)o.ei.push({id:'e'+uid(),t:x.t,q:2,done:0});save();render();say(T('به آیزنهاور (📌 برنامه‌ریزی) رفت','Moved to Eisenhower (📌 Schedule)'))};
H.tl_td=e=>{const L=S().two,i=L.findIndex(y=>y.id===e.dataset.id);if(i>=0)L.splice(i,1);if(TL.tm&&TL.tm.id===e.dataset.id)TL.tm=null;save();render()};
H.tl_clr2=()=>{const o=S();o.two=o.two.filter(x=>!x.done);save();render()};
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const t=e.target;if(t&&t.id==='tl-in')H.tl_add();else if(t&&t.id==='tl-in2')H.tl_add2()});
/* ---------- ثبت صفحه، آیتم منو، چیپ روی خانه ---------- */
try{BI_NAV.tools=['Tools','ابزارها'];EXT_PAGES.add('tools');ICONS.tools='<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'}catch(e){console.error('tools reg',e)}
{const _s=syncNav;syncNav=function(){_s.apply(this,arguments);try{if(NAV.some(n=>n[0]==='tools'))return;let i=NAV.findIndex(n=>n[0]==='plan2');if(i<0)i=NAV.findIndex(n=>n[0]==='pj');if(i<0)i=NAV.findIndex(n=>n[0]==='set')-1;NAV.splice(i+1<=0?NAV.length:i+1,0,['tools','ابزارها'])}catch(e){console.error('toolsNav',e)}}}
try{window.DANI_SECS.wp=[()=>{const hid=S().hide||[],L=TOOLS.filter(t=>!hid.includes(t[0]));
 return'<div class="c tlstrip tldoor"><div class="row" style="justify-content:space-between">'+daniH('🧰','ابزارها','Tools')+'<span><button class="chip sm" data-a="go" data-p="tools">'+T('همه ›','All ›')+'</button> <button class="chip sm" data-a="tl_gear" aria-label="'+E(T('تنظیمات ابزارها','Tools settings'))+'">⚙</button></span></div>'
  +L.map(t=>'<button class="tlrow" data-a="tl_open" data-k="'+t[0]+'"><span class="tlico sm" style="background:'+t[2]+'">'+t[1]+'</span><b>'+(T(t[4],t[3]))+'</b><span class="m grow" style="text-align:end">'+E(toolStat(t[0]))+'</span></button>').join('')
  +(L.length?'':'<p class="m">'+T('همه‌ی ابزارها پنهان‌اند؛ ⚙ را بزن.','All tools hidden — tap ⚙.')+'</p>')+'</div>'},T('ابزارها (خانه)','Tools (home)')]}catch(e){console.error('tools door',e)}
H.tl_open=e=>{try{H.go({dataset:{p:'tools'}})}catch(x){page='tools'}S().tab=e.dataset.k;save();render()};
H.tl_gear=()=>{const hid=S().hide||[];modal('<div style="max-width:380px">'+daniH('⚙','ابزارهای صفحه‌ی خانه','Home tools')+'<p class="m">'+T('کدام ابزارها روی خانه دیده شوند؟','Which tools show on Home?')+'</p>'+TOOLS.map(t=>'<label class="row" style="margin:6px 0"><input type="checkbox" data-tlh="'+t[0]+'" '+(hid.includes(t[0])?'':'checked')+'> '+t[1]+' '+T(t[4],t[3])+'</label>').join('')+'<div class="row" style="margin-top:10px"><button class="p" data-a="tl_gsave">'+T('ذخیره','Save')+'</button><button data-a="cl">'+T('بستن','Close')+'</button></div></div>')};
H.tl_gsave=()=>{S().hide=[...document.querySelectorAll('[data-tlh]')].filter(i=>!i.checked).map(i=>i.dataset.tlh);save();closeM();render()};
H.tl_qadd=e=>{TL.addq=+e.dataset.q;render();const i=document.getElementById('tl-in');if(i){i.focus();try{i.scrollIntoView({block:'center'})}catch(x){}}};
/* v306: کشیدن کار بین چهار خانه (نگه‌داشتن ~۰٫۳ ثانیه یا حرکت) — لمس کوتاه مثل قبل انتخاب می‌کند */
{let d=null;const down=e=>{const b=e.target.closest&&e.target.closest('.tlit');if(!b||page!=='tools')return;d={id:b.dataset.id,x:e.clientX,y:e.clientY,on:false,g:null,b};d.tm=setTimeout(()=>start(),320)};
 const start=()=>{if(!d||d.on)return;d.on=true;const g=d.b.cloneNode(true);g.style.cssText='position:fixed;z-index:99999;pointer-events:none;opacity:.92;transform:scale(1.08) rotate(-3deg);box-shadow:0 10px 24px rgba(0,0,0,.45);left:'+(d.x-40)+'px;top:'+(d.y-20)+'px';document.body.appendChild(g);d.g=g;d.b.style.opacity='.35';try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}};
 const mv=e=>{if(!d)return;if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>10){clearTimeout(d.tm);d=null}return}
  e.preventDefault();d.g.style.left=(e.clientX-40)+'px';d.g.style.top=(e.clientY-20)+'px';document.querySelectorAll('.tlc').forEach(c=>c.style.outline='');const q=document.elementsFromPoint(e.clientX,e.clientY).find(n=>n.classList&&n.classList.contains('tlc'));if(q)q.style.outline='2px solid #6366f1'};
 const up=e=>{if(!d)return;clearTimeout(d.tm);const o=d;d=null;if(!o.on)return;o.g.remove();document.querySelectorAll('.tlc').forEach(c=>c.style.outline='');
  const q=document.elementsFromPoint(e.clientX,e.clientY).find(n=>n.classList&&n.classList.contains('tlc'));const it=S().ei.find(x=>x.id===o.id);
  if(q&&it&&+q.dataset.q&&it.q!==+q.dataset.q){it.q=+q.dataset.q;save()}
  window.__tlNoClick=Date.now();render()};
 document.addEventListener('pointerdown',down,true);document.addEventListener('pointermove',mv,{capture:true,passive:false});document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',()=>{if(d){clearTimeout(d.tm);if(d.g)d.g.remove();d=null;render()}},true);
 document.addEventListener('click',e=>{if(window.__tlNoClick&&Date.now()-window.__tlNoClick<400&&e.target.closest&&e.target.closest('.tlit')){e.stopPropagation();e.preventDefault()}},true);
 try{const st=document.createElement('style');st.textContent='.tlit{touch-action:none;-webkit-user-select:none;user-select:none}.tlrow{display:flex;align-items:center;gap:10px;width:100%;border:0;border-radius:14px;padding:10px 12px;margin-top:8px;background:rgba(127,127,127,.12);color:inherit;font:inherit;text-align:start}';document.head.appendChild(st)}catch(x){}}
try{const st=document.createElement('style');st.textContent='.tlgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0}.tltile{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:start;min-height:150px;padding:16px 14px;border-radius:22px;border:0;background:var(--card,rgba(127,127,127,.12));box-shadow:0 2px 10px rgba(0,0,0,.08);cursor:pointer;color:inherit;font:inherit}.tltile b{margin-top:auto;font-size:15px}.tlico{width:54px;height:54px;border-radius:17px;display:flex;align-items:center;justify-content:center;font-size:27px;color:#fff}.tlico.sm{width:30px;height:30px;border-radius:10px;font-size:16px}.tlst{font-size:12px;color:#059669;margin-top:2px}.tlbar{align-items:center;gap:8px;margin:0 0 10px}.tlbk{width:36px;height:36px;border-radius:12px;border:0;font-size:22px;line-height:1;background:rgba(127,127,127,.15);color:inherit;cursor:pointer}.tltabs{flex-wrap:wrap;gap:6px;margin:0 0 10px}.tlq{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.tlc{border-radius:14px;padding:10px;min-height:110px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;background:rgba(127,127,127,.12)}.tlc>b{font-size:13.5px}.tlq1{background:rgba(239,68,68,.16)}.tlq2{background:rgba(59,130,246,.16)}.tlq3{background:rgba(245,158,11,.16)}.tlq4{background:rgba(148,163,184,.16)}.tlit{max-width:100%;text-align:start;font-size:12.5px}.tldn{text-decoration:line-through;opacity:.55}.tlsel{border:1px dashed currentColor;border-radius:12px;padding:8px;margin:6px 0}.tladd{margin-top:8px}.tltw{display:flex;align-items:center;gap:6px;margin:6px 0;flex-wrap:wrap}.tlcd{font-size:18px;min-width:54px}.tlempty{opacity:.5}.tldoor{margin:6px 0}';document.head.appendChild(st)}catch(e){}
})();

/* v225: باز کردن «ابزارها» از منو همیشه صفحه‌ی آیکون‌ها */
{const _g=H.go;if(typeof _g==='function')H.go=function(e){const d=e&&e.dataset;if(d&&d.p==='tools'){try{if(db.set.tls&&typeof db.set.tls==='object')db.set.tls.tab='home'}catch(x){}}return _g.apply(this,arguments)}}
