"use strict";
/* DANI · acd4.js (v150) — آکادمی مبحث‌محور
   مجموعه (مثل «MBA») ← درس/دوره (ریاضی، GMAT، انگلیسی) ← فصل ← مبحث (درس).
   • مجموعه‌ها فقط یک گروه‌بندی‌اند (db.mods.acd.cols)؛ فایل‌های ZIP و پیشرفت دست نمی‌خورند.
   • هر مبحث: تدریس، تمرین، آزمون، یادداشت (از قبل) + فلش‌کارت‌های همان مبحث (تازه) + درصد تسلط.
   • تکراری‌ها (افزونه‌ی قدیمی «درس‌ها») نشان داده می‌شوند و فقط با تأیید تو پنهان می‌شوند (برگشت‌پذیر).
   بعد از courses.js و acd3.js بارگذاری می‌شود. */
(function(){'use strict';
const T=window.daniT||function(a){return a};
const CRs=()=>{try{return window.daniCourses&&window.daniCourses.state}catch(e){return null}};
const API=()=>{try{return window.daniCourses&&window.daniCourses.api}catch(e){return null}};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=n=>{try{return fa(n)}catch(e){return String(n)}};
const cols=()=>{const A=zAC();if(!Array.isArray(A.cols))A.cols=[];A.cols=A.cols.filter(c=>c&&typeof c.id==='string'&&typeof c.title==='string'&&Array.isArray(c.cids));return A.cols};
const ui={open:{},ct:{},undo:false};
const cardsOf=f=>{try{return zAX().cards.filter(srsOk).filter(f)}catch(e){return[]}};
const dueOf=f=>{const t=todayISO();return cardsOf(c=>c.due<=t&&f(c)).length};
/* آمار تسلط: آخرین نتیجه‌ی هر سؤال؛ lids = مجموعه‌ی درس‌ها (اختیاری) */
function stat(cid,lids){const a=API();if(!a)return{total:0,n:0,ok:0,p:null};const R=a.latestResults(cid),Q=a.questionsOf(cid).filter(q=>!lids||q.lessonIds.some(i=>lids.has(i)));let n=0,ok=0;Q.forEach(q=>{const r=R.get(q.id);if(r){n++;if(r.ok)ok++}});return{total:Q.length,n,ok,p:n?Math.round(ok/n*100):null}}
const lvl=p=>p==null?['تمرین نشده','#64748b']:p>=80?['مسلط','#16a34a']:p>=50?['در حال یادگیری','#ea580c']:['ضعیف','#dc2626'];
const chip=p=>{const l=lvl(p);return'<span class="crs-bdg" style="background:'+l[1]+'">'+T(l[0],{'تمرین نشده':'Not practised','مسلط':'Mastered','در حال یادگیری':'Learning','ضعیف':'Weak'}[l[0]])+(p==null?'':' '+F(p)+'٪')+'</span>'};
const bar=p=>'<div class="bar"><i style="width:'+Math.max(0,Math.min(100,p))+'%"></i></div>';

const HUES=[243,190,330,142,24,265,205,12];
const hueOf=id=>{let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))>>>0;return HUES[h%HUES.length]};
function nextLes(c){try{const n=API().contNext(c.id);return n&&n.k!=='done'?n:null}catch(e){return null}}
function rowCourse(c,colId){const a=API(),pr=a.courseProg(c.id),st=stat(c.id),due=dueOf(x=>x.cid===c.id),col='hsl('+hueOf(c.id)+',62%,48%)',nx=nextLes(c),er=(()=>{try{return CRq().cache.errors.filter(e=>!e.resolved&&(CRq().ix.questions.get(e.qid)||{}).courseId===c.id).length}catch(e){return 0}})();
 const pc=Math.round(pr.p||0);
 return'<div class="a4row a4cc" style="--cc:'+col+'"><div class="a4cb"></div><div class="a4ci"><div class="row"><b class="sp" dir="auto">'+E(c.title)+'</b><span class="a4pc">'+F(pc)+'٪</span></div>'
  +'<div class="a4pb2"><i style="width:'+pc+'%"></i></div>'
  +'<div class="m a4nx" dir="auto">'+(nx?'▶ '+T('بعدی: ','Next: ')+E(nx.title):(pr.n?'🎉 '+T('همه‌ی مبحث‌ها تمام شد','All topics done'):T('هنوز مبحثی نیست','No topics yet')))+'</div>'
  +'<div class="a4mix"><span class="a4mx">'+F((c.chapters||[]).length)+' '+T('فصل','chapters')+'</span><span class="a4mx">'+F(pr.done)+'/'+F(pr.n)+' '+T('مبحث','topics')+'</span><span class="a4mx">'+F(st.total)+' '+T('سؤال','questions')+'</span>'+(er?'<span class="a4mx a4w">⚠ '+F(er)+'</span>':'')+(due?'<span class="a4mx">🔤 '+F(due)+'</span>':'')+'</div>'
  +'<div class="row" style="margin-top:8px"><button class="p sp" data-a="crs_open" data-c="'+E(c.id)+'">'+(pc?T('ادامه','Continue'):T('شروع','Start'))+' ›</button>'
  +'<details class="a4mn"><summary class="chip">⋮</summary><div class="row" style="margin-top:6px"><button data-a="crs_qstart" data-c="'+E(c.id)+'" data-s="all" data-m="exam">🎯 '+T('آزمون جامع این درس','Full exam')+'</button>'
  +(colId?'<button data-a="acd4_rm" data-c="'+E(c.id)+'" data-k="'+E(colId)+'" title="'+T('از مجموعه خارج شود (دوره پاک نمی‌شود)','Remove from collection (course is kept)')+'">⇤ '+T('خروج از مجموعه','Remove')+'</button>':'<button data-a="acd4_add" data-c="'+E(c.id)+'">＋ '+T('افزودن به مجموعه','Add to collection')+'</button>')+'</div></details></div></div></div>'}

function colCard(col,list){const a=API(),open=ui.open[col.id]!==false;let done=0,n=0,q=0,ok=0,qn=0;
 list.forEach(c=>{const p=a.courseProg(c.id),s=stat(c.id);done+=p.done;n+=p.n;q+=s.total;ok+=s.ok;qn+=s.n});
 return'<div class="c a4col"><div class="row"><h3 class="sp" dir="auto">📚 '+E(col.title)+'</h3><button data-a="acd4_tog" data-k="'+E(col.id)+'" aria-expanded="'+open+'">'+(open?'▾':'◂')+'</button></div>'
  +'<div class="m">'+F(list.length)+' '+T('درس','courses')+' · '+F(done)+'/'+F(n)+' '+T('مبحث تمام‌شده','topics done')+' · '+F(q)+' '+T('سؤال','questions')+'</div>'+bar(n?done/n*100:0)
  +(open?(list.length?list.map(c=>rowCourse(c,col.id)).join(''):'<p class="m">'+T('این مجموعه هنوز درسی ندارد.','No courses yet.')+'</p>')
   +'<div class="row" style="margin-top:8px"><button data-a="acd4_pick" data-k="'+E(col.id)+'">＋ '+T('افزودن درس','Add course')+'</button><button data-a="acd4_ren" data-k="'+E(col.id)+'">✎ '+T('نام','Rename')+'</button><button class="d" data-a="acd4_del" data-k="'+E(col.id)+'">'+T('حذف مجموعه','Delete collection')+'</button></div>':'')+'</div>'}

const STOP=new Set(['exam','course','dani','dars','test']);
function groups(free){const cnt={},tk=c=>c.id.toLowerCase().split(/[-_.]/).filter(t=>t.length>=3&&!/^\d+$/.test(t)&&!/^d\d+$/.test(t)&&!STOP.has(t));
 free.forEach(c=>new Set(tk(c)).forEach(t=>cnt[t]=(cnt[t]||0)+1));
 const g={};free.forEach(c=>{const best=tk(c).filter(t=>cnt[t]>=2).sort((x,y)=>cnt[y]-cnt[x])[0];if(best)(g[best]=g[best]||[]).push(c)});
 return Object.entries(g).filter(([,l])=>l.length>=2)}
const gTitle=t=>t.length<=4?t.toUpperCase():t[0].toUpperCase()+t.slice(1);
function suggest(free){const g=groups(free);if(!g.length)return'';
 return'<div class="c"><h3>'+T('پیشنهاد گروه‌بندی','Suggested grouping')+'</h3><p class="m">'+T('این درس‌ها نام مشترک دارند. با یک لمس در یک مجموعه جمع می‌شوند؛ چیزی پاک یا جابه‌جا نمی‌شود.','These share a name. One tap groups them; nothing is deleted.')+'</p>'
  +g.map(([t,l])=>'<div class="row"><span class="sp" dir="auto"><b>'+E(gTitle(t))+'</b> <span class="m">'+l.map(c=>E(c.title)).join('، ')+'</span></span><button class="p" data-a="acd4_mk" data-t="'+E(t)+'">'+T('ساخت','Create')+'</button></div>').join('')+'</div>'}

/* افزونه‌ی قدیمی «درس‌ها» که محتوایش در یک دوره هم هست */
const oldExt=()=>{try{return extIndex().find(x=>x.id==='acadlessons')||null}catch(e){return null}};
function dupCard(){const x=oldExt(),C=CRs();if(!x||!C)return'';
 const A=zAC(),done=!!A.oldMig,n=oldCards().length;
 if(done)return x.on===false?'':'<div class="c"><p class="m">'+T('درس‌های قدیمی منتقل شد. برنامه را یک‌بار ببند و باز کن تا کنار برود.','Old lessons were moved. Restart the app once.')+'</p></div>';
 return'<div class="c" style="border-color:#ea580c"><h3>🔀 '+T('انتقال «درس‌های قدیمی» به درس‌ها','Move “old lessons” into courses')+'</h3>'
  +'<p class="m">'+T('تمام درس‌ها و سؤال‌های آن از قبل در دورهٔ گرامر هست. فقط فلش‌کارت‌هایش (','All its lessons and questions already live in the grammar course. Only its flashcards (')+F(n)+T(' کارت) به مبحث‌های همان دوره می‌روند و بخش قدیمی خاموش می‌شود. چیزی پاک نمی‌شود و برگشت دارد.',' cards) move to the matching topics, then the old section is switched off. Nothing is deleted; you can restore it.')+'</p>'
  +'<button class="p" data-a="acd4_mig">'+T('انتقال بده','Move now')+'</button></div>'}
/* کارت‌های افزونه‌ی قدیمی (داخل درس‌های قدیمی) */
function oldCards(){try{const A=zAX();return(A.lessons||[]).filter(l=>l&&Array.isArray(l.cards)).flatMap(l=>l.cards.map((c,i)=>({old:l,i,q:c.q,a:c.a})))}catch(e){return[]}}
function migOld(){const C=CRs(),A=zAC(),by={};let n=0;
 (zAX().lessons||[]).forEach(o=>{if(!o||!Array.isArray(o.cards)||!o.cards.length)return;const pre=String(o.title||'').split(')')[0].trim();
  const t=C.cache.lessons.find(l=>pre&&String(l.title||'').split(')')[0].trim()===pre)||null;if(!t)return;
  (by[t.courseId]=by[t.courseId]||[]).push(...o.cards.filter(c=>c&&c.q&&c.a).map((c,i)=>({id:'old-'+o.id+'-'+i,lessonId:t.id,q:c.q,a:c.a})))});
 Object.keys(by).forEach(cid=>{zipCards(cid,by[cid]);n+=by[cid].length});
 A.oldMig=1;const l=extIndex(),x=l.find(i=>i.id==='acadlessons');if(x){x.on=false;extSaveIndex(l)}
 zcommit();toast(T('انتقال شد: ','Moved: ')+F(n)+T(' فلش‌کارت. برنامه را یک‌بار ببند و باز کن.',' cards. Restart the app once.'));rr();return n}
