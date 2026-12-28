'use strict';
/* DANI · guide2.js — «راهنمای شروع» v2 (طراحی دوباره، تمام‌صفحه) + «راهنمای همین صفحه» برای دکمه‌ی ؟
   ترتیب قدم‌ها (همان ترتیب خواسته‌ی کاربر): زبان (انگلیسی) ← تقویم و روز ← ۱ پروژه‌ها ← ۲ برنامه‌ی من ← ۳ توقع‌ها ← ۴ ثبت ← ۵ نتیجه ← جمع‌بندی.
   هر قدم داده‌ی واقعی می‌سازد (پروژه با بخش‌ها و موعد، ساعت پر، توقع هفتگی) یا به صفحه‌ی واقعی می‌برد؛ وضعیت ✓ از داده‌ی واقعی خوانده می‌شود. هیچ اطلاعات شخصی نمی‌خواهد.
   وضعیت: db.set.gd {i,done,fin,auto}. ورودی‌ها: H.ob_open، H.ob_hub، H.ob_reset، window.daniOnboard.hub (همه به همین راهنما). */
(function(){
const T=window.daniT;
const FW=()=>{const s=db.set;if(!s.fw||typeof s.fw!=='object')s.fw={on:0,start:'',added:[]};return s.fw};
const GD=()=>{const s=db.set;if(!s.gd||typeof s.gd!=='object')s.gd={i:0,done:{},fin:0};if(!s.gd.done)s.gd.done={};return s.gd};
const PJs=()=>{try{const a=zmg('pj',()=>({v:'w',today:1}));zarr(a,'items');return a.items}catch(e){return[]}};
const BZs=()=>{const s=db.set;if(!s.bz||typeof s.bz!=='object')s.bz={};if(!Array.isArray(s.bz.items))s.bz.items=[];return s.bz.items};
const S={};            /* مقدار فیلدها بین بازرسم‌ها */
const q=id=>document.getElementById(id);
const val=id=>{const e=q(id);return e?e.value:(S[id]||'')};
const say=(m,b)=>{try{toast(m,b)}catch(e){}};
/* ---------- قدم‌ها ---------- */
const hasPerm=()=>{try{return Notification.permission==='granted'}catch(e){return false}};
const dueOf=p=>{try{if(p.dl){const d=zDL().items.find(x=>x.id===p.dl);if(d&&d.dt)return d.dt}}catch(e){}return p.due||''};
const nf=x=>fa(Math.round(x*10)/10);
function calc(p){const f=window.daniFcast?window.daniFcast(p):null;if(!f||!(f.pace>0))return'<span class="m">'+T('ساعت روزانه یا هفتگی را بنویس تا حساب شود.','Type daily or weekly hours to see the maths.')+'</span>';
 const h=m=>nf(m/60)+T(' ساعت',' h');
 return'<b>'+T('روزی ','Per day: ')+h(f.perDay)+'</b> · '+T('هفته‌ای ','week: ')+h(f.perWeek)+' · '+T('ماهی ','month: ')+h(f.perMonth)
  +(f.total!=null?'<br>📅 '+T('تا موعد ('+fa(f.left)+' روز) جمعاً ','Until the deadline ('+f.left+' days): ')+'<b>'+h(f.total)+'</b>':'')
  +(window.daniFcVerdict&&window.daniFcVerdict(f)?'<br>'+window.daniFcVerdict(f):'')}
const STEPS=[
 {k:'lang',i:'🌐',t:['Language','Language'],ok:()=>true,
  body:()=>'<h2 style="margin:6px 0 2px">Welcome to DANI 👋</h2><p class="m">Pick your language. You can change it any time in Settings.<br>زبان را انتخاب کن؛ هر وقت خواستی در تنظیمات عوض می‌شود.</p>'
   +'<div class="row" style="margin-top:10px">'+[['en','English'],['fa','فارسی'],['bi','فارسی + English']].map(x=>'<button class="chip '+(db.set.lang===x[0]?'on':'')+'" data-a="g2_lang" data-v="'+x[0]+'" style="padding:12px 16px">'+x[1]+'</button>').join('')+'</div>'},
 {k:'cal',i:'📅',t:['تقویم و روز','Calendar & day'],ok:()=>!!db.set.cal,
  body:()=>'<p class="m">'+T('هیچ اطلاعات شخصی لازم نیست؛ فقط چند تنظیم پایه.','No personal info needed — just a few basics.')+'</p>'
   +'<label>'+T('تقویم','Calendar')+'</label><div class="row"><button class="chip '+(db.set.cal==='j'?'on':'')+'" data-a="g2_cal" data-v="j">'+T('شمسی','Jalali')+'</button><button class="chip '+(db.set.cal==='g'?'on':'')+'" data-a="g2_cal" data-v="g">'+T('میلادی','Gregorian')+'</button></div>'
   +'<div class="row" style="margin-top:8px"><div><label>'+T('شروع روز','Day starts')+'</label><input type="time" value="'+esc(db.set.ds||'06:00')+'" data-ch="sf" data-f="ds"></div><div><label>'+T('پایان روز','Day ends')+'</label><input type="time" value="'+esc(db.set.de||'23:00')+'" data-ch="sf" data-f="de"></div></div>'
   +'<p class="m">'+T('شروع و پایان روز یعنی اعلان‌ها و پیشنهادها فقط در همین بازه می‌آیند.','Notifications and suggestions stay inside this window.')+'</p>'},
 {k:'look',i:'🎨',t:['ظاهر','Look'],ok:()=>true,
  body:()=>{const cur=(typeof skId==='function')?skId():'classic',L=['classic','mist','dani','forest'].filter(id=>SKINS[id]);
   return'<p class="m">'+T('با تم «کلاسیک» (روشن و ساده) شروع می‌کنی. می‌خواهی یکی دیگر را امتحان کنی؟ هر وقت خواستی در «ظاهر و تم» عوض می‌شود و می‌توانی عکس خودت را هم بگذاری.','You start with the light, simple “Classic” theme. Want to try another? Change it any time in Look & themes, where you can also add your own photo.')+'</p>'
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+L.map(id=>{const k=SKINS[id],v=k.vars||{};return'<button class="chip '+(cur===id?'on':'')+'" data-a="g2_skin" data-id="'+id+'" style="display:block;padding:6px;text-align:start;height:auto"><span style="display:block;height:54px;border-radius:8px;background:linear-gradient(135deg,'+esc(v.bg||'#fff')+','+esc(v.c||'#ddd')+');border:1px solid #8884"></span><span style="display:block;font-size:12px;margin-top:4px">'+(cur===id?'✓ ':'')+esc(k.name)+' · '+(k.dark?T('تیره','Dark'):T('روشن','Light'))+'</span></button>'}).join('')+'</div>'}},
 {k:'pj',i:'🎓',t:['۱ · پروژه‌ها','1 · Projects'],ok:()=>PJs().length>0,
  body:()=>{const L=PJs();
   return'<p>'+T('هر هدف بزرگ یک پروژه است. مثال: «MBA» = ریاضی + GMAT + زبان، و موعدش روز آزمون. موعد اختیاری است؛ کار و ورزش هم می‌توانند پروژه باشند.','Each big goal is a project. Example: “MBA” = maths + GMAT + English, deadline = exam day. A deadline is optional; a job or sport can be a project too.')+'</p>'
   +(L.length?'<div class="m" style="margin:6px 0">'+L.map(p=>'✓ <b>'+esc(p.name)+'</b> · '+fa((p.parts||[]).length)+' '+T('بخش','parts')).join('<br>')+'</div>':'')
   +'<div class="c" style="margin:8px 0"><b>'+(L.length?T('پروژه‌ی دیگر','Another project'):T('اولین پروژه','Your first project'))+'</b>'
   +'<label>'+T('نام پروژه','Project name')+'</label><input id="g2-pn" placeholder="'+T('مثلاً MBA','e.g. MBA')+'" style="width:100%">'
   +'<label>'+T('بخش‌ها (هر خط یکی؛ اختیاری: «نام | ساعت در هفته»)','Parts (one per line; optional “name | hours per week”)')+'</label><textarea id="g2-pp" rows="4" placeholder="'+T('ریاضی | 5\nGMAT | 4\nزبان انگلیسی | 3','Maths | 5\nGMAT | 4\nEnglish | 3')+'" style="width:100%"></textarea>'
   +'<label>'+T('نوع کار در هر بخش','Work types in each part')+'</label><div class="row">'+[['مرور','Review'],['آزمون','Test'],['ویدیو','Video'],['تمرین','Practice']].map((x,n)=>'<label class="chip"><input type="checkbox" class="g2-ty" value="'+esc(T(x[0],x[1]))+'" '+(n<3?'checked':'')+'> '+T(x[0],x[1])+'</label>').join('')+'</div>'
   +'<label>'+T('موعد (اختیاری)','Deadline (optional)')+'</label>'+daniDF.html('g2-dl','')
   +'<div class="row" style="margin-top:10px"><button class="p" data-a="g2_pj">＋ '+T('ساخت پروژه','Create project')+'</button></div></div>'
   +(L.length?'<div class="row"><button class="chip" data-a="g2_pje">✎ '+T('ویرایش دقیق (عادت، یادآور، ساعت)','Fine-tune (habits, reminders, hours)')+'</button></div>':'')}},
 {k:'sch',i:'⛔',t:['۲ · برنامه‌ی من','2 · My schedule'],ok:()=>BZs().length>0,
  body:()=>{const L=BZs();
   return'<p>'+T('کارهایی را بنویس که برنامه نباید مزاحمشان شود: کلاس، کار، جلسه‌ی هفتگی. در این ساعت‌ها اعلان نمی‌آید و کار نمی‌چیند. هر روز و هر ساعتی را هم می‌شود جدا برنامه‌ریزی کرد (کار فوری، قرار…).','Write what the planner must not disturb: class, job, weekly meeting. No notifications or scheduling then. You can still plan any day and hour separately (urgent task, appointment…).')+'</p>'
   +(L.length?'<div style="margin:6px 0">'+L.map(b=>'<div class="row" style="gap:6px"><span style="flex:1">✓ <b>'+esc(b.t)+'</b> <span class="m">'+esc(b.s)+'–'+esc(b.e)+' · '+((b.days||[]).length?(b.days||[]).map(d=>zWD[d]).join('، '):esc(b.date||''))+'</span></span><button class="chip" data-a="g2_bzd" data-id="'+esc(b.id)+'" aria-label="delete">✕</button></div>').join('')+'</div>':'')
   +'<div class="c" style="margin:8px 0"><label>'+T('عنوان','Title')+'</label><input id="g2-bt" placeholder="'+T('مثلاً کلاس زبان','e.g. English class')+'" style="width:100%">'
   +'<div class="row" style="margin:6px 0">'+WORDER.map(i=>'<label class="chip"><input type="checkbox" class="g2-bw" value="'+i+'"> '+zWD[i]+'</label>').join('')+'</div>'
   +'<div class="row"><div><label>'+T('از','From')+'</label><input type="time" id="g2-bs" value="08:00"></div><div><label>'+T('تا','To')+'</label><input type="time" id="g2-be" value="10:00"></div></div>'
   +'<div class="row" style="margin-top:8px"><button class="p" data-a="g2_bz">＋ '+T('افزودن ساعت پر','Add busy block')+'</button></div></div>'
   +'<div class="row"><button class="chip" data-a="g2_go" data-t="hab">✅ '+T('عادت‌ها','Habits')+'</button><button class="chip" data-a="g2_go" data-t="rem">🔔 '+T('یادآور و مناسبت‌ها (امتحان کوچک، تولد، قرار)','Reminders & occasions (small exam, birthday, appointment)')+'</button><button class="chip" data-a="g2_go" data-t="cal">📅 '+T('تقویم','Calendar')+'</button></div>'}},
 {k:'exp',i:'🎯',t:['۳ · توقع‌ها','3 · Expectations'],ok:()=>PJs().some(p=>+p.wk>0),
  body:()=>{const L=PJs();
   return'<p>'+T('بگو روزی چند ساعت و هفته‌ای چند روز برای هر پروژه وقت می‌گذاری. همان لحظه می‌بینی در روز، هفته و ماه چقدر می‌شود و تا چه روزی به هدف یا موعد می‌رسی. موفقیت هر روز، هفته و ماه هم با همین سنجیده می‌شود.','Say how many hours a day and days a week you give each project. You instantly see the total per day, week and month, and the date you reach the goal or deadline. Success is judged against it.')+'</p>'
   +(L.length?L.map(p=>{const w=+p.wk||0,dpw=+p.dpw||7,pd=+p.pd||(w?Math.round(w/dpw*10)/10:'');return'<div class="row" style="gap:6px;margin:6px 0;align-items:center"><b style="flex:1;min-width:0">'+esc(p.name)+'</b><input type="number" min="0" step="0.5" value="'+pd+'" data-g2pd="'+esc(p.id)+'" style="width:64px" placeholder="0"> <span class="m">'+T('ساعت/روز','h/day')+'</span><input type="number" min="1" max="7" value="'+dpw+'" data-g2dpw="'+esc(p.id)+'" style="width:52px"> <span class="m">'+T('روز/هفته','d/week')+'</span></div><div class="m" id="g2c-'+esc(p.id)+'" style="margin:0 0 8px">'+calc(p)+'</div>'}).join(''):'<p class="m">'+T('اول یک پروژه بساز (قدم ۱).','Create a project first (step 1).')+'</p>')
   +'<div class="row" style="margin-top:10px"><button class="chip" data-a="g2_go" data-t="day">🗓 '+T('برنامه‌ی فردا / هر روز','Plan tomorrow / any day')+'</button><button class="chip" data-a="g2_go" data-t="exp">🎯 '+T('توقع ماه و بخش‌ها','Month & per-part goals')+'</button></div>'}},
 {k:'log',i:'⏱',t:['۴ · ثبت','4 · Track'],ok:()=>db.entries.length>0,
  body:()=>'<p>'+T('یک کارت «ثبت» با همه‌ی حالت‌ها در «خانه» است: کرنومتر، شمارش‌معکوس، پومودورو و ثبت دستی. بعد از هر ثبت می‌توانی امتیاز سریع بدهی. برای ثبت دقیق‌تر ساعت‌هایت، اجازه‌ی اعلان را بده؛ پرسش ساعتی «الان چه می‌کنی؟» با نسخه‌ی اپ اندروید می‌آید.','One “Track” card on Home has every mode: stopwatch, countdown, pomodoro and manual. After each log you can rate it quickly. Allow notifications so your hours stay accurate; the hourly “what are you doing?” check-in comes with the Android app.')+'</p>'
   +'<div class="row"><button class="'+(hasPerm()?'chip on':'p')+'" data-a="g2_perm">🔔 '+(hasPerm()?T('اعلان مجاز است ✓','Notifications allowed ✓'):T('اجازه‌ی اعلان','Allow notifications'))+'</button><button class="chip" data-a="g2_trk">⏱ '+T('برو به ثبت','Go to Track')+'</button></div>'},
 {k:'res',i:'📈',t:['۵ · نتیجه','5 · Results'],ok:()=>Object.keys(db.days||{}).some(d=>db.days[d]&&(db.days[d].learned||db.days[d].barrier)),
  body:()=>'<p>'+T('آخر هر روز نتیجه‌ی همان روز را می‌بینی، با مقایسه‌ی روزها، موانع و تعلل، و این‌که توقع‌هایت چقدر برآورده شد.','At the end of each day you see that day’s result, compared with earlier days, obstacles and procrastination, and how much of your expectations you met.')+'</p>'
   +'<div class="row"><button class="chip" data-a="g2_res" data-r="eod">📈 '+T('نتیجه‌ی امروز','Today\'s result')+'</button><button class="chip" data-a="g2_res" data-r="stats">📊 '+T('آمار و مقایسه','Stats & compare')+'</button></div>'},
 {k:'out',i:'🫧',t:['بیرون از برنامه','Outside the app'],ok:()=>!!((db.set.lv||{}).pw),
  body:()=>'<p>'+T('تایمر فقط داخل برنامه نیست: حباب شناور، اعلان زنده، ویجت‌ها و اعلان پین‌شده (شروع، یادداشت، انجام شد، استراحت، تلف شد، ویس) بدون باز کردن برنامه کار می‌کنند. «قفل تمرکز» هم وقتی تایمر روشن است اپ‌های حواس‌پرتی را می‌بندد.','The timer works outside the app too: floating bubble, live notification, widgets and the pinned panel (start, note, done, rest, wasted, voice). “Focus lock” blocks distracting apps while the timer runs.')+'</p>'
   +'<p class="m">'+T('همه‌چیز اختیاری است و هر بخش یک ⚙ دارد.','Everything is optional and each part has a ⚙.')+'</p>'
   +'<div class="row"><button class="p" data-a="pw_open">🔑 '+T('دسترسی‌ها','Permissions')+'</button><button class="chip" data-a="g2_out">⚙ '+T('تنظیمات','Settings')+'</button></div>'},
 {k:'fin',i:'🎉',t:['جمع‌بندی','Summary'],ok:()=>!!GD().fin,
  body:()=>{const rows=[['pj',T('پروژه‌ها','Projects'),PJs().length+' '+T('پروژه','project(s)')],['sch',T('ساعت‌های پر','Busy blocks'),BZs().length+' '+T('مورد','item(s)')],['exp',T('توقع هفتگی','Weekly expectations'),PJs().filter(p=>+p.wk>0).length+' '+T('پروژه','project(s)')],['log',T('ثبت‌ها','Logs'),db.entries.length+' '+T('ثبت','log(s)')]];
   return'<p>'+T('آماده‌ای. هر وقت چیزی را گم کردی، دکمه‌ی ⚡ «دسترسی سریع» در خانه همه‌چیز را پیدا می‌کند و دکمه‌ی ؟ همین راهنما را دوباره باز می‌کند.','You are set. If you lose something, ⚡ Quick access on Home finds anything, and the ? button reopens this guide.')+'</p>'
   +rows.map(r=>{const st=STEPS.find(x=>x.k===r[0]);const ok=st.ok();return'<button class="chip" data-a="g2_goto" data-k="'+r[0]+'" style="display:flex;width:100%;text-align:start;margin:4px 0;gap:8px"><span>'+(ok?'✅':'⬜')+'</span><b style="flex:1">'+r[1]+'</b><span class="m">'+r[2]+'</span></button>'}).join('')
   +'<div class="row" style="margin-top:10px"><button class="chip '+(FW().on?'on':'')+'" data-a="g2_fw">🌱 '+T('هفته‌ی اول ساده','Simple first week')+'</button></div><p class="m">'+(FW().on?T('روشن: فقط پایه‌ی پلنر (برنامه، ثبت، پروژه‌ها، موعدها، نتیجه) دیده می‌شود؛ عادت‌ها، یادآوری‌ها، جملات و آکادمی تا ۷ روز پنهان است (داده‌ای پاک نمی‌شود). با لمس دوباره‌ی دکمه همین الان برمی‌گردند.','On: only the planner basics (plan, log, projects, deadlines, results) are visible; habits, reminders, quotes and Academy stay hidden for 7 days (nothing is deleted). Tap again to bring them back now.'):T('اختیاری: برای هفته‌ی اول فقط پایه‌ی پلنر را نگه می‌دارد و بخش‌های دیگر (عادت‌ها، یادآوری‌ها، جملات، آکادمی) را پنهان می‌کند؛ بعد از ۷ روز خودت باز می‌کنی.','Optional: for the first week keeps only the planner basics and hides the rest (habits, reminders, quotes, Academy); after 7 days you bring them back.'))+'</p>'
   +'<p class="m" style="margin-top:10px">'+T('برای تنظیم تم، اعلان و پشتیبان: تنظیمات.','Theme, notifications and backup: Settings.')+'</p><div class="row"><button class="chip" data-a="g2_set" data-s="look">🎨 '+T('تم','Theme')+'</button><button class="chip" data-a="g2_set" data-s="time">🔔 '+T('اعلان‌ها','Notifications')+'</button><button class="chip" data-a="g2_set" data-s="data">💾 '+T('پشتیبان','Backup')+'</button><button class="chip" data-a="g2_again">🔁 '+T('شروع دوباره از قدم ۱ (داده‌ات پاک نمی‌شود)','Restart from step 1 (your data stays)')+'</button></div>'}}
];
const I=()=>Math.max(0,Math.min(STEPS.length-1,GD().i|0));
/* هفته‌ی اول ساده (v97، اختیاری): ماژول‌های غیرپایه را با همان سازوکار «بخش‌ها (ماژول‌ها)» پنهان می‌کند؛ داده پاک نمی‌شود */
const FWM=['hab','rem','qt','acd'];
H.g2_fw=()=>{const f=FW();if(!f.on){const off=Array.isArray(db.set.modOff)?db.set.modOff.slice():[];f.added=FWM.filter(m=>!off.includes(m));f.added.forEach(m=>off.push(m));db.set.modOff=off;f.on=1;f.start=todayISO()}
  else{db.set.modOff=(Array.isArray(db.set.modOff)?db.set.modOff:[]).filter(m=>!(f.added||[]).includes(m));f.on=0;f.added=[]}
  save();try{draw()}catch(e){}render()};
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const old=document.getElementById('fwbar');if(old)old.remove();const f=FW();
  if(f.on&&page==='day'&&f.start&&todayISO()>=addD(f.start,7)){const home=document.querySelector('.home');if(home){const b=document.createElement('div');b.id='fwbar';b.style.cssText='display:flex;align-items:center;gap:8px;padding:6px 10px;margin:6px 0;border:1px dashed var(--b,#8886);border-radius:12px;font-size:.85em';
    b.innerHTML='<span style="flex:1">🌱 '+T('هفته‌ی اول تمام شد. بخش‌های پنهان را باز کنیم؟','The first week is over. Bring back the hidden sections?')+'</span><button class="chip" data-a="g2_fw">'+T('باز کن','Open')+'</button>';
    const d=home.querySelector('.deskhead');if(d&&d.nextSibling)home.insertBefore(b,d.nextSibling);else home.insertBefore(b,home.firstChild)}}}catch(e){}return r}}
