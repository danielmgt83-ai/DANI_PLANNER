/* v206/v207: لمس طولانی روی کلمه‌ی انگلیسی → حباب کوچک کنار خود کلمه (فلش‌دار): معنی، تلفظ، مثال، مترادف؛ 🔊 برای شنیدن دوباره؛ افزودن به کارت‌ها */
(function(){'use strict';
const on=()=>!(db.set&&db.set.wtap===0),autoOn=()=>!(db.set&&db.set.wtsnd===0),esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RE=/^[A-Za-z][A-Za-z'’-]{1,29}$/;let tmr=0,hideT=0,last='';
function forms(w){const s=new Set([w]);[['ies','y'],['es',''],['s',''],['ed',''],['ed','e'],['ing',''],['ing','e'],['ly','']].forEach(([a,b])=>{if(w.length>a.length+2&&w.endsWith(a))s.add(w.slice(0,-a.length)+b)});[...s].forEach(x=>{if(x.length>3&&x[x.length-1]===x[x.length-2])s.add(x.slice(0,-1))});return[...s]}
function find(w){try{const A=zAX(),F=forms(w);for(const f of F){const c=A.cards.find(c=>typeof c.q==='string'&&c.q.trim().toLowerCase()===f);if(c)return c}}catch(e){}return null}
const say=w=>{try{window.daniCards2.speak(w)}catch(x){}};
function hide(){const b=document.getElementById('wt-box');if(b)b.remove();clearTimeout(hideT)}
function ul(s,w){const e=esc(s),r=new RegExp('('+forms(w).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\w*','i');return e.replace(r,'<u>$&</u>')}
function place(b,rect){const W=document.documentElement.clientWidth,bw=Math.min(340,W-16);b.style.width=bw+'px';b.style.visibility='hidden';b.style.left='0px';b.style.top='0px';
 const bh=b.offsetHeight,cx=rect.left+rect.width/2+window.pageXOffset;let left=Math.max(8+window.pageXOffset,Math.min(cx-bw/2,window.pageXOffset+W-bw-8));
 const below=rect.bottom+bh+16<window.innerHeight||rect.top-bh-16<0;const top=below?rect.bottom+window.pageYOffset+10:rect.top+window.pageYOffset-bh-10;
 b.style.left=left+'px';b.style.top=top+'px';const ar=b.querySelector('.wt-ar');if(ar){ar.style.left=Math.max(14,Math.min(bw-14,cx-left))+'px';ar.className='wt-ar '+(below?'up':'dn')}b.style.visibility='visible'}
function css(){if(document.getElementById('wt-css'))return;const s=document.createElement('style');s.id='wt-css';s.textContent='#wt-box{position:absolute;z-index:9000;background:var(--card,#fff);color:var(--tx,#222);border:1px solid var(--b,#ccc);border-radius:16px;padding:10px 12px;box-shadow:0 8px 28px #0004;font-size:14px;line-height:1.6}#wt-box .wt-ar{position:absolute;width:14px;height:14px;background:inherit;border:1px solid var(--b,#ccc);transform:translateX(-50%) rotate(45deg)}#wt-box .wt-ar.up{top:-8px;border-right:0;border-bottom:0}#wt-box .wt-ar.dn{bottom:-8px;border-left:0;border-top:0}#wt-box .wt-h{direction:ltr;display:flex;align-items:center;gap:6px;flex-wrap:wrap}#wt-box .wt-w{font-size:18px;font-weight:700}#wt-box .wt-s{display:inline-flex;width:30px;height:30px;border-radius:50%;align-items:center;justify-content:center;border:0;background:var(--ac,#1e90ff);color:#fff;font-size:15px;padding:0;min-height:0;cursor:pointer}#wt-box .wt-x{margin-left:auto;background:none;border:0;color:var(--m,#888);font-size:16px;padding:0 4px;min-height:0;cursor:pointer}#wt-box .wt-m{font-size:15px;margin-top:2px}#wt-box .wt-d,#wt-box .wt-e{margin-top:4px;color:var(--m,#777);font-size:13px}#wt-box .wt-e i{display:block;font-style:normal}#wt-box .wt-e u{text-decoration:underline;color:var(--tx,#222)}#wt-box .wt-f{display:flex;gap:6px;margin-top:8px;align-items:center;flex-wrap:wrap}#wt-box .wt-f input{flex:1;min-width:90px}';document.head.appendChild(s)}
function show(w,rect){css();const c=find(w);hide();last=w;const b=document.createElement('div');b.id='wt-box';b.setAttribute('role','dialog');
 const hd=(word,ipa,pos)=>'<div class="wt-h"><span class="wt-w" dir="ltr">'+esc(word)+'</span>'+(ipa?'<span class="m" dir="ltr">'+esc(ipa)+'</span>':'')+(pos?'<span class="m">'+esc(pos)+'</span>':'')+'<button class="wt-s" data-a="wt_say" data-w="'+esc(word)+'" aria-label="'+T('شنیدن دوباره','Hear again')+'">🔊</button><button class="wt-x" data-a="wt_x" aria-label="'+T('بستن','Close')+'">✕</button></div>';
 let h='<div class="wt-ar up"></div>';
 if(c){const m=c.fa||c.a||'',ex=(c.ex&&c.ex[0])||null,syn=Array.isArray(c.syn)?c.syn.join('، '):(c.syn||'');
  h+=hd(c.q,c.ipa,c.pos)+'<div class="wt-m" dir="auto">'+esc(String(m).slice(0,160))+'</div>'+(c.def?'<div class="wt-d" dir="ltr">'+esc(String(c.def).slice(0,160))+'</div>':'')+(ex&&ex.en?'<div class="wt-e" dir="ltr">“'+ul(ex.en,c.q)+'”'+(ex.fa?'<i dir="auto">'+esc(ex.fa)+'</i>':'')+'</div>':'')+(syn?'<div class="wt-d" dir="auto">≈ '+esc(String(syn).slice(0,100))+'</div>':'')}
 else h+=hd(w,'','')+'<div class="wt-d">'+T('در کارت‌هایت نیست','Not in your cards')+'</div><div class="wt-f"><input id="wt-m" dir="auto" maxlength="120" placeholder="'+T('معنی فارسی…','Meaning…')+'"><button class="chip sm" data-a="wt_add" data-w="'+esc(w)+'">➕ '+T('افزودن','Add')+'</button></div><div class="wt-f"><a class="chip sm" target="_blank" rel="noopener" href="https://dictionary.cambridge.org/dictionary/english/'+encodeURIComponent(w)+'">🌐 '+T('دیکشنری','Dictionary')+'</a></div>';
 b.innerHTML=h;document.body.appendChild(b);place(b,rect);if(autoOn())say(c?c.q:w);
 clearTimeout(hideT);hideT=setTimeout(()=>{const i=document.getElementById('wt-m');if(!i||!i.value)hide()},16000)}
function check(){try{if(!on())return;const s=window.getSelection();if(!s||s.isCollapsed||!s.rangeCount)return;const t=String(s.toString()).trim();if(!RE.test(t))return;
 const n=s.anchorNode&&(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement);if(!n||n.closest('input,textarea,select,[contenteditable],#wt-box,button'))return;if(!n.closest('#pg,.modal,.crs-lesson,.c'))return;
 const w=t.replace(/[’]/g,"'").toLowerCase();if(w===last&&document.getElementById('wt-box'))return;show(w,s.getRangeAt(0).getBoundingClientRect())}catch(e){}}
document.addEventListener('selectionchange',()=>{clearTimeout(tmr);tmr=setTimeout(check,450)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest||e.target.closest('#wt-box'))return;const b=document.getElementById('wt-box');if(b&&!(document.getElementById('wt-m')&&document.getElementById('wt-m').value))setTimeout(()=>{const s=getSelection();if(!s||s.isCollapsed)hide()},350)},true);
H.wt_x=hide;
H.wt_say=e=>say(e.dataset.w);
H.wt_add=e=>{const w=e.dataset.w,i=document.getElementById('wt-m'),m=(i&&i.value||'').trim().slice(0,120);if(!m)return toast(T('معنی را بنویس','Write the meaning'),1);
 const A=zAX();if(A.cards.length>=6000)return toast(T('حداکثر ۶۰۰۰ کارت','Max 6000 cards'),1);
 A.cards.push({id:'c'+uid(),deck:'Words',q:w,a:m,fa:m,ease:2.5,ivl:0,reps:0,lap:0,due:todayISO(),created:todayISO(),ag:''});hide();zcommit();toast(T('به کارت‌ها اضافه شد','Added to cards'))};
H.wt_tog=()=>{db.set.wtap=on()?0:1;save();try{modal(window.daniCards2.voiceModal())}catch(e){}render()};
H.wt_auto=()=>{db.set.wtsnd=autoOn()?0:1;save();try{modal(window.daniCards2.voiceModal())}catch(e){}};
window.daniWordTap={on,find,show,hide,forms};
})();
