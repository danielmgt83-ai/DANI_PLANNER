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
  if(!o.hid||typeof o.hid!=='object')o.hid={};if(o.view!=='line')o.view='ring';return o};
const PX=44;                         /* پیکسل در ساعت (خط زمانی) */
const DC={date:'',items:[],removed:[],tray:[],sel:'',add:null,fx:false,dirty:false,drag:null};
const GAP=5;                         /* چسبیدن هنگام کشیدن (دقیقه) */
const clampM=(m,a,b)=>Math.max(a,Math.min(b,m));
const tf=m=>{m=((Math.round(m)%1440)+1440)%1440;return fa(String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'))};
const tHM=m=>{m=clampM(Math.round(m),0,1440);if(m>=1440)m=1439;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const actOf=id=>{try{return act(id)}catch(e){return null}};
const COL=['#10b981','#3b82f6','#8b5cf6','#f59e0b','#ec4899','#14b8a6','#ef4444','#84cc16'];
const colOf=it=>{const a=it.actId&&actOf(it.actId);if(a&&a.color)return a.color;let h=0;String(it.nm||it.id).split('').forEach(c=>h=(h*31+c.charCodeAt(0))%997);return COL[h%COL.length]};
const nameOf=it=>{const a=it.actId&&actOf(it.actId);return a?a.name:(it.nm||'—')};
const isDay=d=>/^\d{4}-\d\d-\d\d$/.test(d||'');
/* ---------- بارگیری پیش‌نویس از برنامه‌ی روز ---------- */
function load(date){DC.date=isDay(date)?date:todayISO();DC.items=[];DC.removed=[];DC.tray=[];DC.sel='';DC.add=null;DC.dirty=false;
  ((db.plans&&db.plans[DC.date])||[]).forEach(x=>{if(!x||!x.actId||!actOf(x.actId))return;const g=+x.goal||(x.start&&x.end?dur(x.start,x.end):30);
    if(x.start&&/^\d\d:\d\d$/.test(x.start)){const s=tm(x.start);let e=x.end&&/^\d\d:\d\d$/.test(x.end)?tm(x.end):s+g;if(e<=s)e=Math.min(1440,s+g);e=Math.min(1440,e);DC.items.push({id:x.id,actId:x.actId,s,e,from:1})}
    else DC.tray.push({id:x.id,actId:x.actId,min:g,from:1})})}
/* ---------- بازه‌ها ---------- */
const sleepIv=()=>{const c=CF(),s=tm(c.sl.s),e=tm(c.sl.e);return s===e?[]:(s<e?[[s,e]]:[[0,e],[s,1440]])};
const busyAll=()=>{let L=[];try{L=(window.daniBusy?window.daniBusy(DC.date):[])||[]}catch(e){}return L.filter(b=>b&&b.s&&b.e&&tm(b.e)>tm(b.s)).map(b=>({id:b.id,t:b.t||'',s:tm(b.s),e:tm(b.e)}))};
const busyOn=()=>busyAll().filter(b=>!CF().hid[b.id]);
function union(iv){const a=iv.filter(x=>x[1]>x[0]).sort((p,q)=>p[0]-q[0]),o=[];a.forEach(x=>{const l=o[o.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else o.push([x[0],x[1]])});return o}
const sumIv=iv=>iv.reduce((n,x)=>n+x[1]-x[0],0);
function subtract(base,cut){const out=[];base.forEach(b=>{let cur=b[0];union(cut).forEach(c=>{if(c[1]<=cur||c[0]>=b[1])return;if(c[0]>cur)out.push([cur,c[0]]);cur=Math.max(cur,c[1])});if(cur<b[1])out.push([cur,b[1]])});return out}
function stats(){const sl=union(sleepIv()),awake=subtract([[0,1440]],sl);
  const busy=union(busyOn().map(b=>[b.s,b.e])),use=union(DC.items.map(i=>[i.s,i.e])),taken=union(busy.concat(use));
  const free=subtract(awake,taken);const best=free.slice().sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0]||null;
  return{sleep:sumIv(sl),busy:sumIv(subtract(busy,sl)),use:sumIv(subtract(use,sl)),free:sumIv(free),freeIv:free,best,awake:sumIv(awake),overlap:overlaps()}}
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
function ring(){const R=108,W=32,C=(m)=>{const a=m/1440*2*Math.PI;return[R*Math.sin(a),-R*Math.cos(a)]};
  const arc=(a,b,col,attr,sw)=>{if(b-a<=0)return'';if(b-a>=1439)b=a+1438.9;const p=C(a),q=C(b),l=(b-a>720)?1:0;return'<path '+attr+' d="M'+p[0].toFixed(2)+' '+p[1].toFixed(2)+' A'+R+' '+R+' 0 '+l+' 1 '+q[0].toFixed(2)+' '+q[1].toFixed(2)+'" fill="none" stroke="'+col+'" stroke-width="'+(sw||W)+'"/>'};
  const st=stats();let s='<circle r="'+R+'" fill="none" stroke="rgba(127,127,127,.13)" stroke-width="'+W+'"/>';
  sleepIv().forEach(x=>s+=arc(x[0],x[1],'#6366f1','data-a="dc_sel" data-id="sleep"'));
  busyOn().forEach(b=>s+=arc(b.s,b.e,'#94a3b8','',W-8));
  DC.items.forEach(i=>s+=arc(i.s,i.e,colOf(i),'data-a="dc_sel" data-id="'+E(i.id)+'"',DC.sel===i.id?W+6:W));
  for(let h=0;h<24;h+=3){const p=[ (R+30)*Math.sin(h/24*2*Math.PI),-(R+30)*Math.cos(h/24*2*Math.PI)];s+='<text x="'+p[0].toFixed(1)+'" y="'+(p[1]+4).toFixed(1)+'" font-size="10" text-anchor="middle" fill="currentColor" opacity=".55">'+fa(h)+'</text>'}
  if(DC.date===todayISO()){const n=new Date(),m=n.getHours()*60+n.getMinutes(),p=C(m);s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="8" fill="#fff" stroke="#111" stroke-width="3"/>'}
  s+='<text y="2" text-anchor="middle" font-size="34" font-weight="800" fill="currentColor">'+tf(st.free)+'</text><text y="22" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">'+E(T('ساعت آزاد','free hours'))+'</text>';
  return'<div style="display:flex;justify-content:center"><svg viewBox="-150 -150 300 300" width="290" height="290" role="img" aria-label="'+E(T('حلقه‌ی ۲۴ ساعته','24-hour ring'))+'">'+s+'</svg></div>'}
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
     +'<div class="row">'+[-30,-5,-1,1,5,30].map(n=>'<button class="chip sm" data-a="dc_slm" data-n="'+n+'">'+(n>0?'+':'−')+fa(Math.abs(n))+'</button>').join('')+'<span class="m">'+T('جابه‌جایی خواب (دقیقه)','Shift sleep (min)')+'</span></div></div>'}
  const it=DC.items.find(x=>x.id===id);if(!it)return'';
  return'<div class="c dced"><div class="row"><b class="grow" dir="auto">'+E(nameOf(it))+' · '+E(mmm(it.e-it.s))+'</b><button class="chip sm" data-a="dc_del" aria-label="'+E(T('حذف از پیش‌نویس','Remove'))+'">✕</button></div>'
   +'<div class="row"><label class="m">'+T('شروع','Start')+'</label>'+tin('s',it.s)+'<label class="m">'+T('پایان','End')+'</label>'+tin('e',it.e)+'</div>'
   +'<div class="row dcnud"><button class="chip sm on" data-a="dc_em">'+(DC.em==='du'?T('مدت','Length'):T('جابه‌جا','Move'))+'</button>'
   +[-15,-5,-1,1,5,15].map(n=>'<button class="chip sm dcn" data-a="'+(DC.em==='du'?'dc_du':'dc_mv')+'" data-n="'+n+'">'+(n>0?'+':'−')+fa(Math.abs(n))+'</button>').join('')+'</div></div>'}
/* ---------- ثابت‌ها ---------- */
function fixedCard(){if(!DC.fx)return'';const L=busyAll(),c=CF();
  return'<div class="c dcfx"><b>🔒 '+T('چیزهای ثابت این روز','Fixed things of this day')+'</b>'+(L.length?L.map(b=>'<label class="row dcck"><input type="checkbox" data-dc="hid" data-id="'+E(b.id)+'" '+(c.hid[b.id]?'':'checked')+'><span class="grow" dir="auto">'+E(b.t)+'</span><span class="m">'+tf(b.s)+'–'+tf(b.e)+'</span></label>').join('')
   :'<p class="m">'+T('بلوکی برای این روز نیست. کلاس و رفت‌وآمد را در «برنامه ← بلوک‌های مشغول» می‌نویسی و اینجا خودکار می‌آید.','No fixed blocks today. Add class/commute in Plan → Busy blocks; they appear here.')+'</p>')
   +'<div class="row"><button class="chip sm" data-a="dc_sel" data-id="sleep" data-k="sleep">😴 '+T('ویرایش خواب','Edit sleep')+'</button><button class="chip sm" data-a="dc_busy">'+T('بلوک‌های مشغول ←','Busy blocks →')+'</button></div></div>'}
/* ---------- افزودن ---------- */
function addCard(){const A=DC.add;if(!A)return'<div class="row"><button class="p" data-a="dc_addo">＋ '+T('فعالیت یا هدف تازه','New activity / goal')+'</button></div>';
  const acts=db.acts.filter(a=>a.active&&!a.arch&&a.cat!=='sleep');
  return'<div class="c dcadd"><b>＋ '+T('چیدن فعالیت','Place an activity')+'</b>'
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
  DC.add={act:part.a,nm:'',s:f==null?9*60:f,m};render();try{const c=document.querySelector('.dcadd');c&&c.scrollIntoView({block:'nearest'})}catch(x){}};
window.daniDayCanvasGo=function(d){try{load(d||todayISO());page='tools';db.set.tls=db.set.tls&&typeof db.set.tls==='object'?db.set.tls:{};db.set.tls.tab='dc';CF().pjo=1;render();window.scrollTo(0,0)}catch(e){console.error('dc go',e)}};
H.pj_dc=()=>window.daniDayCanvasGo(todayISO());
function html(){if(!DC.date)load(todayISO());
  return'<div class="c dcwrap">'+head()+dateBar()+viewBar()+(CF().view==='ring'?ring():line())+summary()+'</div>'+pjCard()+fixedCard()+editor()+trayCard()+addCard()+actions()}
/* ---------- رویدادها ---------- */
const dirty=()=>{DC.dirty=true};
H.dc_d=e=>{const n=e.dataset.n,t=todayISO();let d=DC.date;if(n==='tm')d=addD(t,1);else if(n==='0')d=t;else d=addD(DC.date,+n);
  if(DC.dirty&&!confirm(T('پیش‌نویس ذخیره‌نشده از بین می‌رود. ادامه؟','The unsaved draft will be lost. Continue?')))return;load(d);render()};
H.dc_v=e=>{CF().view=e.dataset.k==='line'?'line':'ring';save();render()};
H.dc_fx=()=>{DC.fx=!DC.fx;render()};
H.dc_busy=()=>{try{if(window.daniP2Go)window.daniP2Go('busy',DC.date);else{page='plan'}}catch(e){}render()};
H.dc_sel=e=>{if(DC.jd)return;const id=e.dataset.id;DC.sel=DC.sel===id?'':id;render();if(CF().view==='line'&&DC.sel)keepScroll()};
H.dc_del=()=>{const i=DC.items.findIndex(x=>x.id===DC.sel);if(i<0)return;const it=DC.items[i];DC.items.splice(i,1);if(it.from)DC.removed.push(it.id);DC.sel='';dirty();render()};
function selIt(){return DC.items.find(x=>x.id===DC.sel)}
H.dc_em=()=>{DC.em=DC.em==='du'?'mv':'du';render()};
H.dc_mv=e=>{const it=selIt();if(!it)return;const n=+e.dataset.n,d=it.e-it.s;let s=clampM(it.s+n,0,1440-d);it.s=s;it.e=s+d;dirty();render()};
H.dc_du=e=>{const it=selIt();if(!it)return;it.e=clampM(it.e+(+e.dataset.n),it.s+1,1440);dirty();render()};
H.dc_slm=e=>{const c=CF(),n=+e.dataset.n;c.sl.s=tHM(((tm(c.sl.s)+n)%1440+1440)%1440);c.sl.e=tHM(((tm(c.sl.e)+n)%1440+1440)%1440);save();render()};
H.dc_addo=()=>{const f=slotFor(60);DC.add={act:'',nm:'',s:f==null?9*60:f,m:60};render()};
H.dc_addx=()=>{DC.add=null;render()};
H.dc_addat=e=>{DC.add={act:'',nm:'',s:+e.dataset.s,m:Math.min(60,+e.dataset.e-+e.dataset.s)};render();try{const c=document.querySelector('.dcadd');c&&c.scrollIntoView({block:'nearest'})}catch(x){}};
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
    const x=L.find(y=>y.id===it.id);if(x){x.start=tHM(it.s);x.end=tHM(it.e);x.goal=it.e-it.s;upd++}
    else{L.push({id:it.id.startsWith('c')?uid():it.id,actId:aid,subId:'',start:tHM(it.s),end:tHM(it.e),goal:it.e-it.s,status:'todo',reason:'canvas'});add++}});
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
function endDrag(){const D=DC.drag;if(!D)return;DC.drag=null;if(D.moved){DC.jd=1;setTimeout(()=>{DC.jd=0},120);if(D.sleep)save();setTimeout(()=>render(),0)}}
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);
/* ---------- ظاهر ---------- */
try{const st=document.createElement('style');st.textContent='.dcwrap .row{margin:6px 0;align-items:center}.dcdate .chip{min-width:34px}.dctl{height:430px;overflow-y:auto;overscroll-behavior:contain;margin-top:8px;border-radius:12px;background:rgba(127,127,127,.07);-webkit-overflow-scrolling:touch}.dcin{position:relative;margin:0 40px 0 6px}.dcl{position:absolute;right:0;left:0;border-top:1px dashed rgba(127,127,127,.25)}.dch{position:absolute;right:-38px;width:34px;font-size:10px;opacity:.55;text-align:left;direction:ltr}.dcb{position:absolute;right:4px;left:4px;border-radius:10px;padding:3px 9px;font-size:12px;color:#fff;box-sizing:border-box;overflow:hidden;display:flex;justify-content:space-between;align-items:flex-start;gap:6px;cursor:pointer}.dcb small{opacity:.85;font-size:10.5px;direction:ltr;white-space:nowrap}.dcbz{opacity:.75;pointer-events:none}.dcfree{border:1.5px dashed rgba(127,127,127,.45);color:inherit;opacity:.75;align-items:center;justify-content:center;background:transparent!important}.dcsel{outline:3px solid #111;outline-offset:1px;touch-action:none;z-index:3}.dcbad{box-shadow:inset 0 0 0 2px #ef4444}.dcg{position:absolute;left:50%;width:34px;height:6px;margin-left:-17px;background:rgba(255,255,255,.85);border-radius:9px;touch-action:none}.dcg1{top:2px}.dcg2{bottom:2px}.dcnow{position:absolute;right:-6px;left:-6px;border-top:2px solid #ef4444;z-index:4;pointer-events:none}.dcsum{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:12.5px;margin-top:8px}.dcp{display:inline-block;width:10px;height:10px;border-radius:3px;margin-inline-end:3px}.dcfr{border:1px dashed #94a3b8;background:rgba(127,127,127,.15)}.dced .dcti{width:92px}.dcnud{gap:4px;flex-wrap:nowrap}.dcnud .chip{padding:4px 2px;min-width:0;flex:1 1 0;text-align:center;font-size:12.5px;white-space:nowrap}.dcnud .chip.on{flex:1.5 1 0}.dcdate{flex-wrap:nowrap;gap:5px}.dcdate .chip{padding:4px 9px}.dcn{font-variant-numeric:tabular-nums}.dcck{cursor:pointer}.dcact button[disabled]{opacity:.45}.dchint{margin:8px 2px}.dcpr{padding:6px 0;border-top:1px solid rgba(127,127,127,.18)}.dcpr .row{margin:3px 0}.dcpj .bar{height:6px}';document.head.appendChild(st)}catch(e){}
window.daniDayCanvas={html,load:d=>{load(d);},firstScroll,state:()=>DC,stats};
/* بعد از هر رندر: مکان اولیه‌ی اسکرول خط زمانی */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const el=document.getElementById('dctl');if(el){if(DC._sc!=null&&!el._set){el._set=1;el.scrollTop=DC._sc;el.addEventListener('scroll',()=>{DC._sc=el.scrollTop},{passive:true})}else firstScroll()}}catch(e){}return r}}
})();
