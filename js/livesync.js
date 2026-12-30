"use strict";
/* DANI · livesync.js — سه قابلیتِ تازه (فقط افزوده):
   (۱) تایمر زنده در اعلان گوشی (کرنومتر خودِ اندروید؛ تایمر، شمارش‌معکوس و استراحت پومودورو) — نیازمند APK جدید
   (۲) ویجت صفحه‌ی خانه‌ی گوشی (کارِ بعدی + پیشرفت امروز + تایمر) — نیازمند APK جدید
   (۳) همگام‌سازی بین دستگاه‌ها با «یک فایل» در پوشه‌ی همگام‌شده‌ی خودت (Drive، Syncthing، Dropbox…) — در APK؛ در وب/PWA هم به‌صورت دستی (ساخت فایل و ادغام فایل)
   داده: db.set.lv {on}، db.set.wg {on}؛ نشانی فایل همگام‌سازی فقط در localStorage همین دستگاه (dani_sync_uri) می‌ماند و به پشتیبان نمی‌رود.
   اگر فقط یک دستگاه از آخرین همگام‌سازی تغییر کرده باشد، همه‌ی تغییرها (ویرایش و حذف هم) منتقل می‌شود؛ اگر هر دو تغییر کرده باشند فقط موارد جدید ادغام می‌شود. */
