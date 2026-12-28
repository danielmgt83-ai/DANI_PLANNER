/* v288 — «پایبندی به برنامه» روی «ساعت‌های من» و برنامه‌ی امروز (صفحه‌ی تازه ندارد).
   ۱) اعلان پیگیری N دقیقه بعد از شروعِ هر بازه‌ی برنامه‌ریزی‌شده اگر تایمر/ثبتی برای آن نیست («شروع نکردی؟ چه کردی؟»)؛ لمس ← پنجره‌ی پاسخ سریع.
   ۲) لمس اعلان شروعِ بازه (dcp-) ← پنجره‌ی «الان وقت … است: شروع تایمر».
   ۳) تذکر ملایم (فقط toast، ثبت انجام می‌شود) وقتی وسط یک بازه‌ی برنامه‌ریزی‌شده تایمرِ کاری غیرمفید شروع شود.
   ۴) درصد پایبندی = دقیقه‌ی ثبت‌شده برای همان فعالیت داخل بازه ÷ دقیقه‌ی برنامه‌ریزی‌شده (بازه‌های تمام‌شده)؛ در کارت «وقت مفید و اتلاف».
   تنظیم: db.set.ad={on:true,fu:10,fr:true}. اعلان از راه daniExtraPlan (کلید adf-<تاریخ>-<شناسه>). بعد از usetime.js و notifroute.js. */
