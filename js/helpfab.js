"use strict";
/* DANI · helpfab.js — دستگیره‌ی کوچکِ «راهنما و پشتیبانی» کنار لبه‌ی صفحه (؟). کم‌جا، همه‌جا در دسترس، قابل‌پنهان‌کردن (تنظیمات ← تب «زمان»).
   داده: db.set.hf {off,seen}. باز می‌کند: راهنما (daniOnboard.hub)، جست‌وجوی همه‌چیز (daniQuickAccess.open)، شروع دوباره‌ی راهنما، گزارش خطا. */
(function(){
const T=window.daniT;
const HF=()=>{const s=db.set;if(!s.hf||typeof s.hf!=='object')s.hf={};return s.hf};
const css=document.createElement('style');
css.textContent='#hfab{position:fixed;z-index:44;box-sizing:border-box;min-height:0;min-width:0;border-radius:50%;padding:0;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;display:flex;align-items:center;justify-content:center;color:#fff;border:2px solid #fff;background:linear-gradient(135deg,#f43f5e,#a855f7);box-shadow:0 0 0 2px rgba(0,0,0,.6),0 6px 18px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.4);transition:transform .15s,box-shadow .2s}#hfab[data-tone=light]{background:linear-gradient(135deg,#4338ca,#7e22ce)}#hfab:active{cursor:grabbing;transform:scale(.94)}#hfab svg{width:24px;height:24px;stroke:#fff;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 1px rgba(0,0,0,.5))}#hfab .sp{position:absolute;top:-5px;inset-inline-end:-4px;font-size:13px;line-height:1;color:#fff;text-shadow:0 0 4px #000,0 0 2px #000}#hfab .sd{position:absolute;bottom:-2px;inset-inline-start:-2px;width:13px;height:13px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.6)}#hfab .sd.ok{background:#22c55e}#hfab .sd.err{background:#ef4444}#hfab i{position:absolute;inset:-6px;border-radius:50%;border:2px solid #ff5b7a;animation:hfp 1.8s infinite;pointer-events:none}@keyframes hfp{0%{transform:scale(.85);opacity:.9}100%{transform:scale(1.25);opacity:0}}@media print{#hfab{display:none}}';
document.head.appendChild(css);
function tone(b){let dark=true;
  try{const S=(typeof SKINS!=='undefined'&&typeof skId==='function')?SKINS[skId()]:null;
    if(S&&typeof S.dark==='boolean')dark=S.dark;
    else{const m=(getComputedStyle(document.body).backgroundColor||'').match(/\d+(\.\d+)?/g);if(m&&m.length>=3&&(m.length<4||+m[3]>0.5))dark=(0.2126*m[0]+0.7152*m[1]+0.0722*m[2])<140}}catch(e){}
  b.dataset.tone=dark?'dark':'light'}
const SZ=()=>{const v=+HF().sz;return v>=30&&v<=60?v:46},ED=()=>{const v=HF().ed;return typeof v==='number'&&v>=-30&&v<=60?v:6};
function place(b){const z=SZ(),e=ED(),p=HF().pos||{s:'r',y:(innerHeight-z-102)/innerHeight};
  b.style.width=b.style.height=z+'px';let top=Math.max(4,Math.min(innerHeight-z-4,p.y*innerHeight));
  if(p.s==='l'){b.style.left=e+'px';b.style.right='auto'}else{b.style.right=e+'px';b.style.left='auto'}
  b.style.opacity=e<0?'.9':'1';b.style.top=top+'px';
  /* دوری از دکمه‌ها/نوارهای ثابت: اگر روی چیزی افتاد، فقط نمایش را بالا می‌برد (جای ذخیره‌شده عوض نمی‌شود) */
  if(HF().av!==0){try{const R=b.getBoundingClientRect();let guard=0,moved=true;
    while(moved&&guard++<4){moved=false;
      for(const el of document.querySelectorAll('#dkbar,#mb,html[data-lay=bottom] nav,.itu-strip,.iv-chips')){if(el===b||!el.getClientRects().length)continue;const o=el.getBoundingClientRect();if(o.width<2||o.height<2)continue;
        const cs=getComputedStyle(el);if(cs.position!=='fixed'&&cs.position!=='sticky')continue;
        const ov=!(o.right<=R.left||o.left>=R.left+R.width||o.bottom<=top||o.top>=top+z);
        if(ov){top=Math.max(4,o.top-z-8);b.style.top=top+'px';moved=true}}}}catch(x){}}}
function drag(b){let sx=0,sy=0,ox=0,oy=0,on=false,mv=false;
  b.addEventListener('pointerdown',e=>{on=true;mv=false;sx=e.clientX;sy=e.clientY;const r=b.getBoundingClientRect();ox=r.left;oy=r.top;try{b.setPointerCapture(e.pointerId)}catch(x){}});
  b.addEventListener('pointermove',e=>{if(!on)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!mv&&Math.hypot(dx,dy)<7)return;mv=true;
    b.style.left=Math.max(-30,Math.min(innerWidth-SZ()+30,ox+dx))+'px';b.style.right='auto';b.style.top=Math.max(0,Math.min(innerHeight-SZ(),oy+dy))+'px'});
  const end=()=>{if(!on)return;on=false;if(!mv)return;const r=b.getBoundingClientRect();HF().pos={s:(r.left+SZ()/2<innerWidth/2)?'l':'r',y:r.top/innerHeight};save();place(b);setTimeout(()=>{mv=false},50)};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
  b.addEventListener('click',e=>{if(mv){e.stopImmediatePropagation();e.preventDefault();mv=false}},true)}
function fab(){let b=document.getElementById('hfab');
  if(HF().off){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.id='hfab';b.type='button';b.setAttribute('data-a','hf_open');b.setAttribute('data-nobi','1');document.body.appendChild(b);drag(b)}
  place(b);tone(b);b.setAttribute('aria-label',T('راهنما و پشتیبانی','Help & support'));b.title=T('راهنما و پشتیبانی (برای جابه‌جایی بکش)','Help & support (drag to move)');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.7"/><path d="M12 17h.01"/></svg><span class="sp" aria-hidden="true">✦</span>'+(HF().seen?'':'<i></i>')+(window.daniSyncState?'<span class="sd '+window.daniSyncState+'"></span>':'')}
function sheet(){
  const it=(a,ic,fa,en,sub)=>'<button class="chip" data-a="'+a+'" style="display:flex;width:100%;text-align:start;gap:10px;align-items:center;margin:6px 0;padding:10px 12px"><span aria-hidden="true" style="font-size:20px">'+ic+'</span><span style="flex:1"><b>'+T(fa,en)+'</b><br><span class="m">'+T(sub[0],sub[1])+'</span></span></button>';
  return '<div style="max-width:420px">'+daniH('✦','راهنما و پشتیبانی','Help & support')
   +(window.daniPageTip?window.daniPageTip():'')
   +(()=>{const g=window.daniGuideProgress?window.daniGuideProgress():null;return g?it('hf_guide','🧭','ادامه‌ی راهنمای شروع (مرحله‌ی '+g.i+' از '+g.n+')','Continue the start guide (step '+g.i+' of '+g.n+')',['از همان‌جا که ماندی ادامه بده','Pick up where you left off']):it('hf_guide','🧭','راهنمای شروع (قدم‌به‌قدم)','Start guide (step by step)',['زبان ← تقویم ← پروژه‌ها ← برنامه‌ی من ← توقع‌ها ← ثبت ← نتیجه','Language → calendar → projects → my schedule → expectations → track → results'])})()
   +it('hf_find','🔎','جست‌وجوی همه‌چیز','Search everything',['ویژگی‌ها، تنظیمات و داده‌های خودت','Features, settings and your own data'])
   +it('fx_new','🆕','چه چیزی تازه است','What\'s new',['تغییرات اخیر برنامه در یک نگاه','Recent changes at a glance'])
   +((window.daniFx&&window.daniFx.hasSample())?it('fx_smpx','🧹','پاک‌کردن نمونه‌داده','Remove sample data',['فقط داده‌های نمونه پاک می‌شود','Only the sample data is removed']):((window.daniFx&&window.daniFx.few())?it('fx_smp','🧪','بارگذاری نمونه‌داده','Load sample data',['برای دیدن امکانات با داده‌ی نمونه؛ هر وقت خواستی پاک می‌شود','See features with sample data; removable anytime']):''))
   +it('hf_hc','🩺','بررسی سلامت','Health check',['ذخیره‌سازی، پشتیبان، اعلان‌ها، یکپارچگی داده','Storage, backup, notifications, data integrity'])
   +it('hf_err','🐞','گزارش مشکل','Report a problem',['متن خطاها را کپی کن تا بفرستی','Copy the error log to send'])
   +(window.daniDnd?'<div class="row" style="margin-top:8px"><span class="m">🌙 '+T('مزاحم نشو:','Do not disturb:')+'</span>'+[1,2,4].map(h=>'<button class="chip" data-a="dnd_set" data-h="'+h+'">'+h+T(' ساعت',' h')+'</button>').join('')+(window.daniDnd.on()?'<button class="chip on" data-a="dnd_set" data-h="0">'+T('خاموش کن','Turn off')+'</button>':'')+'</div>':'')
   +'<div class="m" style="margin-top:10px">'+T('جای دکمه','Button placement')+'</div>'
   +'<label class="m" style="display:block">'+T('چقدر به گوشه برود (منفی = نیمه‌پنهان در لبه)','How far into the corner (negative = half tucked into the edge)')+'<input type="range" min="-30" max="40" step="2" value="'+ED()+'" data-hfr="ed" style="width:100%"></label>'
   +'<label class="m" style="display:block">'+T('اندازه','Size')+'<input type="range" min="30" max="60" step="2" value="'+SZ()+'" data-hfr="sz" style="width:100%"></label>'
   +'<div class="row" style="margin-top:4px"><button class="chip '+(HF().av===0?'':'on')+'" data-a="hf_av">'+T('دوری خودکار از دکمه‌ها و نوارها','Auto-avoid other buttons & bars')+'</button><span class="m">'+T('دکمه را با انگشت هم می‌توانی بکشی.','You can also drag the button.')+'</span></div>'
   +'<div class="row" style="margin-top:8px"><button class="chip" data-a="hf_pos">'+T('بازگرداندن جا','Reset position')+'</button><button class="chip" data-a="hf_hide">'+T('پنهان‌کردن این دکمه','Hide this button')+'</button><button class="chip" data-a="ob_close">'+T('بستن','Close')+'</button></div>'
   +'<p class="m">'+T('برگرداندن دکمه: تنظیمات ← زمان ← «دکمه‌ی راهنما».','To bring it back: Settings → Time → “Help button”.')+'</p>'
   +'<div class="m" style="margin-top:12px;text-align:center;opacity:.8"><button class="chip" data-a="fx_upd" style="font-size:.82em;opacity:.8">🔄 '+T('به‌روزرسانی اجباری','Force update')+'</button><div style="margin-top:4px;font-size:.8em">'+(window.daniVer?'v '+window.daniVer:'')+'</div></div></div>'}
H.hf_open=()=>{HF().seen=1;save();fab();modal(sheet())};
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.hfr)return;HF()[t.dataset.hfr]=+t.value;fab()});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.hfr)save()});
window.addEventListener('resize',()=>{try{fab()}catch(e){}});
H.hf_guide=()=>{try{closeM()}catch(e){}setTimeout(()=>H.ob_open&&H.ob_open(),50)};
H.hf_find=()=>{try{closeM()}catch(e){}setTimeout(()=>window.daniQuickAccess&&window.daniQuickAccess.open(),50)};
H.hf_again=()=>{try{closeM()}catch(e){}setTimeout(()=>H.ob_reset&&H.ob_reset(),50)};
H.hf_err=async()=>{let t='';try{t=window.daniErrText?window.daniErrText():''}catch(e){}
  if(!t)return toast(T('خطایی ثبت نشده 👌','No errors recorded 👌'));
  try{await navigator.clipboard.writeText(t);toast(T('کپی شد؛ برای پشتیبان بفرست','Copied — send it to support'))}catch(e){modal('<div>'+daniH('🐞','گزارش خطا','Error log')+'<textarea style="width:100%;height:200px" readonly>'+esc(t)+'</textarea></div>')}};