(function(){
const T=window.daniT;
const cap=()=>window.Capacitor;
const native=()=>{try{return !!(cap()&&cap().isNativePlatform&&cap().isNativePlatform())}catch(e){return false}};
const DN=()=>{try{return cap().Plugins.DaniNative||null}catch(e){return null}};
const S=(k,d)=>{const s=db.set;if(!s[k]||typeof s[k]!=='object')s[k]=Object.assign({},d);return s[k]};
const LV=()=>S('lv',{on:1}),WG=()=>S('wg',{on:1});
const mmss=ms=>{const t=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=t%60;return(h?h+':'+pad(m):pad(Math.floor(t/60)))+':'+pad(s)};
const say=(m,b)=>{try{toast(m,b)}catch(e){}};

/* ---------- (۱) تایمر زنده در اعلان ---------- */
let lsig='';
function liveSync(){
  const D=DN();if(!native()||!D||!D.liveStart)return;
  let sig='off',arg=null;
  try{
    const t=db.timer||{},on=LV().on;
    if(on&&t.state==='running'||on&&t.state==='paused'){
      const cd=t.mode==='cd',run=t.state==='running',e=el(),nm=(typeof aN==='function'?aN(t.actId):'')||'DANI';
      let col='',np=null;try{col=(act(t.actId)||{}).color||'';np=window.daniNextPlan&&window.daniNextPlan()}catch(x){}arg={title:nm,color:/^#[0-9a-f]{6}$/i.test(col)?col:'#6366f1',sub:cd?(t.until?T('تا ساعت ','Until ')+t.until:T('شمارش معکوس','Countdown')):T('کرنومتر','Stopwatch'),text:run?(np&&np.s?'🎯 '+np.n+' · '+np.s:''):'',pv:LV().pv?1:0,running:run,countdown:cd,base:Math.round(cd?Date.now()+Math.max(0,t.dur-e):Date.now()-e)};
      arg.actions=[run?{id:'pause',title:T('مکث','Pause')}:{id:'resume',title:T('ادامه','Resume')},{id:'stop',title:T('پایان','End')}];
      if(!run){arg.text='⏸  '+mmss(cd?Math.max(0,t.dur-e):e);arg.pms=Math.round(cd?Math.max(0,t.dur-e):e)}
      sig=[t.state,t.mode,t.t0,t.acc,t.dur,t.actId,LV().pv,arg.text].join('|');
    }else{
      const p=db.set.pomo;
      if(on&&p&&(p.ph==='break'||p.ph==='long')&&p.until>Date.now()){
        arg={title:(p.ph==='long'?'🛋 ':'☕ ')+T(p.ph==='long'?'استراحت بلند':'استراحت','Break'),text:'Pomodoro',running:true,countdown:true,base:p.until};
        sig='pb|'+p.until;
      }
    }
  }catch(e){}
  if(sig===lsig)return;lsig=sig;
  try{if(arg){permLive();D.liveStart(arg)}else D.liveStop()}catch(e){}
}
/* v282: اندروید ۱۳+ بدون اجازه‌ی اعلان، اعلان تایمر را نشان نمی‌دهد؛ یک بار هنگام شروع تایمر می‌پرسد */
let _pl=0;async function permLive(){if(_pl)return;_pl=1;try{const p=cap().Plugins.LocalNotifications;if(!p)return;const r=await p.checkPermissions();if(r.display==='prompt'||r.display==='prompt-with-rationale')await p.requestPermissions();setTimeout(()=>{try{permWiz()}catch(e){}},800)}catch(e){}}
/* v303: بعد از اجازه‌ی اعلان، بقیه‌ی دسترسی‌ها را هم یک‌جا بخواه (یک‌بار) */
async function permWiz(force){const D=DN();if(!native()||!D||(LV().pw&&!force))return;let ov=true,us=true;try{if(D.bubbleCan)ov=!!(await D.bubbleCan()).ok}catch(e){}try{if(D.usageCan)us=!!(await D.usageCan()).ok}catch(e){}
  if(ov&&us)return;LV().pw=1;save();
  modal('<div style="max-width:420px">'+daniH('🔑','دسترسی‌های لازم','Permissions')+'<div class="m">'+T('برای اینکه تایمر بیرون از برنامه هم کار کند، این‌ها را روشن کن (هر کدام اختیاری است):','So the timer works outside the app, allow these (each is optional):')+'</div>'+(ov?'':'<div class="row" style="margin-top:8px"><button class="p" data-a="pw_ov">🫧 '+T('نمایش روی سایر اپ‌ها (حباب شناور)','Display over other apps (bubble)')+'</button></div>')+(us?'':'<div class="row" style="margin-top:8px"><button class="p" data-a="pw_us">🔒 '+T('دسترسی به مصرف اپ‌ها (قفل تمرکز)','Usage access (focus lock)')+'</button></div>')+'<div class="row" style="margin-top:8px"><button data-a="cl">'+T('بعداً','Later')+'</button></div></div>')}
H.pw_ov=()=>{try{DN().bubblePerm()}catch(e){}};H.pw_us=()=>{try{DN().usagePerm()}catch(e){}};H.pw_open=()=>permWiz(1);
/* v303: تنظیمات حباب/قفل را برای شروع از بیرون اپ (شورتکات/اعلان) به بخش بومی بده */
const bubZ=()=>{const x=db.set.tx||{},v=+(x.bz||x.z)||.8;return Math.min(1.2,Math.max(.3,v))};
/* v315: اندازهٔ حباب بیرون جدا از نوار داخل برنامه + پیش‌نمایش (همان شکل‌های DaniBubble.java) */
function bubUI(){const z=bubZ(),k=z/.8,bs=LV().bs||'c',ring=bs==='r',edge=bs==='e',pill=bs==='p'||edge,px=n=>(n*k).toFixed(1)+'px';
  const nm=LV().bn!==0&&!ring&&!edge?'<span style="font-size:'+px(pill?12:11)+'">'+T('ریاضی','Maths')+'</span>':'';
  const box='display:inline-flex;align-items:center;justify-content:center;background:rgba(30,41,59,.9);color:#fff;'+(ring?'border:'+px(3)+' solid #f59e0b;border-radius:50%;width:'+px(62)+';height:'+px(62)+';':'border:'+px(2)+' solid #f59e0b;border-radius:'+px(pill?40:28)+';padding:'+px(pill?6:8)+' '+px(pill?12:14)+';flex-direction:'+(pill?'row':'column')+';gap:'+px(pill?8:0)+';')+(edge?'opacity:.85;':'');
  return'<div class="row" style="margin-top:8px"><span>'+T('اندازه‌ی حباب بیرون','Outside bubble size')+'</span><button class="chip" data-a="ls_bz" data-v="-1">−</button><b>'+fa(String(Math.round(z*100)))+'٪</b><button class="chip" data-a="ls_bz" data-v="1">＋</button></div><div id="bubpv" style="display:flex;justify-content:center;padding:10px 0"><div style="'+box+'">'+nm+'<b dir="ltr" style="font-size:'+px(ring?14:pill?16:20)+'">'+fa('12:34')+'</b></div></div>'}
H.ls_bz=e=>{const x=db.set.tx||(db.set.tx={});x.bz=Math.min(1.2,Math.max(.3,Math.round((bubZ()+(+e.dataset.v)*.1)*10)/10));save();render();try{window.daniBubbleRe()}catch(k){}};
let csig='';function cfgSync(){try{const D=DN();if(!native()||!D||!D.cfgSet)return;let bcol='';const o={fl:!!LV().fl,fp:(LV().fp||[]).join(','),bb:LV().bb!==0,bs:LV().bs||'c',bn:LV().bn!==0,bc:'#f59e0b',bz:bubZ()};const g=JSON.stringify(o);if(g===csig)return;csig=g;D.cfgSet(o)}catch(e){}}


/* v284: حباب شناور تایمر؛ وقتی برنامه در پس‌زمینه است و تایمر کار می‌کند (نیاز به مجوز «نمایش روی برنامه‌های دیگر» + APK جدید) */
/* v301: قفل تمرکز — فقط وقتی تایمر در حال اجراست؛ اپ‌های انتخاب‌شده را با صفحهٔ «برگرد» می‌پوشاند (native: DaniFocus) */
let fsig=null;document.addEventListener('visibilitychange',()=>{if(!document.hidden)fsig=null});
function focusSync(){try{const D=DN();if(!D||!D.focusStart)return;const t=db.timer||{},ps=LV().fp||[],on=!!LV().fl&&ps.length&&t.state==='running',sig=on?ps.join(',')+'|'+t.actId:'';if(sig===fsig)return;fsig=sig;if(on)D.focusStart({pkgs:ps,title:String(aN(t.actId)||'')});else D.focusStop()}catch(e){}}
H.ls_fl=async()=>{LV().fl=LV().fl?0:1;save();render();const D=DN();
  if(LV().fl&&D){try{const u=D.usageCan&&await D.usageCan();if(u&&!u.ok){D.usagePerm();toast(T('«دسترسی به مصرف اپ‌ها» را برای DANI روشن کن و برگرد','Enable “Usage access” for DANI, then come back'))}
    else if(D.bubbleCan){const r=await D.bubbleCan();if(r&&!r.ok){D.bubblePerm();toast(T('«نمایش روی سایر اپ‌ها» را روشن کن','Allow “Display over other apps”'))}}}catch(e){}}
  if(!LV().fp||!LV().fp.length)setTimeout(()=>H.ls_fp(),300);fsig=''};
H.ls_fp=async()=>{const D=DN();if(!D||!D.appsList)return;let L=[];try{L=(await D.appsList()).apps||[]}catch(e){}
  const sel=new Set(LV().fp||[]);
  modal('<div style="max-width:420px">'+daniH('🔒','کدام اپ‌ها بسته شوند؟','Which apps to block?')+'<div class="m">'+T('وقتی تایمر روشن است و یکی از این‌ها را باز کنی، صفحهٔ «برگرد» می‌آید.','While the timer runs, opening any of these shows a “go back” screen.')+'</div>'
   +'<input id="fp-q" placeholder="🔍 '+T('جستجوی اپ…','Search apps…')+'" style="width:100%;margin-top:8px" oninput="var q=this.value.toLowerCase();document.querySelectorAll(\'#fp-l label\').forEach(function(l){l.style.display=l.dataset.n.indexOf(q)<0?\'none\':\'flex\'})">'
   +'<div id="fp-l" style="max-height:52vh;overflow:auto;margin-top:6px">'+L.slice().sort((a,b)=>(sel.has(b.p)?1:0)-(sel.has(a.p)?1:0)).map(a=>'<label data-n="'+esc(String(a.n).toLowerCase())+'" style="display:flex;gap:12px;align-items:center;padding:8px 2px;border-bottom:1px solid rgba(127,127,127,.15)">'+(a.i?'<img src="data:image/png;base64,'+a.i+'" width="40" height="40" style="border-radius:10px;flex:none" alt="">':'<span style="width:40px;height:40px;border-radius:10px;background:#64748b;flex:none"></span>')+'<span dir="auto" style="flex:1;min-width:0">'+esc(a.n)+'</span><input type="checkbox" data-pk="'+esc(a.p)+'"'+(sel.has(a.p)?' checked':'')+' style="width:22px;height:22px;flex:none"></label>').join('')+'</div>'
   +'<div class="row" style="margin-top:10px"><button class="p" data-a="ls_fpsave">'+T('ذخیره','Save')+'</button><button data-a="cl">'+T('بستن','Close')+'</button></div></div>')};
H.ls_fpsave=()=>{LV().fp=[...document.querySelectorAll('#fp-l input:checked')].map(x=>x.dataset.pk);fsig='';save();closeM();render()};

let bsig='';window.daniBubbleRe=()=>{bsig='';try{bubbleSync()}catch(e){}};
async function bubbleSync(){
  const D=DN();if(!native()||!D||!D.bubbleShow)return;
  try{
    const t=db.timer||{},act=(t.state==='running'||t.state==='paused')&&LV().bb!==0&&document.hidden;
    if(!act){if(bsig){bsig='';D.bubbleHide()}return}
    const cd=t.mode==='cd',run=t.state==='running',e=el(),nm=(typeof aN==='function'?aN(t.actId):'')||'DANI';
    const zz=bubZ(),bs=LV().bs||'c',bn=LV().bn===0?0:1;let bcol='';try{bcol=(act(t.actId)||{}).color||''}catch(x){}const sig=[t.state,t.mode,t.t0,t.acc,t.dur,t.actId,zz,bs,bn].join('|');if(sig===bsig)return;
    const ok=await D.bubbleCan();if(!ok||!ok.ok){bsig='';return}
    bsig=sig;D.bubbleShow({z:zz,style:bs,name:bn,color:/^#[0-9a-f]{6}$/i.test(bcol)?bcol:'#f59e0b',label:nm,running:run,countdown:cd,ms:Math.round(cd?Math.max(0,t.dur-e):e),paused:'⏸ '+mmss(cd?Math.max(0,t.dur-e):e)});
  }catch(x){}
}
H.ls_pv=()=>{LV().pv=LV().pv?0:1;save();lsig='';liveSync();render()};H.ls_bs=e=>{LV().bs=e.dataset.v;save();render();try{window.daniBubbleRe()}catch(x){}};H.ls_bn=()=>{LV().bn=LV().bn===0?1:0;save();render();try{window.daniBubbleRe()}catch(x){}};
H.ls_bb=async()=>{LV().bb=LV().bb===0?1:0;save();render();const D=DN();try{D&&D.bubbleEnable&&D.bubbleEnable({on:LV().bb!==0})}catch(x){}
  if(LV().bb!==0&&native()&&D&&D.bubbleCan){try{const r=await D.bubbleCan();if(!r.ok&&confirm(T('برای حباب شناور باید در تنظیمات اندروید «نمایش روی برنامه‌های دیگر» را برای DANI روشن کنی. تنظیمات باز شود؟','The floating bubble needs “Display over other apps” enabled for DANI in Android settings. Open settings?')))D.bubblePerm()}catch(x){}}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&bsig){bsig='';try{DN().bubbleHide()}catch(x){}}bubbleSync()});
/* v285: اولین‌بار که تایمر روشن است و برنامه جلوی چشم است، یک‌بار برای مجوز حباب می‌پرسد (قبلاً فقط با زدن دکمه‌ی تنظیمات می‌پرسید) */
let _be=-1;async function bubbleAsk(){try{const D0=DN();const v=LV().bb!==0?1:0;if(D0&&D0.bubbleEnable&&v!==_be){_be=v;D0.bubbleEnable({on:!!v})}}catch(e){}const D=DN();if(!native()||!D||!D.bubbleCan||document.hidden||LV().bb===0)return;
  const t=db.timer||{};if(t.state!=='running'&&t.state!=='paused')return;
  let k='';try{k=localStorage.getItem('dani_bbask')||''}catch(e){}if(k)return;
  try{const r=await D.bubbleCan();if(r&&r.ok){try{localStorage.setItem('dani_bbask','1')}catch(e){}return}
    try{localStorage.setItem('dani_bbask','1')}catch(e){}
    if(confirm(T('برای اینکه تایمر بعد از بیرون آمدن از برنامه روی صفحه شناور بماند، باید «نمایش روی برنامه‌های دیگر» را برای DANI روشن کنی. تنظیمات باز شود؟','To keep the timer floating after you leave the app, enable “Display over other apps” for DANI. Open settings?')))D.bubblePerm()}catch(e){}}
setInterval(()=>{bubbleSync();bubbleAsk()},1500);

/* ---------- (۲) ویجت ---------- */
let wsig='',psig='';const PIN=()=>(db.set.pin=db.set.pin||{});const PINON=()=>{const o=PIN().on;return o!==0&&o!==false};;const LVC_=i=>['#22a38a','#d4a017','#f08a1c','#ef4444','#b91c1c'][i]||'#8AB4FF';
function widgetSync(){
  const D=DN();if(!native()||!D||!D.widgetSet)return;
  let l1='DANI',l2='',l3='',hb='[]';
  try{
    if(!WG().on){l1=l2=l3=''}else{
      const c=window.daniNextTop&&window.daniNextTop();
      l1=c?'🎯 '+c.t:T('فعالیتی را انتخاب کن','Pick an activity');
      const td=todayISO(),m=(db.entries||[]).filter(e=>e.date===td).reduce((a,e)=>a+(+e.min||0),0);
      l2='📊 '+T('امروز: ','Today: ')+mm(m);
      const t=db.timer||{};
      try{const t0=todayISO();hb=JSON.stringify(hItems().filter(h=>!h.arch&&hExp(h,t0)).slice(0,3).map(h=>({id:h.id,n:String(h.name||'').slice(0,24),d:hSt(h,t0)==='done'})))}catch(e){}
      if(t.state==='running'||t.state==='paused')l3='⏱ '+((typeof aN==='function'?aN(t.actId):'')||'')+(t.state==='paused'?' ⏸':'');
    }
  }catch(e){}
  /* v86: شمارنده‌ی موعد نزدیک + سهمیه‌ی امروز (هر کدام جدا قابل خاموش‌شدن) */
  let dn='',du='',dt='',dc='#8AB4FF',qt='',qp=-1;
  try{if(WG().on&&WG().dl!==0){const f=window.daniDlCard&&window.daniDlCard.nearest&&window.daniDlCard.nearest();
      if(f){if(f.ms<=0){dn='!';du=T('گذشته','overdue')}else if(f.d>=1){dn=fa(String(f.d));du=T('روز مانده','days left')}else{dn=fa(String(f.h));du=T('ساعت مانده','hours left')}
       dt=String(f.x.title||'').slice(0,28);if(/^#[0-9a-fA-F]{6}$/.test(f.col))dc=f.col;else{const m=(LVC_(f.lv));dc=m}}}
    if(WG().on&&WG().qt!==0){const h=homeTarget();if(h&&h.tgt){qp=Math.min(100,Math.round(h.done/h.tgt*100));qt=fa(mm(h.done))+' / '+fa(mm(h.tgt))}}}catch(e){}
  /* v94: برنامه‌ی بعدیِ امروز + رگه‌ی روزها (هر کدام جدا قابل خاموش‌شدن) */
  let nx='',sk='';
  try{if(WG().on&&WG().nx!==0){const t0=todayISO(),hm=new Date().toTimeString().slice(0,5);
      const q=(db.plans[t0]||[]).filter(p=>p.status==='todo'&&p.start&&p.start>=hm).sort((a,b)=>a.start<b.start?-1:1)[0];
      if(q)nx='⏭ '+fa(q.start)+' · '+String((typeof aN==='function'?aN(q.actId):'')||'').slice(0,22)}
    if(WG().on&&WG().sk!==0){const has=d=>window.daniStreakDay?window.daniStreakDay(d):(E(d)||[]).length>0,t=todayISO();let d=has(t)?t:addD(t,-1),n=0;while(n<800&&has(d)){n++;d=addD(d,-1)}
      if(n>0)sk='🔥 '+fa(String(n))+' '+T('روز پیاپی','day streak')}}catch(e){}
  /* v180: چهار ویجت تازه (آیزنهاور، شمارش معکوس، گرمایی، تمرکز) — یک JSON برای همه */
  let wx='{}';
  try{const o={t_ei:'Eisenhower · '+T('آیزنهاور','Matrix'),t_cd:'Countdown · '+T('شمارش معکوس','Deadline'),t_hm:'Heatmap · '+T('۱۰ هفته','10 weeks'),t_fo:'Focus · '+T('آمار تمرکز','Stats')};
    const tl=(db.set.tls&&Array.isArray(db.set.tls.ei))?db.set.tls.ei:[];o.ei=[1,2,3,4].map(q=>tl.filter(x=>x.q===q&&!x.done).length);
    o.el=[T('همین حالا','Do now'),T('برنامه‌ریزی','Schedule'),T('واگذار','Delegate'),T('حذف','Drop')];o.fmt=T('# کار','# tasks');
    o.dn=dn||'—';o.du=du||T('موعدی ثبت نشده','No deadline');o.dt=dt;o.dc=dc;
    const t=todayISO(),dm={};(db.entries||[]).forEach(e=>{if(e.date)dm[e.date]=(dm[e.date]||0)+(+e.min||0)});
    let hm='',best=0,wk=0;for(let i=0;i<70;i++){const d=addD(t,-(69-i)),m=dm[d]||0;if(m>best)best=m;if(i>=63)wk+=m;hm+=m<=0?0:m<30?1:m<60?2:m<120?3:4}
    let stn=0;{const has=d=>(dm[d]||0)>0;let d=has(t)?t:addD(t,-1);while(stn<800&&has(d)){stn++;d=addD(d,-1)}}
    o.hm=hm;o.hs=(stn?'🔥 '+fa(String(stn))+' '+T('روز','d')+' · ':'')+T('بهترین ','Best ')+fa(mm(best));
    o.ft=fa(mm(dm[t]||0));o.fl=T('امروز','Today');o.wt=fa(mm(wk));o.wl=T('۷ روز اخیر','Last 7 days');o.go='▶ '+T('شروع تمرکز','Start focus');
    /* v198: اسم کارها در آیزنهاور، آمار ۷ روز، انجام‌نشده‌ها، افزودن سریع */
    o.eit=[1,2,3,4].map(q=>tl.filter(x=>x.q===q&&!x.done).slice(0,3).map(x=>String(x.t||'').slice(0,22)));
    const dl=['ی','د','س','چ','پ','ج','ش'],dl2=['S','M','T','W','T','F','S'],st=[],stl=[];let sd=0;
    for(let i=6;i>=0;i--){const d=addD(t,-i),n=(db.plans[d]||[]).filter(p=>p.status==='done').length;st.push(n);sd+=n;try{const g=new Date(d+'T12:00:00').getDay();stl.push((db.set.lang==='en'?dl2:dl)[g])}catch(e){stl.push('')}}
    o.st=st;o.stl=stl;o.sd=fa(String(sd));o.sl=T('انجام‌شده در ۷ روز','Done in 7 days');
    const un=(db.plans[t]||[]).filter(p=>p.status==='todo').length;o.un=fa(String(un));o.ul=T('انجام‌نشده امروز','Left today');
    o.t_st='Stats · '+T('آمار انجام کارها','Task stats');o.t_ad='Quick add · '+T('افزودن سریع','New task');o.adl=T('＋ کار تازه به برنامه‌ی امروز','＋ Add to today');
    /* v199: لیست‌های ویجت — کارهای امروز (تیک‌دار)، خط زمانی، هفته */
    const colOf=id=>{const a=(db.acts||[]).find(x=>x.id===id);return(a&&(a.color||(CATS[a.cat]&&CATS[a.cat][1])))||'#438DF5'},nmOf=id=>String((typeof aN==='function'?aN(id):'')||'').slice(0,40);
    const mk=(d,p)=>({i:p.id,d,t:nmOf(p.actId),tm:p.start||'',te:p.end||'',c:colOf(p.actId),x:p.status==='done'?1:0});
    const srt=(a,b)=>(a.tm||'99:99')<(b.tm||'99:99')?-1:1;
    o.ls0=(db.plans[t]||[]).map(p=>mk(t,p)).sort(srt).slice(0,40);
    o.ls1=(db.plans[t]||[]).filter(p=>p.start).map(p=>mk(t,p)).sort(srt).map(x=>Object.assign(x,{tm:x.tm+(x.te?'–'+x.te:'')})).slice(0,40);
    const wkl=[];for(let i=0;i<7&&wkl.length<60;i++){const d=addD(t,i),L=(db.plans[d]||[]).map(p=>mk(d,p)).sort(srt);wkl.push({k:'h',t:(i===0?T('امروز','Today'):i===1?T('فردا','Tomorrow'):'')+(i<2?' · ':'')+fmtD(d)});if(L.length)L.slice(0,6).forEach(x=>wkl.push(x));else wkl.push({k:'e',t:T('بدون برنامه','Nothing planned')})}
    o.ls2=wkl;o.t_l0='Tasks · '+T('کارهای امروز','Today');o.t_l1='Timeline · '+T('خط زمانی امروز','Day timeline');o.t_l2='Week · '+T('هفته‌ی پیش‌رو','Next 7 days');
    /* v200: ماه و نوار هفته (تقویم طبق تنظیمات: شمسی/میلادی) */
    const gcal=db.set.cal==='g',en=LANGEN(),wl=gcal?(en?['M','T','W','T','F','S','S']:['د','س','چ','پ','ج','ش','ی']):['ش','ی','د','س','چ','پ','ج'];
    const wsOff=d=>{const g=P(d).getDay();return gcal?(g+6)%7:(g+1)%7};
    const dnum=d=>gcal?P(d).getDate():J(d)[2],pc=d=>Math.min(3,(db.plans[d]||[]).length);
    let first,mt,curM;if(gcal){const n=P(t);first=iso(new Date(n.getFullYear(),n.getMonth(),1,12));curM=n.getMonth();mt=(en?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][curM]:fa(String(n.getMonth()+1))+'/')+' '+(en?n.getFullYear():fa(String(n.getFullYear())))}
    else{const[jy,jm]=J(t),g=j2g(jy,jm,1);first=iso(new Date(g[0],g[1]-1,g[2],12));curM=jm;mt=JM[jm-1]+' '+fa(String(jy))}
    const s0=addD(first,-wsOff(first)),cells=[];for(let k=0;k<42;k++){const d=addD(s0,k),m=gcal?P(d).getMonth():J(d)[1];cells.push({n:fa(String(dnum(d))),c:m===curM?1:0,t:d===t?1:0,k:pc(d)})}
    o.mo={t:mt,wl,cells};const ws=addD(t,-wsOff(t));o.wk=[0,1,2,3,4,5,6].map(i=>{const d=addD(ws,i);return{l:wl[i],n:fa(String(dnum(d))),t:d===t?1:0,k:pc(d)}});
    o.t_mo='Month · '+mt;o.t_wk='Week · '+T('هفته‌ی جاری','This week');o.t_l3='Calendar · '+mt;
    /* v201: عادت‌ها (امروزی/هفتگی/حلقه‌ای/گرمایی)، Pomo، توزیع زمانی */
    try{const hs=hItems().filter(h=>!h.arch),exp=(h,d)=>hExp(h,d),st=(h,d)=>hSt(h,d);
      const todayL=hs.filter(h=>exp(h,t)),undone=todayL.filter(h=>st(h,t)!=='done'),pick=undone[0]||todayL[0];
      let sk=0;if(pick&&typeof hStats==='function'){try{sk=hStats(pick).cur||0}catch(e){}}
      o.hd=pick?{id:pick.id,n:String(pick.name||'').slice(0,26),d:st(pick,t)==='done'?1:0,sk:fa(String(sk)),e:String(pick.icon||pick.emoji||'')}:null;
      o.hdn=fa(String(todayL.filter(h=>st(h,t)==='done').length))+' / '+fa(String(todayL.length));o.hdl=T('امروز','Today');o.hdk=T('روز پیاپی','day streak');
      const ws=addD(t,-wsOff(t)),days=[0,1,2,3,4,5,6].map(i=>addD(ws,i));
      o.hw=hs.slice(0,5).map(h=>({n:String(h.name||'').slice(0,16),v:days.map(d=>!exp(h,d)?'-':st(h,d)==='done'?'1':(d>t?'0':'x')).join('')}));
      let de=0,dd=0;hs.forEach(h=>days.forEach(d=>{if(d<=t&&exp(h,d)){de++;if(st(h,d)==='done')dd++}}));o.hr={p:de?Math.round(dd/de*100):0,t:fa(String(dd))+' / '+fa(String(de)),l:T('عادت‌های این هفته','This week')};
      const h5=[];for(let i=34;i>=0;i--){const d=addD(t,-i);let e=0,n=0;hs.forEach(h=>{if(exp(h,d)){e++;if(st(h,d)==='done')n++}});h5.push(!e?0:n===0?1:n/e<.5?2:n<e?3:4)}o.hh=h5.join('');
      o.t_hd='Habit · '+T('عادت امروز','Today habit');o.t_hw='Habits · '+T('عادت‌های هفتگی','Weekly habits');o.t_hr='Tracker · '+T('پیگیری هفتگی','Weekly ring');o.t_hh='Habit heatmap · '+T('۵ هفته','5 weeks');
    }catch(e){}
    try{const p=db.set.pomo||{},run=(p.ph==='work'||p.ph==='break'||p.ph==='long')&&p.until>Date.now();
      o.pm={on:run?1:0,until:run?p.until:0,ph:p.ph||'idle',w:fa(String(p.w||25))+':۰۰',dn:fa(String(p.dn||0)),l:run?(p.ph==='work'?'🍅 '+T('تمرکز','Focus'):'☕ '+T('استراحت','Break')):'🍅 '+T('پومودورو','Pomodoro'),go:run?'⏹':'▶'};o.t_pm='Pomo · '+T('پومودورو','Pomodoro')}catch(e){}
    try{const dl=[...Array(7)].map((_,i)=>addD(t,i-6)),tot={};(db.entries||[]).forEach(e=>{if(e.date>=dl[0]&&e.date<=t){tot[e.actId]=(tot[e.actId]||0)+(+e.min||0)}});
      const top=Object.keys(tot).sort((a,b)=>tot[b]-tot[a]).slice(0,4),ser=top.map(id=>({n:nmOf(id).slice(0,14),c:colOf(id),v:dl.map(d=>(db.entries||[]).filter(e=>e.date===d&&e.actId===id).reduce((a,e)=>a+(+e.min||0),0))}));
      const oth=dl.map(d=>(db.entries||[]).filter(e=>e.date===d&&!top.includes(e.actId)).reduce((a,e)=>a+(+e.min||0),0));if(oth.some(x=>x>0))ser.push({n:T('سایر','Other'),c:'#7F8AB8',v:oth});
      o.td={l:dl.map(d=>{const g=P(d).getDay();return(LANGEN()?['S','M','T','W','T','F','S']:['ی','د','س','چ','پ','ج','ش'])[g]}),s:ser,tot:fa(mm(dl.reduce((a,d)=>a+((db.entries||[]).filter(e=>e.date===d).reduce((x,e)=>x+(+e.min||0),0)),0)))};o.t_td='Time · '+T('توزیع زمانی ۷ روز','7-day time split')}catch(e){}
    try{const cd=typeof srsDue==='function'?srsDue().length:0;let qd=0;try{qd=window.daniCourses.api.qDueCount()}catch(e){}
      o.ar={c:fa(String(cd)),q:fa(String(qd)),n:cd+qd,l:T('مرور آکادمی','Academy review'),a:cd?fa(String(cd))+' '+T('کارت','cards'):T('کارتی موعد ندارد','No cards due'),b:qd?fa(String(qd))+' '+T('سؤال برای مرور','questions to review'):T('سؤالی موعد ندارد','No questions due')};
      const gd=window.daniGuardian&&window.daniGuardian.stat?window.daniGuardian.stat(t):{tg:0,dn:0};const pc=gd.tg>0?Math.min(100,Math.round(gd.dn/gd.tg*100)):0;
      const hm2=m=>fa(String(Math.floor(m/60)))+':'+fa(String(Math.round(m%60)).padStart(2,'0'));let sk=0;try{let d=window.daniStreakDay&&window.daniStreakDay(t)?t:addD(t,-1);while(sk<800&&window.daniStreakDay&&window.daniStreakDay(d)){sk++;d=addD(d,-1)}}catch(e){}
      o.gp={p:pc,tg:gd.tg,l:T('هدف امروز','Today goal'),a:gd.tg>0?fa(String(pc))+'٪ · '+hm2(gd.dn)+' '+T('از','of')+' '+hm2(gd.tg):T('برای هدف، ساعت روزانه‌ی پروژه‌ها را بگذار','Set daily hours on projects'),b:'🔥 '+fa(String(sk))+' '+T('روز پیاپی','day streak')}}catch(e){}
    try{const w=db.set.wst||{};o.sty={m:w.m||'dark',a:w.a||'#8AB4FF'}}catch(e){}
    wx=JSON.stringify(o)}catch(e){}
  const sig=l1+'|'+l2+'|'+l3+'|'+hb+'|'+dn+du+dt+dc+qt+qp+nx+sk+'|'+wx;if(sig===wsig)return;wsig=sig;
  try{D.widgetSet({l1,l2,l3,hb,dn,du,dt,dc,qt,qp,nx,sk,wx})}catch(e){}
}
/* پنل سریع پین‌شده (v92): روشن/خاموش + فهرست فعالیت‌ها برای پنجره‌ی انتخاب (اخیرها اول) */
function pinActs(){const P=PIN(),m=P.m||'auto',ok=a=>a.active!==false&&!a.arch&&a.cat!=='sleep';
  const last={};db.entries.forEach(e=>{const k=(e.date||'')+(e.start||'');if(!last[e.actId]||k>last[e.actId])last[e.actId]=k});
  const rec=db.acts.filter(ok).sort((a,b)=>(last[b.id]||'').localeCompare(last[a.id]||''));
  const sel=(P.sel||[]).map(id=>db.acts.find(a=>a.id===id)).filter(a=>a&&ok(a));
  let L=m==='man'?sel:m==='mix'?sel.concat(rec.filter(a=>!sel.includes(a))):rec;
  return L.slice(0,4)}
window.daniPinActs=pinActs;window.daniPinSync=()=>{psig='';pinSync()};
function pinSync(){const D=DN();if(!native()||!D||!D.pinSet)return;
  try{const EM={learn:'📖',work:'💼',personal:'⭐',rest:'☕'};
    const arr=pinActs().map(a=>({id:a.id,n:String(a.name).slice(0,14),e:EM[a.cat]||'⏱',c:a.color||(CATS[a.cat]&&CATS[a.cat][1])||'#438DF5'}));
    const on=!!PINON(),js=JSON.stringify(arr),t=db.timer||{},run=t.state==='running'||t.state==='paused',e=run?Math.round(el()):0,
      m=run?{run:true,rid:t.actId,rn:String(aN(t.actId)||''),base:Math.round(Date.now()-e),acc:e,paused:t.state==='paused'}:{run:false},
      sig=on+'|'+js+'|'+btnSel().join(',')+'|'+(run?[t.state,t.t0,t.acc,t.actId].join(','):'-');if(sig===psig)return;psig=sig;
    Promise.resolve(D.pinSet(Object.assign({on,acts:js,btns:btnSel().join(',')},m))).then(r=>{if(r&&r.applied===false)psig=''}).catch(()=>{})}catch(e){}}
/* دکمه‌های ویجت: صفِ عمل‌هایی که بدون باز کردن برنامه زده شده‌اند را اعمال کن */
/* v311: «تلف شد» به‌جای یادداشت، ثبت واقعی در گزارش‌ها می‌سازد (دستهٔ اتلاف)؛ با ثبت‌های قبلی هم‌پوشانی ندارد */
const WM=()=>{const v=+PIN().wm;return[5,15,30,60].includes(v)?v:15};
function logWaste(ts){const d=new Date(ts),day=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),end=d.getHours()*60+d.getMinutes();
  let lo=Math.max(0,end-WM());(E(day)||[]).forEach(e=>{if(!/^\d\d:\d\d$/.test(e.start||''))return;const a=tm(e.start),b=a+(e.min||0);if(a<end&&b>lo)lo=Math.min(end,b)});
  if(end-lo<1)return false;
  let a=db.acts.find(x=>x.use==='w'&&x.active!==false&&!x.arch&&/تلف|wasted/i.test(x.name||''));
  if(!a){a={id:uid(),name:T('وقت تلف‌شده','Wasted time'),cat:'personal',use:'w',tags:[],color:'#f08a1c',prio:'',goalDay:0,goalWeek:0,subs:[],active:true,arch:false,desc:'',days:[]};db.acts.push(a)}
  const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
  db.entries.push({id:uid(),date:day,actId:a.id,subId:'',start:hm(lo),end:hm(end),min:end-lo,note:'📱 '+T('از اعلان','from notification'),src:'pin'});return true}
const BTNS=[['start','▶',T('شروع','Start')],['note','📝',T('یادداشت','Note')],['done','✅',T('انجام شد','Done')],['rest','☕',T('استراحت','Break')],['waste','📱',T('تلف شد','Wasted')],['voice','🎤',T('ویس','Voice')],['open','🏠',T('باز کردن','Open')]];
const btnSel=()=>{const v=(PIN().b||[]).filter(k=>BTNS.some(x=>x[0]===k)).slice(0,6);return v.length?v:BTNS.slice(0,6).map(x=>x[0])};
const btnUI=()=>{const sel=btnSel();return'<div class="m" style="margin-top:8px">'+T('دکمه‌های پنل (تا ۶؛ ترتیب = ترتیب انتخاب):','Panel buttons (up to 6; in the order picked):')+'</div><div class="row">'+BTNS.map(x=>{const i=sel.indexOf(x[0]);return'<button class="chip'+(i>=0?' on':'')+'" data-a="ls_pinb" data-v="'+x[0]+'">'+x[1]+' '+x[2]+(i>=0?' · '+fa(String(i+1)):'')+'</button>'}).join('')+'</div><div class="m" style="margin-top:6px">'+T('هر لمس «تلف شد» چند دقیقه ثبت شود؟','Minutes logged per “Wasted” tap:')+'</div><div class="row">'+[5,15,30,60].map(m=>'<button class="chip'+(WM()===m?' on':'')+'" data-a="ls_pinw" data-v="'+m+'">'+fa(String(m))+'</button>').join('')+'</div>'};
H.ls_pinb=e=>{const k=e.dataset.v,s=btnSel().slice(),i=s.indexOf(k);if(i>=0){if(s.length>1)s.splice(i,1)}else if(s.length<6)s.push(k);else{try{toast(T('حداکثر ۶ دکمه؛ اول یکی را بردار','At most 6; remove one first'))}catch(x){}return}PIN().b=s;save();psig='';pinSync();render()};
H.ls_pinw=e=>{PIN().wm=+e.dataset.v;save();render()};
function widgetPop(){const D=DN();if(!native()||!D||!D.widgetPop)return;
  try{Promise.resolve(D.widgetPop()).then(r=>{let q=[];try{q=JSON.parse((r&&r.q)||'[]')}catch(e){}if(!Array.isArray(q)||!q.length)return;let ch=0;
    q.slice(0,100).forEach(x=>{try{const p=String(x).split(':');
      if(p[0]==='hab'&&p[1]){const t0=todayISO(),h=hItems().find(k=>k.id===p[1]);if(h){const want=p[2]==='1'?'done':null,cur=hSt(h,t0);if((cur==='done')!==(want==='done')){const d0=zMS.hab.d;zMS.hab.d=null;try{zMA.hab.set(h.id+':done')}finally{zMS.hab.d=d0}ch++}}}
      else if(p[0]==='log'){const m=Math.min(240,Math.max(1,+p[1]||15)),c=window.daniNextTop&&window.daniNextTop(),aid=c&&c.a;
        if(aid&&db.acts.some(a=>a.id===aid)){const n=new Date(),en=pad(n.getHours())+':'+pad(n.getMinutes()),st=hm(Math.max(0,tm(en)-m));db.entries.push({id:uid(),date:todayISO(),actId:aid,subId:'',start:st,end:en,min:m,note:'',src:'widget'});ch++}}
      else if(p[0]==='tlog'&&p[1]){const aid=p[1],t0=+p[2],m=Math.min(720,Math.max(1,+p[3]||1));
        if(db.acts.some(a=>a.id===aid)&&t0>0){const a0=new Date(t0),a1=new Date(t0+m*60000),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),st=pad(a0.getHours())+':'+pad(a0.getMinutes());
          let en=pad(a1.getHours())+':'+pad(a1.getMinutes()),mn=m;if(iso(a0)!==iso(a1)){en='23:59';mn=Math.max(1,tm('23:59')-tm(st))}
          db.entries.push({id:uid(),date:iso(a0),actId:aid,subId:'',start:st,end:en,min:mn,note:'',src:'pin'});ch++}}
      else if(p[0]==='tstart'&&p[1]){const id=p[1],t0=+p[2]||Date.now();if(db.acts.some(a=>a.id===id)&&!['running','paused','ended'].includes((db.timer||{}).state)){TM.start('sw',id,'',0);const t=db.timer;if(t&&t.state==='running'){t.t0=Math.min(t0,Date.now());const d=new Date(t.t0);t.clock=pad(d.getHours())+':'+pad(d.getMinutes());t.day=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());save();ch++}}}
      else if(p[0]==='tpause'){const t=db.timer||{},ts=+p[1]||Date.now();if(t.state==='running'){t.acc=Math.max(0,t.acc+Math.max(0,ts-t.t0));t.state='paused';ch++}}
      else if(p[0]==='tresume'){const t=db.timer||{},ts=+p[1]||Date.now();if(t.state==='paused'){t.t0=Math.min(ts,Date.now());t.state='running';ensureTickX();ch++}}
      else if(p[0]==='tcancel'){const t=db.timer||{};if(t.state==='running'||t.state==='paused'){db.timer={state:'ready',mode:t.mode,dur:t.dur,acc:0};ch++}}
      else if(p[0]==='tstop'){const t=db.timer||{},ts=+p[1]||Date.now();if(t.state==='running'){t.acc=Math.max(0,t.acc+Math.max(0,ts-t.t0));t.state='paused'}if(t.state==='paused'){if(t.acc<30000)db.timer={state:'ready',mode:t.mode,dur:t.dur,acc:0};else TM.finish();ch++}}
      else if(p[0]==='pl'&&p[1]&&p[2]){const pl=(db.plans[p[1]]||[]).find(k=>k.id===p[2]);if(pl){const want=p[3]==='1'?'done':'todo';if(pl.status!==want){pl.status=want;if(want==='done')pl.reason='';ch++}}}
      else if(p[0]==='pdone'){const t0=todayISO(),pl=(db.plans[t0]||[]).filter(k=>k.status!=='done').sort((a,b)=>String(a.start).localeCompare(String(b.start)))[0];if(pl){pl.status='done';pl.reason='';ch++}}
      else if(p[0]==='waste'){if(logWaste(+p[1]||Date.now()))ch++}
      else if(p[0]==='note'){const t=String(x).slice(5).trim().slice(0,500);if(t){db.notes.push({id:uid(),t,a:'',d:todayISO(),at:Date.now()});ch++}}
    }catch(e){}});
    if(ch){save();wsig='';widgetSync();try{render()}catch(e){}try{toast(T('از ویجت اعمال شد: ','From widget: ')+ch)}catch(e){}}}).catch(()=>{})}catch(e){}}
const ensureTickX=()=>{try{ensureTick()}catch(e){}};
let lAct=false;
function actListen(){const D=DN();if(lAct||!native()||!D||!D.addListener)return;lAct=true;
  try{D.addListener('liveAction',ev=>{const a=ev&&ev.action;try{
    if(a==='acd'){try{page='acd';zMS.acd.tab='review';render()}catch(e){}}else if(a==='cp'){try{window.daniGuardian.open()}catch(e){}}else if(a==='start'){try{page='dash';dt='today'}catch(e){}}else if(a==='pomo'){try{page='dash';dt='today';const p=db.set.pomo||{};if((p.ph==='work'||p.ph==='break'||p.ph==='long')&&p.until>Date.now())H.pm_stop();else H.pm_go();render()}catch(e){}}else if(a==='add'){try{page='dash';dt='today';render();setTimeout(()=>{const e=document.getElementById('pa');if(e){e.scrollIntoView({block:'center'});e.focus()}},500)}catch(e){}}else if(a==='pause')TM.pause();else if(a==='resume')TM.resume();else if(a==='stop'){TM.finish()}
    lsig='';liveSync();try{render()}catch(e){}}catch(e){console.error('liveAction',e)}})}catch(e){lAct=false}}
setInterval(()=>{actListen();liveSync();widgetSync();pinSync();widgetPop();focusSync();cfgSync()},3000);setTimeout(actListen,800);document.addEventListener('visibilitychange',()=>{if(!document.hidden)widgetPop()});
setTimeout(()=>{liveSync();widgetSync()},2500);
{const _s=save;save=function(){const r=_s.apply(this,arguments);try{if(!busy)sl(DIRTY_K,'1');setTimeout(()=>{liveSync();widgetSync()},0);schedSync()}catch(e){}return r}}

/* ---------- (۳) همگام‌سازی ---------- */
const URI_K='dani_sync_uri',AUTO_K='dani_sync_auto',LAST_K='dani_sync_last',RV_K='dani_sync_rv',DIRTY_K='dani_sync_dirty';
const gl=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
const sl=(k,v)=>{try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){}};
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
const jk=o=>{try{return JSON.stringify(o)}catch(e){return''}};
function fill(l,r,dep){let n=0;if(dep>8)return 0;
  for(const k of Object.keys(r)){if(k==='__proto__'||k==='constructor')continue;
    if(!(k in l)){l[k]=JSON.parse(jk(r[k]));n++}
    else if(plain(l[k])&&plain(r[k]))n+=fill(l[k],r[k],dep+1);
    else if(Array.isArray(l[k])&&Array.isArray(r[k])){
      const have=new Set(l[k].map(x=>plain(x)&&x.id!==undefined?'i'+x.id:'j'+jk(x)));
      r[k].forEach(x=>{if(!plain(x)&&typeof x!=='string'&&typeof x!=='number')return;if(!plain(x))return;const key=x.id!==undefined?'i'+x.id:'j'+jk(x);if(!have.has(key)){l[k].push(JSON.parse(jk(x)));have.add(key);n++}})}}
  return n}
function mergeRemote(txt){
  const j=JSON.parse(txt),x=j&&j.db?j.db:j;
  if(!x||!Array.isArray(x.acts)||!Array.isArray(x.entries))throw new Error(T('فایل همگام‌سازی معتبر نیست','Not a valid sync file'));
  const before=jk([db.acts,db.entries,db.notes,db.mods,db.days,db.plans]);
  try{snap()}catch(e){}
  const r={acts:x.acts,entries:x.entries,days:plain(x.days)?x.days:{},plans:plain(x.plans)?x.plans:{},notes:Array.isArray(x.notes)?x.notes:[]};
  merge(JSON.parse(jk(r)));
  if(plain(x.mods)){fill(zMD(),x.mods,0)}
  if(plain(x.days)){fill(db.days,x.days,0)}
  if(plain(x.plans)){fill(db.plans,x.plans,0)}
  const ch=before!==jk([db.acts,db.entries,db.notes,db.mods,db.days,db.plans]);
  if(ch){busy=true;try{save()}finally{busy=false}}
  return ch}
let lastTs='';const payload=()=>{lastTs=new Date().toISOString();return JSON.stringify({app:'hamrah',version:3,exportedAt:lastTs,sync:true,db})};
function adopt(j){const x=j&&j.db;if(!x||!Array.isArray(x.acts)||!Array.isArray(x.entries))throw new Error(T('فایل همگام‌سازی معتبر نیست','Not a valid sync file'));
  const keys=Object.keys(x).filter(k=>!['set','timer','ver','version'].includes(k)&&x[k]&&typeof x[k]==='object'),snapK=()=>jk(keys.map(k=>db[k]));const before=snapK();
  try{snap()}catch(e){}keys.forEach(k=>{db[k]=JSON.parse(jk(x[k]))});const ch=before!==snapK();if(ch){busy=true;try{save()}finally{busy=false}}return ch}
const setSt=v=>{window.daniSyncState=v;try{document.dispatchEvent(new Event('dani-sync'))}catch(e){}};
let busy=false,run=false,timer=0,msg='';
/* رمزگذاری فایل همگام‌سازی (lock.js → window.daniCrypt). فایل رمزگذاری‌شده بدون رمز ادغام نمی‌شود؛ همگام‌سازی خودکار بی‌صدا خطا می‌دهد، دستی رمز می‌پرسد. */
const CR=()=>window.daniCrypt||null;
async function decTxt(t,manual){const c=CR();if(!t||!c||!c.isEnv(t))return t;
  if(!c.on()){if(!manual)throw new Error(T('فایل همگام‌سازی رمزگذاری شده؛ رمز را در تنظیمات ← داده‌ها وارد کن','The sync file is encrypted; enter the password in Settings → Data'));
    const p=await c.ask(T('رمز فایل همگام‌سازی','Sync file password'),'',false);if(!p)throw new Error(T('رمز وارد نشد','No password entered'));await c.setPw(p)}
  try{return(await c.dec(t)).trim()}catch(e){if(manual&&c.on()){const p=await c.ask(T('رمز نادرست بود؛ دوباره','Wrong password; try again'),'',false);if(p){await c.setPw(p);return(await c.dec(t)).trim()}}throw e}}
async function encTxt(t){const c=CR();return c&&c.on()?c.enc(t):t}
async function doSync(manual){
  const D=DN(),u=gl(URI_K);if(!native()||!D||!D.syncRead||!u||run)return;
  run=true;
  try{
    let ch=false,txt='',skipWrite=false;
    try{const r=await D.syncRead({uri:u});txt=(r&&r.text||'').trim()}catch(e){if(manual)throw e}
    txt=await decTxt(txt,manual);
    const dirty=gl(DIRTY_K)==='1',rv=gl(RV_K);
    if(txt){let j=null;try{j=JSON.parse(txt)}catch(e){throw new Error(T('فایل همگام‌سازی خراب است','Sync file is corrupted'))}
      const rt=(j&&j.exportedAt)||'';
      if(rt&&rt===rv)ch=false;
      else if(rv&&!dirty){ch=adopt(j);skipWrite=true;sl(RV_K,rt)}  /* فقط آن دستگاه عوض شده: ویرایش‌ها و حذف‌ها هم می‌آید */
      else ch=mergeRemote(txt);                                       /* هر دو عوض شده یا بار اول: فقط موارد تازه اضافه می‌شود */
    }
    if(!skipWrite&&(dirty||ch||!txt||manual||!rv)){await D.syncWrite({uri:u,text:await encTxt(payload())});sl(RV_K,lastTs);sl(DIRTY_K,'')}
    sl(LAST_K,String(Date.now()));
    setSt('ok');msg=T('همگام شد','Synced')+(ch?' · '+T('داده‌ی تازه از دستگاه دیگر آمد','new data came from another device'):'');
    if(manual||ch)say('🔄 '+msg);
    if(ch)try{render()}catch(e){}
  }catch(e){setSt('err');msg=T('همگام‌سازی ناموفق: ','Sync failed: ')+(e&&e.message||e);if(manual)say(msg,1)}
  finally{run=false;if(window.stt==='time'||typeof stt!=='undefined'&&stt==='time')try{render()}catch(e){}}}
function schedSync(){if(busy||!native()||!gl(URI_K)||gl(AUTO_K)!=='1')return;clearTimeout(timer);timer=setTimeout(()=>doSync(false),20000)}
setTimeout(()=>{if(gl(AUTO_K)==='1')doSync(false)},6000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&gl(AUTO_K)==='1')setTimeout(()=>doSync(false),800)});

