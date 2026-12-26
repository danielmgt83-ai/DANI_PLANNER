"use strict";
/* DANI · daycanvas.js (v221) — «ساعت‌های من / My Day»: زبانه‌ی چهارم صفحه‌ی «ابزارها».
   حلقه‌ی ۲۴ ساعته + خط زمانی قابل‌کشیدن با دقت یک دقیقه، خواب، بلوک‌های ثابت (کلاس/رفت‌وآمد از «برنامه ← بلوک‌های مشغول»، با تیک)،
   فعالیت‌های چیده‌شده، «ساعت آزاد» و بهترین بازه‌ی آزاد. هیچ داده‌ی جدیدی برای برنامه نمی‌سازد:
   - پیش‌نویس: هرچه می‌چینی تا زدن «اعمال» فقط روی صفحه است؛ «اعمال» در db.plans[روز] (همان برنامه‌ی روز/فردا) می‌نویسد (start/end/goal).
   - فقط آیتم‌هایی که خودت در پیش‌نویس ✕ زدی از برنامه‌ی آن روز حذف می‌شوند.
   - فعالیت تازه (فقط نام) هنگام «اعمال» در db.acts ساخته می‌شود.
   تنظیمات: db.set.dc = {sl:{s,e}(خواب), hid:{شناسه‌ی بلوک ثابت:1}, view:'ring'|'line'}. بعد از tomorrow.js/plan2.js و قبل از tools.js. */
