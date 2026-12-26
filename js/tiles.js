/* v273 — کاشی‌های هم‌کار: کارت‌های یک صفحه پشت کاشی جمع می‌شوند؛ لمس کاشی ← همان گروه تمام‌صفحه. هیچ کارتی حذف نمی‌شود. */
(function(){
const T=(a,b)=>typeof window.daniT==='function'?window.daniT(a,b):a;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEF={day:[
 {id:'al',ic:'⏱',fa:'ثبت فعالیت',en:'Activity Log',m:['Activity Log','ثبت فعالیت'],sf:'کرنومتر · تایمر · ثبت دستی',se:'Stopwatch · timer · manual'},
 {id:'wk',ic:'📈',fa:'هفته',en:'Week',m:['Weekly plan','برنامه.ی هفتگی','My week','هفته.ی من','Compare','مقایسه'],sf:'برنامه‌ی هفتگی و مقایسه',se:'Weekly plan & compare'},
 {id:'su',ic:'🚀',fa:'راه‌اندازی',en:'Set-up',m:['Set-up','راه‌اندازی'],sf:'تنظیم اولیه',se:'First set-up'}
]};
const PP=()=>DEF[page]?page:'day';
DEF.plan2=[
 {id:'tm',ic:'🌅',fa:'فردا',en:'Tomorrow',m:['Tomorrow','برنامه.ی فردا'],sf:'برنامه‌ی فردا',se:"Tomorrow's plan"},
 {id:'rp',ic:'🔁',fa:'تکرارشونده',en:'Repeating',m:['Repeating','تکرارشونده'],sf:'کارهای تکراری',se:'Repeating tasks'},
 {id:'tp',ic:'📋',fa:'قالب‌ها',en:'Templates',m:['templates','قالب'],sf:'قالب روز و هفته',se:'Day & week templates'}];
DEF.res=[
 {id:'uw',ic:'⏱',fa:'مفید یا تلف‌شده',en:'Useful vs wasted',m:['Useful vs wasted','وقت مفید'],sf:'وقت مفید و اتلاف',se:'Useful & wasted time'},
 {id:'rg',ic:'📊',fa:'گزارش',en:'Report',m:['Report Range','محدوده.ی? گزارش','DANI full report','گزارش جامع','Report analysis','تحلیل گزارش'],sf:'محدوده، گزارش جامع، تحلیل',se:'Range, full report, analysis'},
 {id:'sh',ic:'📤',fa:'اشتراک',en:'Share',m:['share card','اشتراک پیشرفت','کارت اشتراک'],sf:'کارت اشتراک پیشرفت',se:'Progress share card'}];
const ST={open:null,ed:null,edOn:0,qo:0,po:0};
const TL=()=>{const s=db.set;if(!s.tl||typeof s.tl!=='object')s.tl={off:0,pg:{}};if(!s.tl.pg)s.tl.pg={};return s.tl};
const clone=o=>JSON.parse(JSON.stringify(o));
function cfg(pg,make){const t=TL();let c=t.pg[pg];if(!c&&make){c=t.pg[pg]={t:clone(DEF[pg]||[]),x:[],a:{}}}
 return c||{t:DEF[pg]||[],x:[],a:{}}}
const tiles=pg=>{const c=cfg(pg);return c.t.filter(t=>!(c.x||[]).includes(t.id))};
const ckey=c=>{const h=c.querySelector('h3,h2,b');return(h?h.textContent:c.textContent).replace(/\s+/g,' ').trim().slice(0,40)};
const H2on=()=>{try{return !!(db.set.h2&&db.set.h2.on)}catch(e){return 0}};
function pgCards(P){const pg=document.getElementById('pg');if(!pg)return[];
 if(P&&P!=='day')return[...pg.children].filter(c=>(c.classList.contains('c')||c.tagName==='DETAILS'||c.id==='rep')&&!c.classList.contains('pgb')&&!c.classList.contains('tzg')&&!c.classList.contains('tzbk')&&!c.classList.contains('tzoff'));
 return[...pg.querySelectorAll('.c')].filter(c=>!c.parentElement.closest('.c')&&!c.classList.contains('h2b')&&!c.closest('.h2')&&!c.closest('.tzg')&&!c.closest('.tzbk'))}
function assign(pg,cards){const c=cfg(pg),vis=tiles(pg),map=new Map();
 cards.forEach(card=>{const k=ckey(card);let id;
  if(c.a&&Object.prototype.hasOwnProperty.call(c.a,k)){id=c.a[k]}
  else{const t=vis.find(t=>(t.m||[]).some(r=>{try{return new RegExp(r,'i').test(k)}catch(e){return false}}));id=t?t.id:''}
  if(id&&vis.some(t=>t.id===id))map.set(card,id)});
 return map}
const actEl=t=>{const pg=document.getElementById('pg');if(!pg)return null;
 if(t.act)return pg.querySelector('[data-a="'+t.act+'"]');
 if(t.go)return pg.querySelector('[data-a="go"][data-p="'+t.go+'"]');return null};
let obs=null,obsEl=null,busy=0,tmr=null;
function clear(pg){pg.classList.remove('tzon');pg.querySelectorAll('.tznote,.tzlesson,.tzplan,.tzdl,.tzq,.tzmin').forEach(n=>n.classList.remove('tznote','tzlesson','tzplan','tzdl','tzq','tzmin','tzo'));pg.querySelectorAll('.tzx').forEach(n=>n.remove());pg.querySelectorAll('.tzg,.tzbk,.tzoff').forEach(n=>n.remove());pg.querySelectorAll('.tzh').forEach(n=>n.classList.remove('tzh'))}
function applyTL(){
 if(busy)return;const pg=document.getElementById('pg');if(!pg)return;busy=1;
 try{if(obs)obs.disconnect();clear(pg);
  if(!DEF[page]||(page==='day'&&H2on())){ST.open=null;return}
  if(TL().off){const d=document.createElement('div');d.className='tzoff';d.innerHTML='<button class="chip sm" data-a="tz_on">🧩 '+T('روشن‌کردن کاشی‌ها','Turn tiles on')+'</button>';pg.insertBefore(d,pg.firstChild);return}
  pg.classList.add('tzon');
  if(page==='day'){const dd=db.set.tzd,td=todayISO();const hid=dd&&dd.d===td?dd.k||{}:{};
   pg.querySelectorAll('.c').forEach(c=>{if(c.parentElement.closest('.c'))return;const k=ckey(c);
    const g=/^(Overdue|کارهای عقب.?افتاده)/.test(k)?'ov':/^(Get back on track|برگرد به برنامه)/.test(k)?'gb':/Today.s Notes|یادداشت امروز/.test(k)?'nt':'';
    if(g==='nt'){c.classList.add('tznote');return}
    if(/^(Next lesson|درس بعدی)/.test(k)){c.classList.add('tzlesson');return}
    if(/Today.s plan|برنامه.ی امروز/.test(k)&&!/Weekly|هفتگی/.test(k)){c.classList.add('tzplan');if(/برنامه‌ای برای امروز ثبت نشده|No plan for today/.test(c.textContent)){c.classList.add('tzmin');if(ST.po)c.classList.add('tzo')}return}
    if(c.id==='hq'){c.classList.add('tzq');if(ST.qo)c.classList.add('tzo');return}
    if(c.id==='dlcard'&&!c.querySelector('.dlx-fc,.dlx-st,.dlx-ph,svg,canvas')&&c.querySelectorAll('p.m').length<=1){c.classList.add('tzdl');return}
    if(!g)return;if(hid[g]){c.classList.add('tzh');return}
    if(!ST.open){c.style.position='relative';const x=document.createElement('button');x.className='chip sm tzx';x.dataset.a='tz_dis';x.dataset.k=g;x.textContent='✕ '+T('امروز نشان نده','Hide today');c.insertBefore(x,c.firstChild)}})}
  if(page==='day')pg.querySelectorAll('.tldoor,[data-a="qa_open"]').forEach(n=>n.classList.add('tzh'));
  const vis=tiles(PP()),cards=pgCards(PP()),map=assign(PP(),cards);
  if(ST.open&&!vis.some(t=>t.id===ST.open))ST.open=null;
  const anchors=[];
  /* ردیف‌های اقدام اصلی: فقط دکمه‌ی همان کاشی پنهان می‌شود */
  vis.filter(t=>t.act||t.go).forEach(t=>{const el=actEl(t);if(el){el.classList.add('tzh');anchors.push(el.closest('.row')||el)}});
  const rowsDone=new Set();pg.querySelectorAll('.row').forEach(r=>{if([...r.children].some(x=>x.classList.contains('tzh'))&&![...r.children].some(x=>!x.classList.contains('tzh')&&!x.classList.contains('sp')&&x.tagName!=='SPAN')){r.classList.add('tzh')}});
  if(ST.open){
   pg.querySelectorAll(':scope > *').forEach(n=>{if(n.classList.contains('tzbk'))return;
    const mem=[...map].some(([c,id])=>id===ST.open&&(c===n||n.contains(c)));if(!mem)n.classList.add('tzh')});
   const t=vis.find(t=>t.id===ST.open);const b=document.createElement('div');b.className='tzbk';
   b.innerHTML='<button class="chip" data-a="tz_back">‹ '+T('برگشت','Back')+'</button><b dir="auto">'+esc(t.ic)+' '+esc(T(t.fa,t.en))+'</b>';
   pg.insertBefore(b,pg.firstChild);
   if(![...map.values()].some(x=>x===ST.open)){const e=document.createElement('div');e.className='c tzmt';e.style.cssText='text-align:center;opacity:.7';e.textContent=T('هنوز کارتی در این کاشی نیست. از «ویرایش کاشی‌ها» اضافه کن.','No cards here yet. Add some from “Edit tiles”.');b.after(e)}
   return}
  map.forEach((id,c)=>{c.classList.add('tzh');anchors.push(c)});
  const g=document.createElement('div');g.className='tzg';
  const cnt=id=>[...map.values()].filter(x=>x===id).length;const shown=vis.filter(t=>t.act||t.go||t.user||cnt(t.id)>0);
  if(!shown.length&&!vis.length&&0)return;
  const sty=(cfg(PP()).sty==='c')?'c':'b';g.className='tzg '+(sty==='c'?'tzsc':'tzsb');
  const PAL=['#ffe3b8,#ffc98a','#d8d4ff,#b9b2ff','#c9f2e3,#99e3c8','#ffd9e4,#ffb8cf','#d4ecff,#a9d6ff','#fff3b8,#ffe27a'];
  const live=t=>{if(t.id==='al'){try{return db.timer&&db.timer.actId?T('تایمر روشن است ▶','Timer running ▶'):T(t.sf||'',t.se||'')}catch(e){}}return T(t.sf||'',t.se||'')};
  g.innerHTML=shown.map((t,i)=>{const col=PAL[i%PAL.length];
   return sty==='c'
    ?'<button class="tzt" data-a="tz_open" data-id="'+esc(t.id)+'"><span class="tzi" style="background:'+col.split(',')[0]+'">'+esc(t.ic)+'</span><span class="tzb"><h4 class="tzn" dir="auto">'+esc(T(t.fa,t.en))+'</h4><small dir="auto">'+esc(live(t))+'</small></span></button>'
    :'<button class="tzt" data-a="tz_open" data-id="'+esc(t.id)+'"><span class="tzi" style="background:linear-gradient(135deg,'+col+')">'+esc(t.ic)+'</span><h4 class="tzn" dir="auto">'+esc(T(t.fa,t.en))+'</h4></button>'}).join('')+
   '<button class="tzt tzed" data-a="tz_edit" aria-label="'+T('ویرایش کاشی‌ها','Edit tiles')+'"><span class="tzi">✎</span>'+(sty==='c'?'<span class="tzb"><h4 class="tzn">'+T('ویرایش','Edit')+'</h4></span>':'<h4 class="tzn">'+T('ویرایش','Edit')+'</h4>')+'</button>';
  const doc=a=>a.compareDocumentPosition?a:a;let first=null;
  anchors.filter(a=>a&&a.parentElement===pg).forEach(a=>{if(!first||(a.compareDocumentPosition(first)&Node.DOCUMENT_POSITION_FOLLOWING))first=a});
  if(first)pg.insertBefore(g,first);else{const ref=pg.querySelector('.home.desk');ref&&ref.nextSibling?pg.insertBefore(g,ref.nextSibling):pg.insertBefore(g,pg.firstChild)}
 }finally{busy=0;arm()}}
function arm(){const pg=document.getElementById('pg');if(!pg)return;
 if(obs&&obsEl===pg){try{obs.observe(pg,{childList:true})}catch(e){}return}
 if(obs)obs.disconnect();obsEl=pg;obs=new MutationObserver(ms=>{
  if(ms.every(m=>[...m.addedNodes,...m.removedNodes].every(n=>n.nodeType!==1||n.classList.contains('tzg')||n.classList.contains('tzbk')||n.classList.contains('tzoff'))))return;
  clearTimeout(tmr);tmr=setTimeout(()=>{try{applyTL()}catch(e){console.error('tl',e)}},80)});
 obs.observe(pg,{childList:true})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{applyTL()}catch(e){console.error('tl',e)}return r}}
setInterval(()=>{const pg=document.getElementById('pg');if(pg&&pg!==obsEl)arm()},1500);
const css=document.createElement('style');css.textContent='#pg.tzon .tzmin:not(.tzo){display:flex;flex-wrap:nowrap;align-items:center;gap:8px;padding:8px 12px}#pg.tzon .tzmin:not(.tzo)>*:not(h3):not(.row){display:none}#pg.tzon .tzmin:not(.tzo) h3{flex:1;margin:0;cursor:pointer}#pg.tzon .tzmin:not(.tzo) .row{margin:0;flex:none}#pg.tzon .tzmin:not(.tzo) .row button{padding:5px 12px;font-size:12px;box-shadow:none}#pg.tzon .tzq:not(.tzo) h3,#pg.tzon .tzq:not(.tzo) .qat,#pg.tzon .tzq:not(.tzo) .row{display:none}#pg.tzon .tzq:not(.tzo){padding:8px 12px;cursor:pointer}#pg.tzon .tzq:not(.tzo) .qen,#pg.tzon .tzq:not(.tzo) .qfa{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:1px 0;font-size:.85rem}#pg.tzon .tzq:not(.tzo) .qen{font-weight:600}.tzbk{display:flex;align-items:center;gap:10px;margin:58px 0 10px}.tzbk .tzn{margin:0;font-size:1.05em}#tzsh{position:fixed;inset:0;z-index:9998}#tzsh .tzbd{position:absolute;inset:0;background:#0004}#tzsh .tzsbd{position:absolute;inset-inline:0;bottom:0;max-height:58vh;overflow:auto;background:var(--bg,#fff);color:inherit;border-radius:20px 20px 0 0;padding:10px 14px 16px;box-shadow:0 -6px 24px #0003;display:block}.tzh1{display:flex;align-items:center;gap:8px}.tzer{display:flex;align-items:center;gap:7px;padding:5px 0;border-top:1px solid #8883;min-height:40px}.tzer:first-of-type{border:0}.tznm{flex:1;cursor:pointer;font-weight:600;font-size:13px}.tzcn{font-size:10px;background:#8882;border-radius:8px;padding:1px 7px}.tzlb{display:flex;gap:6px;font-size:13px;padding:4px 0}#pg.tzon .tzlesson{display:flex;align-items:center;gap:8px;padding:8px 12px}#pg.tzon .tzlesson h3{font-size:10.5px;opacity:.6;margin:0;flex:none}#pg.tzon .tzlesson p{flex:1;margin:0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12.5px}#pg.tzon .tzlesson button{padding:5px 14px;font-size:12px;flex:none}#pg.tzon .tzplan{padding:10px 12px}#pg.tzon .tzplan p.m{margin:4px 0;font-size:12px}#pg.tzon .tzplan .row button{padding:6px 12px;font-size:12px}#pg.tzon .tzdl{padding:8px 12px}#pg.tzon .tzdl p.m{margin:2px 0 0;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tzx{position:absolute;inset-inline-start:8px;top:6px;font-size:10.5px!important;padding:2px 8px!important;opacity:.75;z-index:2}#pg.tzon #hq .qnt,#pg.tzon #hq .hqn{display:none}#pg.tzon #hq{padding-block:8px}#pg.tzon #hq .qen{font-size:.92rem;line-height:1.45}#pg.tzon #hq .qfa{font-size:.9rem;line-height:1.5;margin:2px 0}#pg.tzon #hq .qat{font-size:.78rem;margin:2px 0}#pg.tzon #hq .row button{padding:3px 9px;font-size:12px}#pg.tzon .tznote{padding-block:8px}#pg.tzon .tznote .row button{padding:4px 10px;font-size:12px}#pg.tzon .tznote textarea{height:38px;min-height:38px;transition:height .15s}#pg.tzon .tznote:focus-within textarea{height:110px}#pg.tzon .dlx-fc:not(.tzo){display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#pg.tzon .dlx-fc{cursor:pointer}#pg .tzh{display:none!important}.tzg{margin:8px 0}.tzsb{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.tzsc{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tzt{border:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:center;padding:4px 2px;-webkit-tap-highlight-color:transparent}.tzsb .tzt{display:flex;flex-direction:column;align-items:center;gap:5px}.tzsb .tzi{width:54px;height:54px;border-radius:17px;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 2px 8px #0002}.tzsb .tzn{font-size:11.5px;margin:0;font-weight:600}.tzsb .tzed .tzi{background:var(--card,#eef1f8);box-shadow:none;font-size:20px;opacity:.7}.tzsb .tzed .tzn{opacity:.6;font-weight:400}.tzsc .tzt{display:flex;align-items:center;gap:9px;text-align:start;background:var(--card,rgba(128,128,128,.08));border-radius:16px;padding:9px 10px;box-shadow:0 1px 5px #0001}.tzsc .tzi{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:17px;flex:none}.tzsc .tzb{min-width:0}.tzsc .tzn{font-size:12.5px;margin:0}.tzsc small{display:block;font-size:10.5px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tzsc .tzed{opacity:.6}.tzt:active .tzi{transform:scale(.94)}.tzoff{text-align:center;margin:6px 0}';document.head.appendChild(css);
/* ===== هندلرها (پیشوند tz_ — tl_ مال ابزارهاست) ===== */
H.tz_open=e=>{const id=e.dataset.id,t=tiles(PP()).find(x=>x.id===id);if(!t)return;
 if(t.act||t.go){const el=actEl(t);if(el){el.click();return}if(t.go){H.go&&H.go({dataset:{p:t.go}});return}return}
 ST.open=id;render();try{window.scrollTo(0,0)}catch(x){}};
H.tz_dis=e=>{const t=todayISO(),d=db.set.tzd&&db.set.tzd.d===t?db.set.tzd:(db.set.tzd={d:t,k:{}});d.k[e.dataset.k]=1;save();render()};
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 const n=t.closest('#pg.tzon .dlx-fc');if(n){n.classList.toggle('tzo');return}
 const q=t.closest('#pg.tzon #hq');if(q&&!t.closest('button,a,input')&&(!q.classList.contains('tzo')||t.closest('.qx'))){ST.qo=q.classList.contains('tzo')?0:1;q.classList.toggle('tzo');return}
 const m=t.closest('#pg.tzon .tzmin');if(m&&t.closest('h3')){ST.po=m.classList.contains('tzo')?0:1;m.classList.toggle('tzo')}});