H.ls_pick=async e=>{const D=DN();if(!D||!D.syncPick)return say(T('این قابلیت به APK جدید نیاز دارد','This needs the new APK'),1);
  try{const r=await D.syncPick({create:e.dataset.c==='1'});if(!r||r.cancelled||!r.uri)return;sl(URI_K,r.uri);sl(AUTO_K,'1');await doSync(true)}catch(err){say(T('انتخاب ناموفق بود: ','Pick failed: ')+(err&&err.message||err),1)}};
H.ls_now=()=>doSync(true);
H.ls_auto=()=>{sl(AUTO_K,gl(AUTO_K)==='1'?'':'1');render()};
H.ls_off=()=>{if(!confirm(T('اتصال به فایل همگام‌سازی قطع شود؟ خودِ فایل پاک نمی‌شود.','Disconnect the sync file? The file itself is not deleted.')))return;sl(URI_K,'');sl(AUTO_K,'');sl(LAST_K,'');sl(RV_K,'');sl(DIRTY_K,'');setSt('');msg='';render()};
H.ls_lv=()=>{LV().on=LV().on?0:1;save();lsig='';liveSync();render()};
H.ls_wd=e=>{const k=e&&e.dataset?e.dataset.k:e;if(k!=='dl'&&k!=='qt'&&k!=='nx'&&k!=='sk')return;WG()[k]=WG()[k]===0?1:0;save();wsig='';widgetSync();render()};
H.ls_pin=()=>{PIN().on=PINON()?0:1;save();psig='';pinSync();render()};
H.ls_pinm=e=>{PIN().m=e.dataset.v;save();psig='';pinSync();render()};
H.ls_pina=e=>{const P=PIN(),sel=(P.sel||[]).slice(),id=e.dataset.id,i=sel.indexOf(id);if(i>=0)sel.splice(i,1);else if(sel.length<4)sel.push(id);else{try{toast(T('حداکثر ۴ فعالیت','At most 4 activities'))}catch(x){}}P.sel=sel;save();psig='';pinSync();render()};
H.ls_wg=()=>{WG().on=WG().on?0:1;save();wsig='';widgetSync();render()};
H.ls_mk=()=>{try{dl('dani-sync-'+todayISO()+'.json','application/json',payload())}catch(e){say(String(e&&e.message||e),1)}};
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.matches||!t.matches('[data-ls-file]'))return;const f=t.files&&t.files[0];t.value='';if(!f)return;
  f.text().then(async tx=>{tx=await decTxt(tx.trim(),true);const ch=mergeRemote(tx);say(ch?T('ادغام شد؛ داده‌ی تازه اضافه شد','Merged — new data added'):T('چیز تازه‌ای برای افزودن نبود','Nothing new to add'));try{render()}catch(e){}}).catch(err=>say(String(err&&err.message||err),1))});

