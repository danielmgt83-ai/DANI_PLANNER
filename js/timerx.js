"use strict";
/* DANI · timerx.js — تایمر واحد: نوار کوچک روی همه‌ی صفحه‌ها + صفحه‌ی تمرکز تمام‌صفحه با دو ظاهر (حلقه‌ای / آرام).
   هیچ تایمر جدیدی نیست؛ روی همان db.timer و پومودورو (db.set.pomo) سوار است و جای حالت تمرکز قدیمیِ pomodoro.js را می‌گیرد.
   پس‌زمینه: عکس تم فعال (--hero) / عکس خودت / ساده. داده: db.set.tx = {look,bg,dim,photo}. بعد از pomodoro.js و dock.js بارگذاری شود. */
(function(){
const T=window.daniT;
/* پوسته‌های نوار کوچک: برای افزودن، یک ردیف به این فهرست + یک کلاس CSS .txs-<id> */
const ICP='<svg width="12" height="12" viewBox="0 0 12 12"><rect x="1.5" y="1" width="3" height="10" rx="1" fill="currentColor"/><rect x="7.5" y="1" width="3" height="10" rx="1" fill="currentColor"/></svg>',ICR='<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 1.2L10.5 6L2.5 10.8Z" fill="currentColor"/></svg>',ICS='<svg width="9" height="9" viewBox="0 0 9 9"><rect width="9" height="9" rx="2" fill="currentColor"/></svg>';
const SKS=[['d','تیره','Dark'],['l','روشن','Light'],['g','گرادیان','Gradient'],['gl','شیشه‌ای','Glass'],['nx','نئونی','Neon'],['pp','کاغذی','Paper'],['rg','حلقه','Ring'],['nm','فقط عدد','Number'],['ac','رنگ فعالیت','Activity color'],['fg','سبز طبیعت','Forest']];
const LKS=[['ring','◯','حلقه','Ring'],['calm','✦','آرام','Calm'],['num','𝟖','عدد بزرگ','Big number'],['line','▬','خط پیشرفت','Progress line'],['sand','⏳','ساعت شنی','Hourglass'],['paper','📜','کاغذی','Paper']];
const TX=()=>{const s=db.set;if(!s.tx||typeof s.tx!=='object')s.tx={};const x=s.tx;if(!SKS.some(q=>q[0]===x.bs))x.bs='d';if(!['ring','calm','num','line','sand','paper'].includes(x.look))x.look='ring';if(!['theme','photo','plain'].includes(x.bg))x.bg='theme';if(typeof x.dim!=='number')x.dim=.5;x.dim=Math.min(.85,Math.max(.1,x.dim));if(typeof x.z!=='number')x.z=.8;x.z=Math.min(1.2,Math.max(.3,Math.round(x.z*10)/10));if(typeof x.bz!=='number')x.bz=x.z;x.bz=Math.min(1.2,Math.max(.3,Math.round(x.bz*10)/10));return x};
const PM=()=>(db.set.pomo||{});
const on=()=>['running','paused','ended'].includes((db.timer||{}).state);
const brk=()=>{const p=PM();return(p.ph==='break'||p.ph==='long')&&p.until>0};
const active=()=>on()||brk();
const mmss=ms=>{ms=Math.max(0,Math.ceil(ms/1000));const h=Math.floor(ms/3600),m=Math.floor(ms%3600/60),s=ms%60;return(h?pad(h)+':':'')+pad(m)+':'+pad(s)};
function info(){const t=db.timer||{},p=PM();
 if(brk()){const tot=(p.ph==='long'?p.l:p.b)*60000,left=p.until-Date.now();return{kind:'brk',txt:mmss(left),frac:1-Math.max(0,left)/tot,lbl:p.ph==='long'?T('استراحت بلند','Long break'):T('استراحت','Break'),run:true}}
 if(!on())return null;
 const e=t.state==='running'?t.acc+Math.max(0,Date.now()-t.t0):t.acc,cd=t.mode==='cd';
 const left=cd?Math.max(0,t.dur-e):0;
 return{kind:cd?'cd':'sw',txt:cd?mmss(left):mmss(e),frac:cd?Math.min(1,e/t.dur):(e%3600000)/3600000,lbl:t.state==='paused'?T('مکث','Paused'):t.state==='ended'?T('تمام شد','Finished'):(p.ph==='work'?T('تمرکز','Focus'):T('در حال اجرا','Running')),run:t.state==='running',st:t.state}}
const say=m=>{try{toast(m,1)}catch(e){}};
/* ---------- پس‌زمینه ---------- */
function themeImg(){try{const k=skId(),u=imgUrl(k,skImgSel(k));if(u)return'url("'+u+'")'}catch(e){}
 try{const c=getComputedStyle(document.documentElement).getPropertyValue('--hero').trim();if(c&&c!=='none')return c;const sk=document.documentElement.dataset.skin||'';if(IMC[sk])return IMC[sk];
  for(const e of document.querySelectorAll('#hero,#pg *,main *')){if(e.closest('#tx-foc'))continue;const b=getComputedStyle(e).backgroundImage,m=b&&b.match(/url\([^)]+\)/);if(m&&!/\.svg|data:image\/svg/.test(m[0]))return IMC[sk]=m[0]}}catch(e){}return'none'}
const IMC={};
function bgCss(){const x=TX();
 if(x.bg==='photo'&&x.photo)return'background:linear-gradient(rgba(0,0,0,'+x.dim+'),rgba(0,0,0,'+x.dim+')),url("'+x.photo+'") center/cover';
 if(x.bg==='theme')return'background:linear-gradient(rgba(0,0,0,'+x.dim+'),rgba(0,0,0,'+x.dim+')),'+themeImg()+' center/cover,linear-gradient(160deg,var(--ac,#2563eb),var(--bg,#0b1020))';
 return'background:linear-gradient(160deg,color-mix(in srgb,var(--ac,#2563eb) 55%,#000),#05070d)'}
/* ---------- صفحه‌ی تمرکز ---------- */
let open=false,wl=null,lastKey='';
async function wake(v){try{if(v&&!wl&&navigator.wakeLock){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}else if(!v&&wl){const w=wl;wl=null;await w.release()}}catch(e){wl=null}}
const key=()=>{const t=db.timer||{},p=PM(),x=TX();return[t.state,t.mode,t.actId,p.ph,p.dn,x.look,x.bg,x.dim,!!x.photo,document.documentElement.dataset.skin].join('|')};
function sandSvg(f){const r=Math.max(0,Math.min(1,1-f));return'<svg viewBox="0 0 100 140" class="txsv"><defs><clipPath id="txct"><polygon points="15,10 85,10 52,68 48,68"/></clipPath><clipPath id="txcb"><polygon points="48,72 52,72 85,130 15,130"/></clipPath></defs><rect id="tx-st" x="10" width="80" y="'+(68-58*r).toFixed(1)+'" height="'+(58*r).toFixed(1)+'" fill="#f5c46b" clip-path="url(#txct)"/><rect id="tx-sb" x="10" width="80" y="'+(130-58*(1-r)).toFixed(1)+'" height="'+(58*(1-r)).toFixed(1)+'" fill="#f5c46b" clip-path="url(#txcb)"/><path d="M15 10H85L52 70L85 130H15L48 70Z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="49" y="68" width="2" height="6" fill="#f5c46b"/></svg>'}
function ring(f){const R=44,C=2*Math.PI*R;return'<svg viewBox="0 0 110 110" class="txr"><circle cx="55" cy="55" r="'+R+'" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="5"/><circle id="tx-arc" cx="55" cy="55" r="'+R+'" fill="none" stroke="var(--ac,#7be0ff)" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-f)).toFixed(1)+'" data-c="'+C.toFixed(1)+'" transform="rotate(-90 55 55)"/></svg>'}
function draw(){let o=document.getElementById('tx-foc');if(!open){if(o)o.remove();wake(false);return}
 const i=info();if(!i){open=false;return draw()}
 const x=TX(),t=db.timer||{},p=PM(),a=on()?aN(t.actId):(p.a&&act(p.a)?aN(p.a):'');
 if(!o){o=document.createElement('div');o.id='tx-foc';o.setAttribute('role','dialog');o.setAttribute('aria-label',T('حالت تمرکز','Focus mode'));o.setAttribute('data-nobi','');document.body.appendChild(o)}
 o.style.cssText=bgCss();o.className='txf '+x.look;if(x.look==='paper')o.style.background='#fbf3e4';
 let btn='';
 if(brk())btn='<button data-a="pm_skip">'+T('رد کردن استراحت','Skip break')+'</button>';
 else if(t.state==='running')btn='<button class="txb" data-a="tx_pause" aria-label="pause">'+ICP.replace('width="12" height="12"','width="26" height="26"')+'</button>';
 else if(t.state==='paused')btn='<button class="txb" data-a="tx_res" aria-label="resume">'+ICR.replace('width="12" height="12"','width="26" height="26"')+'</button>';
 const fin=on()?'<button class="txfin" data-a="tx_fin">'+ICS+' '+T('پایان و ثبت','Finish & log')+'</button>':'';
 const f0=Math.round((i.frac||0)*100),L=x.look;
 const body=L==='calm'?'<div class="txg"><div id="tx-d" class="txd">'+i.txt+'</div></div>'
  :L==='num'?'<div class="txbg"><div id="tx-d" class="txd">'+i.txt+'</div></div>'
  :L==='line'?'<div class="txln"><div id="tx-d" class="txd">'+i.txt+'</div><div class="txlb"><i id="tx-ln" style="width:'+f0+'%"></i></div></div>'
  :L==='sand'?'<div class="txsd"><div id="tx-em" class="txem">'+((i.frac||0)<.5?'⏳':'⌛')+'</div><div id="tx-d" class="txd">'+i.txt+'</div></div>'
  :L==='paper'?'<div class="txpp"><div id="tx-d" class="txd">'+i.txt+'</div></div>'
  :'<div class="txw">'+ring(i.frac)+'<div class="txc"><div id="tx-d" class="txd">'+i.txt+'</div><div class="txs">'+esc(i.lbl)+'</div></div></div>';
 o.innerHTML='<button class="txx" data-a="tx_close" aria-label="close">✕</button>'
  +(a?'<div class="txt">'+esc(a)+(p.ph==='work'?' · 🍅'+fa(p.dn):'')+'</div>':'')+body
  +(x.look!=='ring'?'<div class="txs">'+esc(i.lbl)+(t.until&&on()?' · '+T('تا ساعت ','until ')+fa(t.until):'')+'</div>':'')+(t.state==='ended'&&window.daniNextPlan&&window.daniNextPlan()?'<div class="txs">🎯 '+T('بعدش طبق برنامه: ','Next in your plan: ')+esc(window.daniNextPlan().n)+(window.daniNextPlan().s?' · '+fa(window.daniNextPlan().s):'')+'</div>':'')
  +'<div class="txrow">'+btn+fin+'</div>'
  +(on()?'<input class="txn" id="tx-note" placeholder="'+T('یادداشت جلسه…','Session note…')+'" value="'+esc(t.note||'')+'">':'')
  +'<details class="txo"><summary>⚙ '+T('ظاهر','Look')+'</summary><div class="row">'+LKS.map(q=>'<button class="chip '+(x.look===q[0]?'on':'')+'" data-a="tx_set" data-k="look" data-v="'+q[0]+'">'+q[1]+' '+T(q[2],q[3])+'</button>').join('')+'</div>'
  +'<div class="row"><button class="chip '+(x.bg==='theme'?'on':'')+'" data-a="tx_set" data-k="bg" data-v="theme">🎨 '+T('عکس تم','Theme image')+'</button><button class="chip '+(x.bg==='photo'?'on':'')+'" data-a="tx_photo">🖼 '+T('عکس خودم','My photo')+'</button><button class="chip '+(x.bg==='plain'?'on':'')+'" data-a="tx_set" data-k="bg" data-v="plain">▮ '+T('ساده','Plain')+'</button></div>'
  +'<div class="m" style="margin-top:8px">'+T('نوار کوچک','Small bar')+'</div>'+window.daniTxSkins()+'<div class="row"><span>'+T('تیرگی','Dim')+'</span><button class="chip" data-a="tx_dim" data-v="-1">−</button><b>'+fa(Math.round(x.dim*100))+'٪</b><button class="chip" data-a="tx_dim" data-v="1">＋</button></div></details>';
 wake(true);lastKey=key()}
function tick(){const i=info();
 if(open&&!i){open=false;draw();bar();return}
 if(open){if(key()!==lastKey)draw();else{const d=document.getElementById('tx-d');if(d&&i){d.textContent=i.txt;const a=document.getElementById('tx-arc');if(a){const C=+a.dataset.c;a.setAttribute('stroke-dashoffset',(C*(1-i.frac)).toFixed(1))}const ln=document.getElementById('tx-ln');if(ln)ln.style.width=Math.round((i.frac||0)*100)+'%';const em=document.getElementById('tx-em');if(em){const g=(i.frac||0)<.5?'⏳':'⌛';if(em.textContent!==g)em.textContent=g}const st=document.getElementById('tx-st'),sb=document.getElementById('tx-sb');if(st&&sb){const r=Math.max(0,Math.min(1,1-(i.frac||0)));st.setAttribute('y',(68-58*r).toFixed(1));st.setAttribute('height',(58*r).toFixed(1));sb.setAttribute('y',(130-58*(1-r)).toFixed(1));sb.setAttribute('height',(58*(1-r)).toFixed(1))}}}}
 bar()}
setInterval(tick,500);
/* ---------- نوار کوچک ---------- */
/* v277: نوار تایمر را می‌شود با کشیدن هر جای صفحه گذاشت (جای آخر در localStorage می‌ماند). لمس ساده مثل قبل «تمرکز» را باز می‌کند. */
const PK='dani_txpos',ldPos=()=>{try{return JSON.parse(localStorage.getItem(PK))}catch(e){return null}};
function posBar(b){const p=ldPos();
 if(b._dg){}else if(p&&typeof p.x==='number'){const w=b.offsetWidth||160,h=b.offsetHeight||40,x=Math.min(Math.max(4,p.x),innerWidth-w-4),y=Math.min(Math.max(4,p.y),innerHeight-h-4);b.style.left=x+'px';b.style.top=y+'px';b.style.bottom='auto';b.style.transform='none'}
 else{b.style.left='';b.style.top='';b.style.transform='';b.style.bottom=document.getElementById('dkbar')?'74px':'12px'}
 if(b._dr)return;b._dr=1;let d=null;
 b.addEventListener('pointerdown',e=>{const r=b.getBoundingClientRect();d={x:e.clientX,y:e.clientY,ox:r.left,oy:r.top,m:0}});
 b.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.m&&Math.abs(dx)+Math.abs(dy)>6){d.m=1;b._dg=1;b.classList.add('txdg');if(on())xZone(1);try{b.setPointerCapture(e.pointerId)}catch(x){}}
  if(d.m){e.preventDefault();const w=b.offsetWidth,h=b.offsetHeight,x=Math.min(Math.max(4,d.ox+dx),innerWidth-w-4),y=Math.min(Math.max(4,d.oy+dy),innerHeight-h-4);b.style.left=x+'px';b.style.top=y+'px';b.style.bottom='auto';b.style.transform='none';xHot(b)}});
 const end=()=>{b._dg=0;b.classList.remove('txdg');const hit=d&&d.m&&xHot(b);xZone(0);if(hit){b._mv=Date.now();d=null;return xCancel()}if(d&&d.m){b._mv=Date.now();try{localStorage.setItem(PK,JSON.stringify({x:b.offsetLeft,y:b.offsetTop}))}catch(x){}}d=null};
 b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)}