H.tz_back=()=>{ST.open=null;render()};
H.tz_on=()=>{TL().off=0;save();render()};
/* ===== برگه‌ی پایین‌صفحه برای ویرایش (کوچک؛ فقط وقتی لازم است) ===== */
const closeSheet=()=>{const o=document.getElementById('tzsh');if(o)o.remove();ST.ed=null;ST.edOn=0};
const sheetOpen=h=>{let o=document.getElementById('tzsh');if(!o){o=document.createElement('div');o.id='tzsh';o.innerHTML='<div class="tzbd" data-a="tz_close"></div><div class="tzsbd"></div>';document.body.appendChild(o)}o.querySelector('.tzsbd').innerHTML=h;bind()};
function sheet(){ST.edOn=1;const c=cfg(PP(),true),cards=pgCards(PP()),keys=cards.map(ckey),map=assign(PP(),cards),by=new Map();map.forEach((id,card)=>by.set(ckey(card),id));
 if(ST.ed){const t=c.t.find(x=>x.id===ST.ed);if(!t){ST.ed=null;return sheet()}const fixed=t.act||t.go;
  sheetOpen('<div class="tzh1"><button class="chip sm" data-a="tz_edback">‹</button><b>'+esc(t.ic)+' '+T('تنظیم کاشی','Tile')+'</b><span style="flex:1"></span><button class="chip sm" data-a="tz_del" data-id="'+esc(t.id)+'">🗑 '+T('حذف','Delete')+'</button></div>'+
  '<div class="row" style="gap:6px;margin:6px 0"><input class="tzic" data-id="'+esc(t.id)+'" value="'+esc(t.ic)+'" style="width:46px;text-align:center"><input class="tzin" data-id="'+esc(t.id)+'" dir="auto" value="'+esc(T(t.fa,t.en).replace(/<[^>]*>/g,''))+'" style="flex:1;min-width:0"></div>'+
  (fixed?'':'<div class="m" style="font-size:11px;margin:6px 0 2px">'+T('کارت‌های داخل این کاشی','Cards inside this tile')+'</div>'+keys.map(k=>'<label class="tzlb"><input type="checkbox" data-a="tz_mem" data-id="'+esc(t.id)+'" data-k="'+esc(k)+'"'+(by.get(k)===t.id?' checked':'')+'> '+esc(k)+'</label>').join('')));return}
 const sty=c.sty||'b';
 sheetOpen('<div class="tzh1"><b>🧩 '+T('ویرایش کاشی‌ها','Edit tiles')+'</b><span style="flex:1"></span><button class="chip sm" data-a="tz_close">✕</button></div>'+
 '<div class="row" style="gap:6px;margin:4px 0 2px"><span class="m" style="font-size:11px">'+T('شکل','Style')+'</span><button class="chip sm'+(sty==='b'?' on':'')+'" data-a="tz_sty" data-s="b">'+T('آیکونی','Icons')+'</button><button class="chip sm'+(sty==='c'?' on':'')+'" data-a="tz_sty" data-s="c">'+T('کارت زنده','Live cards')+'</button></div>'+
 c.t.map(t=>{const hid=(c.x||[]).includes(t.id),n=[...map.values()].filter(x=>x===t.id).length;
  return '<div class="tzer"><span>'+esc(t.ic)+'</span><a class="tznm" data-a="tz_row" data-id="'+esc(t.id)+'" dir="auto" style="'+(hid?'opacity:.45':'')+'">'+esc(T(t.fa,t.en).replace(/<[^>]*>/g,''))+'</a>'+((t.act||t.go)?'':'<span class="tzcn">'+n+'</span>')+'<button class="chip sm" data-a="tz_mv" data-id="'+esc(t.id)+'" data-d="-1">↑</button><button class="chip sm" data-a="tz_mv" data-id="'+esc(t.id)+'" data-d="1">↓</button><button class="chip sm" data-a="tz_hide" data-id="'+esc(t.id)+'">'+(hid?'🚫':'👁')+'</button></div>'}).join('')+
 '<div class="row" style="gap:6px;margin-top:8px"><button class="chip sm" data-a="tz_new">＋ '+T('کاشی جدید','New tile')+'</button><button class="chip sm" data-a="tz_reset">↺ '+T('پیش‌فرض','Reset')+'</button><button class="chip sm" data-a="tz_off">'+T('خاموش','Off')+'</button></div>')}