/* ---------- نمایش تمام‌صفحه ---------- */
function css(){if(q('gd2-css'))return;const s=document.createElement('style');s.id='gd2-css';s.textContent='#gd2 .gart{display:block;width:100%;height:auto;max-height:84px;margin:0 0 6px}#gd2{position:fixed;inset:0;z-index:2147481000;background:var(--bg,#fff);color:var(--t,#111);display:flex;flex-direction:column}#gd2 .gh{padding:12px 14px 10px;border-bottom:1px solid var(--b,#ddd)}#gd2 .gp{height:5px;border-radius:4px;background:var(--b,#ddd);overflow:hidden;margin-top:8px}#gd2 .gp i{display:block;height:100%;background:var(--ac,#3b82f6);transition:width .25s}#gd2 .gb{flex:1;overflow:auto;padding:14px;width:100%;max-width:560px;margin:0 auto;box-sizing:border-box}#gd2 .gf{padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--b,#ddd);display:flex;gap:8px;width:100%;max-width:560px;margin:0 auto;box-sizing:border-box}#gd2 .gd{display:flex;gap:6px;overflow:auto;margin-top:8px}#gd2 .gd button{min-width:32px;height:32px;border-radius:50%;padding:0}@media (prefers-reduced-motion:reduce){#gd2 .gp i{transition:none}}';document.head.appendChild(s)}
function snap(){const o=q('gd2');if(!o)return;o.querySelectorAll('input[id],textarea[id],select[id]').forEach(e=>{S[e.id]=e.type==='checkbox'?e.checked:e.value})}
function draw(){css();snap();let o=q('gd2');if(!o){o=document.createElement('div');o.id='gd2';o.setAttribute('data-nobi','1');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);
    const upd=(t,live)=>{const d=t.dataset,id=d.g2pd||d.g2dpw;if(!id)return;const p=PJs().find(x=>x.id===id);if(!p)return;const v=Math.max(0,+t.value||0);
      if(d.g2pd){p.pd=v;p.dpw=+p.dpw||7}else{p.dpw=Math.max(1,Math.min(7,Math.round(v)||7));p.pd=+p.pd||((+p.wk||0)/7)}
      p.wk=Math.round((+p.pd||0)*(+p.dpw||7)*10)/10;const c=q('g2c-'+id);if(c)c.innerHTML=calc(p);if(!live)save()};
    o.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&(t.dataset.g2pd||t.dataset.g2dpw))upd(t,true)});
    o.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&(t.dataset.g2pd||t.dataset.g2dpw))upd(t,false)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&q('gd2'))close()})}
  const g=GD(),s=STEPS[I()],last=I()===STEPS.length-1,pct=Math.round((I()+1)/STEPS.length*100);
  o.innerHTML='<div class="gh"><div class="row" style="align-items:center"><b style="flex:1;font-size:1.05em">'+s.i+' '+T(s.t[0],s.t[1])+'</b><span class="m">'+fa(I()+1)+' / '+fa(STEPS.length)+'</span><button class="chip" data-a="g2_close" aria-label="close">✕</button></div><div class="gp"><i style="width:'+pct+'%"></i></div>'
    +'<div class="gd">'+STEPS.map((x,n)=>'<button class="chip '+(n===I()?'on':'')+'" data-a="g2_goto" data-n="'+n+'" title="'+esc(T(x.t[0],x.t[1]))+'">'+(x.ok()&&n<STEPS.length-1?'✓':fa(n+1))+'</button>').join('')+'</div></div>'
    +art(s.i,I())+'<div class="gb">'+s.body()+'</div>'
    +'<div class="gf"><button data-a="g2_prev" '+(I()?'':'disabled')+'>'+T('قبلی','Back')+'</button><span class="sp" style="flex:1"></span>'+(last?'<button class="p" data-a="g2_fin">'+T('تمام ✓','Finish ✓')+'</button>':'<button class="chip" data-a="g2_skip">'+T('رد کردن','Skip')+'</button><button class="p" data-a="g2_next">'+T('بعدی','Next')+'</button>')+'</div>';
  o.querySelectorAll('input[id],textarea[id]').forEach(e=>{if(S[e.id]!==undefined){if(e.type==='checkbox')e.checked=!!S[e.id];else e.value=S[e.id]}});
  const b=o.querySelector('.gb');if(b)b.scrollTop=0}