H.hf_av=()=>{HF().av=HF().av===0?1:0;save();fab();H.hf_open()};
H.hf_pos=()=>{delete HF().pos;delete HF().ed;delete HF().sz;save();fab();toast(T('به جای اول برگشت','Position reset'))};
H.hf_hc=()=>{H.hc_run&&H.hc_run()};
const WST=()=>db.set.wst||(db.set.wst={m:'dark',a:'#8AB4FF'});
H.ws_m=el=>{WST().m=el.dataset.k;save();try{window.daniLiveSync.widgetSync()}catch(e){}render()};
H.ws_a=el=>{WST().a=el.dataset.k;save();try{window.daniLiveSync.widgetSync()}catch(e){}render()};
function wsCard(){const w=WST(),M=[['dark','تیره','Dark'],['glass','نیمه‌شفاف','Glass'],['clear','شفاف','Clear']],A=['#8AB4FF','#6D6DF0','#34C58B','#F5A623','#FF6B8A','#FFFFFF'];
 return '<div class="c" id="wscard">'+daniH('🎨','ظاهر ویجت‌ها','Widget look')+'<div class="row">'+M.map(m=>'<button class="chip '+(w.m===m[0]?'on':'')+'" data-a="ws_m" data-k="'+m[0]+'">'+T(m[1],m[2])+'</button>').join('')+'</div><div class="row" style="margin-top:8px">'+A.map(a=>'<button class="chip '+(w.a===a?'on':'')+'" data-a="ws_a" data-k="'+a+'" aria-label="'+a+'"><span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:'+a+';vertical-align:middle"></span></button>').join('')+'</div><p class="m">'+T('پس‌زمینه و رنگ تأکید (حلقه، نقشه‌ی گرمایی، نقطه‌ها) برای همه‌ی ویجت‌ها. بعد از تغییر، ویجت تا چند ثانیه به‌روز می‌شود.','Background and accent (ring, heatmap, dots) for all widgets. They refresh within seconds.')+'</p></div>'}