/* v292: ✕ پایین صفحه؛ نوار تایمر را روی آن رها کنی تایمر بدون ثبت لغو می‌شود */
function xZone(on_){let z=document.getElementById('txx');if(!on_){if(z)z.remove();return}if(z)return;z=document.createElement('div');z.id='txx';z.setAttribute('data-nobi','');z.textContent='✕';z.style.cssText='position:fixed;left:50%;bottom:28px;width:58px;height:58px;margin-left:-29px;border-radius:50%;background:#ef4444dd;color:#fff;font:700 24px system-ui;display:grid;place-items:center;z-index:45;pointer-events:none;transition:transform .12s;box-shadow:0 4px 14px #0005';document.body.appendChild(z)}
function xHot(b){const z=document.getElementById('txx');if(!z)return false;const r=b.getBoundingClientRect(),q=z.getBoundingClientRect(),dx=(r.left+r.width/2)-(q.left+q.width/2),dy=(r.top+r.height/2)-(q.top+q.height/2),h=Math.abs(dx)<70&&Math.abs(dy)<60;z.style.transform=h?'scale(1.25)':'';return h}
function xCancel(){const t=db.timer||{};if(t.state==='running'||t.state==='paused'||t.state==='ended'){db.timer={state:'ready',mode:t.mode,dur:t.dur,acc:0};save()}try{localStorage.removeItem(PK)}catch(e){}try{toast(T('تایمر لغو شد و ثبت نشد','Timer cancelled, nothing logged'))}catch(e){}try{render()}catch(e){}bar()}
document.addEventListener('click',e=>{const b=document.getElementById('txbar');if(b&&b._mv&&Date.now()-b._mv<400&&e.target.closest&&e.target.closest('#txbar')){e.stopImmediatePropagation();e.preventDefault()}},true);
H.tx_stop=e=>{if(sArm>Date.now()){sArm=0;bar();return H.tx_fin()}sArm=Date.now()+4500;bar();setTimeout(bar,4600)};
H.tx_home=()=>{try{localStorage.removeItem(PK)}catch(e){}bar()};
let sArm=0;
function bar(){let b=document.getElementById('txbar');const i=info();
 if(!i||open){if(b)b.remove();return}
 const t=db.timer||{},nm=on()?aN(t.actId):'';
 const tp=t.state==='paused',sk=TX().bs||'d',
 h=(sk==='rg'?'<i class="txrg"></i>':'')+'<button class="txbo" data-a="tx_open"><i class="txdot'+(tp?' tp':'')+'"></i><span id="txbd" class="txbt">'+i.txt+'</span><small>'+esc(nm||i.lbl)+(nm&&tp?' · '+T('مکث','paused'):'')+'</small></button>'+(on()&&t.state==='running'?'<button class="txbp" data-a="tx_pause" aria-label="pause">'+ICP+'</button>':on()&&tp?'<button class="txbp" data-a="tx_res" aria-label="resume">'+ICR+'</button>':'')+(on()?'<button class="txbs'+(sArm>Date.now()?' arm':'')+'" data-a="tx_stop" aria-label="finish">'+(sArm>Date.now()?T('ثبت؟ دوباره بزن','Tap again to log'):ICS+'<span>'+T('پایان','End')+'</span>')+'</button>':'');
 if(!b){b=document.createElement('div');b.id='txbar';b.setAttribute('data-nobi','');document.body.appendChild(b)}
 posBar(b);SKS.forEach(q=>b.classList.remove('txs-'+q[0]));b.classList.add('txs-'+sk);b.style.setProperty('--z',TX().z);b.style.setProperty('--f',Math.round((i.frac||0)*100)+'%');try{b.style.setProperty('--a2',(act(t.actId)||{}).color||'#3b82f6')}catch(e){}
 if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}else{const d=document.getElementById('txbd');if(d)d.textContent=i.txt}}