function art(ic,n){const c=['#438DF5','#2E9E6B','#F0A23A','#A06CD5','#E0566B','#2BB6C4','#8AB4FF','#F0A23A'][n%8];
  return'<svg class="gart" viewBox="0 0 320 84" aria-hidden="true"><defs><radialGradient id="gag'+n+'" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="'+c+'" stop-opacity=".55"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient></defs><rect width="320" height="84" rx="16" fill="'+c+'" opacity=".10"/><circle cx="160" cy="42" r="46" fill="url(#gag'+n+')"/><circle cx="160" cy="42" r="26" fill="'+c+'" opacity=".22"/><g fill="'+c+'" opacity=".5"><circle cx="40" cy="22" r="3"/><circle cx="76" cy="58" r="2"/><circle cx="108" cy="18" r="2.5"/><circle cx="224" cy="62" r="3"/><circle cx="262" cy="24" r="2"/><circle cx="288" cy="52" r="3"/></g><path d="M20 70 Q90 40 160 66 T300 56" fill="none" stroke="'+c+'" stroke-width="1.5" opacity=".35"/><text x="160" y="52" text-anchor="middle" font-size="28">'+ic+'</text></svg>'}
function close(){const o=q('gd2');if(o)o.remove();render()}
const open=i=>{if(typeof i==='number')GD().i=i;draw()};
H.ob_open=()=>open();H.ob_hub=H.ob_open;
H.ob_reset=()=>{const g=GD();g.i=0;g.done={};g.fin=0;save();open(0)};
try{window.daniOnboard=window.daniOnboard||{};window.daniOnboard.hub=()=>open();window.daniOnboard.open=()=>open()}catch(e){}
/* ---------- کنش‌ها ---------- */
H.g2_close=close;H.g2_again=()=>{const g=GD();g.done={};g.fin=0;save();open(0)};
H.g2_goto=e=>{const k=e.dataset.k,n=k!==undefined?STEPS.findIndex(x=>x.k===k):+e.dataset.n;if(n>=0)open(n)};
H.g2_prev=()=>open(Math.max(0,I()-1));
H.g2_next=()=>{GD().done[STEPS[I()].k]=1;open(Math.min(STEPS.length-1,I()+1))};
H.g2_skip=H.g2_next;
H.g2_fin=()=>{const g=GD();g.fin=1;g.done.fin=1;save();close();say(T('آماده‌ای ✓','All set ✓'))};
H.g2_skin=e=>{const id=e.dataset.id;if(SKINS[id]){db.set.skin=id;try{applySkin()}catch(x){}save();draw()}};
H.g2_lang=e=>{db.set.lang=e.dataset.v;try{I18_MEMO.clear();i18Apply()}catch(x){}save();draw()};
H.g2_cal=e=>{db.set.cal=e.dataset.v;save();draw()};
H.g2_perm=async()=>{for(let i=0;i<14&&!H.nt_perm;i++)await new Promise(r=>setTimeout(r,300));try{if(H.nt_perm)await H.nt_perm();else if('Notification' in window)await Notification.requestPermission();else say(T('اعلان در این حالت پشتیبانی نمی‌شود','Notifications are not supported here'),1)}catch(e){say(String(e&&e.message||e),1)}setTimeout(draw,400)};
const leave=fn=>{const o=q('gd2');if(o)o.remove();fn()};
H.g2_trk=()=>leave(()=>{page='day';render();setTimeout(()=>{const e=q('lgcard')||document.querySelector('.dytr');if(e)e.scrollIntoView({block:'start'})},120)});
H.g2_res=e=>leave(()=>{page='res';rt=e.dataset.r;render()});
H.g2_set=e=>leave(()=>{page='set';stt=e.dataset.s;render()});
H.g2_out=()=>leave(()=>{page='set';stt='time';render()});
H.g2_go=e=>leave(()=>{if(window.daniP2Go)window.daniP2Go(e.dataset.t);else{page='plan2';render()}});
H.g2_pje=()=>leave(()=>{page='pj';render();const L=PJs();setTimeout(()=>{if(H.pj_ed&&L.length)H.pj_ed({dataset:{p:L[L.length-1].id}})},80)});
/* ساخت پروژه با بخش‌ها (هر بخش = یک فعالیت؛ نوع‌ها = زیرمجموعه‌ها؛ موعد اختیاری) */
H.g2_pj=()=>{snap();const name=(S['g2-pn']||'').trim();if(!name)return say(T('نام پروژه را بنویس','Type a project name'),1);
  const due=(window.daniDF&&daniDF.get('g2-dl'))||'';
  const types=[...document.querySelectorAll('#gd2 .g2-ty')].filter(c=>c.checked).map(c=>c.value);
  const lines=String(S['g2-pp']||'').split(/\n/).map(s=>s.trim()).filter(Boolean);
  const parts=[];let wsum=0;
  lines.forEach(l=>{const m=l.match(/^(.+?)\s*[|:：]\s*([\d.٫]+)\s*$/),nm=(m?m[1]:l).trim().slice(0,60),h=m?parseFloat(String(m[2]).replace('٫','.'))||0:0;if(!nm)return;
    let a=db.acts.find(x=>x.name===nm);
    if(!a){a={id:uid(),name:nm,cat:'learn',color:(CATS.learn&&CATS.learn[1])||'#3b82f6',tags:[],prio:'',goalDay:0,goalWeek:0,subs:[],desc:'',active:true,arch:false,days:[]};db.acts.push(a)}
    (a.subs=a.subs||[]);types.forEach(tn=>{if(!a.subs.some(s=>s.name===tn))a.subs.push({id:uid(),name:tn,goal:0})});
    if(parts.some(p=>p.a===a.id))return;wsum+=h;parts.push({id:uid(),a:a.id,s:[],hrs:0,wk:h})});
  const o={id:uid(),name:name.slice(0,80),dl:'',due:due,hrs:0,from:todayISO(),parts,wk:wsum};
  try{if(due){const D=zDL();const it={id:'d'+uid(),title:o.name,cat:'custom',imp:2,dt:due,tm:'09:00',note:'',cr:Date.now(),done:false,arch:false,al:[1440,60]};D.items.push(it);o.dl=it.id;o.dlAuto=1;o.due=''}}catch(e){console.error('g2 dl',e)}
  PJs().push(o);save();['g2-pn','g2-pp'].forEach(k=>delete S[k]);say(T('پروژه ساخته شد ✓','Project created ✓'));draw()};
