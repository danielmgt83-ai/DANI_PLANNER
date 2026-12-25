/* v273 — کاشی‌های هم‌کار: کارت‌های یک صفحه پشت کاشی جمع می‌شوند؛ لمس کاشی ← همان گروه تمام‌صفحه. هیچ کارتی حذف نمی‌شود. */
(function(){
const T=(a,b)=>typeof window.T==='function'?window.T(a,b):a;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEF={day:[
 {id:'qa',ic:'⚡',fa:'دسترسی سریع',en:'Quick access',act:'qa_open',sf:'جست‌وجو و رفتن به هر جا',se:'Search & jump anywhere'},
 {id:'cfg',ic:'⚙',fa:'شخصی‌سازی',en:'Customize',act:'dy_cfg',sf:'چیدمان خانه',se:'Home layout'},
 {id:'tools',ic:'🧰',fa:'ابزارها',en:'Tools',go:'tools',sf:'مسیر روشن · آیزنهاور',se:'Clear Path · Eisenhower'},
 {id:'td',ic:'📅',fa:'امروز',en:'Today',m:['Today.s plan','برنامه.ی امروز','Activity Log','ثبت فعالیت'],sf:'برنامه و ثبت فعالیت',se:'Plan & activity log'},
 {id:'wk',ic:'📈',fa:'هفته',en:'Week',m:['Weekly','هفتگی','My week','هفته.ی من','Compare','مقایسه'],sf:'برنامه و مقایسه',se:'Plan & compare'},
 {id:'nt',ic:'📝',fa:'یادداشت',en:'Notes',m:['Notes','یادداشت'],sf:'یادداشت‌های من',se:'My notes'},
 {id:'rs',ic:'🎯',fa:'نتیجه',en:'Result',m:['Result','نتیجه'],sf:'نتیجه‌ی روز',se:"Day's result"},
 {id:'su',ic:'🚀',fa:'راه‌اندازی',en:'Set-up',m:['Set-up','راه‌اندازی'],sf:'تنظیم اولیه',se:'First set-up'}
]};
const ST={open:null};
const TL=()=>{const s=db.set;if(!s.tl||typeof s.tl!=='object')s.tl={off:0,pg:{}};if(!s.tl.pg)s.tl.pg={};return s.tl};
const clone=o=>JSON.parse(JSON.stringify(o));
function cfg(pg,make){const t=TL();let c=t.pg[pg];if(!c&&make){c=t.pg[pg]={t:clone(DEF[pg]||[]),x:[],a:{}}}
 return c||{t:DEF[pg]||[],x:[],a:{}}}
const tiles=pg=>{const c=cfg(pg);return c.t.filter(t=>!(c.x||[]).includes(t.id))};
const ckey=c=>{const h=c.querySelector('h3,h2,b');return(h?h.textContent:c.textContent).replace(/\s+/g,' ').trim().slice(0,40)};
const H2on=()=>{try{return !!(db.set.h2&&db.set.h2.on)}catch(e){return 0}};
function pgCards(){const pg=document.getElementById('pg');if(!pg)return[];return[...pg.querySelectorAll('.c')].filter(c=>!c.parentElement.closest('.c')&&!c.classList.contains('h2b')&&!c.closest('.h2')&&!c.closest('.tzg')&&!c.closest('.tzbk'))}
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
function clear(pg){pg.querySelectorAll('.tzg,.tzbk,.tzoff').forEach(n=>n.remove());pg.querySelectorAll('.tzh').forEach(n=>n.classList.remove('tzh'))}
function applyTL(){
 if(busy)return;const pg=document.getElementById('pg');if(!pg)return;busy=1;
 try{if(obs)obs.disconnect();clear(pg);
  if(page!=='day'||!DEF.day||H2on()){ST.open=null;return}
  if(TL().off){const d=document.createElement('div');d.className='tzoff';d.innerHTML='<button class="chip sm" data-a="tz_on">🧩 '+T('روشن‌کردن کاشی‌ها','Turn tiles on')+'</button>';pg.insertBefore(d,pg.firstChild);return}
  const vis=tiles('day'),cards=pgCards(),map=assign('day',cards);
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
   pg.insertBefore(b,pg.firstChild);return}
  map.forEach((id,c)=>{c.classList.add('tzh');anchors.push(c)});
  const g=document.createElement('div');g.className='tzg';
  g.innerHTML=vis.map(t=>{const n=[...map.values()].filter(x=>x===t.id).length;if(!t.act&&!t.go&&!n&&!(t.m||[]).length&&0)return'';
   return '<button class="tzt" data-a="tz_open" data-id="'+esc(t.id)+'"><span class="tzi">'+esc(t.ic)+'</span><b dir="auto">'+esc(T(t.fa,t.en))+'</b><small dir="auto">'+esc(T(t.sf||'',t.se||''))+'</small></button>'}).join('')+
   '<button class="tzt tzed" data-a="tz_edit">✎ '+T('ویرایش کاشی‌ها','Edit tiles')+'</button>';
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
const css=document.createElement('style');css.textContent='#pg .tzh{display:none!important}.tzg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}.tzt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:12px 6px;border-radius:16px;border:1px solid var(--bd,rgba(128,128,128,.25));background:var(--card,rgba(128,128,128,.08));color:inherit;font:inherit;cursor:pointer;text-align:center;min-height:86px}.tzt .tzi{font-size:26px;line-height:1}.tzt b{font-size:13px}.tzt small{font-size:10.5px;opacity:.65;line-height:1.3}.tzt.tzed{grid-column:1/-1;min-height:0;flex-direction:row;padding:7px;border-style:dashed;font-size:12px;opacity:.75}.tzbk{display:flex;align-items:center;gap:10px;margin:58px 0 10px}.tzoff{text-align:center;margin:6px 0}';document.head.appendChild(css);
/* ===== هندلرها (پیشوند tz_ — tl_ مال ابزارهاست) ===== */
H.tz_open=e=>{const id=e.dataset.id,t=tiles('day').find(x=>x.id===id);if(!t)return;
 if(t.act||t.go){const el=actEl(t);if(el){el.click();return}if(t.go){H.go&&H.go({dataset:{p:t.go}});return}return}
 ST.open=id;render();try{window.scrollTo(0,0)}catch(x){}};
H.tz_back=()=>{ST.open=null;render()};
H.tz_on=()=>{TL().off=0;save();render()};
H.tz_off=()=>{TL().off=1;ST.open=null;save();closeM();render()};
H.tz_close=()=>{closeM();render()};
function editor(){const c=cfg('day',true),cards=pgCards(),keys=cards.map(ckey),map=assign('day',cards),by=new Map();map.forEach((id,card)=>by.set(ckey(card),id));
 const row=(t,i)=>{const hid=(c.x||[]).includes(t.id),fixed=t.act||t.go;
  return '<div class="c" style="margin:6px 0"><div class="row" style="align-items:center;gap:6px"><span>'+esc(t.ic)+'</span><input class="tzin" data-id="'+esc(t.id)+'" dir="auto" value="'+esc(T(t.fa,t.en))+'" style="flex:1;min-width:0"><button class="chip sm" data-a="tz_mv" data-id="'+esc(t.id)+'" data-d="-1">↑</button><button class="chip sm" data-a="tz_mv" data-id="'+esc(t.id)+'" data-d="1">↓</button><button class="chip sm" data-a="tz_hide" data-id="'+esc(t.id)+'">'+(hid?'🚫':'👁')+'</button><button class="chip sm" data-a="tz_del" data-id="'+esc(t.id)+'">🗑</button></div>'+
  (fixed?'<small style="opacity:.6">'+T('کاشی میان‌بر','Shortcut tile')+'</small>':'<details><summary style="cursor:pointer;font-size:12px">'+T('کارت‌های داخل','Cards inside')+'</summary>'+keys.map(k=>'<label style="display:flex;gap:6px;font-size:13px;padding:3px 0"><input type="checkbox" data-a="tz_mem" data-id="'+esc(t.id)+'" data-k="'+esc(k)+'"'+(by.get(k)===t.id?' checked':'')+'> '+esc(k)+'</label>').join('')+'</details>')+'</div>'};
 return '<div class="mh"><h3>🧩 '+T('ویرایش کاشی‌ها','Edit tiles')+'</h3></div><div style="max-height:62vh;overflow:auto">'+c.t.map(row).join('')+
 '<div class="c" style="margin:8px 0"><b>'+T('کاشی جدید','New tile')+'</b><div class="row" style="gap:6px"><input id="tzni" value="📌" style="width:48px;text-align:center"><input id="tznn" dir="auto" placeholder="'+T('نام','Name')+'" style="flex:1;min-width:0"><button class="chip" data-a="tz_new">＋</button></div></div></div>'+
 '<div class="row" style="margin-top:8px;gap:6px"><button class="chip" data-a="tz_reset">↺ '+T('بازگردانی پیش‌فرض','Reset')+'</button><button class="chip" data-a="tz_off">'+T('خاموش‌کردن کاشی‌ها','Turn tiles off')+'</button><span class="sp"></span><button class="chip on" data-a="tz_close">'+T('بستن','Close')+'</button></div>'}
const reopen=()=>{modal(editor());bind()};
function bind(){document.querySelectorAll('.tzin').forEach(i=>{i.onchange=()=>{const c=cfg('day',true),t=c.t.find(x=>x.id===i.dataset.id);const v=i.value.trim();if(t&&v){t.fa=v;t.en=v;save()}}})}
H.tz_edit=()=>{cfg('day',true);save();reopen()};
const upd=f=>{const c=cfg('day',true);f(c);save()};
H.tz_mv=e=>upd(c=>{const i=c.t.findIndex(t=>t.id===e.dataset.id),j=i+(+e.dataset.d);if(i<0||j<0||j>=c.t.length)return;const[x]=c.t.splice(i,1);c.t.splice(j,0,x)})||reopen();
H.tz_hide=e=>{upd(c=>{c.x=c.x||[];const i=c.x.indexOf(e.dataset.id);i<0?c.x.push(e.dataset.id):c.x.splice(i,1)});reopen()};
H.tz_del=e=>{const c=cfg('day',true),t=c.t.find(x=>x.id===e.dataset.id);if(!t)return;
 if(!(t.act||t.go)&&!confirm(T('این کاشی حذف شود؟ کارت‌های داخلش پاک نمی‌شوند و به صفحه برمی‌گردند.','Delete this tile? Its cards are not deleted; they return to the page.')))return;
 upd(c=>{c.t=c.t.filter(x=>x.id!==e.dataset.id);Object.keys(c.a).forEach(k=>{if(c.a[k]===e.dataset.id)c.a[k]=''})});reopen()};
H.tz_mem=e=>{upd(c=>{c.a[e.dataset.k]=e.checked?e.dataset.id:''});ST.open=ST.open};
H.tz_new=()=>{const n=(document.getElementById('tznn').value||'').trim(),ic=(document.getElementById('tzni').value||'📌').trim()||'📌';if(!n)return;
 upd(c=>{c.t.push({id:'u'+Date.now().toString(36),ic,fa:n,en:n,m:[],user:1,sf:'',se:''})});reopen()};
H.tz_reset=()=>{if(!confirm(T('کاشی‌ها به پیش‌فرض برگردند؟','Reset tiles to default?')))return;delete TL().pg.day;save();ST.open=null;closeM();render()};
window.daniTL={get open(){return ST.open},set open(v){ST.open=v||null},openTile:id=>{ST.open=id;render()}};
window.daniTiles={apply:applyTL,defs:DEF,cfg,tiles,ckey,assign,pgCards};
})();