/* انتخابگر پوسته (هم در صفحه‌ی تمرکز هم در تنظیمات تایمر) */
window.daniTxSkins=()=>{const c=TX().bs;return'<div class="txsk">'+SKS.map(q=>'<button class="chip '+(c===q[0]?'on':'')+'" data-a="tx_skin" data-v="'+q[0]+'">'+T(q[1],q[2])+'</button>').join('')+'</div>'+'<div class="row" style="margin-top:6px"><span>'+T('اندازه‌ی نوار داخل برنامه','In-app bar size')+'</span><button class="chip" data-a="tx_z" data-v="-1">−</button><b>'+fa(Math.round(TX().z*100))+'٪</b><button class="chip" data-a="tx_z" data-v="1">＋</button></div>'+barPv()};
/* v315: پیش‌نمایش نوار داخل برنامه با همان استایل واقعی */
const barPv=()=>{const x=TX(),sk=x.bs||'d';return'<div class="m" style="margin-top:6px">'+T('پیش‌نمایش','Preview')+'</div><div class="txpvw"><div class="txpv txs-'+sk+'" style="--z:'+x.z+';--f:35%;--a2:#3b82f6">'+(sk==='rg'?'<i class="txrg"></i>':'')+'<button class="txbo" type="button"><i class="txdot"></i><span class="txbt">'+fa('12:34')+'</span><small>'+T('ریاضی','Maths')+'</small></button><button class="txbp" type="button">'+ICP+'</button><button class="txbs" type="button">'+ICS+'<span>'+T('پایان','End')+'</span></button></div></div>'};
H.tx_z=e=>{const x=TX();x.z=Math.round((x.z+(+e.dataset.v)*.1)*10)/10;TX();save();bar();try{if(open)draw();else render()}catch(k){}try{window.daniBubbleRe&&window.daniBubbleRe()}catch(k){}};
H.tx_sknx=()=>{const c=TX().bs,i=SKS.findIndex(q=>q[0]===c),n=SKS[(i+1)%SKS.length];TX().bs=n[0];save();bar();try{toast('🎨 '+T(n[1],n[2]))}catch(e){}};
H.tx_skin=e=>{TX().bs=e.dataset.v;save();bar();try{if(open)draw();else render()}catch(x){}};
/* ---------- رویدادها ---------- */
H.tx_open=()=>{if(!active())return;open=true;draw();bar()};
H.tx_close=()=>{open=false;draw();bar()};
H.tx_pause=()=>{TM.pause();render();tick()};H.tx_res=()=>{TM.resume();render();tick()};
H.tx_fin=()=>{const p=PM();if(p.ph==='work'&&window.H.pm_fin)H.pm_fin();else TM.finish();render();tick()};
H.tx_set=e=>{const x=TX();x[e.dataset.k]=e.dataset.v;save();draw()};
H.tx_dim=e=>{const x=TX();x.dim=Math.round((x.dim+(+e.dataset.v)*.1)*10)/10;save();draw()};
H.tx_photo=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const file=f.files&&f.files[0];if(!file)return;const im=new Image(),u=URL.createObjectURL(file);
 im.onload=()=>{try{const s=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const x=TX();x.photo=c.toDataURL('image/jpeg',.7);x.bg='photo';save();draw()}catch(e){say(T('عکس خوانده نشد','Could not read the photo'))}URL.revokeObjectURL(u)};im.onerror=()=>say(T('عکس خوانده نشد','Could not read the photo'));im.src=u};f.click()};