(function(){'use strict';
const T=window.daniT||function(a){return a};
const say=(m,b)=>{try{toast(m,b)}catch(e){}};
const E=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CF=()=>{const s=db.set;if(!s.dc||typeof s.dc!=='object')s.dc={};const o=s.dc;
  if(!o.sl||typeof o.sl!=='object')o.sl={};if(!/^\d\d:\d\d$/.test(o.sl.s||''))o.sl.s='23:30';if(!/^\d\d:\d\d$/.test(o.sl.e||''))o.sl.e='07:00';
  if(!o.hid||typeof o.hid!=='object')o.hid={};if(o.view!=='line'&&o.view!=='ring'&&o.view!=='week'&&o.view!=='scn')o.view='strip';return o};
const PX=44;                         /* پیکسل در ساعت (خط زمانی) */
const DC={date:'',items:[],removed:[],tray:[],sel:'',add:null,fx:false,dirty:false,drag:null,hist:[]};
const GAP=5;                         /* چسبیدن هنگام کشیدن (دقیقه) */
const clampM=(m,a,b)=>Math.max(a,Math.min(b,m));
const tf=m=>{m=((Math.round(m)%1440)+1440)%1440;return fa(String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'))};
const tHM=m=>{m=clampM(Math.round(m),0,1440);if(m>=1440)m=1439;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const actOf=id=>{try{return act(id)}catch(e){return null}};
const COL=['#10b981','#3b82f6','#8b5cf6','#f59e0b','#ec4899','#14b8a6','#ef4444','#84cc16'];
const colOf=it=>{/* v233: هر فعالیتِ روز رنگ جدا (زاویه‌ی طلایی)، تا ۱۴ فعالیت هم قابل‌تشخیص باشند */let i=DC.items.findIndex(x=>x.id===it.id);if(i<0){const j=DC.tray.findIndex(x=>x.id===it.id);i=j<0?-1:DC.items.length+j}if(i<0){const a=it.actId&&actOf(it.actId);if(a&&a.color)return a.color;let h=0;String(it.nm||it.id).split('').forEach(c=>h=(h*31+c.charCodeAt(0))%997);return COL[h%COL.length]}return'hsl('+Math.round((i*137.508+200)%360)+','+(62+(i%2)*14)+'%,'+(46+(i%3)*5)+'%)'};
const nameOf=it=>{const a=it.actId&&actOf(it.actId);return a?a.name:(it.nm||'—')};
const isDay=d=>/^\d{4}-\d\d-\d\d$/.test(d||'');
/* ---------- بارگیری پیش‌نویس از برنامه‌ی روز ---------- */
function load(date){DC.date=isDay(date)?date:todayISO();DC.items=[];DC.removed=[];DC.tray=[];DC.sel='';DC.add=null;DC.dirty=false;DC.hist=[];
  ((db.plans&&db.plans[DC.date])||[]).forEach(x=>{if(!x||!x.actId||!actOf(x.actId))return;const g=+x.goal||(x.start&&x.end?dur(x.start,x.end):30);
    if(x.start&&/^\d\d:\d\d$/.test(x.start)){const s=tm(x.start);let e=x.end&&/^\d\d:\d\d$/.test(x.end)?tm(x.end):s+g;if(e<=s)e=Math.min(1440,s+g);e=Math.min(1440,e);DC.items.push({id:x.id,actId:x.actId,s,e,from:1,pr:x.pr||'',bf:+x.bf||0})}
    else DC.tray.push({id:x.id,actId:x.actId,min:g,from:1})});snap()}
function snap(){DC.hist.push(JSON.stringify({i:DC.items,r:DC.removed,t:DC.tray}));if(DC.hist.length>40)DC.hist.shift()}
function undo(){if(DC.hist.length<2)return;DC.hist.pop();const o=JSON.parse(DC.hist[DC.hist.length-1]);DC.items=o.i;DC.removed=o.r;DC.tray=o.t;DC.dirty=DC.hist.length>1;if(!DC.items.some(x=>x.id===DC.sel)&&DC.sel!=='sleep')DC.sel=''}
/* ---------- بازه‌ها ---------- */
const sleepIv=()=>{const c=CF(),s=tm(c.sl.s),e=tm(c.sl.e);return s===e?[]:(s<e?[[s,e]]:[[0,e],[s,1440]])};
const busyAll=()=>{let L=[];try{L=(window.daniBusy?window.daniBusy(DC.date):[])||[]}catch(e){}return L.filter(b=>b&&b.s&&b.e&&tm(b.e)>tm(b.s)).map(b=>({id:b.id,t:b.t||'',s:tm(b.s),e:tm(b.e)}))};
const busyOn=()=>busyAll().filter(b=>!CF().hid[b.id]);
function union(iv){const a=iv.filter(x=>x[1]>x[0]).sort((p,q)=>p[0]-q[0]),o=[];a.forEach(x=>{const l=o[o.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else o.push([x[0],x[1]])});return o}
const sumIv=iv=>iv.reduce((n,x)=>n+x[1]-x[0],0);
function subtract(base,cut){const out=[];base.forEach(b=>{let cur=b[0];union(cut).forEach(c=>{if(c[1]<=cur||c[0]>=b[1])return;if(c[0]>cur)out.push([cur,c[0]]);cur=Math.max(cur,c[1])});if(cur<b[1])out.push([cur,b[1]])});return out}
/* v239: ساعت اوج تمرکز (db.set.dc.fh) */
const FHS=[['','—','بدون','Off',null],['am','🌅','صبح ۸–۱۲','Morning 8–12',[480,720]],['noon','☀','ظهر ۱۲–۱۶','Midday 12–16',[720,960]],['pm','🌇','عصر ۱۶–۲۰','Evening 16–20',[960,1200]],['night','🌙','شب ۲۰–۲۴','Night 20–24',[1200,1440]]];
function fhWin(){const f=FHS.find(x=>x[0]===(CF().fh||''));return f&&f[4]||null}
function fhOv(a,b){const w=fhWin();return w?Math.max(0,Math.min(b,w[1])-Math.max(a,w[0])):0}
function stats(){const sl=union(sleepIv()),awake=subtract([[0,1440]],sl);
  const busy=union(busyOn().map(b=>[b.s,b.e])),use=union(DC.items.map(i=>[Math.max(0,i.s-(+i.bf||0)),i.e])),taken=union(busy.concat(use));
  const free=subtract(awake,taken);const fw=fhWin(),ov=f=>fw?Math.max(0,Math.min(f[1],fw[1])-Math.max(f[0],fw[0])):0;const best=free.slice().sort((a,b)=>(ov(b)-ov(a))||((b[1]-b[0])-(a[1]-a[0])))[0]||null;
  return{opt:DC.items.filter(i=>i.pr==='op').reduce((a,i)=>a+(i.e-i.s)+(+i.bf||0),0),sleep:sumIv(sl),busy:sumIv(subtract(busy,sl)),use:sumIv(subtract(use,sl)),free:sumIv(free),freeIv:free,best,awake:sumIv(awake),overlap:overlaps()}}
function overlaps(){const a=DC.items.slice().sort((p,q)=>p.s-q.s),bad=new Set(),b=busyOn(),sl=sleepIv();
  for(let i=0;i<a.length;i++){for(let j=i+1;j<a.length&&a[j].s<a[i].e;j++){bad.add(a[i].id);bad.add(a[j].id)}
    if(b.some(x=>x.s<a[i].e&&x.e>a[i].s)||sl.some(x=>x[0]<a[i].e&&x[1]>a[i].s))bad.add(a[i].id)}return bad}
/* اولین جای خالیِ دست‌کم n دقیقه (یا null) */
function slotFor(n,from){const st=stats();const f=st.freeIv.find(x=>x[1]-Math.max(x[0],from||0)>=n);return f?Math.max(f[0],from||0):null}
/* ---------- نمای کلی ---------- */
const mmm=m=>{try{return mm(m)}catch(e){return m+'m'}};
function head(){return daniH('⏳','ساعت‌های من','My Day')}
function dateBar(){const t=todayISO();
  return'<div class="row dcdate"><button class="chip sm" data-a="dc_d" data-n="-1" aria-label="'+E(T('روز قبل','Previous day'))+'">›</button><b class="grow" style="text-align:center;font-size:13.5px">'+E(fmtDL(DC.date))+'</b><button class="chip sm" data-a="dc_d" data-n="1" aria-label="'+E(T('روز بعد','Next day'))+'">‹</button>'
  +'<button class="chip sm'+(DC.date===t?' on':'')+'" data-a="dc_d" data-n="0">'+T('امروز','Today')+'</button><button class="chip sm'+(DC.date===addD(t,1)?' on':'')+'" data-a="dc_d" data-n="tm">'+T('فردا','Tomorrow')+'</button></div>'}
function viewBar(){const v=CF().view;return'<div class="row"><button class="chip sm'+(v==='ring'?' on':'')+'" data-a="dc_v" data-k="ring">⭕ '+T('حلقه','Ring')+'</button><button class="chip sm'+(v==='line'?' on':'')+'" data-a="dc_v" data-k="line">▤ '+T('خط زمانی','Timeline')+'</button>'
  +'<span class="grow"></span><button class="chip sm'+(DC.fx?' on':'')+'" data-a="dc_fx">🔒 '+T('ثابت‌ها','Fixed')+' '+(DC.fx?'▴':'▾')+'</button></div>'}
/* ---------- حلقه ---------- */
function ringTarget(){const it=DC.sel&&DC.sel!=='sleep'?selIt():null;if(it)return{k:'it',it,id:it.id,s:it.s,e:it.e,col:colOf(it),name:nameOf(it),i1:'▶',i2:'■'};const c=CF();return{k:'sl',id:'sleep',s:tm(c.sl.s),e:tm(c.sl.e),col:'#6366f1',name:T('خواب','Sleep'),i1:'🌙',i2:'⏰'}}
const RG={R:116,W:30};
const rgP=(m,r)=>{const a=m/1440*2*Math.PI;return[r*Math.sin(a),-r*Math.cos(a)]};
const rgArc=(a,b)=>{if(b<=a)b+=1440;if(b-a>=1439.5)b=a+1439.5;const p=rgP(a,RG.R),q=rgP(b,RG.R);return'M'+p[0].toFixed(2)+' '+p[1].toFixed(2)+' A'+RG.R+' '+RG.R+' 0 '+((b-a>720)?1:0)+' 1 '+q[0].toFixed(2)+' '+q[1].toFixed(2)};
const rgIc={
 s:(k)=>k==='sl'?'<path d="M-8 5V-5M-8 1h16v4M8 5V-1a3 3 0 0 0-3-3H-1v5" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-4.5" cy="-1.8" r="1.6" fill="#fff"/>':'<path d="M-4 -6L7 0L-4 6Z" fill="#fff"/>',
 e:(k)=>k==='sl'?'<circle r="6.3" fill="none" stroke="#fff" stroke-width="1.9"/><path d="M0 -3V0L2.6 1.6M-8 -6l3 -3M8 -6l-3 -3" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>':'<rect x="-5" y="-5" width="10" height="10" rx="2" fill="#fff"/>'};
function rgSet(T0){return'<g class="dcknob" data-w="s" style="cursor:grab" transform="translate('+rgP(T0.s,RG.R).map(v=>v.toFixed(1)).join(' ')+')"><circle r="26" fill="transparent"/><circle r="17" fill="'+T0.col+'" stroke="#fff" stroke-width="2.5"/><g pointer-events="none">'+rgIc.s(T0.k)+'</g></g>'
 +'<g class="dcknob" data-w="e" style="cursor:grab" transform="translate('+rgP(T0.e%1440,RG.R).map(v=>v.toFixed(1)).join(' ')+')"><circle r="26" fill="transparent"/><circle r="17" fill="'+T0.col+'" stroke="#fff" stroke-width="2.5"/><g pointer-events="none">'+rgIc.e(T0.k)+'</g></g>'}
function ringSvg(){const st=stats(),T0=ringTarget();
  let s='<defs><linearGradient id="rgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+T0.col+'" stop-opacity=".78"/><stop offset="1" stop-color="'+T0.col+'"/></linearGradient></defs>';
  s+='<circle r="'+RG.R+'" fill="none" stroke="rgba(127,127,127,.12)" stroke-width="'+RG.W+'"/>';
  for(let m=0;m<1440;m+=5){const big=m%360===0,a=rgP(m,RG.R-RG.W/2-5),b=rgP(m,RG.R-RG.W/2-(m%60===0?10:7));s+='<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="currentColor" opacity="'+(m%60===0?.34:.16)+'" stroke-width="1"/>'}
  [0,6,12,18].forEach(h=>{const q=rgP(h*60,RG.R-RG.W/2-24);s+='<text x="'+q[0].toFixed(1)+'" y="'+(q[1]+4).toFixed(1)+'" font-size="12" text-anchor="middle" fill="currentColor" opacity=".55">'+h+'</text>'});
  const other=(a,b,col,attr,w,op)=>'<path '+attr+' d="'+rgArc(a,b)+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" opacity="'+op+'"/>';
  busyOn().forEach(b=>s+=other(b.s,b.e,'#94a3b8','',RG.W-12,.5));
  if(T0.k!=='sl')sleepIv().forEach(x=>s+=other(x[0],x[1],'#6366f1','data-a="dc_sel" data-id="sleep" style="cursor:pointer"',RG.W-8,.35));
  DC.items.forEach(i=>{if(T0.id!==i.id)s+=other(i.s,i.e,colOf(i),'data-a="dc_sel" data-id="'+E(i.id)+'" style="cursor:pointer"',RG.W-8,.55)});
  s+='<path id="rg-arc" d="'+rgArc(T0.s,T0.e)+'" fill="none" stroke="url(#rgg)" stroke-width="'+RG.W+'" stroke-linecap="round"/>';
  s+='<path id="rg-dot" d="'+rgArc(T0.s,T0.e)+'" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 7"/>';
  if(DC.date===todayISO()){const n=new Date(),m=n.getHours()*60+n.getMinutes(),a=rgP(m,RG.R+RG.W/2+3),b=rgP(m,RG.R+RG.W/2+10);s+='<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>'}
  DC.items.forEach(i=>{if(T0.id===i.id||i.e-i.s<20)return;const mid=(i.s+(i.e-i.s)/2)%1440,q=rgP(mid,RG.R);s+='<g transform="translate('+q[0].toFixed(1)+' '+q[1].toFixed(1)+')" pointer-events="none"><circle r="10" fill="'+colOf(i)+'" stroke="#fff" stroke-width="1.5"/><text y="4" font-size="11" text-anchor="middle">'+icOf(i)+'</text></g>'});
  s+=rgSet(T0);
  const ic=(k,y)=>'<g transform="translate(54 '+y+') scale(.95)" opacity=".55" fill="currentColor" stroke="currentColor">'+(k==='s'?(T0.k==='sl'?'<path d="M-8 5V-5M-8 1h16v4M8 5V-1a3 3 0 0 0-3-3H-1v5" fill="none" stroke-width="1.9" stroke-linecap="round"/>':'<path d="M-4 -6L7 0L-4 6Z" stroke="none"/>'):(T0.k==='sl'?'<circle r="6.3" fill="none" stroke-width="1.9"/><path d="M0 -3V0L2.6 1.6" fill="none" stroke-width="1.9" stroke-linecap="round"/>':'<rect x="-5" y="-5" width="10" height="10" rx="2" stroke="none"/>'))+'</g>';
  s+='<text id="rg-n" y="-44" text-anchor="middle" font-size="12" fill="currentColor" opacity=".55" dir="auto">'+E(T0.name)+'</text>'
   +'<text id="rg-t1" x="-6" y="-8" text-anchor="middle" font-size="32" font-weight="600" fill="currentColor">'+tf(T0.s)+'</text>'+ic('s',-18)
   +'<text id="rg-t2" x="-6" y="34" text-anchor="middle" font-size="32" font-weight="600" fill="currentColor">'+tf(T0.e>=1440?1440:T0.e)+'</text>'+ic('e',24);
  return'<svg id="dcringsvg" viewBox="-150 -150 300 300" role="img" aria-label="'+E(T('حلقه‌ی ۲۴ ساعته','24-hour ring'))+'">'+s+'</svg>'}
function ringLive(T0){const g=id=>document.getElementById(id);try{const a=rgArc(T0.s,T0.e);g('rg-arc').setAttribute('d',a);g('rg-dot').setAttribute('d',a);g('rg-t1').textContent=tf(T0.s);g('rg-t2').textContent=tf(T0.e>=1440?1440:T0.e);
  document.querySelectorAll('#dcringsvg .dcknob').forEach(k=>{const m=k.dataset.w==='s'?T0.s:T0.e%1440,q=rgP(m,RG.R);k.setAttribute('transform','translate('+q[0].toFixed(1)+' '+q[1].toFixed(1)+')')});
  let d=T0.e-T0.s;if(d<=0)d+=1440;const c=document.querySelector('.dcrcap b');if(c)c.textContent=(T0.k==='sl'?T('مدت خواب: ','Sleep: '):T('مدت: ','Length: '))+mmm(d)}catch(x){}}
function ringCap(){const T0=ringTarget();let d=T0.e-T0.s;if(d<=0)d+=1440;return'<div class="dcrcap"><b>'+(T0.k==='sl'?T('مدت خواب: ','Sleep: '):T('مدت: ','Length: '))+E(mmm(d))+'</b><span class="m">'+T('دسته‌ی گرد را بگیر و بکش؛ برای کار دیگر روی نوار رنگی‌اش بزن.','Hold a round knob and drag; tap another bar to switch.')+'</span></div>'}
function ringLegend(){const st=stats(),L=DC.items.slice().sort((a,b)=>a.s-b.s);
  let h='<div class="c dcrl"><div class="row"><b>'+T('آزاد مانده','Free left')+': <span dir="ltr">'+E(hrs(st.free))+'</span></b><span class="grow"></span><span class="m">'+T('چیده‌شده ','Planned ')+E(hrs(st.use))+'</span></div>'+(st.opt?'<div class="m">◌ '+T('اگر اختیاری‌ها حذف شوند: ','If optional ones are dropped: ')+'+'+E(hrs(st.opt))+'</div>':'');
  if(!L.length)h+='<p class="m">'+T('هنوز فعالیتی نچیده‌ای؛ از «صندوق» پایین یکی را بزن.','Nothing placed yet — tap one in the inbox below.')+'</p>';
  L.forEach(i=>{h+='<button class="dclg'+(DC.sel===i.id?' on':'')+'" data-a="dc_sel" data-id="'+E(i.id)+'"><span class="dcnd" style="background:'+colOf(i)+'">'+icOf(i)+'</span><span class="grow" dir="auto">'+E(nameOf(i))+'</span><span class="m" dir="ltr">'+tf(i.s)+'–'+tf(i.e)+'</span></button>'});
  return h+'</div>'}
function ring(){return'<div class="dcringw" id="dcringw">'+ringSvg()+'</div>'+ringCap()+ringLegend()}
/* کشیدن دسته‌های حلقه (بدون بازسازی SVG تا لمس قطع نشود) */
{let rd=null;const ang=(e)=>{const sv=document.getElementById('dcringsvg');if(!sv)return null;const r=sv.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let a=Math.atan2(e.clientX-cx,-(e.clientY-cy));if(a<0)a+=2*Math.PI;return Math.round(a/(2*Math.PI)*1440)%1440};
  document.addEventListener('pointerdown',e=>{const k=e.target.closest&&e.target.closest('.dcknob');if(!k||!k.closest('#dcringw'))return;const t=ringTarget();rd={w:k.dataset.w,t,last:-1,moved:false,hap:-1};try{k.setPointerCapture&&k.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()},{passive:false});
  document.addEventListener('pointermove',e=>{if(!rd)return;const m=ang(e);if(m==null||m===rd.last)return;rd.last=m;rd.moved=true;const t=rd.t,c=CF();
    if(t.k==='sl'){if(rd.w==='s')c.sl.s=tHM(m);else c.sl.e=tHM(m)}
    else{const it=selIt();if(!it)return;if(rd.w==='s')it.s=Math.max(0,Math.min(m,it.e-5));else{const v=m===0?1440:m;it.e=Math.max(it.s+5,v)}DC.dirty=true}
    const f5=Math.round(m/5);if(f5!==rd.hap){rd.hap=f5;try{navigator.vibrate&&navigator.vibrate(3)}catch(x){}}
    ringLive(ringTarget());e.preventDefault()},{passive:false});
  document.addEventListener('touchmove',e=>{if(rd)e.preventDefault()},{passive:false});
  const up=()=>{if(!rd)return;const r=rd;rd=null;if(!r.moved)return;if(r.t.k==='sl')save();else snap();DC.jd=1;setTimeout(()=>{DC.jd=0},200);render()};
  document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}
/* ---------- خط زمانی ---------- */
function blk(top,h,col,inner,attr,cls){return'<div class="dcb'+(cls?' '+cls:'')+'" style="top:'+top.toFixed(1)+'px;height:'+Math.max(14,h).toFixed(1)+'px;background:'+col+'" '+attr+'>'+inner+'</div>'}
function tlInner(){const bad=overlaps();let o='';
  for(let h=0;h<=24;h++){const y=h*PX;o+='<div class="dcl" style="top:'+y+'px"></div><div class="dch" style="top:'+(y-6)+'px">'+fa(String(h%24).padStart(2,'0'))+'</div>'}
  const st=stats();
  st.freeIv.forEach(f=>{if(f[1]-f[0]<20)return;o+=blk(f[0]*PX/60,(f[1]-f[0])*PX/60,'transparent','<span>＋ '+E(mmm(f[1]-f[0]))+' '+E(T('آزاد','free'))+'</span>','data-a="dc_addat" data-s="'+f[0]+'" data-e="'+f[1]+'"','dcfree')});
  sleepIv().forEach(x=>o+=blk(x[0]*PX/60,(x[1]-x[0])*PX/60,'#6366f1','<span>😴 '+T('خواب','Sleep')+'</span>','data-a="dc_sel" data-id="sleep" data-k="sleep"','dcsl'+(DC.sel==='sleep'?' dcsel':'')));
  busyOn().forEach(b=>o+=blk(b.s*PX/60,(b.e-b.s)*PX/60,'#94a3b8','<span>🔒 '+E(b.t)+'</span>','','dcbz'));
  DC.items.forEach(i=>{const sel=DC.sel===i.id;o+=blk(i.s*PX/60,(i.e-i.s)*PX/60,colOf(i),'<span dir="auto">'+E(nameOf(i))+'</span><small>'+tf(i.s)+'–'+tf(i.e)+'</small>'+(sel?'<i class="dcg dcg1" data-g="s"></i><i class="dcg dcg2" data-g="e"></i>':''),'data-a="dc_sel" data-id="'+E(i.id)+'" data-k="it"','dcit'+(sel?' dcsel':'')+(bad.has(i.id)?' dcbad':''))});
  if(DC.date===todayISO()){const n=new Date(),m=n.getHours()*60+n.getMinutes();o+='<div class="dcnow" style="top:'+(m*PX/60).toFixed(1)+'px"></div>'}
  return o}
function line(){return'<div class="dctl" id="dctl"><div class="dcin" style="height:'+(24*PX)+'px">'+tlInner()+'</div></div>'}
/* ---------- ویرایش بلوک انتخاب‌شده ---------- */
const tin=(k,m)=>'<input type="time" step="60" dir="ltr" class="dcti" data-dc="'+k+'" value="'+tHM(m)+'">';
function editor(){const id=DC.sel;if(!id)return'<p class="m dchint">'+T('روی یک بلوک بزن تا ساعتش را دقیقه‌ای تغییر بدهی. در «خط زمانی» بلوک انتخاب‌شده را با کشیدن جابه‌جا یا دراز و کوتاه کن.','Tap a block to set its exact minutes. In Timeline drag the selected block to move or resize it.')+'</p>';
  if(id==='sleep'){const c=CF(),s=tm(c.sl.s),e=tm(c.sl.e),d=((e-s)%1440+1440)%1440;
    return'<div class="c dced"><b>😴 '+T('خواب','Sleep')+' · '+E(mmm(d))+'</b><div class="row"><label class="m">'+T('از','From')+'</label>'+tin('sls',s)+'<label class="m">'+T('تا','To')+'</label>'+tin('sle',e)+'</div>'
     +'<div class="row">'+[-30,-5,-1,1,5,30].map(n=>'<button class="chip sm" data-a="dc_slm" data-n="'+n+'">'+(n>0?'+':'−')+fa(Math.abs(n))+'</button>').join('')+'<span class="m">'+T('جابه‌جایی خواب (دقیقه)','Shift sleep (min)')+'</span></div>'
     +'<div class="row"><span class="m">'+T('مدت خواب (ساعت بیدار شدن ثابت)','Sleep length (wake time fixed)')+'</span>'+[6,7,7.5,8,9].map(h=>'<button class="chip sm'+(d===h*60?' on':'')+'" data-a="dc_sld" data-h="'+h+'">'+fa(h)+'</button>').join('')+'</div>'
     +'<p class="m">'+T('این خواب برای همه‌ی روزها یکسان است و از وقت آزاد کم می‌شود.','This sleep applies to every day and is subtracted from free time.')+'</p></div>'}
  const it=DC.items.find(x=>x.id===id);if(!it)return'';
  return'<div class="c dced"><div class="row"><b class="grow" dir="auto">'+E(nameOf(it))+' · '+E(mmm(it.e-it.s))+'</b><button class="chip sm" data-a="dc_del" aria-label="'+E(T('حذف از پیش‌نویس','Remove'))+'">✕</button></div>'
   +'<div class="row"><label class="m">'+T('شروع','Start')+'</label>'+tin('s',it.s)+'<label class="m">'+T('پایان','End')+'</label>'+tin('e',it.e)+'</div>'
   +'<div class="row dcnud"><button class="chip sm on" data-a="dc_em">'+(DC.em==='du'?T('مدت','Length'):T('جابه‌جا','Move'))+'</button>'
   +[-15,-5,-1,1,5,15].map(n=>'<button class="chip sm dcn" data-a="'+(DC.em==='du'?'dc_du':'dc_mv')+'" data-n="'+n+'">'+(n>0?'+':'−')+fa(Math.abs(n))+'</button>').join('')+'</div>'
   +((it.e-it.s)>=BRK[0]+BRK[1]+30?'<div class="row"><button class="chip sm" data-a="dc_brk">☕ '+T('استراحت '+fa(BRK[1])+' دقیقه بعد از هر '+fa(BRK[0])+' دقیقه','Add a '+BRK[1]+'-min break after '+BRK[0]+' min')+'</button></div>':'')
   +'<div class="row"><span class="m">'+T('اولویت','Priority')+'</span>'+PRS.map(p=>'<button class="chip sm'+((it.pr||'')===p[0]?' on':'')+'" data-a="dc_pr" data-k="'+p[0]+'">'+p[1]+' '+T(p[2],p[3])+'</button>').join('')+'</div>'
   +'<div class="row"><span class="m">🚗 '+T('رفت‌وآمد/آماده‌شدن قبل از شروع','Commute / prep before')+'</span>'+[0,10,20,30,45].map(m=>'<button class="chip sm'+((+it.bf||0)===m?' on':'')+'" data-a="dc_bf" data-m="'+m+'">'+(m?fa(m):T('بدون','None'))+'</button>').join('')+'</div></div>'}
/* ---------- ثابت‌ها ---------- */
function fixedCard(){if(!DC.fx)return'';const L=busyAll(),c=CF();
  return'<div class="c dcfx"><b>🔒 '+T('چیزهای ثابت این روز','Fixed things of this day')+'</b>'+(L.length?L.map(b=>'<label class="row dcck"><input type="checkbox" data-dc="hid" data-id="'+E(b.id)+'" '+(c.hid[b.id]?'':'checked')+'><span class="grow" dir="auto">'+E(b.t)+'</span><span class="m">'+tf(b.s)+'–'+tf(b.e)+'</span></label>').join('')
   :'<p class="m">'+T('بلوکی برای این روز نیست. کلاس و رفت‌وآمد را در «برنامه ← بلوک‌های مشغول» می‌نویسی و اینجا خودکار می‌آید.','No fixed blocks today. Add class/commute in Plan → Busy blocks; they appear here.')+'</p>')
   +'<div class="row"><button class="chip sm" data-a="dc_sel" data-id="sleep" data-k="sleep">😴 '+T('ویرایش خواب','Edit sleep')+'</button><button class="chip sm" data-a="dc_busy">'+T('بلوک‌های مشغول ←','Busy blocks →')+'</button></div></div>'}
/* ---------- افزودن ---------- */
function addCard(){const A=DC.add;if(!A)return'<div class="row"><button class="p" data-a="dc_addo">＋ '+T('فعالیت یا هدف تازه','New activity / goal')+'</button></div>';
  const acts=db.acts.filter(a=>a.active&&!a.arch&&a.cat!=='sleep');
  return'<div class="dcbd" data-a="dc_addx"></div><div class="c dcadd dcsheet"><b>＋ '+T('چیدن فعالیت','Place an activity')+'</b>'
   +'<div class="row"><select id="dc-a" class="grow" style="min-width:0"><option value="">'+T('— انتخاب از فعالیت‌ها —','— pick an activity —')+'</option>'+acts.map(a=>'<option value="'+E(a.id)+'"'+(A.act===a.id?' selected':'')+'>'+E(a.name)+'</option>').join('')+'</select></div>'
   +'<div class="row"><input id="dc-n" dir="auto" maxlength="60" class="grow" placeholder="'+E(T('یا اسم فعالیت/هدف تازه…','or a new activity/goal name…'))+'" value="'+E(A.nm||'')+'"></div>'
   +'<div class="row"><label class="m">'+T('شروع','Start')+'</label>'+tin('as',A.s)+'<label class="m">'+T('مدت (دقیقه)','Minutes')+'</label><input id="dc-m" type="number" min="1" max="1440" dir="ltr" style="width:76px" value="'+A.m+'"></div>'
   +'<div class="row"><button class="p" data-a="dc_addok">'+T('بچین','Place')+'</button><button class="chip" data-a="dc_addx">'+T('بستن','Close')+'</button></div></div>'}
function trayCard(){if(!DC.tray.length)return'';
  return'<div class="c"><b>'+T('بدون ساعت در برنامه‌ی این روز','Planned without a time')+'</b><div class="row" style="flex-wrap:wrap">'+DC.tray.map(t=>'<button class="chip sm" data-a="dc_tray" data-id="'+E(t.id)+'" dir="auto">＋ '+E(nameOf(t))+' · '+E(mmm(t.min))+'</button>').join('')+'</div></div>'}
/* ---------- خلاصه و اعمال ---------- */
function summary(){const st=stats();
  let h='<div class="dcsum">';
  h+='<span class="dcp" style="background:#6366f1"></span>'+T('خواب','Sleep')+' <b>'+E(mmm(st.sleep))+'</b>';
  h+=' <span class="dcp" style="background:#94a3b8"></span>'+T('ثابت','Fixed')+' <b>'+E(mmm(st.busy))+'</b>';
  h+=' <span class="dcp" style="background:#10b981"></span>'+T('چیده‌شده','Planned')+' <b>'+E(mmm(st.use))+'</b>';
  h+=' <span class="dcp dcfr"></span>'+T('آزاد','Free')+' <b style="color:#059669">'+E(mmm(st.free))+'</b></div>';
  if(st.best&&st.best[1]-st.best[0]>=30)h+='<p class="m dcbest">'+T('بهترین بازه‌ی آزاد: ','Best free stretch: ')+'<b dir="ltr">'+tf(st.best[0])+'–'+tf(st.best[1])+'</b> ('+E(mmm(st.best[1]-st.best[0]))+')</p>';
  if(st.overlap.size)h+='<p class="m" style="color:#ef4444">⚠ '+T('بعضی بلوک‌ها با هم یا با خواب/ثابت‌ها هم‌پوشانی دارند (قرمز‌اند).','Some blocks overlap each other or sleep/fixed blocks (shown red).')+'</p>';
  return h}
function actions(){const n=DC.items.length+DC.removed.length;
  return'<div class="row dcact"><button class="p" data-a="dc_apply"'+(DC.dirty?'':' disabled')+'>✓ '+T('اعمال روی برنامه‌ی این روز','Apply to this day’s plan')+'</button><button class="chip" data-a="dc_reset"'+(DC.dirty?'':' disabled')+'>'+T('رها کردن پیش‌نویس','Discard draft')+'</button></div>'
  +'<p class="m">'+(DC.dirty?T('پیش‌نویس: هنوز در برنامه ذخیره نشده.','Draft — not saved to the plan yet.'):T('نمای پیش‌نویس؛ تا «اعمال» نزنی برنامه‌ات عوض نمی‌شود.','Draft view; your plan changes only when you press Apply.'))+'</p>'}
/* ---------- v222: اثر روز روی پروژه‌ها و هدف‌ها ---------- */
function pjList(){try{return(window.daniProjects&&daniProjects.list?daniProjects.list():[]).filter(p=>!p.arch&&(p.parts||[]).some(x=>actOf(x.a)))}catch(e){return[]}}
function pjPlanned(p,date){let s=0;DC.items.forEach(it=>{if(!it.actId)return;if((p.parts||[]).some(x=>x.a===it.actId&&(!(x.s&&x.s.length)||!it.subId||x.s.includes(it.subId))))s+=Math.max(0,it.e-it.s)});
  let lg=0;try{lg=window.daniPjX.mins(p,date,date)}catch(e){}return{pl:s,add:date>=todayISO()?Math.max(0,s-lg):0,lg}}
function pjNeed(p){const X=window.daniPjX;let n=0;try{const st=X.stats(p,'d');if(st.bud&&st.left>0)n=st.perDay}catch(e){}
  if(!n){n=+p.pd?+p.pd*60:0;if(!n)try{n=X.paceW(p)/(+p.dpw||7)}catch(e){}}return Math.round(n||0)}
function pjRows(){const X=window.daniPjX,t=todayISO();if(!X)return[];
  return pjList().map(p=>{const st=X.stats(p,'d'),w=X.stats(p,'w'),m=X.stats(p,'m'),pp=pjPlanned(p,DC.date),nd=pjNeed(p);
    const wd=w.done+pp.add,md=m.done+pp.add;let fin=null;
    if(st.bud&&st.left>0&&st.rem>0&&pp.pl>0){const days=Math.ceil(st.rem/pp.pl);fin={days,margin:st.left-days,date:addD(t,days-1)}}
    const lvl=nd<=0?'':pp.pl<=0?'bad':pp.pl<nd*.5?'low':pp.pl<nd*.95?'mid':'ok';
    return{p,st,w,m,wd,md,pl:pp.pl,nd,fin,lvl}}).filter(r=>r.nd>0||r.st.bud)}
function pjCard(){const rows=pjRows();if(!rows.length)return'';
  const neg=rows.filter(r=>r.lvl==='bad'||r.lvl==='low'),open=!!CF().pjo;
  const col={ok:'#10b981',mid:'#f59e0b',low:'#f97316',bad:'#ef4444','':'#94a3b8'};
  let h='<div class="c dcpj"><div class="row"><b style="flex:1">🎯 '+T('اثر این روز روی پروژه‌ها','This day’s effect on projects')+'</b>'
   +(neg.length?'<span class="m" style="color:#ef4444">'+T(fa(neg.length)+' مورد نادیده','neglected: '+neg.length)+'</span>':'<span class="m" style="color:#059669">✓</span>')
   +'<button class="chip sm" data-a="dc_pjo">'+(open?'▴':'▾')+'</button></div>';
  if(!open){h+='<p class="m">'+(neg.length?T('نادیده: ','Neglected: ')+neg.slice(0,3).map(r=>E(r.p.name)).join('، '):T('همه‌ی پروژه‌ها در این روز سهم دارند.','Every project gets a share this day.'))+'</p></div>';return h}
  rows.forEach(r=>{const c=col[r.lvl],pc=r.nd?Math.min(100,Math.round(r.pl/r.nd*100)):0;
    h+='<div class="dcpr"><div class="row"><b style="flex:1;min-width:0" dir="auto">'+E(r.p.name)+'</b><span class="m" style="color:'+c+'">'+E(mmm(r.pl))+(r.nd?' / '+E(mmm(r.nd)):'')+'</span></div>'
     +'<div class="bar thin"><i style="width:'+pc+'%;background:'+c+'"></i></div>';
    const bits=[];
    if(r.w.tgt>0)bits.push(T('هفته ','Week ')+E(mmm(r.wd))+'/'+E(mmm(r.w.tgt)));
    if(r.m.tgt>0)bits.push(T('ماه ','Month ')+E(mmm(r.md))+'/'+E(mmm(r.m.tgt)));
    if(r.st.bud)bits.push(T('کل ','Total ')+E(mmm(r.st.spent))+'/'+E(mmm(r.st.bud)));
    if(bits.length)h+='<div class="m">'+bits.join(' · ')+'</div>';
    if(r.fin)h+='<div class="m">'+T('اگر هر روز مثل این روز باشد: تمام شدن تا ','At this pace every day: done by ')+'<b>'+E(fmtDL?fmtDL(r.fin.date):r.fin.date)+'</b> — '+(r.fin.margin>=0?'<span style="color:#059669">'+T(fa(r.fin.margin)+' روز زودتر از موعد',r.fin.margin+' d before the deadline')+'</span>':'<span style="color:#ef4444">'+T(fa(-r.fin.margin)+' روز دیرتر از موعد',(-r.fin.margin)+' d after the deadline')+'</span>')+'</div>';
    else if(r.st.bud&&r.st.left>0&&r.st.rem>0&&!r.pl)h+='<div class="m" style="color:#ef4444">'+T('امروز چیزی برایش نچیده‌ای؛ موعد دارد ('+fa(r.st.left)+' روز مانده).','Nothing planned; it has a deadline ('+r.st.left+' d left).')+'</div>';
    if(r.lvl==='bad'||r.lvl==='low'||r.lvl==='mid'){const add=Math.max(15,Math.ceil((r.nd-r.pl)/5)*5);h+='<div class="row"><button class="chip sm" data-a="dc_pjadd" data-p="'+E(r.p.id)+'" data-m="'+add+'">＋ '+T('بچین ','Add ')+E(mmm(add))+'</button></div>'}
    h+='</div>'});
  h+='<p class="m">'+T('پروژه از روی فعالیتِ هر بخشش وصل است؛ هر چه اینجا بچینی و «اعمال» بزنی در برنامه‌ی روز و آهنگ پروژه دیده می‌شود. فقط مشاهده هم می‌شود.','A project is linked through each part’s activity; what you place here and Apply shows in the day plan and project pace. You can also just look.')+'</p></div>';
  return h}
H.dc_pjo=()=>{CF().pjo=CF().pjo?0:1;save();render()};
H.dc_pjadd=e=>{const p=pjList().find(x=>x.id===e.dataset.p);if(!p)return;const part=(p.parts||[]).find(x=>actOf(x.a));if(!part)return;const m=clampM(+e.dataset.m||60,5,600),f=slotFor(m);
  DC.add={act:part.a,nm:'',s:f==null?9*60:f,m};render();};
window.daniDayCanvasGo=function(d){try{load(d||todayISO());page='tools';db.set.tls=db.set.tls&&typeof db.set.tls==='object'?db.set.tls:{};db.set.tls.tab='dc';CF().pjo=1;render();window.scrollTo(0,0)}catch(e){console.error('dc go',e)}};
H.pj_dc=()=>window.daniDayCanvasGo(todayISO());
/* ---------- v223: ظاهر تازه (قهرمان «ساعت آزاد»، ردیف ثابت‌ها، رشته‌ی روز، صندوق، Undo) ---------- */
const ICO={learn:'📚',work:'💼',personal:'⭐',rest:'☕'};
const icOf=it=>{const a=it.actId&&actOf(it.actId);return a&&ICO[a.cat]||'🎯'};
const hrs=m=>{m=Math.max(0,Math.round(m));return fa(Math.floor(m/60))+':'+fa(String(m%60).padStart(2,'0'))};
function needInfo(){let need=0,rows=[];try{rows=pjRows()}catch(e){}rows.forEach(r=>{need+=Math.max(0,r.nd-r.pl)});return{need,rows}}
function hero(){const st=stats(),ni=needInfo(),sh=Math.max(0,ni.need-st.free),pc=v=>(v/1440*100).toFixed(2)+'%';
  let h='<div class="dchero"><div class="dchl">'+T('ظرفیت آزاد واقعی','Real free capacity')+'</div><div class="dchb"><b dir="ltr">'+hrs(st.free)+'</b><span>'+T('از ۲۴ ساعت','of 24 h')+'</span></div>'
   +'<div class="dcbar"><i style="width:'+pc(st.sleep)+';background:#818cf8"></i><i style="width:'+pc(st.busy)+';background:#cbd5e1"></i><i style="width:'+pc(st.use)+';background:#ffffff"></i><i style="flex:1;background:rgba(255,255,255,.28)"></i></div>'
   +'<div class="dcleg"><span>🌙 '+E(hrs(st.sleep))+'</span><span>🔒 '+E(hrs(st.busy))+'</span><span>✓ '+E(hrs(st.use))+'</span><span>◻ '+E(hrs(st.free))+'</span></div>';
  if(st.best&&st.best[1]-st.best[0]>=30)h+='<div class="dcbst">'+T('بهترین بازه: ','Best stretch: ')+'<b dir="ltr">'+tf(st.best[0])+'–'+tf(st.best[1])+'</b></div>';
  if(sh>0)h+='<div class="dcsh">⚠ '+T('برای پروژه‌ها '+hrs(sh)+' کمبود ظرفیت','Short by '+hrs(sh)+' for your projects')+'</div>';
  else if(st.overlap.size)h+='<div class="dcsh">⚠ '+T('بعضی بلوک‌ها هم‌پوشانی دارند','Some blocks overlap')+'</div>';
  return h+'</div>'}
function chipsRow(){const c=CF(),st=stats();
  let h='<div class="dcqk"><button class="dcq'+(DC.sel==='sleep'?' on':'')+'" data-a="dc_sel" data-id="sleep" data-k="sleep"><u>🌙</u><span>'+T('خواب','Sleep')+' '+E(hrs(st.sleep))+'</span></button>';
  busyAll().forEach(b=>{const off=c.hid[b.id];h+='<button class="dcq'+(off?' off':'')+'" data-a="dc_hid" data-id="'+E(b.id)+'" aria-pressed="'+(off?'false':'true')+'"><u>'+(/رفت|ایاب|ترافیک|commut|drive/i.test(b.t)?'🚗':/ناهار|غذا|lunch/i.test(b.t)?'🍽':/کار|job|work/i.test(b.t)?'💼':'🏫')+'</u><span dir="auto">'+E(b.t||T('ثابت','Fixed'))+'</span></button>'});
  return h+'<button class="dcq" data-a="dc_busy"><u class="dcpl">＋</u><span>'+T('ثابت','Fixed')+'</span></button></div>'}
function dateBar2(){const t=todayISO(),wd=[];for(let i=-1;i<6;i++)wd.push(addD(t,i));
  return'<div class="dcwk">'+wd.map(d=>{let n='';try{n=fmtDL(d).split(' ').slice(-2,-1)[0]||''}catch(e){}let dd='';try{dd=fa(String(new Date(d+'T00:00:00').getDate()))}catch(e){}
    let lab='';try{lab=(typeof zWD!=='undefined'?zWD[new Date(d+'T00:00:00').getDay()]:'')||''}catch(e){}
    return'<button class="dcwd'+(d===DC.date?' on':'')+(d===t?' td':'')+'" data-a="dc_day" data-d="'+d+'"><small>'+E(String(lab).slice(0,3))+'</small><b>'+dd+'</b></button>'}).join('')+'</div>'}
function viewBar2(){const v=CF().view,b=(k,l)=>'<button class="chip sm'+(v===k?' on':'')+'" data-a="dc_v" data-k="'+k+'">'+l+'</button>';
  return'<div class="row dcvb">'+b('strip','▤ '+T('رشته','List'))+b('line','▦ '+T('شبکه','Grid'))+b('ring','◔ '+T('دایره','Ring'))+b('week','▥ '+T('هفته','Week'))+b('scn','🎯 '+T('سناریو','What-if'))+ntChip()+(window.daniAdChip?window.daniAdChip():'')+fhChip()+'<span class="grow"></span>'+(DC.hist.length>1?'<button class="chip sm" data-a="dc_undo">↶ '+T('برگرد','Undo')+'</button>':'')+'</div>'}
function strip(){const st=stats(),bad=overlaps(),sel=DC.sel;
  const E2=[];busyOn().forEach(b=>E2.push({k:'b',s:b.s,e:b.e,t:b.t}));DC.items.forEach(i=>E2.push({k:'i',s:i.s,e:i.e,it:i}));st.freeIv.forEach(f=>{if(f[1]-f[0]>=15)E2.push({k:'g',s:f[0],e:f[1]})});
  E2.sort((a,b)=>a.s-b.s||(a.k==='g'?1:-1));
  const sug=needInfo().rows.filter(r=>r.nd>r.pl).sort((a,b)=>(a.pl/a.nd)-(b.pl/b.nd))[0];
  const PA=paData();let h=paSum(PA)+rebBar()+wpBar()+'<div class="dcstrip">';
  if(!E2.length)h+='<p class="m">'+T('امروز چیزی نچیده‌ای. روی «＋» بزن.','Nothing planned yet. Tap “＋”.')+'</p>';
  E2.forEach(x=>{
    if(x.k==='g'){const d=x.e-x.s;h+='<div class="dcgap"><span class="dctm" dir="ltr">'+tf(x.s)+'</span><div class="dcgb"><b>'+(fhOv(x.s,x.e)>=30?'⚡ ':'')+'⏳ '+E(hrs(d))+' '+T('آزاد','free')+'</b><div class="row">'
      +'<button class="dcch" data-a="dc_addat" data-s="'+x.s+'" data-e="'+x.e+'">＋ '+T('کار','Task')+'</button>'
      +(sug?'<button class="dcch" data-a="dc_gapsug" data-p="'+E(sug.p.id)+'" data-s="'+x.s+'" data-e="'+x.e+'">'+T('پیشنهاد: ','Suggest: ')+E(sug.p.name)+' '+E(mmm(Math.min(d,Math.max(15,sug.nd-sug.pl))))+'</button>':'')+'</div></div></div>';return}
    if(x.k==='b'){h+='<div class="dcnode"><span class="dctm" dir="ltr">'+tf(x.s)+'<br>'+tf(x.e)+'</span><span class="dcnd" style="background:#cbd5e1">🔒</span><div class="dctx"><b dir="auto">'+E(x.t)+'</b><span>'+T('ثابت · ','Fixed · ')+E(mmm(x.e-x.s))+'</span></div></div>';return}
    const it=x.it,on=sel===it.id,c=colOf(it);
    h+='<div class="dcnode'+(on?' on':'')+(bad.has(it.id)?' bad':'')+(it.pr==='op'?' dcop':'')+'" data-a="dc_sel" data-id="'+E(it.id)+'" data-k="it"><span class="dctm" dir="ltr"><b>'+tf(it.s)+'</b><br>'+tf(it.e)+'</span><span class="dcnd" style="background:'+c+'">'+icOf(it)+'</span><div class="dctx"><b dir="auto">'+prB(it)+E(nameOf(it))+'</b><span>'+E(mmm(it.e-it.s))+(it.bf?' · 🚗 '+E(mmm(it.bf)):'')+(it.actId?pjTag(it):'')+'</span>'+paBar(it,PA)+'</div></div>';
    if(on)h+=editor()});
  return h+'</div>'}
/* v242: برنامه در برابر واقعی — از db.entries همان روز (کرنومتر/ثبت دستی) */
function paData(){const en=((db.entries)||[]).filter(e=>e.date===DC.date&&e.actId&&actOf(e.actId)&&actOf(e.actId).cat!=='sleep');if(!en.length)return null;
 const act={};en.forEach(e=>{act[e.actId]=(act[e.actId]||0)+(+e.min||0)});const pl={};DC.items.forEach(i=>{if(i.actId)pl[i.actId]=(pl[i.actId]||0)+(i.e-i.s)});
 const share=it=>{if(!it.actId||!act[it.actId])return 0;return Math.round(act[it.actId]*(it.e-it.s)/(pl[it.actId]||1))};
 let P=0,A=0,U=0;Object.keys(pl).forEach(k=>{if(actOf(k)&&actOf(k).cat!=='sleep')P+=pl[k]});Object.keys(act).forEach(k=>{A+=act[k];if(!pl[k])U+=act[k]});
 return{share,P,A,U}}
function paBar(it,d){if(!d||!it.actId)return'';const m=d.share(it),t=it.e-it.s;if(!m)return'';const p=Math.min(100,Math.round(m*100/Math.max(1,t)));return'<div class="dcpa"><i style="width:'+p+'%;background:'+(m>t*1.1?'#f59e0b':'#16a34a')+'"></i></div><div class="m dcpat">'+T('واقعی ','Actual ')+E(mmm(m))+T(' از ',' of ')+E(mmm(t))+(m>t*1.1?' ⚠':m>=t*0.9?' ✔':'')+'</div>'}
function paSum(d){if(!d||!d.P&&!d.A)return'';return'<div class="c dcpas"><b>📊 '+T('برنامه در برابر واقعی','Plan vs actual')+'</b><div class="m">'+T('چیده‌شده: ','Planned: ')+E(mmm(d.P))+' · '+T('انجام‌شده: ','Done: ')+E(mmm(d.A))+(d.P?' ('+fa(Math.round(d.A*100/d.P))+'٪)':'')+(d.U?' · '+T('بدون برنامه: ','Unplanned: ')+E(mmm(d.U)):'')+'</div></div>'}
/* v243: بازچینی از الان — کارهای انعطاف‌پذیرِ دیرشده (و انجام‌نشده) به اولین جای خالی بعد از اکنون می‌روند؛ جا نشد ⇒ سینی (چیزی حذف نمی‌شود) */
function nowMin(){const d=new Date();return Math.ceil((d.getHours()*60+d.getMinutes())/5)*5}
function lateItems(){if(DC.date!==todayISO())return[];const n=nowMin(),P=(db.plans&&db.plans[DC.date])||[];
 return DC.items.filter(i=>i.s<n&&i.actId&&i.pr!=='fx'&&i.pr!=='cm'&&i.from!==2&&!/done|skip|carried/.test(((P.find(x=>x.id===i.id)||{}).status)||'')&&!((db.entries||[]).some(e=>e.date===DC.date&&e.actId===i.actId&&(+e.min||0)>=(i.e-i.s)*0.5))&&(actOf(i.actId)||{}).cat!=='sleep').sort((a,b)=>a.s-b.s)}
function rebalance(){const L=lateItems();if(!L.length)return{ok:0,no:0};const n=nowMin();let ok=0,no=0;
 const ids=new Set(L.map(i=>i.id));DC.items=DC.items.filter(i=>!ids.has(i.id));
 L.forEach(it=>{const d=it.e-it.s,bf=+it.bf||0;let put=false;for(const g of stats().freeIv){const st=Math.max(g[0],n)+bf;if(g[1]-st>=d){DC.items.push(Object.assign({},it,{s:st,e:st+d}));put=true;break}}
  if(put)ok++;else{DC.tray.push({id:it.id,actId:it.actId,min:d,from:it.from||1});no++}});
 return{ok,no}}
H.dc_reb=()=>{const L=lateItems();if(!L.length)return;const r=rebalance();dirty();toast(fa(r.ok)+' '+T('کار به بعد از اکنون رفت','moved after now')+(r.no?' · '+fa(r.no)+' '+T('جا نشد؛ در سینی ماند','did not fit; kept in tray'):'')+' — '+T('«اعمال» را بزن یا ↶','tap Apply or ↶'));render()};
function rebBar(){const L=lateItems();if(!L.length)return'';return'<div class="c dcreb"><button class="chip" data-a="dc_reb">🔄 '+T('بازچینی از الان','Rebalance from now')+' ('+fa(L.length)+')</button><span class="m"> '+T('کارهای عقب‌افتاده‌ی انعطاف‌پذیر به جای خالیِ بعدی می‌روند','Late flexible tasks move to the next free slot')+'</span></div>'}
/* v244: الگوی هفتگی — db.set.dc.wp[روزِ هفته]=[{a,s,e,pr,bf}]؛ دستی اعمال می‌شود پس روز استثنا همان روزی است که اعمال نکنی */
const WDN=[['یکشنبه','Sunday'],['دوشنبه','Monday'],['سه‌شنبه','Tuesday'],['چهارشنبه','Wednesday'],['پنج‌شنبه','Thursday'],['جمعه','Friday'],['شنبه','Saturday']];
const wdOf=()=>new Date(DC.date+'T12:00:00').getDay();
function wpGet(){const d=db.set.dc||(db.set.dc={});return d.wp||(d.wp={})}
H.dc_wps=()=>{const w=wdOf(),L=DC.items.filter(i=>i.actId&&(actOf(i.actId)||{}).cat!=='sleep').map(i=>({a:i.actId,s:i.s,e:i.e,pr:i.pr||'',bf:+i.bf||0}));if(!L.length){toast(T('اول کاری بچین','Plan something first'),1);return}wpGet()[w]=L;save();toast(T('الگوی ','Pattern for ')+T(WDN[w][0],WDN[w][1])+T(' ذخیره شد',' saved'));render()};
H.dc_wpa=()=>{const w=wdOf(),L=wpGet()[w];if(!L||!L.length)return;let n=0;L.forEach(x=>{if(!actOf(x.a))return;if(DC.items.some(i=>i.s<x.e&&i.e>x.s))return;DC.items.push({id:'c'+uid(),actId:x.a,s:x.s,e:x.e,from:0,pr:x.pr||'',bf:+x.bf||0});n++});if(!n){toast(T('چیزی اضافه نشد؛ جاها پر است','Nothing added; slots are taken'),1);return}dirty();toast(fa(n)+' '+T('کار از الگو آمد — «اعمال» را بزن','tasks from the pattern — tap Apply'));render()};
H.dc_wpd=()=>{const w=wdOf();if(wpGet()[w]){delete wpGet()[w];save();render()}};
function wpBar(){const w=wdOf(),p=wpGet()[w],nm=T(WDN[w][0],WDN[w][1]);
 return'<details class="c dcwp"><summary class="m">📌 '+T('الگوی هفتگی','Weekly pattern')+' · '+E(nm)+(p?' ('+fa(p.length)+')':'')+'</summary><div class="row">'
 +'<button class="chip" data-a="dc_wps">💾 '+T('ذخیره‌ی چینش این روز به‌عنوان الگوی ','Save this day as the pattern for ')+E(nm)+'</button>'
 +(p?'<button class="chip" data-a="dc_wpa">📥 '+T('اعمال الگو روی این روز','Apply pattern to this day')+'</button><button class="chip" data-a="dc_wpd">🗑</button>':'')
 +'</div><div class="m">'+T('الگو خودکار اعمال نمی‌شود؛ هر روز که اعمالش نکنی همان «روز استثنا» است.','The pattern is never auto-applied; a day you skip is an exception day.')+'</div></details>'}
const BRK=[90,10];
H.dc_brk=()=>{const it=selIt();if(!it)return;const cut=it.s+BRK[0];if(it.e-cut<BRK[1]+20)return;const n=Object.assign({},it,{id:'c'+uid(),s:cut+BRK[1],from:0,bf:0});it.e=cut;DC.items.push(n);dirty();render()};
const PRS=[['fx','🔒','ثابت','Fixed'],['cm','🤝','متعهد','Committed'],['','〰','انعطاف‌پذیر','Flexible'],['op','◌','اختیاری','Optional']];
function prB(it){const p=PRS.find(x=>x[0]===(it.pr||''));return p&&p[0]?p[1]+' ':''}
H.dc_pr=e=>{const it=selIt();if(!it)return;it.pr=e.dataset.k||'';dirty();render()};
H.dc_bf=e=>{const it=selIt();if(!it)return;it.bf=+e.dataset.m||0;dirty();render()};
function pjTag(it){try{const p=pjList().find(q=>(q.parts||[]).some(x=>x.a===it.actId));return p?' · <i class="dcpt">'+E(p.name)+'</i>':''}catch(e){return''}}
function freqActs(){const c={},g={};try{Object.keys(db.plans||{}).forEach(d=>(db.plans[d]||[]).forEach(x=>{if(!x||!x.actId||!actOf(x.actId)||actOf(x.actId).cat==='sleep')return;const m=+x.goal||(x.start&&x.end?dur(x.start,x.end):0);if(!m)return;c[x.actId]=(c[x.actId]||0)+1;(g[x.actId]=g[x.actId]||[]).push(m)}))}catch(e){}
  return Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,6).map(id=>{const L=g[id].sort((a,b)=>a-b);return{id,m:Math.max(5,Math.round(L[L.length>>1]/5)*5)}})}
H.dc_fq=e=>placeAct(e.dataset.a2,clampM(+e.dataset.m||30,5,600));
function inbox(){const ni=needInfo(),need=ni.rows.filter(r=>r.nd>r.pl),fq=freqActs();if(!need.length&&!DC.tray.length&&!fq.length)return'';
  let h='<div class="c dcinb"><b>'+T('صندوق فعالیت‌ها','Activity inbox')+'</b> <span class="m">'+fa(need.length+DC.tray.length)+'</span>';
  DC.tray.forEach(t=>{h+='<div class="dccd"><span class="dcnd" style="background:'+colOf(t)+'">'+icOf(t)+'</span><div class="grow"><b dir="auto">'+E(nameOf(t))+'</b><span class="m">'+T('در برنامه، بدون ساعت','In plan, no time')+'</span></div><button class="chip sm" data-a="dc_tray" data-id="'+E(t.id)+'">＋ '+E(mmm(t.min))+'</button></div>'});
  need.forEach(r=>{const m=Math.max(15,Math.ceil((r.nd-r.pl)/5)*5),part=(r.p.parts||[]).find(x=>actOf(x.a));if(!part)return;
    h+='<div class="dccd"><span class="dcnd" style="background:'+(actOf(part.a).color||'#10b981')+'">'+icOf({actId:part.a})+'</span><div class="grow"><b dir="auto">'+E(r.p.name)+'</b><span class="m">'+T('لازم امروز ','Needed today ')+E(mmm(r.nd))+' · '+T('چیده ','planned ')+E(mmm(r.pl))+'</span></div><button class="chip sm" data-a="dc_inb" data-p="'+E(r.p.id)+'" data-m="'+m+'">＋ '+E(mmm(m))+'</button></div>'});
  if(fq.length){h+='<div class="m dcfqh">'+T('پرتکرارها · با یک بار زدن حذف نمی‌شوند، هر چند بار خواستی بچین','Frequent · they stay, add as many times as you like')+'</div><div class="row" style="flex-wrap:wrap">'+fq.map(f=>'<button class="chip sm" data-a="dc_fq" data-a2="'+E(f.id)+'" data-m="'+f.m+'" dir="auto">'+icOf({actId:f.id})+' '+E(actOf(f.id).name)+' · '+E(mmm(f.m))+'</button>').join('')+'</div>'}
  return h+'</div>'}
function placeAct(actId,m,from,to){let s=null;const st=stats();const f=st.freeIv.find(x=>(to==null||x[0]<to)&&x[1]-Math.max(x[0],from==null?0:from)>=m);if(f)s=Math.max(f[0],from==null?0:from);
  if(s==null)return say(T('جای خالیِ این‌قدر بلند نیست؛ در شبکه دستی بگذار.','No free gap that long — place it by hand in Grid.'),1);
  const it={id:'c'+uid(),actId,nm:'',s,e:Math.min(1440,s+m),from:0};DC.items.push(it);DC.sel=it.id;dirty();render()}
H.dc_inb=e=>{const p=pjList().find(x=>x.id===e.dataset.p);if(!p)return;const part=(p.parts||[]).find(x=>actOf(x.a));if(part)placeAct(part.a,clampM(+e.dataset.m||60,5,600))};
H.dc_gapsug=e=>{const r=needInfo().rows.find(x=>x.p.id===e.dataset.p);if(!r)return;const part=(r.p.parts||[]).find(x=>actOf(x.a));if(!part)return;const gs=+e.dataset.s,ge=+e.dataset.e;placeAct(part.a,Math.min(ge-gs,Math.max(15,Math.ceil((r.nd-r.pl)/5)*5)),gs,ge)};
H.dc_hid=e=>{const c=CF(),id=e.dataset.id;if(c.hid[id])delete c.hid[id];else c.hid[id]=1;save();render()};
H.dc_day=e=>{if(DC.dirty&&!confirm(T('پیش‌نویس ذخیره‌نشده از بین می‌رود. ادامه؟','The unsaved draft will be lost. Continue?')))return;load(e.dataset.d);render()};
H.dc_undo=()=>{undo();render()};
/* ---------- v227: نمای هفته + اعلان با نام هدف ---------- */
function dayCap(d){if(d===DC.date){const st=stats();let un=0;DC.tray.forEach(t=>un+=t.min);return{free:Math.max(0,st.free-un),plan:st.use+un,fix:st.busy,sleep:st.sleep}}
  const c=CF(),sl=union(sleepIv());let bz=[];try{bz=((window.daniBusy?window.daniBusy(d):[])||[]).filter(b=>b&&b.s&&b.e&&!c.hid[b.id]&&tm(b.e)>tm(b.s)).map(b=>[tm(b.s),tm(b.e)])}catch(e){}
  const used=[];let un=0;((db.plans&&db.plans[d])||[]).forEach(x=>{if(!x||!x.actId||!actOf(x.actId))return;const g=+x.goal||(x.start&&x.end?dur(x.start,x.end):30);if(x.start&&/^\d\d:\d\d$/.test(x.start)){const a=tm(x.start);used.push([a,Math.min(1440,a+g)])}else un+=g});
  const fixed=union(bz),free=sumIv(subtract(subtract([[0,1440]],sl),union(fixed.concat(used))));
  return{free:Math.max(0,free-un),plan:sumIv(subtract(union(used),sl))+un,fix:sumIv(subtract(fixed,sl)),sleep:sumIv(sl)}}
function wnDays(){const c=CF().wn||7;if(c!=='dl')return +c||7;let m=0;try{pjList().forEach(p=>{const X=window.daniPjX;if(X&&p.due&&X.dDiff){const k=X.dDiff(todayISO(),p.due);if(k>0)m=m?Math.min(m,k):k}})}catch(e){}return Math.max(7,Math.min(120,m||30))}
function wnChips(){const c=CF().wn||7;return'<div class="row dcwnc">'+[[7,T('۷ روز','7 days')],[14,T('۱۴ روز','14 days')],[30,T('ماه','Month')],['dl',T('تا موعد','To deadline')]].map(x=>'<button class="chip sm'+(String(c)===String(x[0])?' on':'')+'" data-a="dc_wn" data-n="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'}
H.dc_wn=e=>{const v=e.dataset.n;CF().wn=v==='dl'?'dl':+v;save();render()};
function heatGrid(days,best){const mx=Math.max(...days.map(x=>x.free),1),off=(new Date(days[0].d+'T12:00:00').getDay()+1)%7;
  let g='<div class="dchg">'+['ش','ی','د','س','چ','پ','ج'].map(x=>'<b class="dchh">'+x+'</b>').join('')+'<span></span>'.repeat(off);
  days.forEach(x=>{let n='';try{n=(fmtDL(x.d).match(/[0-9۰-۹]+/)||[''])[0]}catch(e){}const a=Math.max(.08,Math.min(1,x.free/mx));
    g+='<button class="dchc" data-a="dc_wd" data-d="'+x.d+'" style="background:rgba(16,185,129,'+a.toFixed(2)+')" title="'+E(hrs(x.free))+'"><b>'+n+'</b><i>'+E(hrs(x.free))+'</i>'+(best.includes(x.d)?'<u>⭐</u>':'')+'</button>'});
  return g+'</div>'}
function weekView(){const N=wnDays(),t=todayISO(),days=[];for(let i=0;i<N;i++){const d=addD(t,i);days.push(Object.assign({d},dayCap(d)))}
  const best=days.slice().sort((a,b)=>b.free-a.free).slice(0,N>14?4:2).map(x=>x.d),mx=Math.max(...days.map(x=>x.free),1);
  let h='<div class="c dcwkv"><b>'+(N===7?T('ظرفیت ۷ روز آینده','Next 7 days capacity'):T('ظرفیت ','Capacity · ')+fa(N)+T(' روز آینده',' days'))+'</b><p class="m">'+T('هر ردیف یک روز است؛ نوار ۲۴ ساعتِ آن روز را نشان می‌دهد و عدد آخر = وقت آزادِ آن روز. روی روز بزن تا همان روز باز شود. ⭐ = دو روزِ خلوت‌تر، مناسب‌ترین برای کار سنگین.','Each row is a day: its 24-hour bar, last number = free time. Tap a day to open it. ⭐ = the two freest days, best for heavy work.')+'</p><div class="dcwleg"><span><i style="background:#a5b4fc"></i>'+T('خواب','Sleep')+'</span><span><i style="background:#cbd5e1"></i>'+T('ثابت','Fixed')+'</span><span><i style="background:#10b981"></i>'+T('چیده‌شده','Planned')+'</span><span><i style="background:rgba(16,185,129,.25)"></i>'+T('آزاد','Free')+'</span></div>';
  h+=wnChips();
  if(N>7)h+=heatGrid(days,best)+'<p class="m">'+T('هر خانه یک روز؛ سبزِ پررنگ‌تر = وقت آزاد بیشتر (عدد = ساعتِ آزاد). ⭐ = خلوت‌ترین روزها. لمس = باز شدن همان روز.','Each cell is a day; greener = more free time (number = free hours). ⭐ = freest days. Tap to open.')+'</p>';
  (N>7?[]:days).forEach(x=>{const pc=v=>(v/1440*100).toFixed(1)+'%';let lab='';try{lab=fmtDL(x.d).replace(/[\s،,]*[۰-۹0-9]{4}\s*$/,'')}catch(e){lab=x.d}
    h+='<button class="dcwr" data-a="dc_wd" data-d="'+x.d+'"><span class="dcwl" dir="auto">'+E(lab)+(best.includes(x.d)?' ⭐':'')+'</span><span class="dcwb"><i style="width:'+pc(x.sleep)+';background:#a5b4fc"></i><i style="width:'+pc(x.fix)+';background:#cbd5e1"></i><i style="width:'+pc(x.plan)+';background:#10b981"></i><i style="flex:1;background:rgba(16,185,129,'+(0.08+0.3*x.free/mx).toFixed(2)+')"></i></span><b class="dcwf" dir="ltr">'+hrs(x.free)+'</b></button>'});
  h+='</div>';
  let rows=[];try{rows=pjList()}catch(e){}const X=window.daniPjX;
  if(rows.length&&X){h+='<div class="c"><b>🎯 '+T('پروژه‌ها در این بازه','Projects in this range')+'</b>';
    rows.forEach(p=>{const nd=pjNeed(p);if(!nd)return;let pl=0;days.forEach(x=>((db.plans&&db.plans[x.d])||[]).forEach(q=>{if(q&&(p.parts||[]).some(z=>z.a===q.actId))pl+=+q.goal||(q.start&&q.end?dur(q.start,q.end):30)}));
      const need=nd*N,pc=Math.min(100,Math.round(pl/need*100)),col=pc>=95?'#10b981':pc>=50?'#f59e0b':'#ef4444';
      h+='<div class="dcpr"><div class="row"><b style="flex:1;min-width:0" dir="auto">'+E(p.name)+'</b><span class="m" style="color:'+col+'">'+E(mmm(pl))+' / '+E(mmm(need))+'</span></div><div class="bar thin"><i style="width:'+pc+'%;background:'+col+'"></i></div>'+(pc<50?'<div class="m" style="color:#ef4444">'+T('این هفته نادیده مانده؛ از «رشته» یا «شبکه» برایش وقت بچین.','Neglected this week — add time from List or Grid.')+'</div>':'')+'</div>'});
    h+='</div>'}
  return h}
H.dc_wd=e=>{if(DC.dirty&&!confirm(T('پیش‌نویس ذخیره‌نشده از بین می‌رود. ادامه؟','The unsaved draft will be lost. Continue?')))return;load(e.dataset.d);CF().view='strip';save();render()};
H.dc_nt=()=>{const c=CF();c.nt=c.nt||{on:1,lead:5};const L=[null,0,5,10];const cur=c.nt.on?c.nt.lead:null;const nx=L[(L.indexOf(cur)+1)%L.length];if(nx==null)c.nt.on=0;else{c.nt.on=1;c.nt.lead=nx}save();render();try{if(window.Notifier&&Notifier.reschedule)Notifier.reschedule()}catch(e){}};
const NTc=()=>{const c=CF();if(!c.nt||typeof c.nt!=='object')c.nt={on:1,lead:5};return c.nt};
function fhChip(){const f=FHS.find(x=>x[0]===(CF().fh||''))||FHS[0];return'<button class="chip sm'+(f[0]?' on':'')+'" data-a="dc_fh" title="'+E(T('ساعت اوج تمرکز: بازه‌های آزادِ آن زمان با ⚡ علامت می‌خورند','Peak focus hours: free stretches then are marked ⚡'))+'">⚡ '+(f[0]?T(f[2],f[3]):T('اوج تمرکز','Peak focus'))+'</button>'}
H.dc_fh=()=>{const c=CF(),i=FHS.findIndex(x=>x[0]===(c.fh||''));c.fh=FHS[(i+1)%FHS.length][0];save();render()};
function ntChip(){const n=NTc();return'<button class="chip sm'+(n.on?' on':'')+'" data-a="dc_nt" title="'+E(T('اعلان شروع هر کار با نام هدف','Start-of-task notification with goal name'))+'">🔔 '+(n.on?(n.lead?fa(n.lead)+T(' د قبل',' min before'):T('سروقت','on time')):T('خاموش','off'))+'</button>'}
(window.daniExtraPlan=window.daniExtraPlan||[]).push(now=>{const out=[];try{const n=NTc();if(!n.on)return out;const t0=todayISO();
  [t0,addD(t0,1)].forEach(d=>{((db.plans&&db.plans[d])||[]).forEach(x=>{if(!x||!x.actId||!x.start||!/^\d\d:\d\d$/.test(x.start)||/done|skip|carried/.test(x.status||''))return;const a=actOf(x.actId);if(!a)return;
    const[y,m,dd]=d.split('-').map(Number),[H0,M0]=x.start.split(':').map(Number),at=new Date(y,m-1,dd,H0,M0).getTime()-n.lead*60000;if(at<now+2000||(typeof inQuiet==='function'&&inQuiet(at)))return;
    const g=+x.goal||(x.end?dur(x.start,x.end):30);let pj='',need='';try{const p=pjList().find(q=>(q.parts||[]).some(z=>z.a===x.actId));if(p){pj=' · '+p.name;const nd=pjNeed(p),dn=window.daniPjX.mins(p,d,d);if(nd>0)need=' — '+T('امروز '+mm(dn)+' از '+mm(nd),mm(dn)+' of '+mm(nd)+' today')}}catch(e){}
    const body=(n.lead?T('تا '+fa(n.lead)+' دقیقه‌ی دیگر شروع می‌شود · ','Starts in '+n.lead+' min · '):'')+mm(g)+pj+need;
    let h=5381;const ks=d+x.id;for(let i=0;i<ks.length;i++)h=((h<<5)+h+ks.charCodeAt(i))|0;
    out.push({id:100+Math.abs(h)%2000000000,at,title:'DANI ⏳ '+a.name,body,ch:'dani-remind-v2',key:'dcp-'+d+'-'+x.id})})})}catch(e){}return out.slice(0,30)});
/* ---------- v228: سناریو «اگر هر روز این‌قدر بگذارم…» تا موعد پروژه ---------- */
const WD=[6,0,1,2,3,4,5],WDL=()=>[T('ش','Sa'),T('ی','Su'),T('د','Mo'),T('س','Tu'),T('چ','We'),T('پ','Th'),T('ج','Fr')];
const dowOf=d=>{try{return new Date(d+'T00:00:00').getDay()}catch(e){return 0}};
function scnCfg(){const c=CF();if(!c.sc||typeof c.sc!=='object')c.sc={};return c.sc}
function scnSim(p,w){const X=window.daniPjX;if(!X)return null;const st=X.stats(p,'d');if(!st.bud)return{st,none:true};const t=todayISO();let cum=0,days=0;
  for(let i=0;i<730;i++){const d=addD(t,i);cum+=+w[dowOf(d)]||0;days=i+1;if(cum>=st.rem)break}
  const ok=cum>=st.rem;return{st,ok,days,fin:ok?addD(t,days-1):null,margin:ok?st.left-days:null,total:w.reduce((a,b)=>a+(+b||0),0)}}
function scnView(){const X=window.daniPjX,L=pjList().filter(p=>{try{return X.stats(p,'d').bud>0}catch(e){return false}});
  if(!L.length)return'<div class="c"><b>🎯 '+T('سناریو','What-if')+'</b><p class="m">'+T('پروژه‌ای با موعد و ساعتِ کل نداری؛ در «پروژه‌ها» ساعت کل و موعد را بگذار تا اینجا حساب کنم.','No project with a deadline and total hours. Add them in Projects.')+'</p></div>';
  const sc=scnCfg();let p=L.find(x=>x.id===sc.p)||L[0];if(sc.p!==p.id){sc.p=p.id;sc.w=null}
  if(!Array.isArray(sc.w)||sc.w.length!==7){const nd=pjNeed(p)||60;sc.w=[0,0,0,0,0,0,0].map(()=>nd)}
  const r=scnSim(p,sc.w),st=r.st,lab=WDL(),avgFree=(()=>{let a=0;for(let i=0;i<7;i++)a+=dayCap(addD(todayISO(),i)).free;return Math.round(a/7)})();
  let h='<div class="c dcscn"><b>🎯 '+T('اگر این‌طور وقت بگذارم…','If I put in…')+'</b>';
  h+='<div class="row" style="flex-wrap:wrap;margin:6px 0">'+L.map(q=>'<button class="chip sm'+(q.id===p.id?' on':'')+'" data-a="dc_scp" data-p="'+E(q.id)+'" dir="auto">'+E(q.name)+'</button>').join('')+'</div>';
  h+='<div class="dcsd">'+WD.map((g,i)=>'<div class="dcsc"><small>'+lab[i]+'</small><button class="chip sm" data-a="dc_sw" data-i="'+g+'" data-n="15" aria-label="+15">＋</button><b dir="ltr">'+E(mmm(sc.w[g]))+'</b><button class="chip sm" data-a="dc_sw" data-i="'+g+'" data-n="-15" aria-label="-15">−</button></div>').join('')+'</div>';
  h+='<div class="row" style="flex-wrap:wrap;margin:6px 0"><span class="m">'+T('همه‌ی روزها:','All days:')+'</span>'+[30,60,120,180].map(m=>'<button class="chip sm" data-a="dc_sall" data-m="'+m+'">'+E(mmm(m))+'</button>').join('')+'<button class="chip sm" data-a="dc_sall" data-m="need">'+T('لازم','Needed')+'</button></div>';
  const need=st.left>0?Math.ceil(st.rem/st.left/5)*5:0;
  if(r.none)h+='<p class="m">'+T('برای این پروژه ساعت کل تعیین نشده.','No total hours set for this project.')+'</p>';
  else{const good=r.ok&&r.margin>=0;
    h+='<div class="dcsres" style="border-color:'+(good?'#10b981':'#ef4444')+'"><div class="m">'+T('با این برنامه تمام می‌شود','At this plan it finishes')+'</div><b style="font-size:22px;color:'+(good?'#059669':'#ef4444')+'">'+(r.ok?E(fmtDL(r.fin)):T('تا ۲ سال هم تمام نمی‌شود','Not within 2 years'))+'</b>'
     +(r.ok?'<div style="color:'+(good?'#059669':'#ef4444')+'">'+(r.margin>=0?T(fa(r.margin)+' روز زودتر از موعد',r.margin+' days before the deadline'):T(fa(-r.margin)+' روز دیرتر از موعد',(-r.margin)+' days after the deadline'))+'</div>':'')
     +'<div class="m">'+T('مانده: ','Left: ')+E(mmm(st.rem))+' · '+T('تا موعد ','Until deadline ')+fa(st.left)+T(' روز',' d')+' · '+T('هفته‌ای ','Per week ')+E(mmm(r.total))+'</div>'
     +'<div class="m">'+T('برای رسیدن به موعد لازم: روزی ','To hit the deadline: ')+'<b>'+E(mmm(need))+'</b>'+(avgFree&&need>avgFree?' <span style="color:#ef4444">⚠ '+T('بیشتر از میانگین وقت آزادت ('+mmm(avgFree)+')','more than your average free time ('+mmm(avgFree)+')')+'</span>':'')+'</div></div>'}
  return h+'</div>'}
H.dc_scp=e=>{const c=scnCfg();c.p=e.dataset.p;c.w=null;save();render()};
H.dc_sw=e=>{const c=scnCfg(),i=+e.dataset.i,n=+e.dataset.n;if(!Array.isArray(c.w))return;c.w[i]=Math.max(0,Math.min(720,(+c.w[i]||0)+n));save();render()};
H.dc_sall=e=>{const c=scnCfg();let m=e.dataset.m;if(m==='need'){const p=pjList().find(x=>x.id===c.p);m=p?(pjNeed(p)||60):60}c.w=[0,0,0,0,0,0,0].map(()=>+m);save();render()};
function html(){if(!DC.date)load(todayISO());const v=CF().view;if(v==='week')return'<div class="dcwrap2">'+viewBar2()+weekView()+'</div>';if(v==='scn')return'<div class="dcwrap2">'+viewBar2()+scnView()+'</div>';
  return'<div class="dcwrap2">'+dateBar2()+hero()+chipsRow()+viewBar2()+(v==='strip'?(DC.sel==='sleep'?editor():'')+strip():v==='line'?line()+editor():ring()+(DC.sel&&DC.sel!=='sleep'?editor():''))+'</div>'+inbox()+pjCard()+addCard()+actions()}
/* ---------- رویدادها ---------- */
const dirty=()=>{DC.dirty=true;snap()};
H.dc_d=e=>{const n=e.dataset.n,t=todayISO();let d=DC.date;if(n==='tm')d=addD(t,1);else if(n==='0')d=t;else d=addD(DC.date,+n);
  if(DC.dirty&&!confirm(T('پیش‌نویس ذخیره‌نشده از بین می‌رود. ادامه؟','The unsaved draft will be lost. Continue?')))return;load(d);render()};
H.dc_v=e=>{const k=e.dataset.k;CF().view=k==='line'||k==='ring'||k==='week'||k==='scn'?k:'strip';save();render()};
H.dc_fx=()=>{DC.fx=!DC.fx;render()};
H.dc_busy=()=>{try{if(window.daniP2Go)window.daniP2Go('busy',DC.date);else{page='plan'}}catch(e){}render()};
H.dc_sel=e=>{if(DC.jd)return;const id=e.dataset.id;DC.sel=DC.sel===id?'':id;render();if(CF().view==='line'&&DC.sel)keepScroll()};
H.dc_del=()=>{const i=DC.items.findIndex(x=>x.id===DC.sel);if(i<0)return;const it=DC.items[i];DC.items.splice(i,1);if(it.from)DC.removed.push(it.id);DC.sel='';dirty();render()};
function selIt(){return DC.items.find(x=>x.id===DC.sel)}
H.dc_em=()=>{DC.em=DC.em==='du'?'mv':'du';render()};
H.dc_mv=e=>{const it=selIt();if(!it)return;const n=+e.dataset.n,d=it.e-it.s;let s=clampM(it.s+n,0,1440-d);it.s=s;it.e=s+d;dirty();render()};
H.dc_du=e=>{const it=selIt();if(!it)return;it.e=clampM(it.e+(+e.dataset.n),it.s+1,1440);dirty();render()};
H.dc_sld=e=>{const c=CF(),h=+e.dataset.h;c.sl.s=tHM(((tm(c.sl.e)-h*60)%1440+1440)%1440);save();render()};
H.dc_slm=e=>{const c=CF(),n=+e.dataset.n;c.sl.s=tHM(((tm(c.sl.s)+n)%1440+1440)%1440);c.sl.e=tHM(((tm(c.sl.e)+n)%1440+1440)%1440);save();render()};
H.dc_addo=()=>{const f=slotFor(60);DC.add={act:'',nm:'',s:f==null?9*60:f,m:60};render()};
H.dc_addx=()=>{DC.add=null;render()};
H.dc_addat=e=>{if(DC.jd)return;{const gs=+e.dataset.s,ge=+e.dataset.e,el=document.getElementById('dctl');if(el&&DC.ly!=null&&e.closest&&e.closest('#dctl')){const r=el.getBoundingClientRect();let m=Math.round(((DC.ly-r.top+el.scrollTop)/PX*60)/GAP)*GAP;m=Math.max(gs,Math.min(ge-15,m));e.dataset.s=m;}}DC.add={act:'',nm:'',s:+e.dataset.s,m:Math.min(60,+e.dataset.e-+e.dataset.s)};render();};
H.dc_addok=()=>{const A=DC.add;if(!A)return;const a=(document.getElementById('dc-a')||{}).value||'',nm=((document.getElementById('dc-n')||{}).value||'').trim().slice(0,60),m=clampM(+((document.getElementById('dc-m')||{}).value)||0,1,1440),si=document.querySelector('[data-dc="as"]'),s=si&&si.value?tm(si.value):A.s;
  if(!a&&!nm)return say(T('یک فعالیت انتخاب کن یا اسم تازه بنویس','Pick an activity or type a new name'),1);
  const e2=Math.min(1440,s+m);if(e2<=s)return say(T('ساعت شروع زیادی دیر است','Start is too late'),1);
  const it={id:'c'+uid(),actId:a,nm:a?'':nm,s,e:e2,from:0};DC.items.push(it);DC.sel=it.id;DC.add=null;dirty();render()};
H.dc_tray=e=>{const i=DC.tray.findIndex(x=>x.id===e.dataset.id);if(i<0)return;const t=DC.tray[i],s=slotFor(t.min);if(s==null)return say(T('جای خالیِ این‌قدر بلند نیست؛ در خط زمانی دستی بگذار.','No free gap that long — place it by hand.'),1);
  DC.tray.splice(i,1);DC.items.push({id:t.id,actId:t.actId,s,e:Math.min(1440,s+t.min),from:1});DC.sel=t.id;dirty();render()};
H.dc_reset=()=>{load(DC.date);render()};
H.dc_apply=()=>{if(!DC.dirty)return;if(!db.plans)db.plans={};const L=db.plans[DC.date]=db.plans[DC.date]||[];let add=0,upd=0,del=0;
  DC.removed.forEach(id=>{const i=L.findIndex(x=>x.id===id);if(i>=0){L.splice(i,1);del++}});
  DC.items.forEach(it=>{let aid=it.actId;if(!aid){const nm=String(it.nm||'').trim().slice(0,80);if(!nm)return;
      const ex=db.acts.find(a=>a.name===nm&&a.active&&!a.arch);if(ex)aid=ex.id;else{const ck=typeof catOf==='function'?catOf(nm):'personal';const a={id:uid(),name:nm,cat:ck,tags:[],color:(CATS[ck]||CATS.personal)[1],prio:'',goalDay:0,goalWeek:0,subs:[],desc:'',active:true,days:[]};db.acts.push(a);aid=a.id}it.actId=aid;it.nm=''}
    const x=L.find(y=>y.id===it.id);if(x){x.start=tHM(it.s);x.end=tHM(it.e);x.goal=it.e-it.s;x.pr=it.pr||'';x.bf=+it.bf||0;upd++}
    else{L.push({id:it.id.startsWith('c')?uid():it.id,actId:aid,subId:'',start:tHM(it.s),end:tHM(it.e),goal:it.e-it.s,status:'todo',reason:'canvas',pr:it.pr||'',bf:+it.bf||0});add++}});
  save();load(DC.date);say(T('✓ روی برنامه‌ی این روز اعمال شد ('+fa(add)+' تازه، '+fa(upd)+' ویرایش'+(del?('، '+fa(del)+' حذف'):'')+')','✓ Applied to this day’s plan ('+add+' new, '+upd+' edited'+(del?(', '+del+' removed'):'')+')'));render()};
/* ویرایش دقیقه‌ای با ورودی ساعت و تیک ثابت‌ها */
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.dc===undefined)return;const k=t.dataset.dc;
  if(k==='hid'){const c=CF();if(t.checked)delete c.hid[t.dataset.id];else c.hid[t.dataset.id]=1;save();render();return}
  if(k==='as')return;const v=t.value;if(!/^\d\d:\d\d$/.test(v))return;const m=tm(v);
  if(k==='sls'||k==='sle'){const c=CF();c.sl[k==='sls'?'s':'e']=v;save();render();return}
  const it=selIt();if(!it)return;
  if(k==='s'){const d=it.e-it.s;it.s=clampM(m,0,1439);it.e=Math.min(1440,Math.max(it.s+1,it.s+d))}
  else if(k==='e'){it.e=m<=it.s?(m===0?1440:it.e):m}
  dirty();render()});
/* ---------- کشیدن روی خط زمانی (فقط بلوک انتخاب‌شده) ---------- */
function keepScroll(){const el=document.getElementById('dctl');if(!el)return;if(DC._sc!=null)el.scrollTop=DC._sc}
function firstScroll(){const el=document.getElementById('dctl');if(!el||el._set)return;el._set=1;const it=selIt();let m=it?it.s-60:tm(CF().sl.e)-30;if(DC.date===todayISO()&&!it){const n=new Date();m=Math.max(tm(CF().sl.e)-30,n.getHours()*60+n.getMinutes()-90)}el.scrollTop=Math.max(0,m*PX/60);
  el.addEventListener('scroll',()=>{DC._sc=el.scrollTop},{passive:true})}
document.addEventListener('pointerup',e=>{DC.ly=e.clientY});
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.dcsel');if(!g||!g.closest('#dctl'))return;
  const which=e.target.dataset&&e.target.dataset.g||'m';const sleep=g.classList.contains('dcsl');
  const it=sleep?null:selIt();if(!sleep&&!it)return;
  const c=CF();DC.drag={x0:e.clientY,which,moved:false,s0:sleep?tm(c.sl.s):it.s,e0:sleep?tm(c.sl.e):it.e,sleep,id:DC.sel};try{e.target.setPointerCapture&&e.target.setPointerCapture(e.pointerId)}catch(x){}
  e.preventDefault()},{passive:false});
document.addEventListener('pointermove',e=>{const D=DC.drag;if(!D)return;const dm=Math.round(((e.clientY-D.x0)/PX*60)/GAP)*GAP;if(Math.abs(e.clientY-D.x0)>4)D.moved=true;if(!D.moved)return;
  const el=document.getElementById('dctl');
  if(D.sleep){const c=CF();c.sl.s=tHM(((D.s0+dm)%1440+1440)%1440);c.sl.e=tHM(((D.e0+dm)%1440+1440)%1440)}
  else{const it=selIt();if(!it)return;
    if(D.which==='m'){const d=D.e0-D.s0;it.s=clampM(D.s0+dm,0,1440-d);it.e=it.s+d}
    else if(D.which==='s'){it.s=clampM(D.s0+dm,0,D.e0-5)}
    else{it.e=clampM(D.e0+dm,D.s0+5,1440)}
    DC.dirty=true}
  const inner=el&&el.firstChild;if(inner)inner.innerHTML=tlInner();e.preventDefault()},{passive:false});
function endDrag(){const D=DC.drag;if(!D)return;DC.drag=null;if(D.moved){if(!D.sleep)snap();DC.jd=1;setTimeout(()=>{DC.jd=0},120);if(D.sleep)save();setTimeout(()=>render(),0)}}
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);

/* ---------- v224: لمس طولانی روی بازه‌ی آزاد + کشیدن = ساختن کار تازه با ساعت دقیق (نمای شبکه) ---------- */
{let lp=null;const minAt=(y)=>{const el=document.getElementById('dctl');if(!el)return 0;const r=el.getBoundingClientRect();return Math.round(((y-r.top+el.scrollTop)/PX*60)/GAP)*GAP};
  const prev=()=>{const inner=document.querySelector('#dctl .dcin');if(!inner||!DC.cr)return;let b=document.getElementById('dccr');if(!b){b=document.createElement('div');b.id='dccr';b.className='dcb dccr';inner.appendChild(b)}
    const C=DC.cr;b.style.top=(C.s*PX/60)+'px';b.style.height=Math.max(10,(C.e-C.s)*PX/60)+'px';b.innerHTML='<span>'+E(tf(C.s))+'–'+E(tf(C.e))+'</span><small>'+E(mmm(C.e-C.s))+'</small>'};
  document.addEventListener('pointerdown',e=>{const f=e.target.closest&&e.target.closest('.dcfree');if(!f||!f.closest('#dctl'))return;
    const gs=+f.dataset.s,ge=+f.dataset.e;lp={x:e.clientX,y:e.clientY,gs,ge,t:setTimeout(()=>{if(!lp)return;const m=Math.max(gs,Math.min(ge-5,minAt(lp.y)));DC.cr={s:m,e:Math.min(ge,m+30),gs,ge,y0:lp.y,m0:m};lp.on=1;try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}prev()},380)}});
  document.addEventListener('pointermove',e=>{if(!lp)return;if(!lp.on){if(Math.abs(e.clientX-lp.x)>8||Math.abs(e.clientY-lp.y)>8){clearTimeout(lp.t);lp=null}return}
    const C=DC.cr;if(!C)return;const m=Math.max(C.gs,Math.min(C.ge,minAt(e.clientY)));if(m>=C.m0+5){C.s=C.m0;C.e=m}else if(m<=C.m0-5){C.s=m;C.e=C.m0}else{C.s=C.m0;C.e=Math.min(C.ge,C.m0+30)}prev();e.preventDefault()},{passive:false});
  document.addEventListener('touchmove',e=>{if(lp&&lp.on)e.preventDefault()},{passive:false});
  const end=()=>{if(!lp)return;clearTimeout(lp.t);const on=lp.on;lp=null;if(!on)return;const C=DC.cr;DC.cr=null;const b=document.getElementById('dccr');if(b)b.remove();
    DC.jd=1;setTimeout(()=>{DC.jd=0},200);if(!C)return;DC.add={act:'',nm:'',s:C.s,m:Math.max(5,C.e-C.s)};render();};
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)}
/* ---------- ظاهر ---------- */
try{const st=document.createElement('style');st.textContent='.dcwrap .row{margin:6px 0;align-items:center}.dcdate .chip{min-width:34px}.dctl{height:430px;overflow-y:auto;overscroll-behavior:contain;margin-top:8px;border-radius:12px;background:rgba(127,127,127,.07);-webkit-overflow-scrolling:touch}.dcin{position:relative;margin:0 40px 0 6px}.dcl{position:absolute;right:0;left:0;border-top:1px dashed rgba(127,127,127,.25)}.dch{position:absolute;right:-38px;width:34px;font-size:10px;opacity:.55;text-align:left;direction:ltr}.dcb{position:absolute;right:4px;left:4px;border-radius:10px;padding:3px 9px;font-size:12px;color:#fff;box-sizing:border-box;overflow:hidden;display:flex;justify-content:space-between;align-items:flex-start;gap:6px;cursor:pointer}.dcb small{opacity:.85;font-size:10.5px;direction:ltr;white-space:nowrap}.dcbz{opacity:.75;pointer-events:none}.dcfree{border:1.5px dashed rgba(127,127,127,.45);color:inherit;opacity:.75;align-items:center;justify-content:center;background:transparent!important}.dcsel{outline:3px solid #111;outline-offset:1px;touch-action:none;z-index:3}.dcbad{box-shadow:inset 0 0 0 2px #ef4444}.dcg{position:absolute;left:50%;width:34px;height:6px;margin-left:-17px;background:rgba(255,255,255,.85);border-radius:9px;touch-action:none}.dcg1{top:2px}.dcg2{bottom:2px}.dcnow{position:absolute;right:-6px;left:-6px;border-top:2px solid #ef4444;z-index:4;pointer-events:none}.dcsum{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:12.5px;margin-top:8px}.dcp{display:inline-block;width:10px;height:10px;border-radius:3px;margin-inline-end:3px}.dcfr{border:1px dashed #94a3b8;background:rgba(127,127,127,.15)}.dced .dcti{width:92px}.dcnud{gap:4px;flex-wrap:nowrap}.dcnud .chip{padding:4px 2px;min-width:0;flex:1 1 0;text-align:center;font-size:12.5px;white-space:nowrap}.dcnud .chip.on{flex:1.5 1 0}.dcdate{flex-wrap:nowrap;gap:5px}.dcdate .chip{padding:4px 9px}.dcn{font-variant-numeric:tabular-nums}.dcck{cursor:pointer}.dcact button[disabled]{opacity:.45}.dchint{margin:8px 2px}.dcpr{padding:6px 0;border-top:1px solid rgba(127,127,127,.18)}.dcpr .row{margin:3px 0}.dcpj .bar{height:6px}';document.head.appendChild(st)}catch(e){}
try{const s3=document.createElement('style');s3.textContent='.dcpa{height:5px;background:rgba(127,127,127,.2);border-radius:3px;margin-top:4px}.dcpa i{display:block;height:5px;border-radius:3px}.dcpat{font-size:11px}.dcpas{margin:0 0 8px}.dcnode.dcop .dcnd{opacity:.65;outline:2px dashed rgba(127,127,127,.7);outline-offset:1px}.dcnode.dcop .dctx{opacity:.8}.dchg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:8px 0}.dchh{text-align:center;font-size:11px;opacity:.7}.dchc{position:relative;border:0;border-radius:10px;padding:6px 0;min-height:46px;color:inherit;font:inherit;cursor:pointer}.dchc b{display:block;font-size:13px}.dchc i{display:block;font-style:normal;font-size:9px;opacity:.8}.dchc u{position:absolute;top:0;inset-inline-end:2px;font-size:9px;text-decoration:none}.dcwnc{margin:6px 0;flex-wrap:wrap}.dcrl .dclg{display:flex;align-items:center;gap:8px;width:100%;background:none;border:0;border-bottom:1px solid rgba(127,127,127,.15);padding:8px 2px;font:inherit;color:inherit;text-align:start}.dcrl .dclg.on{background:rgba(99,102,241,.1);border-radius:10px}.dcfqh{margin:10px 0 4px}.dcwleg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;margin:6px 0}.dcwleg i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-inline-end:4px;vertical-align:-2px}';document.head.appendChild(s3)}catch(e){}
try{const s2=document.createElement('style');s2.textContent='.dcsd{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:8px 0}.dcsc{display:flex;flex-direction:column;align-items:center;gap:3px}.dcsc small{opacity:.7;font-size:11px}.dcsc b{font-size:11.5px;min-height:16px}.dcsc .chip{padding:3px 0;width:100%;text-align:center}.dcsres{border:2px solid;border-radius:18px;padding:10px 12px;display:flex;flex-direction:column;gap:3px}.dcwr{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;color:inherit;font:inherit;padding:7px 0;border-top:1px solid rgba(127,127,127,.14);cursor:pointer}.dcwl{width:96px;text-align:start;font-size:12.5px}.dcwb{flex:1;display:flex;height:14px;border-radius:7px;overflow:hidden;background:rgba(127,127,127,.1)}.dcwb i{display:block;min-width:0}.dcwf{width:46px;text-align:end;font-size:13px;color:#059669}.dcbd{position:fixed;inset:0;background:rgba(0,0,0,.38);z-index:880}.dcsheet{position:fixed!important;left:0;right:0;bottom:0;margin:0!important;z-index:890;max-height:75vh;overflow:auto;border-radius:24px 24px 0 0!important;box-shadow:0 -10px 34px rgba(0,0,0,.35);padding:16px 16px calc(18px + env(safe-area-inset-bottom))!important;background:var(--card,#fff)}.dcringw svg{width:100%;max-width:340px;display:block;margin:0 auto;touch-action:none;user-select:none;-webkit-user-select:none}.dcrcap{text-align:center;display:flex;flex-direction:column;gap:3px;color:#2563eb}.dcrcap b{font-size:15px}.dccr{background:#6366f1;opacity:.85;z-index:6;pointer-events:none;box-shadow:0 0 0 2px #fff}.dcfree{touch-action:pan-y;user-select:none;-webkit-user-select:none}.dcwrap2{display:flex;flex-direction:column;gap:10px}.dcwk{display:flex;gap:6px;overflow-x:auto;padding:2px 0;scrollbar-width:none}.dcwd{flex:1 0 44px;border:0;border-radius:16px;padding:6px 2px;background:rgba(127,127,127,.12);color:inherit;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px}.dcwd small{font-size:10.5px;opacity:.65}.dcwd b{font-size:15px}.dcwd.td small{color:#f97362;opacity:1}.dcwd.on{background:#f97362;color:#fff}.dcwd.on small{color:#fff}.dchero{border-radius:24px;padding:14px 16px;color:#fff;background:linear-gradient(135deg,#0f766e,#10b981)}.dchl{font-size:12px;opacity:.9}.dchb{display:flex;align-items:baseline;gap:8px}.dchb b{font-size:42px;letter-spacing:-1px;line-height:1.1}.dchb span{font-size:12px;opacity:.85}.dcbar{display:flex;height:12px;border-radius:7px;overflow:hidden;gap:2px;margin:8px 0 5px;background:rgba(255,255,255,.12)}.dcbar i{display:block;min-width:0}.dcleg{display:flex;gap:12px;font-size:11.5px;opacity:.95}.dcbst{font-size:12.5px;margin-top:6px}.dcsh{margin-top:6px;background:rgba(0,0,0,.22);border-radius:12px;padding:5px 10px;font-size:12.5px}.dcqk{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 0}.dcq{flex:0 0 auto;width:64px;border:0;background:none;color:inherit;font:inherit;text-align:center;cursor:pointer;padding:0}.dcq u{display:flex;margin:0 auto 3px;width:46px;height:46px;border-radius:50%;align-items:center;justify-content:center;font-size:20px;text-decoration:none;background:rgba(127,127,127,.16)}.dcq.on u{outline:3px solid #6366f1}.dcq.off u{opacity:.4}.dcq.off span{text-decoration:line-through}.dcq span{font-size:10.5px;display:block;opacity:.8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dcpl{background:rgba(249,115,98,.18)!important;color:#f97362}.dcvb{margin:0}.dcstrip{position:relative;padding-inline-start:0}.dcstrip:before{content:"";position:absolute;inset-inline-start:86px;top:12px;bottom:12px;width:3px;border-radius:2px;background:rgba(127,127,127,.22)}.dcnode,.dcgap{display:flex;align-items:center;gap:10px;margin:0 0 8px;position:relative;cursor:pointer}.dctm{width:54px;font-size:11px;opacity:.7;text-align:end;line-height:1.4;flex:none}.dctm b{opacity:1;font-size:12px}.dcnd{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:21px;flex:none;position:relative;z-index:1;color:#fff}.dctx{flex:1;min-width:0}.dctx b{display:block;font-size:14.5px}.dctx span{font-size:12px;opacity:.7}.dcpt{font-style:normal;background:rgba(16,185,129,.16);color:#059669;border-radius:8px;padding:1px 7px;margin-inline-start:4px;font-size:11px}.dcnode.on .dcnd{outline:3px solid #16181f;outline-offset:1px}.dcnode.bad .dctx b{color:#ef4444}.dcgb{flex:1;margin-inline-start:0;border:1.5px dashed #34d399;border-radius:14px;background:rgba(52,211,153,.08);padding:6px 10px;color:#0d7a55;font-size:12.5px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:46px}.dcgb b{font-weight:700}.dcgb .row{margin:0!important;gap:6px;flex-wrap:wrap;margin-inline-start:auto!important}.dcgap .dctm{opacity:.5}.dcgap .dcgb{margin-inline-start:56px}.dcch{border:0;border-radius:12px;padding:5px 10px;background:#fff;color:#0d7a55;font:inherit;font-size:12px;box-shadow:0 1px 4px rgba(0,0,0,.12);cursor:pointer}.dcinb .dccd{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid rgba(127,127,127,.15)}.dcinb .dcnd{width:40px;height:40px;font-size:19px}.dcinb .dccd b{display:block;font-size:14px}.dcstrip .dced{margin:0 0 10px;position:relative;z-index:2;background:var(--card,#fff)}.dcstrip .dcnud .chip.on{flex:2 1 0}';document.head.appendChild(s2)}catch(e){}
window.daniDayCanvas={html,load:d=>{load(d);},firstScroll,state:()=>DC,stats,sleepStart:()=>{const iv=sleepIv();return iv.length?iv[iv.length-1][0]:null}};
/* بعد از هر رندر: مکان اولیه‌ی اسکرول خط زمانی */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const el=document.getElementById('dctl');if(el){if(DC._sc!=null&&!el._set){el._set=1;el.scrollTop=DC._sc;el.addEventListener('scroll',()=>{DC._sc=el.scrollTop},{passive:true})}else firstScroll()}}catch(e){}return r}}
})();
