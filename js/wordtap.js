/* v206/v207: لمس طولانی روی کلمه‌ی انگلیسی → حباب کوچک کنار خود کلمه (فلش‌دار): معنی، تلفظ، مثال، مترادف؛ 🔊 برای شنیدن دوباره؛ افزودن به کارت‌ها */
(function(){'use strict';
const T=window.daniT||function(a){return a};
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
  h+=hd(c.q,c.ipa,c.pos)+'<div class="wt-m" dir="auto">'+esc(String(m).slice(0,160))+'</div>'+(c.def?'<div class="wt-d" dir="ltr">'+esc(String(c.def).slice(0,160))+'</div>':'')+(ex&&ex.en?'<div class="wt-e" dir="ltr">“'+ul(ex.en,c.q)+'”'+(ex.fa?'<i dir="auto">'+esc(ex.fa)+'</i>':'')+'</div>':'')+(syn?'<div class="wt-d" dir="auto">≈ '+esc(String(syn).slice(0,100))+'</div>':'')+(c.ant?'<div class="wt-d" dir="auto">≠ '+esc(String(c.ant).slice(0,100))+'</div>':'')+(c.col?'<div class="wt-d" dir="auto">🔗 '+esc(String(c.col).slice(0,120))+'</div>':'')}
 else if(cget(w)){const o=cget(w);h+=hd(w,'','')+'<div class="wt-d">'+T('در کارت‌هایت نیست','Not in your cards')+'</div><div class="wt-net">'+infoHtml(w,o,1)+'</div>'}
 else h+=hd(w,'','')+'<div class="m" style="font-size:12px">📭 '+T('این کلمه هنوز در کارت‌ها و حافظهٔ آفلاینت نیست','This word is not in your cards or offline memory yet')+'</div><div class="wt-net"><button class="chip sm" data-a="wt_net" data-w="'+esc(w)+'">🌐 '+T('جستجو و ذخیره برای آفلاین','Look up & save offline')+'</button></div><details class="m" style="font-size:12px;margin-top:4px"><summary>✏️ '+T('افزودن دستی · دیکشنری','Add manually · dictionary')+'</summary><div class="wt-f"><input id="wt-m" dir="auto" maxlength="120" placeholder="'+T('معنی فارسی…','Meaning…')+'"><button class="chip sm" data-a="wt_add" data-w="'+esc(w)+'">➕ '+T('افزودن','Add')+'</button></div><div class="wt-f"><a class="chip sm" target="_blank" rel="noopener" href="https://dictionary.cambridge.org/dictionary/english/'+encodeURIComponent(w)+'">🌐 Cambridge</a></div><div style="font-size:11px">'+T('جستجوی آنلاین فقط خود کلمه را به سرویس‌های بیرونی می‌فرستد (dictionaryapi.dev، datamuse، mymemory).','Online lookup sends only the word to outside services (dictionaryapi.dev, datamuse, mymemory).')+'</div></details>';
 b.innerHTML=h;document.body.appendChild(b);place(b,rect);if(autoOn())say(c?c.q:w);
 clearTimeout(hideT);hideT=setTimeout(()=>{const i=document.getElementById('wt-m');if(!i||!i.value)hide()},16000)}
function check(){try{if(!on())return;const s=window.getSelection();if(!s||s.isCollapsed||!s.rangeCount)return;const t=String(s.toString()).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u00a0]/g,'').trim();if(!RE.test(t))return;
 const an=s.getRangeAt(0).commonAncestorContainer||s.anchorNode,n=an&&(an.nodeType===1?an:an.parentElement);if(!n||n.closest('input,textarea,select,[contenteditable],#wt-box'))return;if(n.closest('button')&&!n.closest('.crs-chs,.crs-lesson,.crs-q,#pg .c2card'))return;if(!n.closest('#pg,.modal,.crs-lesson,.c'))return;
 const w=t.replace(/[’]/g,"'").toLowerCase();if(w===last&&document.getElementById('wt-box'))return;show(w,s.getRangeAt(0).getBoundingClientRect())}catch(e){}}