H.acd4_mig=()=>{if(!confirm(T('فلش‌کارت‌های درس‌های قدیمی به مبحث‌های دوره بروند و بخش قدیمی خاموش شود؟','Move the old cards and switch the old section off?')))return;migOld()};
/* تغییر نام درس / فصل / مبحث */
H.acd4_rn=e=>{const C=CRs(),t=e.dataset.t,cid=e.dataset.c,id=e.dataset.i,c=C.ix.courses.get(cid);if(!c)return;
 const cur=t==='c'?c.title:t==='ch'?((c.chapters.find(x=>x.id===id)||{}).title):((C.ix.lessons.get(id)||{}).title);
 const v=prompt(T('نام تازه:','New name:'),cur||'');if(v===null)return;const nv=v.trim();if(!nv||nv===cur)return;
 API().renameItem(t,cid,id,nv).then(()=>{toast(T('نام عوض شد','Renamed'));rr()}).catch(x=>toast(String(x.message||x),1))};
/* سازنده‌ی داخل مبحث: فلش‌کارت و سؤال */
function builder(l){const o=ui.bo===l.id;
 const inp=(id,ph)=>'<input id="'+id+'" dir="auto" placeholder="'+ph+'" style="width:100%;margin:3px 0">';
 return'<details class="c a4bld"'+(o?' open':'')+'><summary><b>🛠 '+T('ساخت در این مبحث','Build in this topic')+'</b></summary>'
  +'<p class="m">'+T('هرچه اینجا بسازی همین‌جا به مبحث وصل می‌شود و با به‌روزرسانی دوره پاک نمی‌شود.','Whatever you build here attaches to this topic and survives course updates.')+'</p>'
  +'<h4>'+T('فلش‌کارت','Flashcard')+'</h4>'+(()=>{const k=(CRs().ix.courses.get(l.courseId)||{}).kind;const P={language:['کلمه یا عبارت','معنی + مثال'],math:['موقعیت / نوع مسئله (مثلاً مجموع n جمله‌ی حسابی)','فرمول + شرط استفاده، یا تله‌ی رایج'],gmat:['الگوی سؤال یا قانون','راهبرد / میان‌بر / تلهٔ رایج']}[k]||['پرسش (روی کارت)','پاسخ (پشت کارت)'];return inp('a4b-fq',T(P[0],'Front'))+inp('a4b-fa',T(P[1],'Back'))})()
  +'<button data-a="acd4_bcard" data-l="'+E(l.id)+'">＋ '+T('افزودن کارت','Add card')+'</button>'
  +'<h4 style="margin-top:12px">'+T('سؤال چهارگزینه‌ای','Multiple-choice question')+'</h4><textarea id="a4b-qs" rows="2" dir="auto" placeholder="'+T('متن سؤال','Question text')+'" style="width:100%"></textarea>'
  +[1,2,3,4].map(i=>inp('a4b-o'+i,T('گزینه ','Option ')+F(i))).join('')
  +'<div class="row"><label>'+T('گزینهٔ درست','Correct')+' <select id="a4b-ok">'+[1,2,3,4].map(i=>'<option value="'+i+'">'+F(i)+'</option>').join('')+'</select></label> <label>'+T('دشواری','Level')+' <select id="a4b-df"><option value="1">'+T('آسان','Easy')+'</option><option value="2" selected>'+T('متوسط','Medium')+'</option><option value="3">'+T('دشوار','Hard')+'</option></select></label></div>'
  +'<textarea id="a4b-sl" rows="2" dir="auto" placeholder="'+T('پاسخ تشریحی','Explanation')+'" style="width:100%"></textarea>'
  +'<button class="p" data-a="acd4_bq" data-l="'+E(l.id)+'">＋ '+T('افزودن سؤال','Add question')+'</button></details>'}
H.acd4_bcard=e=>{const C=CRs(),l=C.ix.lessons.get(e.dataset.l),q=(document.getElementById('a4b-fq').value||'').trim(),a=(document.getElementById('a4b-fa').value||'').trim();
 if(!l||!q||!a){toast(T('پرسش و پاسخ را بنویس','Write question and answer'),1);return}
 const A=zAX(),c=C.ix.courses.get(l.courseId),t=todayISO();if(A.cards.length>=6000){toast(T('حداکثر ۶۰۰۰ کارت','Max 6000 cards'),1);return}
 A.cards.push({id:'c'+uid(),fid:'u:'+uid(),deck:S_((c?c.title:'')+' › '+l.title,60),cid:l.courseId,lid:l.id,q:S_(q,300),a:S_(a,600),ease:2.5,ivl:0,reps:0,lap:0,due:t,created:t,ag:''});
 ui.bo=l.id;zcommit();toast(T('کارت اضافه شد','Card added'))};
H.acd4_bq=e=>{const C=CRs(),l=C.ix.lessons.get(e.dataset.l),g=id=>(document.getElementById(id).value||'').trim();
 const o=[1,2,3,4].map(i=>g('a4b-o'+i)),stem=g('a4b-qs'),sol=g('a4b-sl');
 if(!l||!stem||o.filter(Boolean).length<2||!sol){toast(T('متن سؤال، حداقل دو گزینه و پاسخ تشریحی لازم است','Need stem, 2+ options and an explanation'),1);return}
 const ch=['a','b','c','d'],ci=+g('a4b-ok')-1;if(!o[ci]){toast(T('گزینهٔ درست خالی است','Correct option is empty'),1);return}
 const choices=o.map((t,i)=>t?{id:ch[i],text:S_(t,300)}:null).filter(Boolean);
 API().addQuestion({id:'u-'+uid(),type:'single',difficulty:+g('a4b-df'),lessonIds:[l.id],topicIds:l.topics||[],stem:S_(stem,800),choices,answer:{choice:ch[ci]},solution:S_(sol,1200)})
  .then(()=>{ui.bo=l.id;toast(T('سؤال اضافه شد','Question added'));rr()}).catch(x=>toast(String(x.message||x),1))};

function tree(){const C=CRs();if(!C)return'';const cs=C.cache.courses,used=new Set();let h=todayCard();
 h+='<div class="row" style="margin:10px 2px"><b class="sp">'+T('دوره‌های من','My courses')+'</b><button class="chip" data-a="acd4_new">＋ '+T('مجموعه‌ی تازه','New collection')+'</button></div>';
 cols().forEach(col=>{const l=col.cids.map(id=>cs.find(c=>c.id===id)).filter(Boolean);l.forEach(c=>used.add(c.id));h+=colCard(col,l)});
 const free=cs.filter(c=>!used.has(c.id));
 h+=suggest(free);
 if(free.length)h+='<div class="c"><h3>'+T('درس‌های بدون مجموعه','Courses without a collection')+'</h3>'+free.map(c=>rowCourse(c,'')).join('')+'</div>';
 h+=dupCard();return h}

/* ---- داخل دوره/مبحث ---- */
function chapterInfo(cid,ch,ls){const st=stat(cid,new Set(ls.map(l=>l.id)));return'<div class="m" style="margin:4px 0">'+chip(st.p)+' '+F(st.total)+' '+T('سؤال','questions')+'</div>'}
let _qm=null;function qmix(){const C=CRq(),qs=C.ix.questions;if(_qm&&_qm.n===qs.size&&_qm.t===C.cache.questions)return _qm.m;const m={};qs.forEach(q=>{(q.lessonIds||[]).forEach(id=>{const o=m[id]||(m[id]={cz:0,ts:0});if(q.type==='cloze')o.cz++;else o.ts++})});_qm={n:qs.size,t:C.cache.questions,m};return m}
function mixChips(l){const cs=cardsOf(c=>c.lid===l.id);let w=0,k=0;cs.forEach(c=>{let kd=c.kd;try{if(kd!=='w'&&kd!=='k'&&window.daniReview2)kd=window.daniReview2.kind(c)}catch(e){}if(kd==='w')w++;else k++});const q=qmix()[l.id]||{cz:0,ts:0};
 const p=[[w,'🔤',T('لغت','words')],[k,'📝',T('نکته','notes')],[q.cz,'✍',T('کلوز','cloze')],[q.ts,'🎯',T('تست','tests')]].filter(x=>x[0]);
 return p.length?'<div class="a4mix">'+p.map(x=>'<span class="a4mx" title="'+x[2]+'">'+x[1]+' '+F(x[0])+' <small>'+x[2]+'</small></span>').join('')+'</div>':''}
function lessonChip(l){const st=stat(l.courseId,new Set([l.id])),n=cardsOf(c=>c.lid===l.id).length,aid=l.role==='aid'?' <span class="m" title="'+T('فقط برای فهم؛ سؤال و کارت ندارد','Understanding only; no questions or cards')+'">💡 '+T('کمکی','aid')+'</span>':'';if(st.p==null&&!n&&!(qmix()[l.id]))return aid;return' <span class="m">'+(st.p==null?'':chip(st.p))+'</span>'+aid+mixChips(l)}
function lessonCards(l,tools){const cs=cardsOf(c=>c.lid===l.id),t=todayISO(),due=cs.filter(c=>c.due<=t).length;
 return(cs.length?'<div class="c a4self" style="border:1px dashed var(--ac,#7db0ff)"><h3>'+window.daniH('🧪','خودت را بسنج','Test yourself')+'</h3><p class="m">'+T('بدون نگاه‌کردن به درس بگو؛ بعد پاسخ را ببین و خودت نمره بده.','Answer without looking at the lesson, then check and rate yourself.')+' ('+F(cs.length)+' '+T('کارت','cards')+')</p><div class="row"><button class="p" data-a="rv_self" data-l="'+E(l.id)+'">▶ '+T('شروع','Start')+(due?' · '+F(due):'')+'</button><button class="chip sm'+((window.daniReview2&&window.daniReview2.isDly(l.id))?' on':'')+'" data-a="rv_dly" data-l="'+E(l.id)+'">🔔 '+T('در مرور روزانه','In daily review')+'</button></div></div>':'')+((cs.length||tools)?'<details class="c a4cards"><summary>🃏 '+T('فلش‌کارت‌های این مبحث','Flashcards of this topic')+' · '+F(cs.length)+(due?' · <b>'+F(due)+'</b> '+T('برای مرور امروز','due today'):'')+'</summary>'
  +(cs.length?cs.slice(0,30).map(c=>'<div class="cwr"><span dir="auto"><b>'+E(S_(c.q,100))+'</b> <span class="m">'+E(S_(c.a,120))+'</span></span><button class="d" data-a="acd4_delc" data-id="'+E(c.id)+'">✕</button></div>').join(''):'')
  +(tools?'<label>'+T('افزودن گروهی (هر خط: پرسش | پاسخ)','Add cards (one per line: question | answer)')+'</label><textarea id="a4-b" rows="3" dir="auto" placeholder="ephemeral | زودگذر"></textarea><div class="row"><button class="p" data-a="acd4_addc" data-l="'+E(l.id)+'">'+T('افزودن کارت‌ها','Add cards')+'</button></div>':'')+'</details>':'')}

/* ---- رویدادها ---- */
const rr=()=>{try{render()}catch(e){console.error(e)}};
H.acd4_new=()=>{const t=(prompt(T('نام مجموعه (مثلاً MBA):','Collection name:'))||'').trim().slice(0,40);if(!t)return;cols().push({id:'k'+uid(),title:t,cids:[]});zcommit()};
H.acd4_ren=e=>{const c=cols().find(x=>x.id===e.dataset.k);if(!c)return;const t=(prompt(T('نام تازه:','New name:'),c.title)||'').trim().slice(0,40);if(!t)return;c.title=t;zcommit()};
H.acd4_del=e=>{const c=cols().find(x=>x.id===e.dataset.k);if(!c||!confirm(T('مجموعه‌ی «'+c.title+'» حذف شود؟ درس‌ها و پیشرفت پاک نمی‌شوند؛ فقط گروه‌بندی برداشته می‌شود.','Delete this collection? Courses and progress stay.')))return;const A=zAC();A.cols=cols().filter(x=>x.id!==c.id);zcommit()};
H.acd4_tog=e=>{ui.open[e.dataset.k]=ui.open[e.dataset.k]===false;rr()};
H.acd4_rm=e=>{const c=cols().find(x=>x.id===e.dataset.k);if(!c)return;c.cids=c.cids.filter(i=>i!==e.dataset.c);zcommit()};
H.acd4_put=e=>{const c=cols().find(x=>x.id===e.dataset.k);if(!c)return;cols().forEach(x=>{x.cids=x.cids.filter(i=>i!==e.dataset.c)});if(!c.cids.includes(e.dataset.c))c.cids.push(e.dataset.c);closeM();zcommit()};
H.acd4_add=e=>{const l=cols();if(!l.length){toast(T('اول یک مجموعه بساز','Create a collection first'),1);return}
 modal('<h3>'+T('به کدام مجموعه؟','Which collection?')+'</h3>'+l.map(c=>'<div class="row"><button class="p sp" data-a="acd4_put" data-k="'+E(c.id)+'" data-c="'+E(e.dataset.c)+'">'+E(c.title)+'</button></div>').join('')+'<div class="row"><button data-a="cl">'+T('بستن','Close')+'</button></div>')};