function card(){
  const nat=native()&&DN(),u=gl(URI_K),last=+gl(LAST_K)||0,hasN=nat&&DN().syncPick;
  let h='<div class="c" id="lscard">'+daniH('🔄','همگام‌سازی خودکار (Drive یا هر پوشه)','Auto sync (Drive or any folder)');
  h+='<p class="m">'+T('یک فایل همگام‌سازی بساز (مثلاً داخل Google Drive)؛ برنامه خودش آن را به‌روز نگه می‌دارد و پشتیبان هم هست. روی گوشی دیگر یا بعد از نصب دوباره، همان فایل را انتخاب کن تا اطلاعات برگردد. هیچ سروری در کار نیست.','Create a sync file (for example inside Google Drive); the app keeps it up to date, so it is also a backup. On another phone, or after a reinstall, pick the same file and your data comes back. No server is involved.')+'</p><details class="m"><summary>'+T('جزئیات','Details')+'</summary>'+T('همگام‌سازی با یک فایل در پوشه‌ی خودت (Google Drive، Syncthing، Dropbox…) انجام می‌شود؛ هیچ سروری در کار نیست و داده‌ات فقط پیش خودت می‌ماند. در هر دو دستگاه همان فایل را انتخاب کن. اگر بین دو همگام‌سازی فقط یک دستگاه را تغییر دهی، ویرایش و حذف هم منتقل می‌شود؛ اگر هر دو دستگاه را تغییر دادی فقط موارد جدید ادغام می‌شود. لحظه‌ای هم نیست (هنگام باز کردن برنامه و ۲۰ ثانیه پس از هر تغییر).','همگام‌سازی با یک فایل در پوشه‌ی خودت (Google Drive، Syncthing، Dropbox…) انجام می‌شود؛ هیچ سروری در کار نیست و داده‌ات فقط پیش خودت می‌ماند. در هر دو دستگاه همان فایل را انتخاب کن. اگر بین دو همگام‌سازی فقط یک دستگاه را تغییر دهی، ویرایش و حذف هم منتقل می‌شود؛ اگر هر دو دستگاه را تغییر دادی فقط موارد جدید ادغام می‌شود. لحظه‌ای هم نیست (هنگام باز کردن برنامه و ۲۰ ثانیه پس از هر تغییر).')+'</details>';
  if(hasN){
    if(u){h+='<div class="m">✅ '+T('به یک فایل وصل است','Connected to a file')+(last?' · '+T('آخرین همگام‌سازی: ','Last sync: ')+new Date(last).toLocaleString():'')+'</div>'
      +(msg?'<div class="m">'+esc(msg)+'</div>':'')
      +'<div class="row" style="margin-top:6px"><button class="p" data-a="ls_now">🔄 '+T('همین حالا همگام کن','Sync now')+'</button><button class="chip '+(gl(AUTO_K)==='1'?'on':'')+'" data-a="ls_auto">'+T('خودکار','Auto')+'</button><button class="chip" data-a="ls_off">'+T('قطع اتصال','Disconnect')+'</button></div>'}
    else h+='<div class="row"><button class="p" data-a="ls_pick" data-c="1">＋ '+T('ساخت فایل همگام‌سازی (دستگاه اول)','Create sync file (first device)')+'</button><button class="chip" data-a="ls_pick" data-c="0">📂 '+T('انتخاب فایل موجود (دستگاه دوم)','Pick existing file (second device)')+'</button></div>'}
  else if(native()) h+='<div class="m">'+T('برای همگام‌سازی خودکار، APK یک‌بار از نو ساخته شود.','Rebuild the APK once for automatic sync.')+'</div>';
  h+='<div class="m" style="margin-top:8px">'+T('روش دستی (وب، PWA یا هر دستگاه):','Manual way (web, PWA or any device):')+'</div><div class="row"><button class="chip" data-a="ls_mk">⬇ '+T('ساخت فایل همگام‌سازی','Make sync file')+'</button><label class="chip" style="cursor:pointer">📥 '+T('ادغام یک فایل','Merge a file')+'<input type="file" accept=".json,application/json" data-ls-file hidden></label></div>';
  return h+'</div>'}