H.g2_bz=()=>{snap();const t=(S['g2-bt']||'').trim().slice(0,60),s=S['g2-bs']||'',e=S['g2-be']||'';if(!t)return say(T('عنوان را بنویس','Type a title'),1);
  const days=[...document.querySelectorAll('#gd2 .g2-bw')].filter(c=>c.checked).map(c=>+c.value);if(!days.length)return say(T('حداقل یک روز را انتخاب کن','Pick at least one day'),1);
  if(!s||!e||s>=e)return say(T('ساعت شروع باید قبل از پایان باشد','Start must be before end'),1);
  BZs().push({id:uid(),t,s,e,dnd:1,days,date:''});save();['g2-bt'].forEach(k=>delete S[k]);say(T('ساعت پر اضافه شد ✓','Busy block added ✓'));draw()};
H.g2_bzd=e=>{const A=BZs(),i=A.findIndex(b=>b.id===e.dataset.id);if(i>=0){A.splice(i,1);save();draw()}};
/* ---------- راهنمای همین صفحه (برای دکمه‌ی ؟) ---------- */
const TIPS={
 day:[['🏠','خانه','Home'],[['تم تو، سلام و جمله‌ی روز بالای صفحه است.','Your theme, greeting and quote sit on top.'],['«ثبت فعالیت» همه‌ی حالت‌های ثبت را دارد؛ ✏️ فعالیت‌ها را ویرایش می‌کند.','“Track” has every logging mode; ✏️ edits activities.'],['⚙ شخصی‌سازی: ترتیب کارت‌ها، حذف و افزودن.','⚙ Customize: reorder, hide, add cards.']]],
 plan2:[['🗓','برنامه','Plan'],[['زبانه‌ها: برنامه‌ی هر روز، توقع هفته و ماه، ساعت‌های پر، عادت، یادآور، موعد، تقویم.','Tabs: any-day plan, week/month goals, busy blocks, habits, reminders, deadlines, calendar.'],['در «ساعت‌های پر» اعلان نمی‌آید.','No notifications during busy blocks.']]],
 pj:[['🎓','پروژه‌ها','Projects'],[['پروژه ← بخش‌ها ← نوع کار؛ موعد اختیاری است.','Project → parts → work types; deadline optional.'],['هر پروژه عادت و یادآور خودش را دارد.','Each project has its own habits and reminders.']]],
 res:[['📈','نتیجه','Results'],[['نتیجه‌ی امروز، آمار و مقایسه، گزارش و خروجی.','Today’s result, stats & compare, reports & export.']]],
 set:[['⚙','تنظیمات','Settings'],[['زبان و تقویم، تم‌ها، اعلان‌ها و صدا.','Language & calendar, themes, notifications & sound.'],['«داده‌ها» ← مرکز پشتیبان.','Data → Backup centre.']]],
 acd:[['🎓','آکادمی','Academy'],[['درس‌ها، فلش‌کارت‌ها، آزمون‌ها و دوره‌های آفلاین.','Lessons, flashcards, tests and offline courses.']]],
 dash:[['🎯','فعالیت‌ها','Activities'],[['⭐ = فعالیت ضروری (دکمه‌ی سریع).','⭐ = essential activity (quick button).'],['اسم، رنگ، برچسب، زیرمجموعه و هدف را همین‌جا عوض کن.','Rename, recolor, tag, add sub-items and goals here.']]]};