H.acd4_pick=e=>{const C=CRs();if(!C)return;const used=new Set();cols().forEach(c=>c.cids.forEach(i=>used.add(i)));const free=C.cache.courses.filter(c=>!used.has(c.id));
 if(!free.length){toast(T('درس آزادی نمانده','No free courses'),1);return}
 modal('<h3>'+T('افزودن درس','Add course')+'</h3>'+free.map(c=>'<div class="row"><button class="sp" dir="auto" data-a="acd4_put" data-k="'+E(e.dataset.k)+'" data-c="'+E(c.id)+'">'+E(c.title)+'</button></div>').join('')+'<div class="row"><button data-a="cl">'+T('بستن','Close')+'</button></div>')};
H.acd4_mk=e=>{const C=CRs();if(!C)return;const used=new Set();cols().forEach(c=>c.cids.forEach(i=>used.add(i)));const g=groups(C.cache.courses.filter(c=>!used.has(c.id))).find(([t])=>t===e.dataset.t);if(!g)return;
 cols().push({id:'k'+uid(),title:gTitle(g[0]),cids:g[1].map(c=>c.id)});zcommit();toast(T('مجموعه ساخته شد (می‌توانی نامش را عوض کنی)','Collection created'))};
H.acd4_ext=e=>{const l=extIndex(),x=l.find(i=>i.id==='acadlessons');if(!x)return;x.on=e.dataset.v==='1';extSaveIndex(l);toast(x.on?T('برگشت؛ برنامه را یک‌بار ببند و باز کن','Restored; restart the app'):T('پنهان شد؛ برنامه را یک‌بار ببند و باز کن','Hidden; restart the app'));rr()};
H.acd4_addc=e=>{const C=CRs(),l=C&&C.ix.lessons.get(e.dataset.l),t=document.getElementById('a4-b');if(!l||!t)return;const A=zAX(),deck=S_(l.title,40);let n=0;
 (t.value||'').split('\n').map(x=>x.split('|')).filter(x=>x.length>=2&&x[0].trim()&&x.slice(1).join('|').trim()).slice(0,200).forEach(x=>{if(A.cards.length>=6000)return;const q=S_(x[0],300).trim(),a=S_(x.slice(1).join('|'),600).trim();if(A.cards.some(c=>c.q===q&&c.lid===l.id))return;A.cards.push({id:'c'+uid(),deck,cid:l.courseId,lid:l.id,q,a,ease:2.5,ivl:0,reps:0,lap:0,due:todayISO(),created:todayISO(),ag:''});n++});
 if(!n){toast(T('هر خط باید «پرسش | پاسخ» باشد','Each line must be “question | answer”'),1);return}toast(F(n)+' '+T('کارت اضافه شد','cards added'));zcommit()};
H.acd4_delc=e=>{const A=zAX(),c=A.cards.find(x=>x.id===e.dataset.id);if(!c||!confirm(T('این کارت حذف شود؟','Delete this card?')))return;A.cards=A.cards.filter(x=>x.id!==c.id);zcommit()};
H.acd4_rev=()=>{try{H.acd3_go({dataset:{k:'review'}})}catch(e){zMS.acd.tab='review';rr()}};
(function css(){if(document.getElementById('acd4-css'))return;const s=document.createElement('style');s.id='acd4-css';s.textContent='.a4cc{display:flex;overflow:hidden;border-radius:18px;background:var(--card,#fff);box-shadow:0 2px 8px #0f172a14;margin-top:10px;padding:0!important}.a4cb{width:8px;background:var(--cc)}.a4ci{flex:1;padding:12px}.a4pc{font-weight:700;color:var(--cc)}.a4pb2{height:6px;background:rgba(127,127,127,.2);border-radius:3px;margin:8px 0}.a4pb2 i{display:block;height:6px;border-radius:3px;background:var(--cc)}.a4nx{margin-bottom:4px}.a4w{background:#fee2e2!important;color:#b91c1c}.a4cc .a4mn summary{list-style:none;cursor:pointer}.a4hero2{background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;border-radius:22px;padding:16px;margin-bottom:12px;position:relative}.a4hero2 .m{color:#fff;opacity:.85}.a4hero2 b{display:block;font-size:17px;margin:4px 0 10px}.a4hero2 .hb{background:#fff;color:#4f46e5;border-radius:14px;padding:11px;width:100%;font-weight:700;border:0}.a4hero2 .hx{position:absolute;top:4px;inset-inline-end:6px;background:#ffffff30;color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:18px;display:flex;align-items:center;justify-content:center;touch-action:manipulation}.a4st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px}.a4st div{background:rgba(99,102,241,.1);border-radius:12px;padding:8px 2px;text-align:center;font-size:11px}.a4st b{display:block;font-size:17px}.a4hero .a4pb{height:8px;background:var(--b,#e5e7eb);border-radius:4px;margin:8px 0}.a4pb i{display:block;height:8px;background:#16a34a;border-radius:4px}.a4go{width:100%;margin-top:8px;padding:12px}.a4tl{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.a4t{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:12px;border:1px solid var(--b,#ddd);background:transparent;color:inherit;font-size:12px}.a4t span{font-size:20px}.a4t.on{background:var(--ac,#2563eb);color:#fff}.a4mix{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;width:100%;justify-content:flex-start}.a4mx{flex:0 0 auto;width:auto;display:inline-block;font-size:11px;padding:2px 8px;border-radius:10px;background:#6366f11a}.a4tabs .mrow{flex-wrap:wrap}.a4cr{margin:0 0 6px;opacity:.85}.a4in{border-top:1px solid var(--bd,#d5dbe6);padding:6px 0}.a4row{border-top:1px solid var(--bd,#d5dbe6);padding:8px 0;margin-top:6px}.a4col>.m{margin-bottom:4px}.a4cards textarea{width:100%}';document.head.appendChild(s)})();

/* ===== v151: امروز، زبانه‌های درون هر درس، دفترچه فرمول، جای نصب، لینک‌های من ===== */
const CRq=()=>CRs();
const dueN=()=>{try{return srsDue().length}catch(e){return 0}};
const openErr=()=>{const C=CRq();return C?C.cache.errors.filter(e=>!e.resolved).length:0};
function todayCard(){const d=dueN(),er=openErr();
 return'<div class="c a4today"><div class="row"><span class="sp m">'+(d||er?(d?'🔤 '+F(d)+' '+T('کارت برای مرور','cards due'):'')+(d&&er?' · ':'')+(er?'⚠ '+F(er)+' '+T('اشتباه باز','open mistakes'):''):T('چیزی برای مرور نیست ✓','Nothing to review ✓'))+'</span>'+(d?'<button class="p" data-a="acd4_rev">🔁 '+T('مرور','Review')+'</button>':'')+'<button class="chip" data-a="acd3_go" data-k="manage">⚙ '+T('مدیریت','Manage')+'</button></div></div>'}
const CT=[['ch','📖','فصل‌ها','Chapters'],['pt','🧭','مسیرها','Paths'],['fm','📐','فرمول‌ها','Formulas'],['cd','🃏','کارت‌ها','Cards'],['er','⚠','خطاها','Mistakes'],['bm','🔖','نشانک‌ها','Bookmarks'],['ex','🎯','آزمون','Exam']];
const inCourse=(c,id)=>{const C=CRq(),q=C.ix.questions.get(id);return q&&q.courseId===c.id?q:null};
function lk(l,txt){return'<a data-a="crs_open" data-c="'+E(l.courseId)+'" data-l="'+E(l.id)+'" tabindex="0" style="cursor:pointer;color:var(--ac)" dir="auto">'+E(txt||l.title)+'</a>'}
const qText=q=>typeof q.stem==='string'?q.stem:(Array.isArray(q.stem)?q.stem.map(b=>b&&b.text||'').join(' '):'');
function fbItems(c){const a=API(),out=[],walk=(arr,l)=>{(arr||[]).forEach(b=>{if(!b||typeof b!=='object')return;if(['formula','rule','theorem','def'].indexOf(b.type)>=0)out.push({b,l});if(Array.isArray(b.blocks))walk(b.blocks,l);if(Array.isArray(b.items))b.items.forEach(i=>i&&Array.isArray(i.blocks)&&walk(i.blocks,l))})};a.lessonsOf(c.id).forEach(l=>walk(l.blocks,l));return out}
const FT=[['all','همه','All'],['formula','فرمول','Formula'],['rule','قاعده','Rule'],['theorem','قضیه','Theorem'],['def','تعریف','Definition']];
function formulaBook(c){const a=API(),C=CRq(),all0=fbItems(c),all=all0.filter(x=>ui.ffl?x.l.id===ui.ffl:(ui.ffc?x.l.chapterId===ui.ffc:true)),f=ui.ft||'all',lim=ui.fn||30,list=all.filter(x=>f==='all'||x.b.type===f);
 let h='<div class="c"><h3>📐 '+T('دفترچه فرمول','Formula notebook')+'</h3><p class="m">'+T('همه‌ی فرمول، قاعده، قضیه و تعریف‌های این درس از متن تدریس جمع شده. روی «تدریس کامل» بزن تا همان مبحث و مثال‌ها باز شود؛ «تمرین» سؤال‌های همان مبحث را می‌آورد.','All formulas/rules/theorems/definitions of this course, collected from the teaching. “Teaching” opens the topic; “Practice” its questions.')+'</p>'
  +(ui.ffl?'<div class="row np"><span class="badge" dir="auto">'+T('فقط این مبحث:','Only this topic:')+' '+E((C.ix.lessons.get(ui.ffl)||{}).title||'')+'</span><button class="chip sm" data-a="acd4_ffx">✕ '+T('همه‌ی مبحث‌ها','All topics')+'</button></div>':((c.chapters||[]).length>1?'<div class="mrow"><button class="chip sm '+(!ui.ffc?'on':'')+'" data-a="acd4_ffc" data-k="">'+T('همه‌ی فصل‌ها','All chapters')+'</button>'+c.chapters.filter(k=>all0.some(x=>x.l.chapterId===k.id)).map(k=>'<button class="chip sm '+(ui.ffc===k.id?'on':'')+'" data-a="acd4_ffc" data-k="'+E(k.id)+'" dir="auto">'+E(k.title)+'</button>').join('')+'</div>':''))
  +(!ui.ffl&&ui.ffc?'<div class="mrow">'+C.cache.lessons.filter(L=>L.courseId===c.id&&L.chapterId===ui.ffc&&all0.some(x=>x.l.id===L.id)).sort((x,y)=>x.order-y.order).map(L=>'<button class="chip sm" data-a="acd4_ffl" data-l="'+E(L.id)+'" dir="auto">↳ '+E(L.title)+'</button>').join('')+'</div>':'')
  +'<div class="mrow">'+FT.map(x=>'<button class="chip sm '+(f===x[0]?'on':'')+'" data-a="acd4_ft" data-k="'+x[0]+'">'+T(x[1],x[2])+' ('+F(all.filter(y=>x[0]==='all'||y.b.type===x[0]).length)+')</button>').join('')+'</div></div>';
 if(!list.length)return h+'<div class="c"><p class="m">'+T('هنوز فرمولی در متن درس‌ها نیست. از هوش مصنوعی بخواه درس‌ها را با بلوک formula/rule/theorem بسازد.','No formulas yet.')+'</p></div>';
 list.slice(0,lim).forEach(x=>{const l=x.l,ch=(c.chapters||[]).find(k=>k.id===l.chapterId),pg=x.b.page||(x.b.source&&x.b.source.page)||(l.sourceRef&&l.sourceRef.page),nq=a.questionsOf(c.id).filter(q=>q.lessonIds.includes(l.id)).length,nc=cardsOf(k=>k.lid===l.id).length;
  h+='<div class="c a4fm"><div class="m" dir="auto">'+[ch&&ch.title,l.title].filter(Boolean).map(E).join(' › ')+(pg?' · '+T('جزوه ص','Handout p.')+F(pg):'')+(x.b.name?' · <b>'+E(x.b.name)+'</b>':'')+'</div>'+a.blk(x.b,0)
   +'<div class="row" style="margin-top:6px"><button class="p" data-a="crs_open" data-c="'+E(c.id)+'" data-l="'+E(l.id)+'">📖 '+T('تدریس کامل','Full teaching')+'</button>'+(nq?'<button data-a="crs_qstart" data-c="'+E(c.id)+'" data-s="lesson:'+E(l.id)+'" data-m="practice">✍ '+T('تمرین','Practice')+' ('+F(nq)+')</button>':'')+(nc?'<span class="m">🃏 '+F(nc)+'</span>':'')+(l.role==='aid'?'':'<button data-a="acd4_mkc" data-c="'+E(c.id)+'" data-i="'+all.indexOf(x)+'">🃏 '+T('ساخت کارت','Make card')+'</button>')+'</div></div>'});
 if(list.length>lim)h+='<div class="c"><button data-a="acd4_fn">'+T('نمایش بیشتر','Show more')+' ('+F(list.length-lim)+')</button></div>';
 return h}