function ncard(){if(!native())return'';
  let h='<div class="c" id="ntvcard">'+daniH('🧩','ویجت و اعلان زنده','Widget & live notification');
  {
    h+='<div class="row" style="margin-top:10px"><button class="chip '+(LV().on?'on':'')+'" data-a="ls_lv">⏱ '+T('تایمر زنده در اعلان','Live timer in notification')+'</button><button class="chip '+(LV().bb!==0?'on':'')+'" data-a="ls_bb">🫧 '+T('حباب شناور روی برنامه‌های دیگر','Floating bubble over other apps')+'</button><button class="chip '+(LV().pv?'on':'')+'" data-a="ls_pv">🔒 '+T('پنهان‌کردن نام فعالیت روی قفل صفحه','Hide activity name on lock screen')+'</button><button class="chip '+(WG().on?'on':'')+'" data-a="ls_wg">🧩 '+T('محتوای ویجت','Widget content')+'</button><button class="chip '+(PINON()?'on':'')+'" data-a="ls_pin">📌 '+T('پنل سریع در اعلان‌ها','Pinned quick panel')+'</button></div>'+(LV().bb!==0?'<div class="m" style="margin-top:8px">🫧 '+T('ظاهر حباب بیرون از برنامه','Bubble look')+'</div><div class="row">'+[['c','کارت','Card'],['p','قرص','Pill'],['r','حلقه','Ring'],['e','لبه‌ای','Edge']].map(q=>'<button class="chip '+((LV().bs||'c')===q[0]?'on':'')+'" data-a="ls_bs" data-v="'+q[0]+'">'+T(q[1],q[2])+'</button>').join('')+'<button class="chip '+(LV().bn===0?'':'on')+'" data-a="ls_bn">'+T('نام فعالیت','Activity name')+'</button></div>'+bubUI():'')+'<div class="m" style="margin-top:8px">🔒 '+T('قفل تمرکز','Focus lock')+'</div><div class="row"><button class="chip '+(LV().fl?'on':'')+'" data-a="ls_fl">'+T('هنگام تایمر، اپ‌های حواس‌پرتی را ببند','Block distracting apps while the timer runs')+'</button><button class="chip" data-a="ls_fp">'+T('انتخاب اپ‌ها','Choose apps')+(((LV().fp||[]).length)?' · '+fa((LV().fp||[]).length):'')+'</button></div>'+(window.daniTxSkins?'<div class="m" style="margin-top:8px">🎨 '+T('پوسته‌ی نوار تایمر','Timer bar skin')+'</div>'+window.daniTxSkins():'')+(PINON()?btnUI()+'<div class="m">'+T('دکمه‌ها بدون باز کردن برنامه کار می‌کنند و نتیجه دفعهٔ بعد که برنامه را باز کنی ثبت می‌شود. وقتی تایمر روشن است، مکث، پایان و لغو نشان داده می‌شود.','Buttons work without opening the app; results are saved next time you open it. While a timer runs, pause, stop and cancel are shown.')+'</div>':'')
     +(WG().on?'<div class="row" style="margin-top:6px;gap:6px"><button class="chip '+(WG().dl!==0?'on':'')+'" data-a="ls_wd" data-k="dl">⏳ '+T('شمارنده‌ی موعد','Deadline counter')+'</button><button class="chip '+(WG().qt!==0?'on':'')+'" data-a="ls_wd" data-k="qt">📊 '+T('سهمیه‌ی امروز','Today quota')+'</button><button class="chip '+(WG().nx!==0?'on':'')+'" data-a="ls_wd" data-k="nx">⏭ '+T('برنامه‌ی بعدی','Next plan')+'</button><button class="chip '+(WG().sk!==0?'on':'')+'" data-a="ls_wd" data-k="sk">🔥 '+T('رگه‌ی روزها','Streak')+'</button></div>':'')
      +'<div class="m">'+T('ویجت: روی صفحه‌ی خانه‌ی گوشی نگه دار ← ویجت‌ها ← DANI. (نیازمند APK جدید)','Widget: long-press home screen → Widgets → DANI. (needs the new APK)')+'</div>'}
  return h+'</div>'}
{const _sp=setPage;setPage=function(){const h=_sp.apply(this,arguments);return typeof h!=='string'||typeof stt==='undefined'?h:stt==='time'?h+ncard():stt==='data'?h+card():h}}
window.daniLiveSync={liveSync,widgetSync,doSync,mergeRemote,payload};
})();
