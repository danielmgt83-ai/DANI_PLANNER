/* v151 — آکادمی: یادگیری (یک نمای درختی؛ مرور/کارت/خطا/نشانک از داخل درس‌ها) | آزمون | منابع (یکی) | ورود و مدیریت (جدا).
   v148 — آکادمی: ۴ بخش به‌جای ۷+۸ زبانه (فقط جابه‌جایی؛ هیچ قابلیت و داده‌ای حذف نمی‌شود)
   یادگیری (درس‌ها · دوره‌ها) | مرور (صف مرور · فلش‌کارت · دفترچه خطا · نشانک) | آزمون (مرکز آزمون · ثبت دستی · گزارش) | منابع (منابع من · منابع دوره‌ها · ورود و مدیریت).
   زبانه‌های قدیمی همان صفحه‌ها را نشان می‌دهند؛ فقط ردیف دوم/دوم‌گانه‌ی تکراری پنهان است. این فایل باید بعد از academy.js، courses.js و افزونه‌ی «درس‌ها» بارگذاری شود. */
(function(){'use strict';
const T=window.daniT||function(a){return a};
/* هر نما: [کلید، گروه، زبانه‌ی پلنر (zMS.acd.tab)، زبانه‌ی دوره‌ها (CR.tab)، فارسی، انگلیسی] */
const V=[['courses','A','courses','home','درس‌ها','Subjects'],['learn','A','learn','','درس‌های قدیمی','Old lessons'],
 ['review','A','review','','صف مرور','Review queue'],['cards','A','cards','','فلش‌کارت‌ها','Flashcards'],['errors','A','courses','errors','دفترچه خطا','Error notebook'],['bm','A','courses','review','نشانک و یادداشت','Bookmarks'],
 ['quiz','C','courses','quiz','مرکز آزمون','Exam center'],['tests','C','tests','','ثبت دستی','Manual log'],['report','C','courses','report','گزارش پیشرفت','Progress report'],['rep2','C','report','','گزارش یادگیری','Learning report'],
 ['sources','D','courses','sources','منابع','Resources'],['res','D','res','','منابع من','My resources'],['manage','M','courses','manage','ورود و مدیریت','Import & manage']];
const G=[['A','🎓','یادگیری','Learn'],['C','🎯','آزمون','Exams'],['D','📚','منابع','Resources'],['M','⚙','ورود و مدیریت','Import & manage']];
const RV=['review','cards','errors','bm','learn'];
const CRs=()=>{try{return window.daniCourses&&window.daniCourses.state}catch(e){return null}};
function cur(){const z=(zMS.acd&&zMS.acd.tab)||'',c=CRs(),ct=c?c.tab:'';
 if(z==='courses'){const m=V.find(v=>v[2]==='courses'&&v[3]===ct);if(m)return m;
   return V[0]}
 return V.find(v=>v[2]===z&&!v[3])||V[0]}
const dueN=()=>{try{return srsDue().length}catch(e){return 0}};
const errN=()=>{try{const c=CRs();return c?c.cache.errors.filter(e=>!e.resolved).length:0}catch(e){return 0}};
const oldOn=()=>{try{const x=extIndex().find(i=>i.id==='acadlessons');return !!x&&x.on!==false}catch(e){return false}};
function tabsHTML(){const c=cur(),g=c[1];
 const top=G.map(x=>{const first=V.find(v=>v[1]===x[0]);const n=x[0]==='A'?dueN()+errN():0;
   return'<button class="chip '+(g===x[0]?'on':'')+'" data-a="acd3_go" data-k="'+first[0]+'">'+x[1]+' '+T(x[2],x[3])+(n?' ('+fa(n)+')':'')+'</button>'}).join('');
 let sub='';
 if(false&&g==='A'&&RV.indexOf(c[0])>=0){const ks=['courses','review','cards','errors','bm'].concat(oldOn()?['learn']:[]);
  sub=ks.map(k=>{const v=V.find(x=>x[0]===k);return'<button class="chip sm '+(k===c[0]?'on':'')+'" data-a="acd3_go" data-k="'+k+'">'+(k==='courses'?'‹ ':'')+T(v[4],v[5])+'</button>'}).join('')}
 else if(g==='D'||g==='M')sub=V.filter(v=>v[1]==='D'||v[1]==='M').map(v=>'<button class="chip sm '+(v[0]===c[0]?'on':'')+'" data-a="acd3_go" data-k="'+v[0]+'">'+T(v[4],v[5])+'</button>').join('');
 else if(g==='C')sub=V.filter(v=>v[1]==='C').map(v=>'<button class="chip sm '+(v[0]===c[0]?'on':'')+'" data-a="acd3_go" data-k="'+v[0]+'">'+T(v[4],v[5])+'</button>').join('');
 return(sub?'<div class="mrow a3sub">'+sub+'</div>':'')}
H.acd3_go=e=>{const v=V.find(x=>x[0]===e.dataset.k);if(!v)return;const c=CRs();
 /* v212: از درس/دوره که بیرون می‌روی، جای خواندن (و اسکرول) یادت بماند؛ «↩ برگشت» همان‌جا برمی‌گرداند */
 if(v[0]!=='courses'&&c&&zMS.acd.tab==='courses'&&!c.quiz&&(c.lessonId||c.courseId)){try{daniCourses.nav.push({zt:'courses',tab:c.tab||'courses'})}catch(x){}}if(v[0]==='courses'&&c){c.courseId='';c.lessonId=''}
 if(v[2]==='courses'&&c&&typeof H.crs_tab==='function'){zMS.acd.tab='courses';H.crs_tab({dataset:{k:v[3]}});try{render()}catch(x){}return}
 try{if(c&&c.quiz&&typeof H.crs_qpause==='function'){}}catch(x){}
 zMS.acd.tab=v[2];try{render()}catch(x){console.error(x)}window.scrollTo(0,0)};
/* نشانگر «ردیف تب دوره‌ها» ( #crs>.c:first-child ) و تب‌های قدیمی با CSS پنهان می‌شود */
(function css(){if(document.getElementById('acd3-css'))return;const s=document.createElement('style');s.id='acd3-css';
 s.textContent='#crs>.c:first-child{display:none!important}.a3sub{margin-top:6px}.chip.sm{font-size:.82em;padding:4px 10px}.a3top .chip{font-weight:600}';document.head.appendChild(s)})();
try{acdTabs=tabsHTML}catch(e){console.error('acd3',e)}

/* v234: آکادمی = صفحه‌ی اصلی با کاشی‌های بزرگ + صفحه‌ی جدا برای هر بخش با «‹ آکادمی» (مثل ابزارها) */
const AH={home:false}; /* فقط با ورود از منو (H.go) true می‌شود */
const E_=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TILES=[['courses','📚','#3b82f6','دوره‌ها','Courses',()=>{const c=CRs();return c?fa(c.cache.courses.length)+' '+T('دوره · ','courses · ')+fa(c.cache.lessons.length)+' '+T('درس','lessons'):''}],
 ['review','🃏','#8b5cf6','مرور لغات','Vocabulary',()=>fa(dueN())+' '+T('کارت برای مرور','cards due')],
 ['errors','⚠','#ef4444','دفترچه خطا','Error notebook',()=>fa(errN())+' '+T('اشتباه باز','open')],
 ['quiz','🎯','#f59e0b','آزمون','Exams',()=>T('آزمون تازه بساز','Build an exam')],
 ['bm','🔖','#10b981','نشانک و یادداشت','Bookmarks',()=>{const c=CRs();return c?fa((c.cache.bookmarks||[]).length+(c.cache.notes||[]).length)+' '+T('مورد','items'):''}],
 ['sources','⚙','#64748b','منابع و مدیریت','Library & setup',()=>T('ورود دوره، فایل‌ها، منابع','Import, files, resources')]];
function contLesson(){try{const c=CRs();if(!c)return'';const p=(c.cache.progress||[]).filter(x=>x&&!x.done&&x.lastAt).sort((a,b)=>b.lastAt-a.lastAt)[0];if(!p)return'';const hd=(db.set&&db.set.acHid)||{};if(hd[p.id]>=p.lastAt)return'';const l=c.ix.lessons.get(p.id),k=l&&c.ix.courses.get(l.courseId);if(!l)return'';
  return'<div class="row" style="align-items:stretch"><button class="c a3cont sp" data-a="acd3_cont" data-c="'+E_(l.courseId)+'" data-l="'+E_(l.id)+'"><span class="tlico sm" style="background:#3b82f6">📘</span><span class="grow" dir="auto"><b>'+T('ادامه‌ی درس','Continue')+': '+E_(l.title||'')+'</b><span class="m"> '+E_(k?k.title:'')+'</span></span><span>'+T('›','‹')+'</span></button><button class="chip" data-a="crs_hidec" data-l="'+E_(l.id)+'" data-t="'+(+p.lastAt||0)+'" aria-label="'+T('پنهان','Hide')+'">✕</button></div>'}catch(e){return''}}
function launcher(){let nw=0;try{const A=zAX();nw=Math.min(A.nl==null?20:+A.nl||1e9,A.cards.filter(x=>!(x.reps||x.ivl||x.lap||x.dt)).length)}catch(e){}
 const due=dueN(),er=errN();
 return'<div class="c tlhd">'+daniH('🎓','آکادمی','Academy')+'<p class="m">'+T('یک بخش را لمس کن؛ صفحه‌ی خودش باز می‌شود.','Tap a section to open its own page.')+'</p></div>'
 +'<div class="c a3hero"><div class="a3nums"><div><b>'+fa(due)+'</b><span>🔁 '+T('مرور','Review')+'</span></div><div><b>'+fa(nw)+'</b><span>🆕 '+T('لغت جدید','New words')+'</span></div><div><b>'+fa(er)+'</b><span>⚠ '+T('خطای باز','Open errors')+'</span></div></div><button class="a3go" data-a="acd3_open" data-k="review">▶ '+T('شروع مرور امروز','Start today’s review')+'</button></div>'
 +contLesson()
 +'<div class="tlgrid">'+TILES.map(t=>'<button class="tltile" data-a="acd3_open" data-k="'+t[0]+'"><span class="tlico" style="background:'+t[2]+'">'+t[1]+'</span><b>'+t[3]+'</b><span class="m">'+t[4]+'</span><span class="tlst">'+E_(t[5]())+'</span></button>').join('')+'</div>'}
function backBar(){const v=cur(),t=TILES.find(x=>x[0]===v[0]||(x[0]==='sources'&&(v[1]==='D'||v[1]==='M'))||(x[0]==='quiz'&&v[1]==='C'))||TILES[0];
 return'<div class="row tlbar"><button class="tlbk" data-a="acd3_home" aria-label="'+E_(T('برگشت','Back'))+'">'+T('›','‹')+'</button><span class="tlico sm" style="background:'+t[2]+'">'+t[1]+'</span><b>'+t[3]+'</b> <span class="m">/ '+t[4]+'</span></div>'}
H.acd3_open=e=>{AH.home=false;H.acd3_go({dataset:{k:e.dataset.k}})};
H.acd3_home=()=>{try{const c=CRs();if(c&&c.quiz&&typeof H.crs_qpause==='function'){}}catch(x){}AH.home=true;try{render()}catch(x){}window.scrollTo(0,0)};
H.acd3_cont=e=>{AH.home=false;zMS.acd.tab='courses';try{H.crs_open({dataset:{c:e.dataset.c,l:e.dataset.l}})}catch(x){try{render()}catch(y){}}};
{const _pg=PG.acd;if(typeof _pg==='function')PG.acd=function(){const c=CRs();if(AH.home&&!(c&&c.quiz))return launcher();return backBar()+_pg.apply(this,arguments)}}
{const _g=H.go;if(typeof _g==='function')H.go=function(e){const d=e&&e.dataset;if(d&&d.p==='acd'&&page!=='acd')AH.home=true;return _g.apply(this,arguments)}}
try{const st=document.createElement('style');st.textContent='.a3hero{background:linear-gradient(135deg,#4338ca,#6366f1)!important;color:#fff}.a3nums{display:flex;gap:10px;margin-bottom:12px}.a3nums div{flex:1;background:rgba(255,255,255,.16);border-radius:16px;padding:10px;text-align:center}.a3nums b{font-size:26px;display:block}.a3nums span{font-size:11px}.a3go{display:block;width:100%;border:0;border-radius:16px;padding:12px;background:#fff;color:#4338ca;font:inherit;font-weight:700;cursor:pointer}.a3cont{display:flex;align-items:center;gap:12px;width:100%;text-align:start;border:0;font:inherit;color:inherit;cursor:pointer}.a3cont .grow{flex:1;min-width:0}';document.head.appendChild(st)}catch(e){}
window.daniAcd3={cur,V,G,AH};
})();