function courseCards(c){const t=todayISO(),cs=cardsOf(x=>x.cid===c.id),C=CRq();let h='<div class="c"><h3>🃏 '+T('فلش‌کارت‌های این درس','Flashcards of this course')+'</h3><div class="m">'+F(cs.length)+' '+T('کارت','cards')+' · '+F(cs.filter(x=>x.due<=t).length)+' '+T('برای مرور امروز','due today')+'</div><div class="row" style="margin-top:6px">'+(cs.some(x=>x.due<=t)?'<button class="p" data-a="acd4_rev">🔁 '+T('مرور امروز','Review now')+'</button>':'')+'</div><p class="m">'+T('کارت تازه را داخل صفحه‌ی هر مبحث بساز، یا هوش مصنوعی آن‌ها را داخل فایل درس می‌دهد.','Add cards inside each topic, or have the AI put them in the course file.')+'</p></div>';
 const g=new Map();cs.forEach(x=>{const k=x.lid||'';(g.get(k)||g.set(k,[]).get(k)).push(x)});
 g.forEach((l,k)=>{const ls=k&&C.ix.lessons.get(k);h+='<div class="c"><b dir="auto">'+(ls?lk(ls):T('بدون مبحث','No topic'))+'</b> <span class="m">· '+F(l.length)+'</span>'+l.slice(0,8).map(x=>'<div class="m" dir="auto">• '+E(S_(x.q,70))+'</div>').join('')+'</div>'});return h}
function courseErrors(c){const C=CRq(),l=C.cache.errors.map(e=>({e,q:inCourse(c,e.qid)})).filter(x=>x.q),op=l.filter(x=>!x.e.resolved);
 let h='<div class="c"><h3>⚠ '+T('خطاهای این درس','Mistakes of this course')+'</h3><div class="m">'+F(op.length)+' '+T('باز از','open of')+' '+F(l.length)+'</div><div class="row" style="margin-top:6px">'+(op.length?'<button class="p" data-a="crs_errprac" data-c="'+E(c.id)+'">'+T('تمرین اشتباهات باز','Practise open mistakes')+'</button>':'')+'<button data-a="acd3_go" data-k="errors">'+T('دفترچه‌ی کامل (علت، خودآزمایی)','Full notebook')+'</button></div></div>';
 if(!l.length)return h+'<div class="c"><p class="m">'+T('هنوز اشتباهی ثبت نشده.','No mistakes logged yet.')+'</p></div>';
 const g=new Map();l.forEach(x=>{const id=(x.q.lessonIds||[])[0]||'';(g.get(id)||g.set(id,[]).get(id)).push(x)});
 [...g.entries()].sort((a,b)=>b[1].filter(x=>!x.e.resolved).length-a[1].filter(x=>!x.e.resolved).length).forEach(([id,it])=>{const ls=id&&C.ix.lessons.get(id),o=it.filter(x=>!x.e.resolved).length;
  h+='<details class="c"'+(o?' open':'')+'><summary><b dir="auto">'+(ls?E(ls.title):T('بدون مبحث','No topic'))+'</b> <span class="m">· '+F(o)+' '+T('باز','open')+'</span></summary>'+it.slice(0,12).map(x=>'<div class="m" dir="auto" style="margin:4px 0">'+(x.e.resolved?'✅ ':'⚠ ')+E(S_(qText(x.q)||x.q.id,90))+(x.e.cause?' <i>('+E(x.e.cause)+')</i>':'')+'</div>').join('')+(ls?'<div class="row">'+(o?'<button class="chip sm" data-a="crs_errprac" data-c="'+E(c.id)+'" data-l="'+E(ls.id)+'">✍ '+T('تمرین همین مبحث','Practise this topic')+'</button>':'')+lk(ls,'📖 '+T('بازکردن مبحث','Open topic'))+'</div>':'')+'</details>'});
 return h}
function courseBm(c){const C=CRq(),l=C.cache.bookmarks.filter(b=>{const r=b.kind==='lesson'?C.ix.lessons.get(b.refId):C.ix.questions.get(b.refId);return r&&r.courseId===c.id}),ns=C.cache.notes.filter(n=>{const x=C.ix.lessons.get(n.lessonId);return x&&x.courseId===c.id});
 let h='<div class="c"><h3>🔖 '+T('نشانک و یادداشت‌های این درس','Bookmarks & notes')+'</h3>';
 h+=l.length?l.map(b=>{const r=b.kind==='lesson'?C.ix.lessons.get(b.refId):C.ix.questions.get(b.refId),ls=b.kind==='lesson'?r:C.ix.lessons.get((r.lessonIds||[])[0]);return'<div class="cwr"><span dir="auto">'+(b.kind==='lesson'?'📖 ':'❓ ')+(ls?lk(ls,(b.kind==='lesson'?'':E(S_(qText(r),50))+' — ')+ls.title):E(b.refId))+'</span></div>'}).join(''):'<p class="m">'+T('نشانکی نیست.','No bookmarks.')+'</p>';
 h+=ns.length?'<hr>'+ns.map(n=>{const ls=C.ix.lessons.get(n.lessonId);return'<div class="cwr"><span dir="auto" style="white-space:pre-wrap">📝 '+(ls?lk(ls)+': ':'')+E(n.text)+'</span></div>'}).join(''):'';
 return h+'</div>'}
function courseExam(c){const a=API(),st=stat(c.id);
 return'<div class="c"><h3>🎯 '+T('آزمون این درس','Exams of this course')+'</h3><div class="m">'+F(st.total)+' '+T('سؤال در بانک','questions in bank')+(st.p!=null?' · '+T('تسلط','mastery')+' '+F(st.p)+'٪':'')+'</div>'
  +'<div class="row" style="margin-top:8px"><button class="p" data-a="acd4_exam" data-c="'+E(c.id)+'">'+T('مرکز آزمون (انتخاب فصل و مبحث)','Exam centre (pick chapters/topics)')+'</button><button data-a="crs_qstart" data-c="'+E(c.id)+'" data-s="all" data-m="exam">'+T('آزمون جامع','Full exam')+'</button></div></div>'}
/* v269: خط «ضعیف‌ترین مبحث‌ها» — فقط وقتی مبحثی با ≥۳ پاسخ زیر ۶۰٪ باشد؛ دکمه همان تمرین موضوعی را اجرا می‌کند (hh weakprac در courses.js) */
const WKM={};
function weakTopics(c){try{const Cc=CRq(),fz=Cc.cache.attempts.reduce((a,x)=>Math.max(a,+x.finishedAt||0),0),k=Cc.cache.attempts.length+':'+fz+':'+Cc.cache.questions.length,m=WKM[c.id];if(m&&m.k===k)return m.v;
  const M=window.daniCourses.api.mastery(c.id).filter(x=>x.t!=='_none'&&x.n>=3&&x.p<60).slice(0,3);WKM[c.id]={k,v:M};return M}catch(e){return[]}}
function weakLine(c){const M=weakTopics(c);if(!M.length)return'';
 const nm=id=>{const t=(c.topics||[]).find(x=>x.id===id);return t?t.title:id};
 return'<div class="m a4wk" style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:150px">📉 '+T('ضعیف‌ترین','Weakest')+': '+M.map(x=>'<span dir="auto">'+E(nm(x.t))+'</span> '+F(x.p)+'٪').join(' · ')+'</span><button class="chip sm" data-a="crs_weakprac" data-c="'+E(c.id)+'">'+T('تمرین این‌ها','Practise these')+'</button></div>'}
function courseTabs(c){const t=ui.ct[c.id]||'ch',cnt={fm:fbItems(c).length,cd:cardsOf(x=>x.cid===c.id).length,er:CRq().cache.errors.filter(e=>!e.resolved&&inCourse(c,e.qid)).length,pt:(c.paths||[]).length};
 const Cc=CRq(),Ls=Cc.cache.lessons.filter(x=>x.courseId===c.id).sort((x,y)=>x.order-y.order),dn=Ls.filter(x=>{const p=Cc.ix.progress.get(x.id);return p&&p.done}).length,pc=Ls.length?Math.round(dn*100/Ls.length):0,nx=nextLes(c);
 const hero='<div class="c a4hero"><div class="m">'+F(Ls.length)+' '+T('درس','lessons')+' · '+F(c.chapters.length)+' '+E(c.unit&&c.unit!=='فصل'?c.unit:T('فصل','chapters'))+'</div><div class="a4pb"><i style="width:'+pc+'%"></i></div><div class="m">'+F(pc)+'٪ '+T('پیشرفت','progress')+'</div>'+(nx?(nx.k==='ses'?'<button class="p a4go" data-a="crs_cont" data-c="'+E(c.id)+'">▶ '+T('ادامه','Continue')+'<br><small dir="auto">'+E(nx.ses)+'</small>'+(nx.part?'<br><small dir="auto" style="opacity:.75">'+E(nx.part)+' · '+T('بخش','part')+' '+F(nx.pos.split('/')[0])+' '+T('از','of')+' '+F(nx.pos.split('/')[1])+'</small>':'')+'</button>':'<button class="p a4go" data-a="crs_open" data-c="'+E(c.id)+'" data-l="'+E(nx.lesson.id)+'">▶ '+T('ادامه','Continue')+': <span dir="auto">'+E(nx.title)+'</span>'+(nx.chapter?'<br><small dir="auto" style="opacity:.75">'+E(nx.chapter)+'</small>':'')+'</button>'):(Ls.length?'<div class="m">🎉 '+T('همه‌ی درس‌ها انجام شد','All lessons done')+'</div>':''))+weakLine(c)+'</div>';
 const bar=hero+'<div class="c a4tabs"><div class="a4tl">'+CT.map(x=>'<button class="a4t'+(t===x[0]?' on':'')+'" data-a="acd4_ct" data-c="'+E(c.id)+'" data-k="'+x[0]+'"><span>'+x[1]+'</span><b>'+(x[0]==='ch'&&c.unit&&c.unit!=='فصل'?E(c.unit)+'‌ها':T(x[2],x[3]))+'</b>'+(cnt[x[0]]?'<small>'+F(cnt[x[0]])+'</small>':'')+'</button>').join('')+'</div></div>';
 const kk={language:T('زبان','Language'),math:T('ریاضی','Math'),gmat:T('جیمت','GMAT'),general:T('عمومی','General')}[c.kind||'general'];
 const cfg='<div class="m" style="margin-top:6px">'+T('نوع درس: ','Type: ')+kk+' · '+T('نام دسته‌ها: ','Groups called: ')+E(c.unit||'فصل')+' <button class="chip sm" data-a="acd4_cfg" data-c="'+E(c.id)+'">⚙</button>'+(c.kind==='language'&&window.daniReview2?' <button class="chip sm'+(window.daniReview2.isDly(c.id)?' on':'')+'" data-a="rv_dly" data-k="'+E(c.id)+'">🔔 '+T('لغات در مرور روزانه','Words in daily review')+'</button>':'')+'</div>';
 const f={fm:formulaBook,cd:courseCards,er:courseErrors,bm:courseBm,ex:courseExam,pt:pathsTab}[t];return{bar:bar.replace(/<\/div><\/div>$/,'</div>'+cfg+'</div>'),body:f?f(c):null}}