H.hf_hide=()=>{HF().off=1;save();try{closeM()}catch(e){}fab();toast(T('پنهان شد','Hidden'))};
H.hf_show=()=>{HF().off=0;save();fab();render()};
{const _sp=setPage;setPage=function(){const h=_sp.apply(this,arguments);
  return(typeof h==='string'&&typeof stt!=='undefined'&&stt==='time')?h+wsCard()+'<div class="c" id="hfcard">'+daniH('✦','دکمه‌ی راهنما','Help button')+'<div class="row"><button class="chip '+(HF().off?'':'on')+'" data-a="'+(HF().off?'hf_show':'hf_hide')+'">'+(HF().off?T('نمایش دکمه‌ی راهنما','Show help button'):T('دکمه‌ی راهنما نمایش داده می‌شود','Help button is shown'))+'</button></div></div>':h}}
/* تب «زمان» در تنظیمات: کارت‌های صدا، همگام‌سازی/ویجت و دکمه‌ی راهنما در یک کارت جمع‌شونده «ابزارهای دستگاه» */
function pack(){if(page!=='set'||typeof stt==='undefined'||stt!=='time')return;const pg=document.getElementById('pg');if(!pg)return;
  const grp=(id,ico,fa,en,sub,list,flag)=>{if(pg.querySelector('#'+id))return;const ids=list.map(i=>pg.querySelector('#'+i)).filter(Boolean);if(ids.length<2)return;
    const d=document.createElement('details');d.id=id;d.className='c';if(HF()[flag])d.open=true;
    d.innerHTML='<summary style="cursor:pointer;list-style:none">'+daniH(ico,fa,en)+'<span class="m">'+T(sub[0],sub[1])+'</span></summary>';
    ids[0].before(d);ids.forEach(c=>d.appendChild(c));d.addEventListener('toggle',()=>{HF()[flag]=d.open?1:0;try{save()}catch(e){}})};
  grp('ntgrp','🔔','اعلان‌ها و صدا','Notifications & sounds',['اجازه‌ها، زنگ آزمایشی، صدای هر دسته','Permissions, test alarm, per-category sounds'],['ntcard','sccard','qhcard'],'dv1');
  grp('devcard','🧰','ویجت، اعلان زنده و راهنما','Widget, live notification & help',['تایمر زنده، ویجت، پنل سریع، دکمه‌ی راهنما','Live timer, widget, quick panel, help button'],['ntvcard','wscard','hfcard'],'dv')}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{pack()}catch(e){console.error('pack',e)}return r}}
if(document.body)fab();else document.addEventListener('DOMContentLoaded',fab);
setTimeout(fab,1500);document.addEventListener('dani-sync',()=>{try{fab()}catch(e){}});{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const b=document.getElementById('hfab');if(b)tone(b)}catch(e){}return r}}
})();