/* حالت تمرکز قدیمی همین صفحه می‌شود */
H.pm_foc1=()=>{if(!active()){const p=PM();if(window.daniPomoStart&&p.a&&act(p.a)){}else return say(T('اول یک تایمر یا پومودورو شروع کن','Start a timer or Pomodoro first'))}H.tx_open()};
H.pm_foc0=()=>H.tx_close();
document.addEventListener('input',e=>{if(e.target&&e.target.id==='tx-note'&&db.timer){db.timer.note=e.target.value;save()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&open)wake(true)});
/* دکمه‌ی ورود به تمرکز کنار کارت «ثبت فعالیت» */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const c=document.getElementById('dytr');if(c&&on()&&!document.getElementById('txopen')){const w=c.querySelector('[data-a="dy_tf"]');if(w&&w.parentNode){const b=document.createElement('button');b.id='txopen';b.className='chip';b.setAttribute('data-a','tx_open');b.textContent='🖥 '+T('تمرکز','Focus');w.parentNode.appendChild(b);const k=document.createElement('button');k.className='chip';k.id='txsknx';k.setAttribute('data-a','tx_sknx');k.textContent='🎨';k.title=T('عوض کردن پوسته‌ی تایمر','Change timer skin');w.parentNode.appendChild(k)}}{const sk=document.documentElement.dataset.skin||'';if(page==='home'&&!IMC[sk]&&!IMC['_'+sk]){IMC['_'+sk]=1;setTimeout(themeImg,600)}}tick()}catch(e){console.error('timerx',e)}return r}}
const st=document.createElement('style');st.textContent='#txbar{position:fixed;left:50%;transform:translateX(-50%);z-index:44;display:flex;align-items:center;gap:6px;padding:4px 6px 4px 12px;border-radius:999px;background:var(--c,#fff);color:var(--t,inherit);border:1px solid var(--b,#8886);box-shadow:0 4px 18px #0004;max-width:calc(100vw - 16px);touch-action:none;user-select:none;-webkit-user-select:none;will-change:left,top}#txbar.txdg{transition:none;box-shadow:0 8px 26px #0006;opacity:.95}#txbar.txs-d{background:#111827;color:#fff;border-color:#ffffff1a}#txbar.txs-g{background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;border-color:transparent}#txbar.txs-d .txbp,#txbar.txs-g .txbp{background:#ffffff26}#txbar .txdot{width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 0 3px #34d39933;flex:none}#txbar .txdot.tp{background:#fbbf24;box-shadow:0 0 0 3px #fbbf2433}#txbar button{white-space:nowrap;flex:none}#txbar .txbo{flex:0 1 auto;min-width:0}#txbar .txbs{display:flex;align-items:center;background:#ef4444;color:#fff;border-radius:999px;height:32px;padding:0 12px;font-weight:700;font-size:12px}#txbar .txbs.arm{background:#b91c1c}.txf .txrow .txfin{background:#ef4444;color:#fff;border-radius:999px;padding:10px 20px;font-weight:700;border:0}#txbar button{border:0;background:none;color:inherit;font:inherit;cursor:pointer}#txbar .txbo{display:flex;align-items:center;gap:8px}#txbar .txbt{font-weight:700;font-variant-numeric:tabular-nums}#txbar small{opacity:.75;max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#txbar .txbp{width:32px;height:32px;border-radius:50%;background:var(--ac,#2563eb);color:#fff}'
+'#txbar.txs-gl{background:rgba(255,255,255,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#111;border-color:#fff}#txbar.txs-gl .txbp{background:#0001}'
+'#txbar.txs-nx{background:#06080f;color:#22d3ee;border-color:#22d3ee;box-shadow:0 0 14px #22d3ee88}#txbar.txs-nx .txbp{background:#22d3ee22}#txbar.txs-nx .txdot{background:#22d3ee;box-shadow:0 0 0 3px #22d3ee33}'
+'#txbar.txs-pp{background:#fbf3e4;color:#4a3b22;border-color:#e6d5b0}#txbar.txs-pp .txbp{background:#e6d5b0}'
+'#txbar.txs-rg{background:var(--c,#fff);color:var(--t,#111)}#txbar .txrg{width:34px;height:34px;border-radius:50%;flex:none;background:conic-gradient(#6366f1 var(--f,0%),#8883 0);-webkit-mask:radial-gradient(circle,transparent 11px,#000 12px);mask:radial-gradient(circle,transparent 11px,#000 12px)}'
+'#txbar.txs-nm{border-color:transparent}#txbar.txs-nm .txbt{font-size:1.5em;font-weight:800;text-shadow:0 1px 6px #fff8}#txbar.txs-nm small,#txbar.txs-nm .txdot{display:none}#txbar.txs-nm .txbp{background:#0002}'
+'#txbar.txs-ac{background:var(--a2,#3b82f6);color:#fff;border-color:transparent}#txbar.txs-ac .txbp{background:#ffffff30}#txbar.txs-ac .txbs{background:#0007}'
+'#txbar.txs-fg{background:linear-gradient(135deg,#14532d,#166534);color:#ecfccb;border-color:transparent}#txbar.txs-fg .txbp{background:#ffffff22}#txbar.txs-fg .txdot{background:#bef264;box-shadow:0 0 0 3px #bef26433}'
+'#txbar.txs-l .txbp,#txbar.txs-rg .txbp{background:#eef2ff;color:#4338ca}#txbar.txs-nm{background:rgba(255,255,255,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#111;box-shadow:0 2px 10px #0002}'
+'#txbar{gap:8px;padding:5px 6px 5px 14px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Tahoma,sans-serif}#txbar .txbt{font-size:18px;font-weight:700;letter-spacing:.3px;font-variant-numeric:tabular-nums}#txbar small{font-size:11px;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#txbar .txbp{width:32px;height:32px;border-radius:50%;padding:0;display:grid;place-items:center;flex:none}#txbar .txbs{gap:5px;height:32px;font-size:12px}'
+'#txbar{font-size:calc(14px*var(--z,.8));gap:.55em;padding:.3em .4em .3em .9em}#txbar .txbo{gap:.55em}#txbar .txbt{font-size:1.3em}#txbar small{font-size:.8em;max-width:7.5em}#txbar button{min-height:0}#txbar .txbp{width:2.3em;height:2.3em;min-width:2.3em;min-height:2.3em;max-height:2.3em;flex:none}#txbar .txbs{height:2.7em;min-height:0;max-height:2.7em;font-size:.85em;padding:0 .9em;gap:.35em}#txbar .txdot{width:.55em;height:.55em}#txbar button svg{width:.95em;height:.95em}#txbar .txbp svg{width:1em;height:1em}#txbar .txrg{width:2.4em;height:2.4em;-webkit-mask:radial-gradient(circle,transparent .8em,#000 .85em);mask:radial-gradient(circle,transparent .8em,#000 .85em)}'
+'.txf .txb svg{display:block;margin:auto}.txf .txfin{display:inline-flex;align-items:center;gap:7px}.txf .txd{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.txf .txem{font-size:min(30vw,110px);line-height:1;filter:drop-shadow(0 6px 18px #0006);animation:txrk 6s ease-in-out infinite}@keyframes txrk{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}@media(prefers-reduced-motion:reduce){.txf .txem{animation:none}}'
+'.txsk{display:flex;gap:6px;overflow-x:auto;padding:6px 2px;justify-content:flex-start;scrollbar-width:none}.txsk .chip{flex:none}'
+'.txf .txbg .txd{font-size:min(26vw,128px);font-weight:200;letter-spacing:2px}.txf .txln{width:min(80vw,340px)}.txf .txln .txd{font-size:min(16vw,70px)}.txf .txlb{height:8px;border-radius:4px;background:#ffffff30;margin-top:14px;overflow:hidden}.txf .txlb i{display:block;height:100%;background:var(--ac,#7be0ff);border-radius:4px;transition:width .5s}'
+'.txf .txsd{display:grid;gap:8px;justify-items:center}.txf .txsv{width:min(40vw,150px)}.txf .txsd .txd{font-size:min(12vw,50px)}.txf.paper{color:#3b2f1a}.txf.paper .txd{font-family:Georgia,serif;font-size:min(22vw,100px);font-weight:400}.txf.paper .txx{background:#3b2f1a22;color:#3b2f1a}.txf.paper .txt{background:#3b2f1a14}.txf.paper button:not(.txx):not(.chip){background:#3b2f1a18!important;color:#3b2f1a!important}.txf.paper .txfin{background:#ef4444!important;color:#fff!important}.txf.paper .txo{background:#3b2f1a10}.txf.paper .chip{color:#3b2f1a;background:#3b2f1a14;border-color:#3b2f1a30}.txf.paper .chip.on{background:#3b2f1a;color:#fbf3e4}.txf.paper .txn{background:#fff8;color:#3b2f1a;border-color:#3b2f1a30}'
+'.txf{position:fixed;inset:0;z-index:99999;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:20px;overflow:auto}.txf .txx{position:absolute;top:14px;inset-inline-end:14px;width:40px;height:40px;border-radius:50%;border:0;background:#ffffff26;color:#fff;font-size:18px}.txf .txt{background:#0005;padding:5px 14px;border-radius:20px;backdrop-filter:blur(8px)}'
+'.txf .txw{position:relative;width:min(68vw,300px);aspect-ratio:1;border-radius:50%;background:#ffffff18;backdrop-filter:blur(14px)}.txf .txr{position:absolute;inset:0;width:100%;height:100%}.txf .txc{position:absolute;inset:0;display:grid;place-content:center;gap:2px}'
+'.txf .txd{font-size:min(15vw,64px);font-weight:700;font-variant-numeric:tabular-nums;line-height:1.1}.txf.calm .txd{font-size:min(20vw,92px);font-weight:300}.txf .txs{opacity:.75;font-size:.95em}'
+'.txf .txg{width:min(66vw,280px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,color-mix(in srgb,var(--ac,#8a5cff) 55%,transparent),transparent 70%);box-shadow:0 0 90px color-mix(in srgb,var(--ac,#8a5cff) 45%,transparent);animation:txb 5s ease-in-out infinite}@keyframes txb{50%{transform:scale(1.07);opacity:.85}}@media(prefers-reduced-motion:reduce){.txf .txg{animation:none}}'
+'.txf .txrow{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}.txf button:not(.txx):not(.chip){border:0;border-radius:999px;padding:10px 18px;background:#ffffff26;color:#fff;font:inherit;cursor:pointer}.txf .txb{width:68px;height:68px;padding:0;background:#fff!important;color:#111!important;font-size:24px}'
+'.txf .txn{width:min(86vw,340px);padding:9px 12px;border-radius:14px;border:1px solid #ffffff40;background:#0004;color:#fff;font:inherit}.txf .txo{width:min(92vw,360px);background:#0005;border-radius:14px;padding:8px 12px;backdrop-filter:blur(8px)}.txf .txo summary{cursor:pointer}.txf .txo .row{justify-content:center;margin-top:8px;gap:6px;flex-wrap:wrap}.txf .chip{color:#fff;background:#ffffff22;border-color:#ffffff40}.txf .chip.on{background:#fff;color:#111}';
st.textContent=st.textContent.replace(/#txbar/g,':is(#txbar,.txpv)')+'.txpvw{display:flex;justify-content:center;padding:10px 0;overflow:hidden}:is(#txbar,.txpv).txpv{position:static;transform:none;left:auto;top:auto;pointer-events:none}';
document.head.appendChild(st);
setTimeout(tick,400);
})();