function crumb(l){const C=CRq(),c=C.ix.courses.get(l.courseId),col=cols().find(k=>k.cids.includes(l.courseId)),ch=c&&c.chapters.find(x=>x.id===l.chapterId);
 return'<div class="m a4cr" dir="auto">'+[col&&col.title,c&&c.title,ch&&ch.title,l.title].filter(Boolean).map(E).join(' › ')+'</div>'}
function lessonExtra(l,tools){const C=CRq(),er=C.cache.errors.filter(e=>{const q=C.ix.questions.get(e.qid);return q&&(q.lessonIds||[]).includes(l.id)}),op=er.filter(e=>!e.resolved).length,c=C.ix.courses.get(l.courseId),nf=fbItems(c).filter(x=>x.l.id===l.id).length;
 const bm=tools?builder(l)+manage(l):'';
 if(!er.length&&!nf)return bm;
 return bm+'<div class="c"><div class="row">'+(nf?'<button class="chip" data-a="acd4_goct" data-c="'+E(l.courseId)+'" data-l="'+E(l.id)+'" data-k="fm">📐 '+F(nf)+' '+T('فرمول در این مبحث','formulas here')+'</button>':'')+(er.length?'<button class="chip" data-a="acd4_goct" data-c="'+E(l.courseId)+'" data-k="er">⚠ '+F(op)+' '+T('اشتباه باز از','open mistakes of')+' '+F(er.length)+'</button>':'')+'</div></div>'}
function myLinks(){let h='';try{h=_acdRes()}catch(e){return''}
 return'<details class="c"><summary><b>🔗 '+T('لینک‌ها و منابع شخصی من','My personal links')+'</b></summary><p class="m">'+T('جای لینک و فایل‌هایی که خودت جمع می‌کنی (ویدیوی استاد، PDF، سایت). چیزی از دوره‌ها در این بخش نیست.','Your own links/files (videos, PDFs, sites). Course material is not here.')+'</p>'+h+'</details>'}
function askPlace(cid){const C=CRq(),c=C&&C.ix.courses.get(cid);if(!c)return;const l=cols();
 modal('<h3>'+T('این درس زیرمجموعه‌ی کدام مجموعه باشد؟','Which collection does this course belong to?')+'</h3><p class="m" dir="auto">'+E(c.title)+'</p>'+l.map(k=>'<div class="row"><button class="p sp" dir="auto" data-a="acd4_put" data-k="'+E(k.id)+'" data-c="'+E(cid)+'">'+E(k.title)+'</button></div>').join('')+'<div class="row"><button data-a="acd4_newput" data-c="'+E(cid)+'">＋ '+T('مجموعه‌ی تازه…','New collection…')+'</button><button data-a="cl">'+T('بدون مجموعه','No collection')+'</button></div>')}
function placed(cid,name){try{const L=cols();if(L.some(c=>c.cids.includes(cid)))return;
 if(typeof name==='string'&&name.trim()){let k=L.find(c=>c.title===name.trim());if(!k){k={id:'k'+uid(),title:name.trim().slice(0,40),cids:[]};L.push(k)}k.cids.push(cid);zcommit();toast(T('درس در مجموعه‌ی «'+k.title+'» قرار گرفت','Placed in “'+k.title+'”'));return}
 setTimeout(()=>{if(!cols().some(c=>c.cids.includes(cid)))askPlace(cid)},500)}catch(e){console.error(e)}}
