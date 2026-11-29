/* v206: لمس طولانی روی کلمه‌ی انگلیسی (انتخاب کلمه) → کادر کوچک: معنی/تلفظ از فلش‌کارت‌ها، پخش صدا، افزودن به کارت‌ها */
(function(){'use strict';
const on=()=>!(db.set&&db.set.wtap===0),esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RE=/^[A-Za-z][A-Za-z'’-]{1,29}$/;let tmr=0,hideT=0,last='';
function forms(w){const s=new Set([w]);[['ies','y'],['es',''],['s',''],['ed',''],['ed','e'],['ing',''],['ing','e'],['ly','']].forEach(([a,b])=>{if(w.length>a.length+2&&w.endsWith(a))s.add(w.slice(0,-a.length)+b)});[...s].forEach(x=>{if(x.length>3&&x[x.length-1]===x[x.length-2])s.add(x.slice(0,-1))});return[...s]}
function find(w){try{const A=zAX(),F=forms(w);for(const f of F){const c=A.cards.find(c=>typeof c.q==='string'&&c.q.trim().toLowerCase()===f);if(c)return c}}catch(e){}return null}
function box(){let b=document.getElementById('wt-box');if(!b){b=document.createElement('div');b.id='wt-box';b.setAttribute('role','dialog');b.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(76px + env(safe-area-inset-bottom,0px));max-width:420px;margin:0 auto;z-index:9000;background:var(--card,#1c1f3f);color:var(--tx,#fff);border:1px solid var(--b,#444);border-radius:14px;padding:10px 12px;box-shadow:0 6px 24px #0006;font-size:14px';document.body.appendChild(b)}return b}
function hide(){const b=document.getElementById('wt-box');if(b)b.remove();clearTimeout(hideT)}
function show(w){const c=find(w),b=box(),T_=(a,e)=>T(a,e);last=w;
 const spk='<button class="chip sm" data-a="wt_say" data-w="'+esc(w)+'" aria-label="'+T_('پخش','Play')+'">🔊</button>',x='<button class="chip sm" data-a="wt_x" aria-label="'+T_('بستن','Close')+'">✕</button>';
 if(c){const m=c.fa||c.a||'';b.innerHTML='<div class="row" style="align-items:center"><b dir="ltr" style="font-size:17px">'+esc(c.q)+'</b>'+(c.ipa?' <span class="m" dir="ltr">'+esc(c.ipa)+'</span>':'')+(c.pos?' <span class="m">'+esc(c.pos)+'</span>':'')+'<span style="flex:1"></span>'+spk+x+'</div><div dir="auto" style="margin-top:4px">'+esc(String(m).slice(0,160))+'</div>'}
 else b.innerHTML='<div class="row" style="align-items:center"><b dir="ltr" style="font-size:17px">'+esc(w)+'</b><span class="m">'+T_('در کارت‌هایت نیست','Not in your cards')+'</span><span style="flex:1"></span>'+spk+x+'</div><div class="row" style="margin-top:6px"><input id="wt-m" dir="auto" maxlength="120" placeholder="'+T_('معنی فارسی…','Meaning…')+'" style="flex:1;min-width:0"><button class="chip sm" data-a="wt_add" data-w="'+esc(w)+'">➕ '+T_('افزودن به کارت‌ها','Add card')+'</button></div>';
 clearTimeout(hideT);hideT=setTimeout(()=>{const i=document.getElementById('wt-m');if(!i||!i.value)hide()},14000)}
function check(){try{if(!on())return;const s=window.getSelection();if(!s||s.isCollapsed||!s.rangeCount)return;const t=String(s.toString()).trim();if(!RE.test(t))return;
 const n=s.anchorNode&&(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement);if(!n||n.closest('input,textarea,select,[contenteditable],#wt-box,button'))return;if(!n.closest('#pg,.modal,.crs-lesson,.c'))return;
 const w=t.replace(/[’]/g,"'").toLowerCase();if(w===last&&document.getElementById('wt-box'))return;show(w)}catch(e){}}
document.addEventListener('selectionchange',()=>{clearTimeout(tmr);tmr=setTimeout(check,450)});
H.wt_x=hide;
H.wt_say=e=>{try{window.daniCards2.speak(e.dataset.w)}catch(x){}};
H.wt_add=e=>{const w=e.dataset.w,i=document.getElementById('wt-m'),m=(i&&i.value||'').trim().slice(0,120);if(!m)return toast(T('معنی را بنویس','Write the meaning'),1);
 const A=zAX();if(A.cards.length>=6000)return toast(T('حداکثر ۶۰۰۰ کارت','Max 6000 cards'),1);
 A.cards.push({id:'c'+uid(),deck:'Words',q:w,a:m,fa:m,ease:2.5,ivl:0,reps:0,lap:0,due:todayISO(),created:todayISO(),ag:''});hide();zcommit();toast(T('به کارت‌ها اضافه شد','Added to cards'))};
H.wt_tog=()=>{db.set.wtap=on()?0:1;save();try{modal(window.daniCards2.voiceModal())}catch(e){}render()};
window.daniWordTap={on,find,show,hide,forms};
})();
