"use strict";
/* DANI · review2.js (v167) — مرور موضوعی.
   - کارتِ درسی فقط وقتی وارد مرور می‌شود که درسش باز/مطالعه شده باشد (پیشرفت دارد) یا کاربر دستی «شروع مرور این مبحث» را بزند یا قبلاً مرورش کرده باشد.
   - محدوده‌ی مرور: همه‌ی بازشده‌ها / یک دوره / یک مبحث / «بسته‌ی پیشنهادی سازنده» (course.reviewGroups + flashcard.groups).
   - در محدوده‌ی انتخابی، کارت‌های هنوز موعدنرسیده هم می‌آیند (مرور اضافه)؛ هر کارتِ ردشده در همین نشست از صف بیرون می‌رود (جز «دوباره»).
   - «خودت را بسنج» در انتهای هر درس: همان مرور آن مبحث. */
(function(){'use strict';
const T=window.daniT||function(a){return a};
const E=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SC={k:'all',id:'',done:new Set(),md:'',nn:false};
const isNewC=c=>!(c.reps||c.ivl||c.lap||c.dt);
const CRs=()=>{try{return window.daniCourses&&window.daniCourses.state}catch(e){return null}};
const unl=()=>{const A=zAX();if(!A.unl||typeof A.unl!=='object'||Array.isArray(A.unl))A.unl={};return A.unl};
const rgs=cid=>{const A=zAX();return A.rg&&Array.isArray(A.rg[cid])?A.rg[cid]:[]};
/* v208: سه نوع کارت — لغت (در مرور روزانه) · مفهومی (فقط داخل درس/دوره، وقتی خودت بخواهی) · بی‌درس‌های کنارگذاشته (تا تصمیم کاربر) */
const shortLat=x=>{x=String(x||'').trim();return !/\{\{|[?؟]/.test(x)&&/^[A-Za-z][A-Za-z0-9' .-]{0,38}$/.test(x)&&x.split(/\s+/).length<=2};
const wordish=c=>{try{if(window.daniCards2&&window.daniCards2.isWord(c))return true}catch(e){}const q0=String(c.q||'');if(/\{\{/.test(q0)&&/[A-Za-z]{2}/.test(q0)&&!/[؀-ۿ]/.test(q0))return true;return(shortLat(c.q)&&String(c.a||'').length<=60)||(shortLat(c.a)&&String(c.q||'').length<=40&&!/\{\{/.test(String(c.q||'')))};
const kind=c=>c.kd==='w'||c.kd==='k'?c.kd:(wordish(c)?'w':'k');
const noLesson=c=>{if(!c.lid)return true;const C=CRs();return !!(C&&C.loaded&&!C.ix.lessons.get(c.lid))};
const parked=c=>!c.keep&&!!(c.cid||c.lid)&&noLesson(c)&&!(c.reps>0||c.last);
/* v209: مرور روزانه = «لغت‌های من» (کارت‌های دستی/بدون درس) + کارت‌های درس/دوره‌ای که خودت 🔔 زده‌ای؛ بقیه‌ی کارت‌های درس فقط داخل همان درس مرور می‌شوند */
const dly=()=>{const A=zAX();if(!A.dly||typeof A.dly!=='object'||Array.isArray(A.dly))A.dly={};return A.dly};
const inDaily=c=>kind(c)==='w'&&(!(c.cid||c.lid)||!!c.my||!!(c.lid&&dly()[c.lid])||!!(c.cid&&dly()[c.cid]));
function opened(c){if(parked(c))return false;if(!c.lid)return true;if(c.reps>0||c.last)return true;if(unl()[c.lid])return true;const C=CRs();if(!C)return true;if(!C.ix.lessons.get(c.lid))return true;return !!C.ix.progress.get(c.lid)}
function inGroup(c,cid,gid){if(c.cid!==cid)return false;if(Array.isArray(c.g)&&c.g.indexOf(gid)>=0)return true;const g=rgs(cid).find(x=>x.id===gid);return !!(g&&c.lid&&Array.isArray(g.l)&&g.l.indexOf(c.lid)>=0)}
function inScope(c){if(SC.k==='star')return!!c.st;if(SC.k==='all')return inDaily(c);if(SC.k==='ids')return SC.id.split(',').indexOf(c.id)>=0;if(SC.k==='lessons')return SC.id.split(',').indexOf(c.lid)>=0||!!(SC.xi&&SC.xi.has(c.id));if(SC.k==='course')return c.cid===SC.id;if(SC.k==='lesson')return c.lid===SC.id;if(SC.k==='group'){const i=SC.id.indexOf('|');return inGroup(c,SC.id.slice(0,i),SC.id.slice(i+1))}return true}
/* v245: فلش‌کارت = فقط لغت؛ نکته/گرامر فقط در «📝 نکته‌ها و گرامر» */
/* v246: کارت‌های قدیمیِ دوره‌ها یک‌بار نوع (لغت/نکته) می‌گیرند و ذخیره می‌شوند تا دیگر حدس‌زده نشوند */
function migKd(){try{const A=zAX();if(A.kdm)return;A.cards.forEach(c=>{if(c.cid&&c.kd!=='w'&&c.kd!=='k')c.kd=kind(c)});A.kdm=1;save()}catch(e){}}
const wOnly=c=>{if(!zAX().kdm)migKd();return SC.md==='cpt'||kind(c)==='w'};
const _d=srsDue;
srsDue=function(){
 if(SC.k==='all')return _d().filter(opened).filter(inDaily).filter(c=>!SC.nn||!isNewC(c));
 const due=_d(),rank=new Map(due.map((c,i)=>[c.id,i]));
 const l=zAX().cards.filter(srsOk).filter(c=>inScope(c)&&wOnly(c)&&opened(c)&&!SC.done.has(c.id));
 return l.sort((a,b)=>{const x=rank.has(a.id),y=rank.has(b.id);if(x!==y)return x?-1:1;return x?rank.get(a.id)-rank.get(b.id):a.due.localeCompare(b.due)})};
const _rate=zMA.acd.rate;
const cc=()=>{try{return window.daniCards2.cur()}catch(e){return srsDue()[0]}};
zMA.acd.rate=function(q){const c=cc(),rn0=+zAX().rn||0;
 /* v252: کارتِ تمام‌شده باید *قبل از* رندرِ _rate به done برود؛ وگرنه رندر کارتِ قبلی را دوباره می‌گیرد و «کلمهٔ قبلی + پاسخ کارت بعدی» دیده می‌شد */
 let pre=false;try{if(c&&SC.k!=='all'&&q!=='again'&&!SC.done.has(c.id)){const nx=window.daniCards2&&window.daniCards2.next?window.daniCards2.next(c,q):srsNext(c,q);if(nx&&!(nx.ls>=0)){SC.done.add(c.id);pre=true;if(window.daniCards2&&window.daniCards2.force)window.daniCards2.force(c.id)}}}catch(e){}
 const r=_rate.apply(this,arguments);if((+zAX().rn||0)===rn0){if(pre&&c){SC.done.delete(c.id);try{window.daniCards2.force('')}catch(e){}}return r}if(c&&SC.k!=='all'&&q!=='again'&&!(c.ls>=0))SC.done.add(c.id);
 /* v187: وقتی مرور یک مبحث تمام شد، تیک «مرور شد» برای آن مبحث می‌خورد و می‌ماند */
 if(SC.k==='lesson'&&SC.id&&c&&!srsDue().length){const A=zAX();A.rvd=A.rvd||{};A.rvd[SC.id]=todayISO();zcommit()}
 if(SC.k==='ids'&&SC.md==='new'&&c&&!srsDue().length){const A=zAX();A.rvd=A.rvd||{};const ids=SC.id.split(',');A.cards.filter(x=>ids.indexOf(x.id)>=0&&x.lid).forEach(x=>{A.rvd[x.lid]=todayISO()});zcommit()}
 return r};
function nextLesson(){const C=CRs();if(!C||SC.k!=='lesson'||!SC.id)return null;const l=C.ix.lessons.get(SC.id);if(!l)return null;
 const L=[...C.ix.lessons.values()].filter(x=>x.courseId===l.courseId).sort((a,b)=>(a.order||0)-(b.order||0));const i=L.findIndex(x=>x.id===l.id);return i>=0&&L[i+1]?L[i+1]:null}
function finishCard(){if(SC.k==='all'||cc())return'';if(zAX().la!==false&&srsDue().length)return'';const A=zAX(),n=SC.done.size,wait=srsDue().length,nx=nextLesson(),ok=SC.k==='lesson'&&A.rvd&&A.rvd[SC.id];
 return'<div class="c" id="rvfin"><h3>🎉 '+T('مرور این محدوده تمام شد','This scope is finished')+(ok?' ✓':'')+'</h3><p class="m">'+fa(n)+' '+T('کارت مرور شد','cards reviewed')+(wait?' · '+fa(wait)+' '+T('کارتِ «دوباره» بعداً برمی‌گردد','“Again” cards return later'):'')+'</p><div class="row" style="flex-wrap:wrap;gap:8px">'
 +(nx?'<button class="p" data-a="rv_next" data-c="'+E(nx.courseId)+'" data-l="'+E(nx.id)+'">'+T('درس بعد ←','Next lesson →')+' <small dir="auto">'+E(nx.title||'')+'</small></button>':'<button class="p" data-a="rv_k" data-k="all">'+T('بازگشت به همه‌ی مرورها','Back to all reviews')+'</button>')
 +'<button data-a="rv_again">🔁 '+T('مرور دوباره‌ی همین کلمات','Review these again')+'</button></div><p class="m">'+T('مرور دوباره‌ی همان روز فاصله‌ی زمانی کارت‌ها را زیاد نمی‌کند؛ فقط «دوباره» اثر دارد. تیک مرورِ مبحث می‌ماند.','Re-reviewing the same day does not push intervals; only “Again” counts. The topic tick stays.')+'</p></div>'}
H.rv_again=()=>{SC.done=new Set();render()};
H.rv_next=e=>{const c=e.dataset.c,l=e.dataset.l;if(!l)return;SC.done=new Set();try{zMS.acd.tab='courses'}catch(x){}try{H.crs_open({dataset:{c,l}})}catch(x){render()}};

function setScope(k,id){SC.xi=null;SC.nm='';SC.md='';SC.nn=false;SC.k=k||'all';SC.id=id||'';SC.done=new Set();try{zMS.acd.tab='review'}catch(e){}}
function goReview(){try{H.acd3_go({dataset:{k:'review'}})}catch(e){try{zMS.acd.tab='review'}catch(x){}}render()}
/* آماره‌ها */
function stats(){const A=zAX(),C=CRs(),all=A.cards.filter(srsOk).filter(c=>kind(c)==='w'),op=all.filter(opened),by=new Map();
 all.forEach(c=>{if(!c.lid)return;let o=by.get(c.lid);if(!o){o={n:0,op:0,cid:c.cid,deck:c.deck};by.set(c.lid,o)}o.n++;if(opened(c))o.op++});
 return{all,op,by,C}}
const lname=(l,c)=>{const k=c.deck||'';const i=k.indexOf(' › ');return i>=0?k.slice(i+3):(l||'')};
/* v263: کنار لغت‌های تازه‌ی هر روز، چند لغتِ مشکل‌دارِ روزهای قبل همان دوره هم بیاید */
const XN=()=>{const n=zAX().xn;return n==null?8:+n};
function hardScore(c,t){let s=0;if(c.st)s+=100;s+=(+c.lap||0)*10;s+=Math.max(0,2.5-(+c.ease||2.5))*15;if(c.due&&c.due<=t)s+=6;if(c.ag){const d=(Date.parse(t)-Date.parse(c.ag))/864e5;if(d>=0&&d<=7)s+=5}if(c.qe&&c.qd){const d=(Date.parse(t)-Date.parse(c.qd))/864e5;if(d>=0&&d<=14)s+=Math.min(+c.qe,3)*8}return s}
function extra(cid,ids){try{SC.xi=null;const n=XN();if(!n||!cid)return 0;const t=todayISO(),inS=new Set(ids||[]);
  const l=zAX().cards.filter(c=>c.cid===cid&&c.lid&&!inS.has(c.lid)&&(c.reps>0||c.last)&&!parked(c)&&srsOk(c)&&kind(c)==='w').map(c=>[c,hardScore(c,t)]).filter(x=>x[1]>=6).sort((a,b)=>b[1]-a[1]).slice(0,n);
  if(l.length)SC.xi=new Set(l.map(x=>x[0].id));return l.length}catch(e){return 0}}
H.rv_xn=e=>{const A=zAX(),o=[0,5,8,12],i=o.indexOf(XN());A.xn=o[(i+1)%o.length];zcommit();if(e&&e.textContent!=null)e.textContent=(e.dataset&&e.dataset.s)?'📌 '+(A.xn?fa(A.xn):T('خاموش','off')):'📌 '+T('لغت‌های مشکل‌دار قبلی کنار درس: ','Earlier hard words beside the lesson: ')+(A.xn?fa(A.xn):T('خاموش','off'));if(e&&e.dataset&&e.dataset.s)toast(A.xn?T('کنار هر درس تا ','Up to ')+fa(A.xn)+T(' لغت مشکل‌دار قبلی می‌آید',' earlier hard words will come with each lesson'):T('لغت‌های قبلی کنار درس خاموش شد','Earlier words beside the lesson turned off'))};
function scopeCard(){const A=zAX();if(!A.cards.length)return'';const nm=(()=>{try{const C=CRs();if(SC.k==='course'){const k=C.ix.courses.get(SC.id);return k&&k.title}if(SC.k==='lesson'){const l=C.ix.lessons.get(SC.id);return l&&l.title}if(SC.k==='lessons'&&SC.nm)return SC.nm;}catch(e){}return''})();
 const xs=(SC.k==='lessons'&&SC.xi&&SC.xi.size)?' + '+fa(SC.xi.size)+' '+T('مشکل‌دار قبلی','earlier hard'):'';
 const lb=(nm||{star:T('⭐ سخت‌ها','⭐ Hard ones'),all:T('همه‌ی بازشده‌ها','All opened'),course:T('یک دوره','A course'),lesson:T('یک مبحث','A topic'),lessons:T('چند مبحث','Topics'),group:T('بسته‌ی پیشنهادی','Suggested pack'),ids:T('گروه انتخابی','Chosen group')}[SC.k]||'')+xs;
 return'<div class="row np" style="margin:0 2px 6px"><button class="chip sm'+(SC.sc?' on':'')+'" data-a="rv_sc">📚 '+T('محدوده','Scope')+': '+lb+' '+(SC.sc?'▴':'▾')+'</button></div>'+(SC.sc?scopeFull():'')}
function scopeFull(){const s=stats(),A=zAX(),C=s.C;
 const cname=cid=>{try{const k=C.ix.courses.get(cid);return k?k.title:(cid||T('سایر کارت‌ها','Other cards'))}catch(e){return cid||''}};
 const cs=[];s.all.forEach(c=>{const k=c.cid||'';if(cs.indexOf(k)<0)cs.push(k)});
 const row=(on,act,attrs,txt,n,dim)=>'<button class="rvr'+(on?' on':'')+(dim?' dim':'')+'" data-a="'+act+'" '+attrs+'><span dir="auto">'+txt+'</span><small>'+fa(n)+'</small></button>';
 let h='<div class="c rvsheet" id="rvscope">'+row(SC.k==='all','rv_k','data-k="all"','📚 '+T('مرور روزانه (لغت‌های من + درس‌های 🔔)','Daily review (my words + 🔔 lessons)'),s.op.length);
 {const ns=A.cards.filter(c=>c.st).length;if(ns||SC.k==='star')h+=row(SC.k==='star','rv_k','data-k="star"','⭐ '+T('فقط سخت‌ها (علامت‌زده‌ها)','Only hard ones (starred)'),ns)}
 cs.forEach(cid=>{const ls=[];s.by.forEach((o,lid)=>{if((o.cid||'')===cid)ls.push([lid,o])});const n=s.all.filter(c=>(c.cid||'')===cid&&opened(c)).length;
  const isIn=(SC.k==='course'&&SC.id===cid)||((SC.k==='lesson'||SC.k==='lessons')&&String(SC.id).split(',').some(x=>ls.some(y=>y[0]===x)));
  h+='<div class="rvch">'+row(SC.k==='course'&&SC.id===cid,'rv_pc','data-c="'+E(cid)+'"',E(cname(cid)),n)
   +'<details'+(isIn?' open':'')+'><summary class="m" style="cursor:pointer;margin:2px 8px">▾ '+fa(ls.length)+' '+T('درس','lessons')+'</summary>'+(()=>{const lrow=([lid,o])=>{const lk=o.op===0&&!unl()[lid];return row(SC.k==='lesson'&&SC.id===lid,'rv_pl','data-l="'+E(lid)+'"','↳ '+(lk?'🔒 ':'')+E(lname(lid,{deck:o.deck})),o.n,lk)};
    const co=C.ix.courses.get(cid),chs=(co&&co.chapters)||[],chOf=lid=>{const L=C.ix.lessons.get(lid);return L?L.chapterId:''};
    if(chs.length<2)return ls.map(lrow).join('');
    let out='';const used=new Set();
    chs.forEach(ch=>{const g=ls.filter(x=>chOf(x[0])===ch.id);if(!g.length)return;g.forEach(x=>used.add(x[0]));const ids=g.map(x=>x[0]).join(',');
     out+=row(SC.k==='lessons'&&SC.id===ids,'rv_ph','data-l="'+E(ids)+'" data-n="'+E(ch.title)+'"','📂 '+E(ch.title),g.reduce((n,x)=>n+x[1].n,0))+g.map(lrow).join('')});
    return out+ls.filter(x=>!used.has(x[0])).map(lrow).join('')})()+'</details></div>'});
 try{const q=window.daniCourses.api.qDueCount();if(q)h+='<button class="rvr" data-a="rv_qrev"><span>🧩 '+T('مرور سؤال‌های غلط امروز','Review missed questions today')+'</span><small>'+fa(q)+'</small></button>'}catch(e){}
 const hid=s.all.length-s.op.length;
 if(hid>0)h+='<p class="m">🔒 '+fa(hid)+' '+T('کارت از درس‌هایی که هنوز باز نکرده‌ای کم‌رنگ است؛ با لمسش مرورش فعال می‌شود.','cards belong to lessons you have not opened (dimmed); tap one to start reviewing it.')+'</p>';
 if(SC.k!=='all'){const n=srsDue().length;h+='<p class="m">'+(n?fa(n)+' '+T('کارت در این محدوده','cards in this scope'):'✓ '+T('این محدوده تمام شد','This scope is finished'))+'</p>'}
 return h+'</div>'}
H.rv_pc=e=>{SC.k='course';SC.id=e.dataset.c||'';SC.done=new Set();SC.sc=false;try{zMS.acd.tab='review'}catch(x){}render()};
H.rv_ph=e=>{const ids=(e.dataset.l||'').split(',').filter(Boolean);if(!ids.length)return;ids.forEach(l=>{unl()[l]=1});zcommit();SC.k='lessons';SC.id=ids.join(',');SC.nm=e.dataset.n||'';SC.done=new Set();SC.sc=false;try{zMS.acd.tab='review'}catch(x){}render()};
H.rv_pl=e=>{const l=e.dataset.l;if(!l)return;unl()[l]=1;zcommit();SC.k='lesson';SC.id=l;SC.done=new Set();SC.sc=false;try{zMS.acd.tab='review'}catch(x){}render()};
/* v188: «وضعیت کارت‌ها» — جدید / یادگیری / موعد مرور / مسلط، با فهرست هر گروه */
let OPEN='';
function bucket(c,t){if(!c.reps&&!c.ivl&&!c.lap&&!c.dt)return'n';if(c.ls>=0||(c.dt&&c.dt>Date.now()))return'l';if(c.due<=t)return'r';if((+c.ivl||0)>=21)return'm';return'z'}
function statusInline(){const A=zAX();if(!A.cards.length)return'';const t=todayISO();
 const l=A.cards.filter(srsOk).filter(c=>(SC.k==='ids'||inScope(c))&&wOnly(c)&&opened(c)),g={n:[],l:[],r:[],m:[],z:[]};l.forEach(c=>g[bucket(c,t)].push(c));
 /* v254: در جلسه‌ی درس/چند مبحث، شمارنده‌ها همان «صف جلسه»‌اند (کارتِ مرور-دوباره هم موعد ندارد و قبلاً همه ۰ بود) */
 if(SC.k!=='all'){try{const q=srsDue(),dn=l.filter(c=>SC.done.has(c.id));if(q.length){['n','l','r','m','z'].forEach(k=>g[k]=[]);q.forEach(c=>g[(c.ls>=0||(c.dt&&c.dt>Date.now()))?'l':((!c.reps&&!c.ivl&&!c.lap)?'n':'r')].push(c));g.z=dn}}catch(e){}}
 if(!l.length)return'';const tot=l.length,pc=x=>(g[x].length*100/tot).toFixed(1)+'%';
 const tile=(k,cls,lb)=>'<button class="tile '+cls+(OPEN===k?' on':'')+'" data-a="rv_tile" data-k="'+k+'"><b>'+fa(g[k].length)+'</b><small>'+lb+'</small></button>';
 let h='<div class="rvst"><div class="t">'
  +tile('n','tn',T('جدید','New'))+tile('l','tl',T('یادگیری','Learning'))+tile('r','tr',T('موعد مرور','Due'))+tile('m','tm','🏆 '+T('مسلط','Mastered'))+'</div>'
  +'<div class="bar"><i style="width:'+pc('n')+';background:#60a5fa"></i><i style="width:'+pc('l')+';background:#ef4444"></i><i style="width:'+pc('r')+';background:#10b981"></i><i style="width:'+pc('z')+';background:#9ca3af"></i><i style="width:'+pc('m')+';background:#f59e0b"></i></div>'
  +'<div class="m" style="font-size:12px">'+T('امروز','Today')+' '+fa(A.rl[t]||0)+' '+T('مرور شد','reviewed')+' · '+fa(tot)+' '+T('کارت','cards')+'</div>'
  +(()=>{const lim=A.nl==null?20:+A.nl,u=(A.nlc&&A.nlc.d===t)?A.nlc.n:0;return'<div class="row np" style="margin:4px 0"><button class="chip sm" data-a="c2_nl">🆕 '+T('لغت جدید امروز','New today')+' '+fa(u)+(lim?' / '+fa(lim):' · '+T('بدون سقف','no cap'))+' ✎</button></div>'})();
 if(OPEN&&g[OPEN]){const L=g[OPEN],ex={n:T('هنوز ندیده‌ای','Not seen yet'),l:T('«دوباره/سخت» زده‌ای و هنوز جا نیفتاده','Marked Again/Hard, not settled yet'),r:T('وقت مرورشان رسیده','Due for review'),m:T('دیگر نمی‌مانند؛ فاصله‌ی مرورشان بلند است','Well known; long intervals')}[OPEN];
  h+='<p class="m" style="margin:10px 0 2px"><b>'+ex+'</b></p>'+(L.length?L.slice(0,30).map(c=>{const tg=c.lap>0?'<span class="tg">'+T('دوباره','Again')+' ×'+fa(c.lap)+'</span>':'';return'<div class="rw"><span dir="auto">'+E(String(c.q).replace(/\{\{|\}\}/g,'').slice(0,60))+' <small dir="auto">· '+E(String(c.fa||c.a||'').slice(0,40))+'</small></span>'+tg+'</div>'}).join('')+(L.length>30?'<p class="m">+ '+fa(L.length-30)+' '+T('کارت دیگر','more')+'</p>':'')+'<button class="p" style="margin-top:8px;width:100%" data-a="rv_tgo" data-k="'+OPEN+'">🔁 '+fa(L.length)+' '+T('کارت را الان مرور کن','cards: review now')+'</button>':'<p class="m">'+T('خالی است ✓','Empty ✓')+'</p>')}
 return h+'</div>'}
window.daniRvStatus=statusInline;
H.rv_sc=()=>{SC.sc=!SC.sc;render()};
H.rv_tile=e=>{const k=e.dataset.k;OPEN=OPEN===k?'':k;render()};
H.rv_tgo=e=>{const A=zAX(),t=todayISO(),L=A.cards.filter(srsOk).filter(c=>(SC.k==='ids'||inScope(c))&&wOnly(c)&&opened(c)&&bucket(c,t)===e.dataset.k);if(!L.length)return;
 L.forEach(c=>{if(c.ls>=0){c.dt=0;c.rn=0}});SC.k='ids';SC.id=L.map(c=>c.id).join(',');SC.done=new Set();OPEN='';zcommit();render()};
function qrevCard(){try{const n=window.daniCourses.api.qDueCount();if(!n)return'';return'<div class="c"><div class="row"><b class="sp" dir="auto">🧩 '+T('مرور سؤال‌های امروز','Question review today')+' <span class="m">('+fa(n)+')</span></b><button class="p" data-a="rv_qrev">'+T('شروع','Start')+'</button></div><div class="m">'+T('سؤال‌هایی که غلط زدی، در زمان درست برمی‌گردند.','Questions you missed come back at the right time.')+'</div></div>'}catch(e){return''}}
H.rv_qrev=()=>{const C=window.daniCourses.state;C.ev='self';C.edue=true;C.es='';H.acd3_go({dataset:{k:'errors'}})};
function parkCard(){const A=zAX(),n=A.cards.filter(srsOk).filter(parked).length;if(!n)return'';
 return'<div class="c" id="rvpark"><div class="row" style="align-items:center"><span dir="auto">🧹 '+fa(n)+' '+T('کارتِ بدون درس از مرور امروز کنار گذاشته شد','cards without a lesson were set aside from today’s review')+'</span><button class="chip sm" data-a="rv_pk">'+T('بررسی','Review')+'</button></div></div>'}
function parkSheet(){const A=zAX(),G=new Map();A.cards.filter(srsOk).filter(parked).forEach(c=>{const k=c.deck||'';G.set(k,(G.get(k)||0)+1)});
 let h='<div style="max-width:440px">'+daniH('🧹','کارت‌های بدون درس','Cards without a lesson')+'<p class="m">'+T('این کارت‌ها به هیچ درسی وصل نیستند، پس وارد مرور امروز نمی‌شوند. برای هر گروه تصمیم بگیر؛ چیزی خودکار پاک نمی‌شود.','These cards are not linked to a lesson, so they stay out of today’s review. Decide per group; nothing is deleted automatically.')+'</p>';
 [...G].forEach(([k,n])=>{h+='<div class="c"><b dir="auto">'+E(k||T('بدون دسته','No deck'))+'</b> <span class="m">· '+fa(n)+'</span><div class="row" style="margin-top:6px"><button class="chip sm" data-a="rv_pkk" data-d="'+E(k)+'" data-m="w">'+T('لغت‌اند، وارد مرور شوند','Words: review them')+'</button><button class="chip sm" data-a="rv_pkk" data-d="'+E(k)+'" data-m="k">'+T('مفهومی‌اند، فقط نگه‌دار','Concepts: just keep')+'</button><button class="chip sm d" data-a="rv_pkd" data-d="'+E(k)+'">🗑 '+T('حذف','Delete')+'</button></div></div>'});
 return h+'<div class="row"><button class="chip sm" data-a="ob_close">'+T('بستن','Close')+'</button></div></div>'}
H.rv_dly=e=>{const l=e.dataset.l,k=e.dataset.k||l;if(!k)return;const d=dly();if(d[k])delete d[k];else{d[k]=1;if(l)unl()[l]=1}zcommit();toast(d[k]?(l?T('کارت‌های این درس وارد مرور روزانه شد','Cards of this lesson joined the daily review'):T('لغات این دوره وارد مرور روزانه شد','Words of this course joined the daily review')):(l?T('از مرور روزانه برداشته شد؛ فقط داخل درس مرور می‌شود','Removed from daily review; it stays inside the lesson'):T('لغات این دوره از مرور روزانه برداشته شد؛ فقط داخل درس مرور می‌شوند','Course words removed from daily review; they stay inside lessons')));render()};
H.rv_pk=()=>{modal(parkSheet())};
H.rv_pkk=e=>{const d=e.dataset.d||'';let n=0;zAX().cards.filter(srsOk).filter(parked).forEach(c=>{if((c.deck||'')===d){c.keep=1;c.kd=e.dataset.m==='k'?'k':'w';n++}});zcommit();toast(fa(n)+' '+T('کارت ثبت شد','cards updated'));try{closeM()}catch(x){}if(zAX().cards.filter(srsOk).some(parked))H.rv_pk()};
H.rv_pkd=e=>{const d=e.dataset.d||'',L=zAX().cards.filter(srsOk).filter(c=>parked(c)&&(c.deck||'')===d);if(!L.length)return;if(!confirm(T('حذف '+L.length+' کارتِ این گروه؟ برگشت ندارد.','Delete '+L.length+' cards of this group? This cannot be undone.')))return;const ids=new Set(L.map(c=>c.id));zAX().cards=zAX().cards.filter(c=>!ids.has(c.id));zcommit();try{closeM()}catch(x){}if(zAX().cards.filter(srsOk).some(parked))H.rv_pk()};
let _rv=acdReview;
/* v231: سه کلید بالای مرور: همه · 🆕 کلمات جدید (درس‌های بازشده) · 🔁 مرور گذشته */
const newQ=()=>{const A=zAX(),lim=A.nl==null?20:+A.nl,u=A.nlc&&A.nlc.d===todayISO()?A.nlc.n:0;return lim?Math.max(0,lim-u):1e9};
function modeBar(){const A=zAX();if(!A.cards.length)return'';if(SC.k!=='all'&&SC.md!=='new'&&SC.md!=='cpt')return'';
 const ok=A.cards.filter(srsOk).filter(opened),nw=Math.min(newQ(),ok.filter(isNewC).filter(c=>kind(c)==='w').length);
 let past=0;try{past=_d().filter(opened).filter(inDaily).filter(c=>!isNewC(c)).length}catch(e){}
 const m=SC.md,b=(k,on,t,n)=>'<button class="chip sm'+(on?' on':'')+'" data-a="rv_md" data-k="'+k+'">'+t+' <b>'+fa(n)+'</b></button>';
 return'<div class="row np" style="margin:0 2px 6px;flex-wrap:wrap">'+b('all',!m,'📚 '+T('همه','All'),ok.length&&_d().filter(opened).filter(inDaily).length)+b('new',m==='new','🆕 '+T('کلمات جدید','New words'),nw)+b('past',m==='past','🔁 '+T('مرور گذشته','Past review'),past)+b('cpt',m==='cpt','📝 '+T('نکته‌ها و گرامر','Notes & grammar'),cptList().length)+'</div>'}
function cptList(){try{return _d().filter(opened).filter(c=>kind(c)==='k')}catch(e){return[]}}
H.rv_md=e=>{const k=e.dataset.k,A=zAX();SC.sc=false;
 if(k==='new'){const ids=A.cards.filter(srsOk).filter(opened).filter(isNewC).filter(c=>kind(c)==='w').slice(0,newQ()).map(c=>c.id);SC.k='ids';SC.id=ids.join(',');SC.nm='';SC.md='new';SC.nn=false;SC.done=new Set();if(!ids.length)toast(T('کلمه‌ی جدیدی نیست؛ ابتدا درسی را باز کن یا از «محدوده» مبحث را فعال کن','No new words; open a lesson first'),1)}
 else if(k==='cpt'){const ids=cptList().map(c=>c.id);SC.k='ids';SC.id=ids.join(',');SC.nm='';SC.md='cpt';SC.nn=false;SC.done=new Set();if(!ids.length)toast(T('کارت نکته/گرامرِ موعدرسیده‌ای نیست','No due note cards'),1)}
 else{setScope('all');SC.md=k==='past'?'past':'';SC.nn=k==='past'}
 try{zMS.acd.tab='review'}catch(x){}render()};
acdReview=function(){const f=finishCard();return modeBar()+parkCard()+scopeCard()+(f||_rv.apply(this,arguments))};
H.rv_k=e=>{const k=e.dataset.k;SC.sc=false;if(k==='all')setScope('all');else{SC.k=k;SC.id='';SC.done=new Set()}render()};
H.rv_unl=e=>{const l=e.dataset.l;if(!l)return;unl()[l]=1;zcommit();toast(T('مرور این مبحث فعال شد','Topic review enabled'))};
H.rv_g=e=>{setScope('group',e.dataset.c+'|'+e.dataset.g);render()};
zMA.acd.rvsel=function(_,el){const v=el&&el.value||'';SC.id=v;SC.done=new Set();render()};
/* از انتهای درس */
H.rv_self=e=>{const l=e.dataset.l;if(!l)return;try{daniCourses.nav.push()}catch(x){}unl()[l]=1;setScope('lesson',l);zcommit();goReview()};
/* خروج از صفحه‌ی آکادمی = برگشت به «همه» */
{const _r=render;render=function(){try{if(typeof page!=='undefined'&&page!=='acd'&&SC.k!=='all')setScope('all')}catch(e){}return _r.apply(this,arguments)}}
window.daniReview2={extra,xn:XN,isDaily:inDaily,isDly:k=>!!dly()[k],kind,parked,opened,setScope,scope:SC,inGroup,go:goReview,unlock:ids=>{ids.forEach(l=>{unl()[l]=1});zcommit()}};
})();