(function(){'use strict';
const T=window.daniT;
const AD=()=>{const s=db.set;if(!s.ad||typeof s.ad!=='object')s.ad={};const a=s.ad;if(a.on===undefined)a.on=true;if(![5,10,15,20].includes(+a.fu))a.fu=10;if(a.fr===undefined)a.fr=true;return a};
const ok=t=>/^\d\d:\d\d$/.test(t||'');
const mn=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const hh=n=>{n=Math.max(0,Math.min(1439,n));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const atOf=(d,m)=>{const[y,mo,dd]=d.split('-').map(Number);return new Date(y,mo-1,dd,Math.floor(m/60),m%60).getTime()};
const hs=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 6e8+Math.abs(h)%1e8};
const nowM=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const nm=id=>{try{return aN(id)}catch(e){return''}};
function blocks(d){try{return((db.plans&&db.plans[d])||[]).filter(x=>x&&x.actId&&ok(x.start)&&!/skip|canceled/.test(x.status||'')).map(x=>{const s=mn(x.start);let e=ok(x.end)?mn(x.end):s+(+x.goal||30);if(e<=s)e=Math.min(1439,s+(+x.goal||30));return{id:x.id,a:x.actId,s,e,st:x.status||''}})}catch(e){return[]}}
function logged(d,b){let t=0;try{(E(d)||[]).forEach(en=>{if(en.actId!==b.a||!ok(en.start))return;const s=mn(en.start),e=s+(en.min||0),o=Math.min(e,b.e)-Math.max(s,b.s);if(o>0)t+=o})}catch(e){}return t}
function running(a){const t=db.timer||{};return(t.state==='running'||t.state==='paused')&&t.actId===a}
/* ---------- ۱) اعلان پیگیری ---------- */
(window.daniExtraPlan=window.daniExtraPlan||[]).push(now=>{const out=[];try{const c=AD();if(!c.on)return out;const t0=todayISO();
  [t0,addD(t0,1)].forEach(d=>{blocks(d).forEach(b=>{if(b.st==='done')return;const at=atOf(d,b.s)+c.fu*60000;if(at<now+2000)return;if(typeof inQuiet==='function'&&inQuiet(at))return;
    if(d===t0&&(running(b.a)||logged(d,b)>=Math.min(c.fu,b.e-b.s)))return;
    out.push({id:hs('adf'+d+b.id),at,title:'DANI 🤔 '+nm(b.a),body:T('ساعت '+hh(b.s)+' وقتش بود؛ شروع نکردی؟ بزن تا بگویی چه کردی','It was time ('+hh(b.s)+'). Didn\'t start? Tap to say what you did'),ch:'dani-remind-v2',key:'adf-'+d+'-'+b.id})})})}catch(e){}
  return out.slice(0,20)});
/* ---------- ۲) پنجره‌ها ---------- */
H.ad_start=e=>{try{TM.start('sw',e.dataset.aid,'',0);save();try{closeM()}catch(x){}render()}catch(x){}};
H.ad_waste=e=>{const s=+e.dataset.s,en=+e.dataset.e;let w=null;try{w=(db.acts||[]).find(a=>a.active!==false&&!a.arch&&window.daniUseTime&&daniUseTime.cls(a.id)==='w')}catch(x){}
  if(w){H.dy_gapsave({dataset:{s:String(s),e:String(en),id:w.id}});try{toast(T('ثبت شد: ','Logged: ')+nm(w.id))}catch(x){}}else H.dy_gap({dataset:{s:String(s),e:String(en),d:todayISO()}})};
function ask(b,d,follow){const cur=nowM(),en=Math.max(b.s+5,Math.min(cur,b.e));
  modal('<div style="max-width:420px">'+daniH(follow?'🤔':'⏰',follow?'این ساعت چه کردی؟':'الان وقتِ برنامه‌ات است',follow?'What did you do this hour?':'It\'s time for your plan')
   +'<div class="m"><b>'+nm(b.a)+'</b> · <bdi dir="ltr">'+hh(b.s)+' – '+hh(b.e)+'</bdi></div>'
   +'<div class="row" style="margin-top:10px"><button class="p" data-a="ad_start" data-aid="'+b.a+'">▶ '+T('شروع تایمر','Start timer')+'</button></div>'
   +(follow?'<div class="row" style="margin-top:8px"><button class="chip" data-a="dy_gap" data-s="'+b.s+'" data-e="'+en+'" data-d="'+d+'">✍ '+T('کار دیگری کردم','I did something else')+'</button><button class="chip" data-a="ad_waste" data-s="'+b.s+'" data-e="'+en+'">🟠 '+T('وقتم تلف شد','Wasted it')+'</button></div>':'')
   +(follow?'<div id="ad-us" class="m" style="margin-top:8px"></div>':'')
   +'<div class="row" style="margin-top:8px"><button data-a="cl">'+T('بعداً','Later')+'</button></div></div>');if(follow)usage(b,en,d)}
/* v295: «در این ساعت کدام اپ‌ها باز بود؟» (فقط اندروید؛ با اجازه‌ی «دسترسی به مصرف اپ‌ها» که خودت در تنظیمات اندروید می‌دهی) */
async function usage(b,en,d){const el=()=>document.getElementById('ad-us');try{const C=window.Capacitor,D=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins.DaniNative;if(!D||!D.usageCan||!el())return;
  const c=await D.usageCan();if(!c||!c.ok){if(el())el().innerHTML='<button class="chip" data-a="ad_usperm">📱 '+T('نشان‌دادن اپ‌هایی که باز بوده‌ای','Show which apps you used')+'</button>';return}
  const day=new Date(d+'T00:00:00').getTime(),r=await D.usageTop({from:day+b.s*60000,to:day+en*60000});const L=(r&&r.apps)||[];if(!el())return;
  el().innerHTML=L.length?'📱 '+L.map(x=>esc(x.n)+' <b>'+fa(x.m)+'</b> '+T('د','m')).join(' · '):'📱 '+T('اپ مهمی باز نبوده','No notable app use')}catch(e){}}
H.ad_usperm=()=>{try{const D=window.Capacitor.Plugins.DaniNative;D.usagePerm();toast(T('اجازه‌ی «دسترسی به مصرف اپ‌ها» را برای DANI روشن کن و برگرد','Enable “Usage access” for DANI, then come back'))}catch(e){}};

const prev=window.daniNotifRoute;
window.daniNotifRoute=function(k,n){k=String(k||'');
  if(/^adf-/.test(k)){try{const m=k.match(/^adf-(\d{4}-\d\d-\d\d)-(.+)$/);const d=m&&m[1],b=m&&blocks(d).find(x=>String(x.id)===m[2]);if(b){page='day';render();ask(b,d,true);return true}}catch(e){}return false}
  const r=prev?prev(k,n):false;
  if(/^dcp-/.test(k)){try{const m=k.match(/^dcp-(\d{4}-\d\d-\d\d)-(.+)$/);const d=m&&m[1];if(d===todayISO()){const b=blocks(d).find(x=>String(x.id)===m[2]);if(b&&Math.abs(nowM()-b.s)<=25&&!running(b.a))setTimeout(()=>ask(b,d,false),500)}}catch(e){}}
  return r};
/* ---------- ۳) تذکر ملایم ---------- */
let warned='';
function hookTM(){if(!window.TM||TM.__ad)return;TM.__ad=1;const st=TM.start;TM.start=function(m,a){const r=st.apply(this,arguments);
  try{const c=AD();if(c.on&&c.fr&&window.daniUseTime&&daniUseTime.cls(a)!=='u'){const d=todayISO(),n=nowM(),b=blocks(d).find(x=>x.s<=n&&n<x.e&&x.a!==a&&x.st!=='done');
    if(b){const k=d+b.id;if(warned!==k){warned=k;toast('🎯 '+T('الان طبق برنامه وقتِ «'+nm(b.a)+'» است (ثبت می‌شود؛ فقط یادآوری)','Your plan says “'+nm(b.a)+'” now (logged anyway — just a reminder)'))}}}}catch(e){}
  try{window.Notifier&&Notifier.reschedule&&setTimeout(()=>Notifier.reschedule(),400)}catch(e){}return r}}
hookTM();document.addEventListener('dani-booted',hookTM);setTimeout(hookTM,1500);
/* ---------- ۴) درصد پایبندی ---------- */
function calc(from,to){const t=todayISO(),n=nowM();let pl=0,dn=0,cnt=0,ok2=0;const miss={};
  for(let d=from;d<=to&&d<=t;d=addD(d,1)){blocks(d).forEach(b=>{if(d===t&&b.e>n)return;const p=b.e-b.s;if(p<=0)return;const l=Math.min(p,logged(d,b));pl+=p;dn+=l;cnt++;if(l>=p*0.7)ok2++;else miss[b.a]=(miss[b.a]||0)+(p-l)})}
  return{pl,dn,cnt,ok:ok2,pct:pl?Math.round(dn/pl*100):null,miss}}
function html(k){const t=todayISO(),r=k==='m'?calc(addD(t,-29),t):k==='w'?calc(addD(t,-6),t):calc(t,t);if(!r.cnt)return'';
  const top=Object.entries(r.miss).sort((a,b)=>b[1]-a[1])[0];
  return'<div class="ad-row" style="margin-top:8px"><div class="row" style="align-items:center"><b>🎯 '+T('پایبندی به برنامه','Plan adherence')+'</b><span class="sp"></span><b style="font-size:1.3em">'+fa(r.pct)+'٪</b></div>'
   +'<div style="height:6px;border-radius:3px;background:rgba(127,127,127,.25);margin:4px 0"><div style="height:100%;width:'+Math.min(100,r.pct)+'%;border-radius:3px;background:'+(r.pct>=70?'#22a38a':r.pct>=40?'#f59e0b':'#ef4444')+'"></div></div>'
   +'<div class="m">'+T(fa(r.ok)+' از '+fa(r.cnt)+' بازه طبق برنامه',fa(r.ok)+' of '+fa(r.cnt)+' blocks on plan')+(top?' · '+T('بیشترین جاماندگی: ','Most missed: ')+esc(nm(top[0]))+' ('+mm(top[1])+')':'')+'</div></div>'}
window.daniAdherence={html,calc,cfg:AD};
/* چیپ داخل «ساعت‌های من» */
window.daniAdChip=function(){const c=AD();return'<button class="chip sm'+(c.on?' on':'')+'" data-a="ad_tog" title="'+esc(T('اگر سرِ ساعتِ کار شروع نکنی، اعلان پیگیری می‌آید و آخر روز درصد پایبندی دیده می‌شود','If you don\'t start at the planned time you get a nudge, and see an adherence % later'))+'">🎯 '+T('پایبندی','Adherence')+(c.on?' · '+fa(c.fu)+T(' د',' m'):'')+'</button>'};
H.ad_tog=()=>{const c=AD(),L=[0,5,10,15,20],i=L.indexOf(c.on?c.fu:0),nx=L[(i+1)%L.length];if(!nx)c.on=false;else{c.on=true;c.fu=nx}save();render();try{window.Notifier&&Notifier.reschedule&&Notifier.reschedule()}catch(e){}};

/* v308: «برنامه‌ی امروز را قطعی کن» — هر صبح یک‌بار؛ برنامه‌ی امروز (همان «فردا»ی دیشب یا الگوی هفتگیِ همان روز) را تأیید/ویرایش می‌کنی.
   ذخیره: db.set.dcm={on:1, d:'YYYY-MM-DD'}. اختیاری: «دیگر نپرس» (برگشت از دسترسی سریع). */
const DCM=()=>{const s=db.set;if(!s.dcm||typeof s.dcm!=='object')s.dcm={on:1,d:''};if(s.dcm.on==null)s.dcm.on=1;return s.dcm};
function morning(){try{const c=DCM(),t0=todayISO();if(!c.on||c.d===t0||(document.getElementById('ovl')||{}).innerHTML)return;
  const now=new Date(),m=now.getHours()*60+now.getMinutes(),ds=String(db.set.ds||'06:00').split(':'),de=String(db.set.de||'23:00').split(':');
  if(m<(+ds[0]*60+(+ds[1]||0))||m>(+de[0]*60+(+de[1]||0))-120)return;
  if(!(db.entries.length||Object.keys(db.plans||{}).length))return;           /* کاربر تازه‌وارد را اذیت نکن */
  let L=(db.plans[t0]||[]).filter(x=>x&&x.actId&&x.start).sort((a,b)=>String(a.start).localeCompare(String(b.start)));
  let pat=false;if(!L.length){const w=((db.set.dc||{}).wp||{})[now.getDay()];pat=!!(w&&w.length)}
  if(!L.length&&!pat)return;
  const rows=L.slice(0,8).map(x=>'<div class="row" style="gap:8px;margin:3px 0"><b style="min-width:92px;direction:ltr;text-align:start">'+esc(x.start)+(x.end?'–'+esc(x.end):'')+'</b><span>'+esc(nm(x.actId))+'</span></div>').join('');
  modal('<div style="max-width:420px">'+daniH('🌅','برنامه‌ی امروز','Today\'s plan')+'<p class="m">'+(L.length?T('این برنامه‌ی امروز است. قبول می‌کنی؟','This is today\'s plan. Confirm it?'):T('برنامه‌ای برای امروز نداری؛ الگوی هفتگیِ همین روز آماده است.','No plan for today — this weekday\'s pattern is ready.'))+'</p>'+rows
   +'<div class="row" style="margin-top:10px">'+(L.length?'<button class="p" data-a="dcm_ok">✔ '+T('قبول، شروع روز','Confirm, start day')+'</button>':'<button class="p" data-a="dcm_pat">🗓 '+T('الگو را بچین','Apply pattern')+'</button>')+'<button class="chip" data-a="dcm_ed">✎ '+T('ویرایش','Edit')+'</button></div>'
   +'<div class="row" style="margin-top:6px"><button class="chip sm" data-a="dcm_rest">'+T('روز استراحت','Rest day')+'</button><button class="chip sm" data-a="dcm_off">'+T('دیگر نپرس','Don\'t ask again')+'</button></div></div>')}catch(e){}}
const dcmDone=()=>{DCM().d=todayISO();save()};
H.dcm_ok=()=>{dcmDone();closeM();try{toast(T('برنامه‌ی امروز قطعی شد ✓','Today\'s plan confirmed ✓'))}catch(e){}};
H.dcm_rest=()=>{dcmDone();closeM()};
H.dcm_off=()=>{DCM().on=0;DCM().d=todayISO();save();closeM();try{toast(T('هر وقت خواستی از «دسترسی سریع» روشنش کن','Re-enable it from Quick Access'))}catch(e){}};
H.dcm_ed=()=>{dcmDone();closeM();try{H.tl_open({dataset:{k:'dc'}})}catch(e){}};
H.dcm_pat=()=>{try{const D=window.daniDayCanvas;D.load(todayISO());H.dc_wpa();H.dc_apply()}catch(e){}dcmDone();closeM();try{render()}catch(e){}};
H.dcm_tog=()=>{const c=DCM();c.on=c.on?0:1;if(c.on)c.d='';save();try{toast(c.on?T('تأیید برنامه‌ی صبح روشن شد','Morning plan check on'):T('تأیید برنامه‌ی صبح خاموش شد','Morning plan check off'))}catch(e){}};
window.daniMorning=morning;setTimeout(morning,4000);setInterval(morning,120000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(morning,1500)});
})();