document.addEventListener('selectionchange',()=>{clearTimeout(tmr);tmr=setTimeout(check,450)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest||e.target.closest('#wt-box'))return;const b=document.getElementById('wt-box');if(b&&!(document.getElementById('wt-m')&&document.getElementById('wt-m').value))setTimeout(()=>{const s=getSelection();if(!s||s.isCollapsed)hide()},350)},true);
async function jget(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}}
const q_=x=>esc(x);
/* v258: حافظه‌ی آفلاین — هر کلمه‌ای که یک‌بار جستجو شد روی گوشی می‌ماند */
const CK='dani_wtc';let CM=null;
function cload(){if(CM)return CM;try{CM=JSON.parse(localStorage.getItem(CK)||'{}')||{}}catch(e){CM={}}return CM}
function csave(){try{const k=Object.keys(CM);if(k.length>3000){k.sort((x,y)=>(CM[x].t||0)-(CM[y].t||0)).slice(0,k.length-3000).forEach(z=>delete CM[z])}localStorage.setItem(CK,JSON.stringify(CM))}catch(e){}}
function cget(w){const M=cload();for(const f of forms(w))if(M[f])return M[f];return null}
function cput(w,o){const M=cload();M[w]=Object.assign({t:Date.now()},o);csave()}
async function fetchInfo(w){
 let ipa='',def='',pos='',fa='',syn=[],ant=[],col=[],got=0;
 try{const d=await jget('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(w));got=1;const x=d&&d[0];if(x){ipa=x.phonetic||((x.phonetics||[]).find(p=>p.text)||{}).text||'';const m=(x.meanings||[])[0];if(m){pos=m.partOfSpeech||'';def=((m.definitions||[])[0]||{}).definition||''}(x.meanings||[]).forEach(mm=>{syn.push(...(mm.synonyms||[]));ant.push(...(mm.antonyms||[]));(mm.definitions||[]).forEach(d=>{syn.push(...(d.synonyms||[]));ant.push(...(d.antonyms||[]))})})}}catch(x){}
 const dm=async r=>{try{const d=await jget('https://api.datamuse.com/words?'+r+'='+encodeURIComponent(w)+'&max=8');got=1;return(d||[]).map(z=>z.word)}catch(x){return[]}};
 try{const [s2,a2,c1,c2]=await Promise.all([syn.length>=4?[]:dm('rel_syn'),ant.length?[]:dm('rel_ant'),dm('rel_jja'),dm('rel_jjb')]);syn.push(...s2);ant.push(...a2);col=[...c1.slice(0,4).map(z=>z+' '+w),...c2.slice(0,4).map(z=>w+' '+z)]}catch(x){}
 const uq=a=>[...new Set(a.filter(z=>z&&z.toLowerCase()!==w.toLowerCase()))].slice(0,8);syn=uq(syn);ant=uq(ant);
 try{const d=await jget('https://api.mymemory.translated.net/get?q='+encodeURIComponent(w)+'&langpair=en|fa');got=1;fa=(d&&d.responseData&&d.responseData.translatedText)||'';if(/MYMEMORY|QUERY LENGTH/i.test(fa))fa=''}catch(x){}
 return{ok:got,empty:!ipa&&!def&&!fa&&!syn.length&&!ant.length&&!col.length,ipa,def:def.slice(0,200),pos,fa,syn:syn.join(', '),ant:ant.join(', '),col:col.join(', ')}}
function infoHtml(w,o,off){const q=q_;return(o.ipa?'<div class="m" dir="ltr">'+q(o.ipa)+(o.pos?' · '+q(o.pos):'')+(off?' · 📴':'')+'</div>':(off?'<div class="m">📴 '+T('ذخیره‌شده روی گوشی','Saved on phone')+'</div>':''))+(o.fa?'<div class="wt-m" dir="auto">'+q(o.fa)+'</div>':'')+(o.def?'<div class="wt-d" dir="ltr">'+q(o.def)+'</div>':'')+(o.syn?'<div class="wt-d" dir="ltr"><b>'+T('مترادف','Synonyms')+':</b> '+q(o.syn)+'</div>':'')+(o.ant?'<div class="wt-d" dir="ltr"><b>'+T('متضاد','Antonyms')+':</b> '+q(o.ant)+'</div>':'')+(o.col?'<div class="wt-d" dir="ltr"><b>'+T('همنشین','Collocations')+':</b> '+q(o.col)+'</div>':'')+'<div class="wt-f"><button class="chip sm" data-a="wt_addn" data-w="'+q(w)+'" data-fa="'+q(o.fa)+'" data-ipa="'+q(o.ipa)+'" data-pos="'+q(o.pos)+'" data-def="'+q(o.def)+'" data-syn="'+q(o.syn)+'" data-ant="'+q(o.ant)+'" data-col="'+q(o.col)+'">➕ '+T('افزودن به کارت‌ها','Add to cards')+'</button></div>'}
H.wt_net=async e=>{const w=e.dataset.w,b=document.getElementById('wt-box'),o=b&&b.querySelector('.wt-net');if(!o)return;o.innerHTML='<span class="m">⏳ '+T('در حال جستجو…','Searching…')+'</span>';
 const r=await fetchInfo(w);
 if(!document.getElementById('wt-box')||!document.getElementById('wt-box').querySelector('.wt-net'))return;
 if(r.empty){o.innerHTML='<span class="m">'+(r.ok?T('نتیجه‌ای پیدا نشد','No result'):T('اینترنت نیست یا سرویس جواب نداد','No internet or the service did not answer'))+'</span>';return}
 cput(w,r);o.innerHTML=infoHtml(w,r,0)};
/* آماده‌سازی آفلاین کلمه‌های کارت‌ها (آهسته، قابل توقف) */
let PRE=0;
function preWords(){const A=zAX(),s=new Set();A.cards.forEach(c=>{const w=typeof c.q==='string'?c.q.trim().toLowerCase():'';if(RE.test(w)&&!cget(w))s.add(w)});return[...s]}
function preSt(t){const e=document.getElementById('wt-pre');if(e)e.textContent=t;const b=document.getElementById('wt-prebtn');if(b)b.textContent=PRE?'⏹ '+T('توقف','Stop'):'📥 '+T('آماده‌سازی آفلاین کارت‌ها','Prepare cards offline')}
H.wt_pre=async()=>{if(PRE){PRE=0;preSt(T('متوقف شد','Stopped'));return}
 const L=preWords();if(!L.length){preSt(T('همهٔ کلمه‌های کارت‌ها از قبل آفلاین‌اند','All card words are already offline'));return}
 PRE=1;let n=0,fail=0;const A=zAX();
 for(const w of L){if(!PRE)break;preSt(T('در حال آماده‌سازی… ','Preparing… ')+fa(String(n))+' / '+fa(String(L.length)));
  const r=await fetchInfo(w);if(!r.ok){if(++fail>=3){PRE=0;preSt(T('اینترنت نیست؛ بعداً دوباره بزن','No internet; try again later'));return}}else{fail=0;if(!r.empty){cput(w,r);const c=A.cards.find(c=>typeof c.q==='string'&&c.q.trim().toLowerCase()===w);if(c){['ipa','pos','def','syn','ant','col'].forEach(k=>{if(r[k]&&!c[k])c[k]=r[k]});if(r.fa&&!c.fa)c.fa=r.fa}}}
  n++;await new Promise(x=>setTimeout(x,350))}
 const done=PRE;PRE=0;try{zcommit()}catch(e){}preSt(done?T('تمام شد: ','Done: ')+fa(String(n))+' '+T('کلمه ذخیره شد','words saved'):T('متوقف شد؛ ','Stopped; ')+fa(String(n))+' '+T('کلمه ذخیره شد','words saved'))};
H.wt_addn=e=>{const d=e.dataset,A=zAX();if(A.cards.length>=6000)return toast(T('حداکثر ۶۰۰۰ کارت','Max 6000 cards'),1);const c={id:'c'+uid(),deck:'Words',q:d.w,a:d.fa||d.def||d.w,ease:2.5,ivl:0,reps:0,lap:0,due:todayISO(),created:todayISO(),ag:''};if(d.fa)c.fa=d.fa;if(d.ipa)c.ipa=d.ipa;if(d.pos)c.pos=d.pos;if(d.def)c.def=d.def;if(d.syn)c.syn=d.syn;if(d.ant)c.ant=d.ant;if(d.col)c.col=d.col;A.cards.push(c);hide();zcommit();toast(T('به کارت‌ها اضافه شد','Added to cards'))};
H.wt_x=hide;
H.wt_say=e=>say(e.dataset.w);
H.wt_add=e=>{const w=e.dataset.w,i=document.getElementById('wt-m'),m=(i&&i.value||'').trim().slice(0,120);if(!m)return toast(T('معنی را بنویس','Write the meaning'),1);
 const A=zAX();if(A.cards.length>=6000)return toast(T('حداکثر ۶۰۰۰ کارت','Max 6000 cards'),1);
 A.cards.push({id:'c'+uid(),deck:'Words',q:w,a:m,fa:m,ease:2.5,ivl:0,reps:0,lap:0,due:todayISO(),created:todayISO(),ag:''});hide();zcommit();toast(T('به کارت‌ها اضافه شد','Added to cards'))};
H.wt_tog=()=>{db.set.wtap=on()?0:1;save();try{modal(window.daniCards2.voiceModal())}catch(e){}render()};
H.wt_auto=()=>{db.set.wtsnd=autoOn()?0:1;save();try{modal(window.daniCards2.voiceModal())}catch(e){}};
window.daniWordTap={on,find,show,hide,forms};
})();