function bind(){document.querySelectorAll('#tzsh .tzin').forEach(i=>{i.onchange=()=>{const c=cfg(PP(),true),t=c.t.find(x=>x.id===i.dataset.id);const v=i.value.trim();if(t&&v){t.fa=v;t.en=v;save()}}});
 document.querySelectorAll('#tzsh .tzic').forEach(i=>{i.onchange=()=>{const c=cfg(PP(),true),t=c.t.find(x=>x.id===i.dataset.id);const v=i.value.trim();if(t&&v){t.ic=v;save()}}})}
const upd=f=>{const c=cfg(PP(),true);f(c);save()};
H.tz_edit=()=>{cfg(PP(),true);save();ST.ed=null;sheet()};
H.tz_row=e=>{ST.ed=e.dataset.id;sheet()};
H.tz_edback=()=>{ST.ed=null;sheet();render()};
H.tz_close=()=>{closeSheet();render()};
H.tz_sty=e=>{upd(c=>{c.sty=e.dataset.s==='c'?'c':'b'});sheet();render()};
H.tz_mv=e=>{upd(c=>{const i=c.t.findIndex(t=>t.id===e.dataset.id),j=i+(+e.dataset.d);if(i<0||j<0||j>=c.t.length)return;const[x]=c.t.splice(i,1);c.t.splice(j,0,x)});sheet();render()};
H.tz_hide=e=>{upd(c=>{c.x=c.x||[];const i=c.x.indexOf(e.dataset.id);i<0?c.x.push(e.dataset.id):c.x.splice(i,1)});sheet();render()};
H.tz_del=e=>{const c=cfg(PP(),true),t=c.t.find(x=>x.id===e.dataset.id);if(!t)return;
 if(!(t.act||t.go)&&!confirm(T('این کاشی حذف شود؟ کارت‌های داخلش پاک نمی‌شوند و به صفحه برمی‌گردند.','Delete this tile? Its cards are not deleted; they return to the page.')))return;
 upd(c=>{c.t=c.t.filter(x=>x.id!==e.dataset.id);Object.keys(c.a).forEach(k=>{if(c.a[k]===e.dataset.id)c.a[k]=''})});ST.ed=null;sheet();render()};
H.tz_mem=e=>{upd(c=>{c.a[e.dataset.k]=e.checked?e.dataset.id:''});render()};
H.tz_new=()=>{let id;upd(c=>{id='u'+Date.now().toString(36);c.t.push({id,ic:'📌',fa:T('کاشی من','My tile'),en:'My tile',m:[],user:1,sf:'',se:''})});ST.ed=id;sheet();render()};
H.tz_reset=()=>{if(!confirm(T('کاشی‌ها به پیش‌فرض برگردند؟','Reset tiles to default?')))return;delete TL().pg[PP()];save();ST.open=null;closeSheet();render()};
H.tz_off=()=>{TL().off=1;ST.open=null;save();closeSheet();render()};
window.daniTL={get open(){return ST.open},set open(v){ST.open=v||null},openTile:id=>{ST.open=id;render()}};
window.daniTiles={apply:applyTL,defs:DEF,cfg,tiles,ckey,assign,pgCards};
})();