const IMGOK=/^(https:\/\/[^\s"'<>]{4,500}|data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]{20,60000})$/i,WK=['kd','ipa','pos','def','fa','img','ex','split','syn','ant','fam','col','mn'];
function wf(f){const o={},s=(v,n)=>S_(String(v==null?'':v),n).trim();f=f||{};
 if(f.ipa&&s(f.ipa,80))o.ipa=s(f.ipa,80);if(f.pos&&s(f.pos,20))o.pos=s(f.pos,20);if(f.def&&s(f.def,300))o.def=s(f.def,300);if(f.fa&&s(f.fa,200))o.fa=s(f.fa,200);[['split',100],['syn',150],['ant',150],['fam',200],['col',200],['mn',300]].forEach(a=>{if(f[a[0]]&&s(f[a[0]],a[1]))o[a[0]]=s(f[a[0]],a[1])});
 if(f.kd==='w'||f.kd==='k')o.kd=f.kd;
 if(f.img&&IMGOK.test(String(f.img).trim()))o.img=String(f.img).trim();
 if(Array.isArray(f.ex)){const e=f.ex.slice(0,6).map(x=>x&&typeof x==='object'?{en:s(x.en,200),fa:s(x.fa,200)}:null).filter(x=>x&&x.en);if(e.length)o.ex=e}
 return o}
function zipCards(cid,list,rgl){const C=CRq(),A=zAX(),c=C.ix.courses.get(cid),t=todayISO();let n=0,u=0;
 if(Array.isArray(rgl)){if(!A.rg||typeof A.rg!=='object'||Array.isArray(A.rg))A.rg={};A.rg[cid]=rgl.filter(g=>g&&typeof g.id==='string'&&g.id.length<=40).slice(0,30).map(g=>({id:g.id,t:S_(String(g.title||g.id),60),en:g.en?S_(String(g.en),60):'',l:Array.isArray(g.lessonIds)?g.lessonIds.filter(x=>typeof x==='string').slice(0,200):[]}))}
 const gOf=f=>Array.isArray(f.groups)?f.groups.filter(x=>typeof x==='string'&&x.length<=40).slice(0,8):undefined;
 (list||[]).forEach(f=>{if(!f||!f.q||!f.a||!f.id)return;const fid=cid+':'+f.id,q=S_(String(f.q),300),a=S_(String(f.a),600),l=f.lessonId&&C.ix.lessons.get(f.lessonId),lid=l?l.id:'';
  const o=A.cards.find(x=>x.fid===fid);if(o){o.q=q;o.a=a;if(f.x)o.x=S_(String(f.x),200);WK.forEach(k=>delete o[k]);Object.assign(o,wf(f));if(lid)o.lid=lid;const g0=gOf(f);if(g0&&g0.length)o.g=g0;else delete o.g;u++;return}
  if(A.cards.length>=6000)return;A.cards.push({id:'c'+uid(),fid,deck:S_((c?c.title:cid)+(l?' › '+l.title:''),60),cid,lid,q,a,x:f.x?S_(String(f.x),200):undefined,g:(gOf(f)&&gOf(f).length)?gOf(f):undefined,...wf(f),ease:2.5,ivl:0,reps:0,lap:0,due:t,created:t,ag:''});n++});
 if(n||u){zcommit();toast(F(n)+' '+T('فلش‌کارت از فایل درس اضافه شد','flashcards added from the course file')+(u?' · '+F(u)+' '+T('به‌روز','updated'):''))}}
H.acd4_ct=e=>{ui.ct[e.dataset.c]=e.dataset.k;if(e.dataset.k==='fm'){ui.ffl='';ui.ffc=''}rr()};
H.acd4_goct=e=>{try{daniCourses.nav.push()}catch(x){}ui.ct[e.dataset.c]=e.dataset.k;if(e.dataset.l)ui.ffl=e.dataset.l;else ui.ffl='';ui.ffc='';ui.ft='all';const C=CRq();C.lessonId='';C.courseId=e.dataset.c;rr();window.scrollTo(0,0)};
H.acd4_ffx=()=>{ui.ffl='';ui.fn=30;rr()};
H.acd4_ffl=e=>{ui.ffl=e.dataset.l||'';ui.fn=30;rr()};
H.acd4_ffc=e=>{ui.ffc=e.dataset.k||'';ui.ffl='';ui.fn=30;rr()};
H.acd4_ft=e=>{ui.ft=e.dataset.k;ui.fn=30;rr()};
H.acd4_fn=()=>{ui.fn=(ui.fn||30)+40;rr()};
H.acd4_exam=e=>{const C=CRq();C.setup={courseId:e.dataset.c};try{H.acd3_go({dataset:{k:'quiz'}})}catch(x){rr()}};
H.acd4_newput=e=>{const t=(prompt(T('نام مجموعه (مثلاً MBA):','Collection name:'))||'').trim().slice(0,40);if(!t)return;const k={id:'k'+uid(),title:t,cids:[e.dataset.c]};cols().push(k);closeM();zcommit()};

/* ===== v152: ادغام درس‌های هم‌موضوع ===== */
const tk2=c=>c.id.toLowerCase().split(/[-_.]/).filter(t=>t.length>=3&&!/^\d+$/.test(t)&&!/^d\d+$/.test(t)&&!STOP.has(t));
function mergeSugg(cs){const out=[],seen=new Set(),g2={};
 cs.forEach(c=>{const t=tk2(c);if(t.length>=2)(g2[t[0]+'-'+t[1]]=g2[t[0]+'-'+t[1]]||[]).push(c)});
 Object.entries(g2).forEach(([k,l])=>{if(l.length>=2){out.push({id:k,list:l});l.forEach(c=>seen.add(c.id))}});
 groups(cs.filter(c=>!seen.has(c.id))).forEach(([t,l])=>{if(l.length===2)out.push({id:t==='grammar'?'english-grammar':t,list:l})});
 return out}
function commonTitle(l){const a=l.map(c=>String(c.title));let p=a[0];a.forEach(x=>{while(p&&!x.startsWith(p))p=p.slice(0,-1)});p=p.replace(/[\s—\-–:·]+$/,'').trim();return p||a[0]}
const dayF=iso=>{try{return fmtD(String(iso).slice(0,10))}catch(e){return String(iso).slice(0,10)}};
const mgH=()=>{try{return window.daniH?window.daniH('🧩','ادغام درس‌ها','Merge courses'):'<h3>🧩 '+T('ادغام درس‌ها','Merge courses')+'</h3>'}catch(e){return'<h3>🧩 '+T('ادغام درس‌ها','Merge courses')+'</h3>'}};
function loadMH(){const a=API();if(!a||ui.mhBusy)return;ui.mhBusy=true;a.mergeList().then(l=>{ui.mh=l;ui.undo=l.length>0}).catch(()=>{ui.mh=[]}).then(()=>{ui.mhBusy=false;rr()})}
/* بخش ادغام: فقط در «ورود و مدیریت» (courses.js آن را صدا می‌زند) */
function mergeCard(){const C=CRq();if(!C)return'';if(ui.mh===undefined)loadMH();
 const cs=C.cache.courses,sg=mergeSugg(cs),mh=ui.mh||[];
 let h='<details class="c" data-nobi open><summary style="cursor:pointer">'+mgH()+'</summary><p class="m">'+T('چند درس هم‌موضوع را در یک درس جمع کن (مثلاً ریاضی: حد + مشتق + آزمون مخلوط). شناسه‌ی درس‌ها و سؤال‌ها، پیشرفت، خطاها و آزمون‌ها می‌مانند و هر ادغام را می‌توانی برگردانی. پیشنهاد: اول در همین صفحه پشتیبان کامل بگیر.','Combine related courses into one. Ids, progress, mistakes and attempts are kept and every merge can be undone. Tip: take a full backup on this page first.')+'</p>';
 if(cs.length>=2){h+='<h4>'+T('پیشنهادها','Suggestions')+'</h4>'+(sg.length?sg.map(x=>'<div class="row"><span class="sp" dir="auto"><b>'+E(commonTitle(x.list))+'</b> <span class="m">← '+x.list.map(c=>E(c.title)).join(' + ')+'</span></span><button class="p" data-a="acd4_mg" data-n="'+E(x.id)+'" data-c="'+E(x.list.map(c=>c.id).join(','))+'">'+T('ادغام…','Merge…')+'</button></div>').join(''):'<p class="m">'+T('پیشنهادی نیست.','No suggestions.')+'</p>')
  +'<div class="row" style="margin-top:6px"><button data-a="acd4_mgpick">'+T('انتخاب دستی…','Pick manually…')+'</button></div>'}
 else h+='<p class="m">'+T('برای ادغام حداقل دو درس لازم است.','You need at least two courses to merge.')+'</p>';
 h+='<h4 style="margin-top:12px">'+T('ادغام‌های انجام‌شده','Past merges')+' <span class="m">('+F(mh.length)+')</span></h4>';
 if(!mh.length)h+='<p class="m">'+(ui.mh===undefined?T('در حال خواندن…','Loading…'):T('هنوز ادغامی انجام نشده. بعد از هر ادغام، اینجا می‌بینی‌اش و می‌توانی برش گردانی.','No merges yet. After a merge it appears here so you can undo it.'))+'</p>';
 mh.forEach(m=>{const cur=C.ix.courses.get(m.newId);
  h+='<div class="c" style="margin:6px 0"><div dir="auto"><b>'+E(cur?cur.title:m.newId)+'</b> <span class="m">· '+dayF(m.at)+'</span></div><div class="m" dir="auto">'+T('از: ','From: ')+(m.titles||[]).map(E).join(' + ')+'</div>'
  +(m.blocked?'<div class="m" style="color:#d97706">'+T('ادغام بعدی از این درس استفاده کرده؛ اول آن را برگردان.','A later merge uses this course; undo that first.')+'</div>':'')
  +'<div class="row" style="margin-top:6px;flex-wrap:wrap">'+(cur?'<button data-a="acd4_mgren" data-c="'+E(m.newId)+'">✏️ '+T('تغییر نام','Rename')+'</button><button data-a="acd4_mgadd" data-c="'+E(m.newId)+'">➕ '+T('افزودن درس','Add course')+'</button>':'')
  +'<button '+(m.blocked?'disabled ':'')+'data-a="acd4_mgundo" data-k="'+E(m.key)+'">↩ '+T('برگرداندن','Undo')+'</button></div></div>'});
 return h+'</details>'}
async function doMerge(id,title,ids){const a=API(),A=zAX();
 const cardsBefore=A.cards.filter(c=>ids.indexOf(c.cid)>=0).map(c=>({id:c.id,cid:c.cid}));
 const r=await a.merge(id,title,ids);
 A.cards.forEach(c=>{if(ids.indexOf(c.cid)>=0)c.cid=id});
 cols().forEach(k=>{if(k.cids.some(i=>ids.indexOf(i)>=0)){const out=[];k.cids.forEach(i=>{if(ids.indexOf(i)>=0){if(out.indexOf(id)<0)out.push(id)}else out.push(i)});k.cids=out}});
 const R=zAC();if(!R.mgh||typeof R.mgh!=='object')R.mgh={};R.mgh[r.key]={cards:cardsBefore};
 Object.keys(R.mgh).sort().slice(0,-8).forEach(k=>delete R.mgh[k]);
 ui.mh=undefined;zcommit();return r}
H.acd4_mg=e=>{const ids=e.dataset.c.split(','),C=CRq(),l=ids.map(i=>C.ix.courses.get(i)).filter(Boolean);if(l.length<2)return;
 const id=(prompt(T('شناسه‌ی درس تازه (انگلیسی، مثل mba-math):','New course id (English):'),e.dataset.n)||'').trim();if(!id)return;
 const title=(prompt(T('نام درس تازه:','New course name:'),commonTitle(l))||'').trim().slice(0,80);if(!title)return;
 if(!confirm(T('این '+l.length+' درس در «'+title+'» ادغام شوند؟\nدرس‌ها و سؤال‌ها، پیشرفت، خطاها و آزمون‌ها می‌مانند و بعداً می‌توانی ادغام را برگردانی.','Merge these courses?')))return;
 doMerge(id,title,ids).then(r=>toast(T('ادغام شد: ','Merged: ')+F(r.chapters)+' '+T('فصل','chapters')+' · '+F(r.lessons)+' '+T('مبحث','topics')+' · '+F(r.questions)+' '+T('سؤال','questions'))).catch(x=>toast(String(x.message||x),1))};
H.acd4_mgpick=()=>{const C=CRq();modal('<h3>'+T('کدام درس‌ها ادغام شوند؟','Which courses?')+'</h3>'+C.cache.courses.map(c=>'<label class="row"><input type="checkbox" class="a4mc" value="'+E(c.id)+'"> <span class="sp" dir="auto">'+E(c.title)+'</span></label>').join('')+'<div class="row"><button class="p" data-a="acd4_mgdo">'+T('ادامه','Next')+'</button><button data-a="cl">'+T('بستن','Close')+'</button></div>')};
H.acd4_mgdo=()=>{const ids=[...document.querySelectorAll('.a4mc:checked')].map(x=>x.value);if(ids.length<2){toast(T('حداقل دو درس انتخاب کن','Pick at least two'),1);return}closeM();H.acd4_mg({dataset:{c:ids.join(','),n:ids[0]}})};
H.acd4_mgren=e=>{const cid=e.dataset.c,c=CRq().ix.courses.get(cid);if(!c)return;const t=(prompt(T('نام تازه‌ی درس:','New course name:'),c.title)||'').trim().slice(0,80);if(!t)return;
 API().renameItem('c',cid,cid,t).then(()=>{ui.mh=undefined;rr();toast(T('نام عوض شد','Renamed'))}).catch(x=>toast(String(x.message||x),1))};
H.acd4_mgadd=e=>{const cid=e.dataset.c,C=CRq(),o=C.cache.courses.filter(c=>c.id!==cid);if(!o.length){toast(T('درس دیگری نیست','No other course'),1);return}
 modal('<h3>'+T('کدام درس‌ها به این درس اضافه شوند؟','Add which courses?')+'</h3><input type="hidden" id="a4mgt" value="'+E(cid)+'">'+o.map(c=>'<label class="row"><input type="checkbox" class="a4ma" value="'+E(c.id)+'"> <span class="sp" dir="auto">'+E(c.title)+'</span></label>').join('')+'<div class="row"><button class="p" data-a="acd4_mgadd2">'+T('اضافه کن','Add')+'</button><button data-a="cl">'+T('بستن','Close')+'</button></div>')};
H.acd4_mgadd2=()=>{const cid=document.getElementById('a4mgt').value,ids=[...document.querySelectorAll('.a4ma:checked')].map(x=>x.value);if(!ids.length){toast(T('حداقل یک درس انتخاب کن','Pick at least one'),1);return}
 const c=CRq().ix.courses.get(cid);closeM();doMerge(cid,c.title,[cid,...ids]).then(()=>toast(T('درس‌ها اضافه شدند','Courses added'))).catch(x=>toast(String(x.message||x),1))};
H.acd4_mgundo=e=>{const key=e&&e.dataset&&e.dataset.k;if(!confirm(T('این ادغام برگردانده شود؟\nدرس‌ها به حالت قبل از ادغام برمی‌گردند (پیشرفتی که بعد از ادغام ثبت کرده‌ای در درس ترکیبی می‌ماند و برنمی‌گردد).','Undo this merge? Courses return to how they were before it (progress made after the merge is not carried back).')))return;
 const A=zAX(),m=(ui.mh||[]).find(x=>x.key===key),u=(zAC().mgh||{})[key];
 API().undoMerge(key).then(sn=>{const ids=sn.srcIds,nid=sn.newId;
  if(u)A.cards.forEach(c=>{const o=u.cards.find(x=>x.id===c.id);if(o)c.cid=o.cid});
  if(!ids.includes(nid))A.cards.forEach(c=>{if(c.cid===nid)c.cid=ids[0]});
  cols().forEach(k=>{if(k.cids.includes(nid)&&!ids.includes(nid)){const out=[];k.cids.forEach(i=>{if(i===nid)ids.forEach(s=>{if(out.indexOf(s)<0)out.push(s)});else if(out.indexOf(i)<0)out.push(i)});k.cids=out}});
  if(zAC().mgh)delete zAC().mgh[key];ui.mh=undefined;zcommit();toast(T('ادغام برگشت','Merge undone'))}).catch(x=>toast(String(x.message||x),1))};

/* ===== v154: آزمون‌ساز چنددرسی (مجموعه ← درس ← فصل ← مبحث؛ ترتیب دلخواه؛ ترکیب چند درس) ===== */
const xb=()=>ui.xb||(ui.xb={sel:[],open:{},diffs:[1,2,3],count:'',order:'pick',mode:'exam',timed:false,min:30,neg:false,src:[],ses:'',secOn:false,secs:'10,10,10,5,5',cnt:{}});
function xtoggle(multi){return'<div class="c"><div class="row"><button class="chip '+(!multi?'on':'')+'" data-a="acd4_xmode" data-v="0">'+T('یک درس','One course')+'</button><button class="chip '+(multi?'on':'')+'" data-a="acd4_xmode" data-v="1">🧩 '+T('آزمون‌ساز (ترکیب چند درس)','Builder (mix courses)')+'</button></div></div>'}
const SRCL={jozve:['جزوه','Handout'],konkur:['کنکور','Konkur'],exercise:['تمرین','Exercise'],example:['مثال','Example'],generated:['تولیدی','Generated']};
const xcnt=(cid,sc)=>{try{const S=xb(),f=API().fltFor(cid,{src:S.src,ses:S.ses});return f===null?0:API().pool(cid,[sc],S.diffs,f).length}catch(e){return 0}};
const xon=t=>xb().sel.indexOf(t)>=0;
function xlabel(t){const i=t.indexOf('|'),cid=t.slice(0,i),sc=t.slice(i+1),C=CRs(),c=C.ix.courses.get(cid);if(!c)return t;
 if(sc==='all')return c.title+' — '+T('کل درس','whole course');
 if(sc.startsWith('chapter:')){const k=sc.slice(8),ci=c.chapters.findIndex(x=>x.id===k);return c.title+' › '+T('فصل','Ch.')+' '+F(ci+1)+(ci>=0?': '+c.chapters[ci].title:'')}
 const l=C.ix.lessons.get(sc.slice(7));return c.title+' › '+(l?l.title:sc)}
function xnode(cid,c){const C=CRs(),o=xb().open,ck=(t,lbl,n)=>'<label class="crs-ck"><input type="checkbox" data-a="acd4_xsel" data-t="'+E(t)+'" '+(xon(t)?'checked':'')+'> <span dir="auto">'+E(lbl)+'</span> <span class="m">('+F(n)+')</span></label>';
 const key='c:'+cid,open=!!o[key];
 let h='<div class="a4row"><div class="row"><button data-a="acd4_xopen" data-k="'+E(key)+'" aria-expanded="'+open+'">'+(open?'▾':'◂')+'</button>'+ck(cid+'|all',c.title,xcnt(cid,'all'))+'</div>';
 if(open){(c.chapters||[]).forEach((ch,i)=>{const hk='h:'+cid+':'+ch.id,ho=!!o[hk],ls=C.cache.lessons.filter(l=>l.courseId===cid&&l.chapterId===ch.id).sort((a,b)=>a.order-b.order);
   h+='<div style="margin-inline-start:14px"><div class="row"><button class="chip sm" data-a="acd4_xopen" data-k="'+E(hk)+'">'+(ho?'▾':'◂')+'</button>'+ck(cid+'|chapter:'+ch.id,T('فصل','Ch.')+' '+F(i+1)+': '+ch.title,xcnt(cid,'chapter:'+ch.id))+'</div>';
   if(ho)h+=ls.map(l=>'<div style="margin-inline-start:18px">'+ck(cid+'|lesson:'+l.id,l.title,xcnt(cid,'lesson:'+l.id))+'</div>').join('');
   h+='</div>'})}
 return h+'</div>'}
function xbuilder(){const C=CRs(),S=xb(),cs=C.cache.courses,L=cols();
 let h=xtoggle(true);
 if(!cs.length)return h+'<div class="c"><p class="m">'+T('هنوز درسی نیست.','No courses yet.')+'</p></div>';
 h+='<div class="c"><h3>🧩 '+T('آزمون‌ساز','Exam builder')+' <span class="m">Exam Builder</span></h3><p class="m">'+T('۱) از درخت زیر درس، فصل یا مبحث را تیک بزن (می‌شود از چند درس و چند مجموعه). ۲) ترتیب را پایین مشخص کن. ۳) شروع.','1) tick courses, chapters or topics (mix freely). 2) set the order below. 3) start.')+'</p>';
 const used=new Set();
 L.forEach(k=>{const list=k.cids.map(id=>C.ix.courses.get(id)).filter(Boolean);list.forEach(c=>used.add(c.id));if(!list.length)return;
  const ko='k:'+k.id,op=S.open[ko]!==false;h+='<div class="a4col"><div class="row"><button data-a="acd4_xopen" data-k="'+E(ko)+'" aria-expanded="'+op+'">'+(op?'▾':'◂')+'</button><b class="sp" dir="auto">📚 '+E(k.title)+'</b></div>'+(op?list.map(c=>xnode(c.id,c)).join(''):'')+'</div>'});
 const free=cs.filter(c=>!used.has(c.id));if(free.length){const op=S.open['k:_free']!==false;h+='<div class="a4col"><div class="row"><button data-a="acd4_xopen" data-k="k:_free" aria-expanded="'+op+'">'+(op?'▾':'◂')+'</button><b class="sp">'+T('بدون مجموعه','No collection')+'</b></div>'+(op?free.map(c=>xnode(c.id,c)).join(''):'')+'</div>'}
 h+='</div>';
 /* انتخاب‌ها به ترتیب */
 /* v174: فیلتر منبع و جلسه */
 const sc=[...new Set(S.sel.map(t=>t.slice(0,t.indexOf('|'))))],pc=sc.length?sc:cs.map(c=>c.id),srcs=[...new Set(pc.flatMap(id=>API().questionsOf(id).map(q=>q.src||'')))].filter(k=>SRCL[k]),sess=sc.flatMap(id=>((C.ix.courses.get(id)||{}).sessions||[]).map(s=>({v:id+'/'+s.id,t:s.title})));
 if(S.ses&&!sess.some(s=>s.v===S.ses))S.ses='';
 const tot=S.sel.reduce((n,t)=>n+xcnt(t.slice(0,t.indexOf('|')),t.slice(t.indexOf('|')+1)),0);
 h+='<div class="c"><h3>'+T('ترتیب آزمون','Order')+' ('+F(S.sel.length)+')</h3>'+(S.sel.length?S.sel.map((t,i)=>'<div class="row"><span class="badge">'+F(i+1)+'</span><span class="sp" dir="auto">'+E(xlabel(t))+'</span><input type="number" min="1" class="a4x-c" data-t="'+E(t)+'" value="'+E((S.cnt||{})[t]||'')+'" placeholder="'+T('همه','all')+'" aria-label="'+T('تعداد سؤال','count')+'" style="width:64px"><button class="chip sm" data-a="acd4_xmv" data-i="'+i+'" data-d="-1" '+(i?'':'disabled')+' aria-label="up">↑</button><button class="chip sm" data-a="acd4_xmv" data-i="'+i+'" data-d="1" '+(i<S.sel.length-1?'':'disabled')+' aria-label="down">↓</button><button class="chip sm d" data-a="acd4_xrm" data-i="'+i+'" aria-label="remove">✕</button></div>').join(''):'<p class="m">'+T('هنوز چیزی انتخاب نشده.','Nothing picked yet.')+'</p>')+'</div>';
 const df=d=>'<label class="crs-ck"><input type="checkbox" data-a="acd4_xset" data-k="diff" data-v="'+d+'" '+(S.diffs.includes(d)?'checked':'')+'> '+[T('آسان','Easy'),T('متوسط','Medium'),T('دشوار','Hard')][d-1]+'</label>';
 h+='<div class="c"><div class="m"><b>'+F(tot)+'</b> '+T('سؤال با این انتخاب (بدون حذف تکراری‌های بین بخش‌ها)','questions available (before de-duplication)')+'</div>'
  +(srcs.length>1?'<label>'+T('منبع سؤال (هیچ‌کدام = همه)','Question source (none = all)')+'</label><div class="row">'+srcs.map(k=>'<button class="chip '+(S.src.includes(k)?'on':'')+'" data-a="acd4_xset" data-k="src" data-v="'+k+'">'+T(SRCL[k][0],SRCL[k][1])+'</button>').join('')+'</div>':'')
  +(sess.length?'<label>'+T('فقط یک جلسه','Only one session')+'</label><select id="a4x-ses"><option value="">'+T('همه','All')+'</option>'+sess.map(s=>'<option value="'+E(s.v)+'" '+(S.ses===s.v?'selected':'')+'>'+E(s.t)+'</option>').join('')+'</select>':'')
  +'<label>'+T('سطح دشواری','Difficulty')+'</label><div class="row">'+[1,2,3].map(df).join('')+'</div>'
  +'<label>'+T('چینش سؤال‌ها','Question order')+'</label><div class="row"><button class="chip '+(S.order==='pick'?'on':'')+'" data-a="acd4_xset" data-k="order" data-v="pick">'+T('به ترتیب بالا','As ordered above')+'</button><button class="chip '+(S.order==='shuffle'?'on':'')+'" data-a="acd4_xset" data-k="order" data-v="shuffle">'+T('کاملاً تصادفی','Fully shuffled')+'</button></div>'
  +'<div class="row"><div><label>'+T('تعداد کل (اگر کنار هر درس عدد نگذاشتی)','Total count (if no per-course numbers)')+'</label><input type="number" min="1" id="a4x-n" value="'+E(S.count)+'" style="width:100px"></div><div><label>'+T('نوع','Mode')+'</label><select id="a4x-m"><option value="exam" '+(S.mode==='exam'?'selected':'')+'>'+T('آزمون','Exam')+'</option><option value="practice" '+(S.mode==='practice'?'selected':'')+'>'+T('تمرین','Practice')+'</option></select></div></div>'
  +'<div class="row"><label class="crs-ck"><input type="checkbox" id="a4x-t" '+(S.timed?'checked':'')+'> '+T('زمان‌دار','Timed')+'</label><input type="number" min="1" id="a4x-min" value="'+S.min+'" style="width:80px"> '+T('دقیقه','min')+'<label class="crs-ck"><input type="checkbox" id="a4x-neg" '+(S.neg?'checked':'')+'> '+T('نمرهٔ منفی (هر غلط ⅓)','Negative marking')+'</label></div>'
  +'<div class="row"><label class="crs-ck"><input type="checkbox" id="a4x-sec" '+(S.secOn?'checked':'')+'> '+T('بخش‌دار (تایمر جدا برای هر بخش)','Sections (own timer each)')+'</label><input id="a4x-secs" dir="ltr" value="'+E(S.secs)+'" style="width:130px"> '+T('دقیقه‌ی هر بخش','min per section')+'</div>'
  +'<div class="row" style="margin-top:10px"><button class="p" data-a="acd4_xgo" '+(tot?'':'disabled')+'>'+T('شروع آزمون','Start')+'</button><button data-a="acd4_xgo" data-k="1" '+(tot?'':'disabled')+'>🎯 '+T('شبیه‌ساز کنکور (تصادفی، زمان‌دار، منفی)','Konkur simulator')+'</button></div></div>';
 return h}
function xsync(){const S=xb(),g=id=>document.getElementById(id);S.cnt=S.cnt||{};document.querySelectorAll('.a4x-c').forEach(i=>{const v=parseInt(i.value,10)||0;if(v>0)S.cnt[i.dataset.t]=v;else delete S.cnt[i.dataset.t]});if(g('a4x-n')){S.count=g('a4x-n').value;S.mode=g('a4x-m').value;S.timed=g('a4x-t').checked;S.min=parseInt(g('a4x-min').value,10)||30;S.neg=g('a4x-neg').checked}if(g('a4x-ses'))S.ses=g('a4x-ses').value;if(g('a4x-sec')){S.secOn=g('a4x-sec').checked;S.secs=g('a4x-secs').value}}
H.acd4_xmode=e=>{const C=CRs();C.setup=C.setup||{};C.setup.multi=e.dataset.v==='1';rr()};
H.acd4_xopen=e=>{xsync();const S=xb(),k=e.dataset.k;S.open[k]=!(S.open[k]===undefined?k.startsWith('k:'):S.open[k]);rr()};
H.acd4_xsel=e=>{xsync();const S=xb(),t=e.dataset.t,i=S.sel.indexOf(t);if(i>=0)S.sel.splice(i,1);else S.sel.push(t);rr()};
H.acd4_xmv=e=>{xsync();const S=xb(),i=+e.dataset.i,j=i+(+e.dataset.d);if(j<0||j>=S.sel.length)return;[S.sel[i],S.sel[j]]=[S.sel[j],S.sel[i]];rr()};
H.acd4_xrm=e=>{xsync();xb().sel.splice(+e.dataset.i,1);rr()};
H.acd4_xset=e=>{xsync();const S=xb(),k=e.dataset.k,v=e.dataset.v;if(k==='src'){const i=S.src.indexOf(v);if(i>=0)S.src.splice(i,1);else S.src.push(v)}else if(k==='diff'){const d=+v,i=S.diffs.indexOf(d);if(i>=0){if(S.diffs.length>1)S.diffs.splice(i,1)}else S.diffs.push(d)}else S[k]=v;rr()};
H.acd4_xgo=e=>{xsync();const S=xb(),kon=!!e.dataset.k;if(!S.sel.length){toast(T('اول چیزی انتخاب کن','Pick something first'),1);return}
 const items=S.sel.map(t=>({cid:t.slice(0,t.indexOf('|')),scope:t.slice(t.indexOf('|')+1),n:(S.cnt||{})[t]||0})),n0=Math.max(0,parseInt(S.count,10)||0),perSum=items.reduce((a,x)=>a+x.n,0),n=perSum?perSum:n0;
 const secs=S.secOn?String(S.secs).split(/[,،\s]+/).map(Number).filter(x=>x>0).slice(0,10):null,sm=secs&&secs.length?secs.reduce((a,b)=>a+b,0):0;
 API().startMulti({items,secs:sm?secs:null,src:S.src,ses:S.ses,diffs:S.diffs,count:kon&&!n?0:n,order:kon?'shuffle':S.order,mode:kon?'exam':S.mode,timed:kon||S.timed||!!sm,minutes:sm?sm:kon?Math.max(10,Math.round((n||60))):S.min,neg:kon||S.neg,konkur:kon}).catch(x=>toast(String(x.message||x),1))};
/* v160: مدیریت مبحث: حذف تکی سؤال/مبحث و انتقال سؤال */
function manage(l){const a=API(),qs=a.questionsOf(l.courseId).filter(q=>(q.lessonIds||[]).includes(l.id));
 return'<details class="c a4mng"><summary><b>⚙ '+T('مدیریت این مبحث','Manage this topic')+'</b> <span class="m">('+F(qs.length)+' '+T('سؤال','questions')+')</span></summary>'
  +(qs.length?qs.slice(0,60).map(q=>'<div class="cwr"><span dir="auto" class="m">'+E(S_(qText(q).replace(/\$/g,''),70))+'</span><span><button class="chip sm" data-a="acd4_mvq" data-q="'+E(q.id)+'" title="'+T('انتقال به مبحث دیگر','Move')+'">↗</button><button class="chip sm d" data-a="acd4_dq" data-q="'+E(q.id)+'" title="'+T('حذف سؤال','Delete')+'">🗑</button></span></div>').join('')+(qs.length>60?'<div class="m">'+T('۶۰ سؤال اول نشان داده شد','First 60 shown')+'</div>':''):'<p class="m">'+T('سؤالی ندارد.','No questions.')+'</p>')
  +'<div class="row" style="margin-top:8px"><button class="d" data-a="acd4_dl" data-l="'+E(l.id)+'">🗑 '+T('حذف کل این مبحث','Delete this topic')+'</button></div></details>'}
const afterDel=()=>{const C=CRq();if(C&&C.lessonId&&!C.ix.lessons.get(C.lessonId))C.lessonId='';rr()};
H.acd4_dq=e=>{if(!confirm(T('این سؤال حذف شود؟ با به‌روزرسانی zip هم برنمی‌گردد.','Delete this question? It will stay deleted after zip updates.')))return;API().deleteQuestion(e.dataset.q).then(()=>{toast(T('سؤال حذف شد','Question deleted'));rr()}).catch(x=>toast(String(x.message||x),1))};
H.acd4_dl=e=>{const a=API(),l=CRq().ix.lessons.get(e.dataset.l);if(!l)return;const i=a.lessonDelInfo(l.id);
 if(!confirm(T('مبحث «'+l.title+'» حذف شود؟\n'+F(i.own.length)+' سؤال که فقط به همین مبحث وصل است هم پاک می‌شود. با به‌روزرسانی zip هم برنمی‌گردد.','Delete topic “'+l.title+'”?\n'+i.own.length+' questions that belong only to it are deleted too. It stays deleted after zip updates.')))return;
 a.deleteLesson(l.id).then(()=>{toast(T('مبحث حذف شد','Topic deleted'));afterDel()}).catch(x=>toast(String(x.message||x),1))};
H.acd4_dch=e=>{const a=API(),C=CRq(),c=C.ix.courses.get(e.dataset.c),ch=c&&c.chapters.find(x=>x.id===e.dataset.i);if(!ch)return;const ls=a.lessonsOf(c.id).filter(l=>l.chapterId===ch.id);
 if(!confirm(T('«'+ch.title+'» با '+F(ls.length)+' مبحث و سؤال‌های وابسته‌اش حذف شود؟ با به‌روزرسانی zip هم برنمی‌گردد.','Delete “'+ch.title+'” with '+ls.length+' topics and their questions? It stays deleted after zip updates.')))return;
 a.deleteChapter(c.id,ch.id).then(()=>{toast(T('حذف شد','Deleted'));rr()}).catch(x=>toast(String(x.message||x),1))};
H.acd4_mvq=e=>{const C=CRq(),a=API(),q=C.ix.questions.get(e.dataset.q);if(!q)return;const c=C.ix.courses.get(q.courseId);
 modal('<h3>'+T('انتقال سؤال به…','Move question to…')+'</h3>'+(c.chapters||[]).map(ch=>{const ls=a.lessonsOf(c.id).filter(l=>l.chapterId===ch.id);return ls.length?'<details><summary class="m" dir="auto">'+E(ch.title)+'</summary>'+ls.map(l=>'<button class="chip" style="margin:3px" data-a="acd4_mvdo" data-q="'+E(q.id)+'" data-l="'+E(l.id)+'">'+E(l.title)+'</button>').join('')+'</details>':''}).join('')+'<div class="row"><button data-a="cl">'+T('بستن','Close')+'</button></div>')};
H.acd4_mvdo=e=>{API().moveQuestion(e.dataset.q,e.dataset.l).then(()=>{closeM();toast(T('منتقل شد','Moved'));rr()}).catch(x=>toast(String(x.message||x),1))};
/* تنظیم نوع درس و نام دسته‌ها */
H.acd4_cfg=e=>{const c=CRq().ix.courses.get(e.dataset.c);if(!c)return;const U=['فصل','جلسه','بخش','هفته','مبحث'];
 modal('<h3>'+T('نوع درس و نام دسته‌ها','Course type & group name')+'</h3><label>'+T('نوع درس (روی شکل کارت‌ها اثر دارد)','Type (shapes the flashcards)')+'</label><select id="a4c-k">'+[['general','عمومی','General'],['language','زبان / لغت','Language'],['math','ریاضی','Math'],['gmat','جیمت / آزمون استاندارد','GMAT']].map(x=>'<option value="'+x[0]+'" '+((c.kind||'general')===x[0]?'selected':'')+'>'+T(x[1],x[2])+'</option>').join('')+'</select><label>'+T('دسته‌ها را چه بنامیم؟','What to call the groups?')+'</label><select id="a4c-u">'+U.map(u=>'<option '+((c.unit||'فصل')===u?'selected':'')+'>'+u+'</option>').join('')+'</select><div class="row" style="margin-top:10px"><button class="p" data-a="acd4_cfgok" data-c="'+E(c.id)+'">'+T('ذخیره','Save')+'</button><button data-a="cl">'+T('بستن','Close')+'</button></div>')};
H.acd4_cfgok=e=>{API().setUnit(e.dataset.c,document.getElementById('a4c-u').value,document.getElementById('a4c-k').value).then(()=>{closeM();rr()})};
/* مسیرهای مطالعه */
function pathsTab(c){const a=API(),C=CRq(),ps=c.paths||[];
 let h='<div class="c"><div class="row"><h3 class="sp">🧭 '+T('مسیرهای مطالعه','Study paths')+'</h3><button class="p" data-a="acd4_pnew" data-c="'+E(c.id)+'">＋ '+T('مسیر تازه','New path')+'</button></div><p class="m">'+T('یک فهرست مرتب از مبحث‌ها، مثلاً «جلسه ۱ تا ۳» یا «مرور هفته‌ی آخر». مبحث‌ها تکرار نمی‌شوند؛ فقط ارجاع‌اند.','An ordered list of topics, e.g. “Sessions 1–3” or “Last-week review”. Topics are not copied.')+'</p></div>';
 if(!ps.length)h+='<div class="c"><p class="m">'+T('هنوز مسیری نیست. هوش مصنوعی هم می‌تواند در course.json مسیر بگذارد.','No paths yet. The AI can add paths in course.json too.')+'</p></div>';
 ps.forEach((p,pi)=>{const ls=p.items.map(i=>C.ix.lessons.get(i)).filter(Boolean),d=ls.filter(l=>{const g=C.ix.progress.get(l.id);return g&&g.done}).length;
  h+='<div class="c"><div class="row"><h3 class="sp" dir="auto">'+E(p.title)+'</h3><span class="m">'+F(d)+'/'+F(ls.length)+'</span>'+(p.u?'<button class="chip sm d" data-a="acd4_pdel" data-c="'+E(c.id)+'" data-i="'+E(p.id)+'">🗑</button>':'')+'</div>'+bar(ls.length?d/ls.length*100:0)
   +ls.map((l,i)=>{const g=C.ix.progress.get(l.id);return'<div class="cwr"><span>'+(g&&g.done?'✅ ':'⬜ ')+F(i+1)+'. '+lk(l)+'</span></div>'}).join('')
   +'<div class="row" style="margin-top:6px"><button data-a="acd4_pgo" data-c="'+E(c.id)+'" data-i="'+pi+'" data-m="practice">'+T('تمرین مسیر','Practice')+'</button><button data-a="acd4_pgo" data-c="'+E(c.id)+'" data-i="'+pi+'" data-m="exam">'+T('آزمون مسیر','Exam')+'</button></div></div>'});
 return h}
H.acd4_pgo=e=>{const c=CRq().ix.courses.get(e.dataset.c),p=c&&(c.paths||[])[+e.dataset.i];if(!p)return;window.daniCourses.startQuiz({courseId:c.id,scope:p.items.map(i=>'lesson:'+i),mode:e.dataset.m,diffs:[1,2,3],count:e.dataset.m==='exam'?20:0,timed:false})};
H.acd4_pnew=e=>{const C=CRq(),a=API(),c=C.ix.courses.get(e.dataset.c);if(!c)return;
 modal('<h3>'+T('مسیر تازه','New path')+'</h3><input id="a4p-t" dir="auto" placeholder="'+T('نام مسیر (مثلاً جلسه ۱ تا ۳)','Path name')+'" style="width:100%">'+(c.chapters||[]).map(ch=>{const ls=a.lessonsOf(c.id).filter(l=>l.chapterId===ch.id);return ls.length?'<details><summary class="m" dir="auto">'+E(ch.title)+'</summary>'+ls.map(l=>'<label class="row"><input type="checkbox" class="a4pl" value="'+E(l.id)+'"> <span dir="auto">'+E(l.title)+'</span></label>').join('')+'</details>':''}).join('')+'<div class="row" style="margin-top:8px"><button class="p" data-a="acd4_pok" data-c="'+E(c.id)+'">'+T('ساخت','Create')+'</button><button data-a="cl">'+T('بستن','Close')+'</button></div>')};
H.acd4_pok=e=>{const t=(document.getElementById('a4p-t').value||'').trim().slice(0,60),items=[...document.querySelectorAll('.a4pl:checked')].map(x=>x.value);if(!t||!items.length){toast(T('نام و حداقل یک مبحث لازم است','Name and at least one topic'),1);return}
 API().savePath(e.dataset.c,{id:'p'+uid(),title:t,items}).then(()=>{closeM();ui.ct[e.dataset.c]='pt';rr()})};
H.acd4_pdel=e=>{if(!confirm(T('این مسیر حذف شود؟ مبحث‌ها پاک نمی‌شوند.','Delete this path? Topics stay.')))return;API().savePath(e.dataset.c,{id:e.dataset.i}).then(()=>rr())};
/* کارت از فرمول/قاعده، متناسب با نوع درس */
const kindOf=c=>c&&c.kind||'general';
H.acd4_mkc=e=>{const C=CRq(),c=C.ix.courses.get(e.dataset.c),it=fbItems(c)[+e.dataset.i];if(!it)return;const b=it.b,l=it.l,A=zAX(),t=todayISO(),k=kindOf(c);
 const tex=b.tex||(Array.isArray(b.lines)?b.lines.join(' ; '):''),txt=[b.text,b.statement,b.note].filter(x=>typeof x==='string'&&x).join(' ');
 const nm=b.name||S_(txt||l.title,60),fid='fb:'+l.id+':'+S_((b.name||'')+tex+txt,50);
 if(A.cards.some(x=>x.fid===fid)){toast(T('این کارت قبلاً ساخته شده','Card already exists'),1);return}
 if(A.cards.length>=6000){toast(T('حداکثر ۶۰۰۰ کارت','Max 6000 cards'),1);return}
 const front=(k==='math'||k==='gmat')?(b.type==='formula'?T('چه زمانی و چطور: ','When & how: ')+nm:nm+' — '+T('قاعده را بگو','state the rule')):nm;
 const back=(tex?'$'+tex+'$':'')+(txt?(tex?' — ':'')+S_(txt,300):'');
 A.cards.push({id:'c'+uid(),fid,deck:S_((c.title||'')+' › '+l.title,60),cid:c.id,lid:l.id,q:S_(front,300),a:S_(back||nm,600),ease:2.5,ivl:0,reps:0,lap:0,due:t,created:t,ag:''});zcommit();toast(T('کارت ساخته شد','Card created'));rr()};
window.daniAcd4={mergeCard,xbuilder,xtoggle,tree,chapterInfo,lessonChip,lessonCards,stat,cols,groups,courseTabs,crumb,lessonExtra,myLinks,placed,zipCards,todayCard,wf};
})();