window.daniPageTip=()=>{const t=TIPS[page];if(!t)return'';return'<div class="c" style="margin:8px 0">'+daniH(t[0][0],'درباره‌ی این صفحه: '+t[0][1],'About this page: '+t[0][2])+t[1].map(x=>'<div class="m" style="margin:3px 0">• '+T(x[0],x[1])+'</div>').join('')+'</div>'};
/* پیشرفت راهنما: «ادامه‌ی راهنما» در پنل «؟» و یک نوار نازکِ بسته‌شدنی بالای خانه (فقط وقتی شروع شده و تمام نشده) */
window.daniGuideProgress=()=>{try{const g=GD(),n=Object.keys(g.done||{}).length;return g.fin?null:(n||(g.i|0)>0)?{i:I()+1,n:STEPS.length}:null}catch(e){return null}};
H.gd_hint_x=()=>{GD().hint=1;save();const b=document.getElementById('gdbar');if(b)b.remove()};
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const p=window.daniGuideProgress();const old=document.getElementById('gdbar');if(old)old.remove();
  if(p&&!GD().hint&&page==='day'&&!document.getElementById('gd2')){const home=document.querySelector('.home'),T=window.daniT;if(home){const b=document.createElement('div');b.id='gdbar';b.style.cssText='display:flex;align-items:center;gap:8px;padding:6px 10px;margin:6px 0;border:1px dashed var(--b,#8886);border-radius:12px;font-size:.85em';
    b.innerHTML='<span style="flex:1">🧭 '+T('راهنمای شروع نیمه‌کاره است','The start guide is unfinished')+' · '+fa(p.i)+'/'+fa(p.n)+'</span><button class="chip" data-a="ob_open">'+T('ادامه','Continue')+'</button><button class="chip" data-a="gd_hint_x" aria-label="close">✕</button>';
    const f=home.querySelector('.deskhead');if(f&&f.nextSibling)home.insertBefore(b,f.nextSibling);else home.insertBefore(b,home.firstChild)}}}catch(e){}return r}}
/* بار اول (هیچ داده‌ای نیست): خودکار باز شود، یک‌بار */
try{if(!localStorage.getItem('dani_ob_seen'))localStorage.setItem('dani_ob_seen','1')}catch(e){}
setTimeout(()=>{try{const g=GD();if(!g.fin&&!g.auto&&db.entries.length<=14&&!PJs().length){g.auto=1;const o=db.set.ob||(db.set.ob={});o.opened=1;save();draw()}}catch(e){}},1500);
})();
