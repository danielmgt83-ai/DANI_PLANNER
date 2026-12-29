"use strict";
/* DANI · voice.js (v309) — «استودیوی صدا»: ضبط پایدار (قطعه‌های ۱۰ دقیقه‌ای، ذخیره در IndexedDB) + واردکردن فایل + تبدیل به متن (سرویس آنلاین سازگار با OpenAI، کلید در localStorage 'dani_stt') + کتابخانهٔ ضبط‌ها + متن قابل‌ویرایش.
   اصول: صدا و متن دو کار جدا هستند؛ اگر تبدیل شکست بخورد فایل می‌ماند. متن هر قطعه به‌محض تکمیل ذخیره می‌شود (ادامه بعد از قطع). بدون APK (MediaRecorder وب‌ویو). */
(function(){
const T=window.daniT||((a,b)=>a);
const say=m=>{try{toast(m,1)}catch(e){}};
const E=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SEG=600000;                                   /* ۱۰ دقیقه */
const KEY='dani_stt',cfg=()=>{try{return Object.assign({u:'https://api.openai.com/v1',m:'whisper-1',k:''},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{u:'https://api.openai.com/v1',m:'whisper-1',k:''}}};
const mm=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;const p=n=>String(n).padStart(2,'0');return(h?h+':':'')+p(m)+':'+p(x)};
/* ---------- IndexedDB ---------- */
let _db=null;
function idb(){return _db||(_db=new Promise((ok,no)=>{const q=indexedDB.open('dani_voice',1);q.onupgradeneeded=()=>q.result.createObjectStore('r',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}))}
async function put(o){const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('r','readwrite');t.objectStore('r').put(o);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function all(){const d=await idb();return new Promise((ok,no)=>{const q=d.transaction('r').objectStore('r').getAll();q.onsuccess=()=>ok((q.result||[]).sort((a,b)=>b.at-a.at));q.onerror=()=>no(q.error)})}
async function get(id){const d=await idb();return new Promise((ok,no)=>{const q=d.transaction('r').objectStore('r').get(id);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function del(id){const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('r','readwrite');t.objectStore('r').delete(id);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
const S={on:false,paused:false,target:'',busy:'',rec:null,stream:null,segs:[],chunks:[],t0:0,acc:0,tick:null,segT:null,ending:false,doc:null,wl:null};
/* ---------- رابط ---------- */
async function ui(){
  const L=await all().catch(()=>[]);
  const live=S.on?'<div class="c" style="text-align:center;margin:8px 0"><div style="font:bold 40px monospace;direction:ltr" id="vs-t">'+mm(el())+'</div><div class="m">'+(S.paused?T('مکث','Paused'):T('در حال ضبط… برنامه را باز نگه دار','Recording… keep the app open'))+'</div>'
     +'<div class="row" style="justify-content:center;margin-top:8px"><button class="chip" data-a="vs_pause">'+(S.paused?'▶ '+T('ادامه','Resume'):'⏸ '+T('مکث','Pause'))+'</button><button class="p" data-a="vs_stop">⏹ '+T('پایان و ذخیره','Stop & save')+'</button></div></div>'
    :'<div class="row" style="margin:10px 0"><button class="p" data-a="vs_rec" style="flex:1;padding:14px">⏺ '+T('ضبط','Record')+'</button><button class="chip" data-a="vs_imp" style="padding:14px">📁 '+T('فایل','Import')+'</button></div>';
  const rows=L.map(r=>{const n=(r.segs||[]).length,d=(r.tx||[]).filter(x=>x!=null).length,full=n&&d===n;
    return'<div class="c" style="margin:6px 0"><div class="row" style="justify-content:space-between"><b>'+E(r.title||new Date(r.at).toLocaleString())+'</b><span class="m">'+mm(r.dur||0)+'</span></div>'
     +'<div class="m">'+(full?'✅ '+T('متن آماده','Text ready'):d?('⏳ '+d+'/'+n):T('فقط صدا','Audio only'))+(S.busy===r.id?' · '+T('در حال تبدیل…','Converting…'):'')+'</div>'
     +'<div class="row" style="margin-top:6px;flex-wrap:wrap"><button class="chip sm" data-a="vs_play" data-id="'+r.id+'">▶</button>'
     +(full?'':'<button class="chip sm" data-a="vs_tx" data-id="'+r.id+'">🔤 '+T(d?'ادامهٔ تبدیل':'تبدیل به متن','Convert')+'</button>')
     +(d?'<button class="chip sm" data-a="vs_text" data-id="'+r.id+'">📝 '+T('متن','Text')+'</button>':'')
     +'<button class="chip sm" data-a="vs_ren" data-id="'+r.id+'">✎</button><button class="chip sm" data-a="vs_del" data-id="'+r.id+'">🗑</button></div></div>'}).join('');
  modal('<div style="max-width:440px;max-height:86vh;overflow:auto">'+daniH('🎙','استودیوی صدا','Voice Studio')+'<div class="m">'+T('ضبط یا فایل ← ذخیره روی گوشی ← تبدیل به متن (آنلاین). اگر تبدیل شکست بخورد صدا می‌ماند.','Record or import → saved on the phone → convert to text (online). If conversion fails the audio stays.')+'</div>'
   +live+(rows||'<p class="m" style="text-align:center">'+T('هنوز ضبطی نیست.','No recordings yet.')+'</p>')
   +'<div class="row" style="margin-top:10px"><button class="chip sm" data-a="nlq_keymodal">🔑 '+T('کلید سرویس','Service key')+'</button><button data-a="vs_close">'+T('بستن','Close')+'</button></div></div>')}
const el=()=>S.acc+(S.on&&!S.paused?Date.now()-S.t0:0)/1000;
function tickStart(){clearInterval(S.tick);S.tick=setInterval(()=>{const t=document.getElementById('vs-t');if(t)t.textContent=mm(el())},500)}
/* ---------- ضبط ---------- */
function startSeg(){const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))||'';
  S.chunks=[];const r=new MediaRecorder(S.stream,Object.assign({audioBitsPerSecond:32000},mt?{mimeType:mt}:{}));S.rec=r;
  r.ondataavailable=e=>{if(e.data&&e.data.size)S.chunks.push(e.data)};
  r.onstop=async()=>{clearTimeout(S.segT);const b=new Blob(S.chunks,{type:r.mimeType||mt||'audio/webm'});if(b.size>800)S.segs.push(b);
    S.doc.segs=S.segs.slice();S.doc.tx=S.segs.map((_,i)=>(S.doc.tx||[])[i]??null);S.doc.dur=el();try{await put(S.doc)}catch(e){}
    if(!S.ending&&S.on)startSeg();else finish()};
  r.start();S.segT=setTimeout(()=>{try{if(r.state!=='inactive')r.stop()}catch(e){}},SEG)}
async function rec(){
  if(!navigator.mediaDevices||!window.MediaRecorder)return say(T('ضبط در این مرورگر ممکن نیست','Recording is not supported here'));
  try{S.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){return say(e&&e.name==='NotAllowedError'?T('اجازهٔ میکروفون داده نشد؛ در تنظیمات اندروید ← برنامه‌ها ← DANI ← مجوزها، میکروفون را روشن کن','Microphone permission denied — enable it in Android settings'):T('میکروفون در دسترس نیست: ','Mic unavailable: ')+(e&&e.name||''))}
  S.on=true;S.paused=false;S.ending=false;S.segs=[];S.acc=0;S.t0=Date.now();S.doc={id:'v'+Date.now().toString(36),at:Date.now(),title:T('ضبط ','Recording ')+new Date().toLocaleString(),dur:0,segs:[],tx:[]};
  try{if(navigator.wakeLock)S.wl=await navigator.wakeLock.request('screen')}catch(e){}
  startSeg();tickStart();ui()}
function finish(){S.on=false;S.ending=false;clearInterval(S.tick);try{S.stream&&S.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{S.wl&&S.wl.release()}catch(e){}S.wl=null;S.stream=null;say(T('ضبط ذخیره شد','Saved'));ui()}
H.vs_open=e=>{S.target=(e&&e.dataset&&e.dataset.t)||'';ui()};
H.vs_close=()=>{if(S.on&&!confirm(T('ضبط در جریان است؛ بستن پنجره ضبط را متوقف نمی‌کند. ادامه؟','Recording continues in the background. Close?')))return;closeM()};
H.vs_rec=()=>rec();
H.vs_pause=()=>{if(!S.rec)return;try{if(S.paused){S.rec.resume();S.t0=Date.now();S.paused=false}else{S.rec.pause();S.acc+=(Date.now()-S.t0)/1000;S.paused=true}}catch(e){}ui()};
H.vs_stop=()=>{if(!S.rec)return;S.ending=true;if(!S.paused)S.acc+=(Date.now()-S.t0)/1000;S.paused=false;try{if(S.rec.state!=='inactive')S.rec.stop();else finish()}catch(e){finish()}};
H.vs_imp=()=>{const f=document.createElement('input');f.type='file';f.accept='audio/*,video/*,.ogg,.opus,.m4a,.mp3,.wav,.aac';
  f.onchange=async()=>{const file=f.files&&f.files[0];if(!file)return;if(file.size>24*1024*1024)return say(T('فایل بیشتر از ۲۴ مگابایت است؛ فعلاً فقط فایل کوچک‌تر (حدود ۱ ساعت صدای ویس) پذیرفته می‌شود','Over 24 MB — not supported yet'));
    let dur=0;try{const a=new Audio(URL.createObjectURL(file));await new Promise(r=>{a.onloadedmetadata=r;a.onerror=r;setTimeout(r,2500)});dur=isFinite(a.duration)?a.duration:0}catch(e){}
    await put({id:'v'+Date.now().toString(36),at:Date.now(),title:file.name||T('فایل واردشده','Imported file'),dur,segs:[file],tx:[null]});ui()};
  f.click()};
H.vs_play=async e=>{const r=await get(e.dataset.id);if(!r)return;const a=window.__vsA||(window.__vsA=new Audio());let i=0;const go=()=>{if(i>=r.segs.length)return;a.src=URL.createObjectURL(r.segs[i++]);a.onended=go;a.play().catch(()=>say(T('پخش نشد','Cannot play')))};a.pause();go()};
H.vs_ren=async e=>{const r=await get(e.dataset.id);if(!r)return;const n=prompt(T('نام ضبط','Recording name'),r.title||'');if(n==null)return;r.title=n.trim()||r.title;await put(r);ui()};
H.vs_del=async e=>{if(!confirm(T('این ضبط (صدا و متن) پاک شود؟','Delete this recording (audio and text)?')))return;await del(e.dataset.id);ui()};
/* ---------- تبدیل ---------- */
async function sendSeg(b,c,lang){const fd=new FormData();fd.append('file',b,'seg.'+((b.type||'').indexOf('mp4')>=0?'m4a':(b.type||'').indexOf('ogg')>=0?'ogg':(b.name||'').split('.').pop()||'webm'));fd.append('model',c.m);fd.append('response_format','text');if(lang)fd.append('language',lang);
  const r=await fetch(c.u+'/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+c.k},body:fd});
  if(r.status===401||r.status===403){const x=new Error('key');x.key=1;throw x}
  if(!r.ok)throw new Error('http '+r.status);return(await r.text()).trim()}
H.vs_tx=async e=>{const c=cfg();if(!c.k){say(T('اول کلید سرویس را وارد کن','Enter the service key first'));return H.nlq_keymodal()}
  const id=e.dataset.id,r=await get(id);if(!r||S.busy)return;const n=r.segs.length;if(!confirm(T('تبدیل به متن از سرویس آنلاین استفاده می‌کند و برای ','Online conversion uses a paid service for ')+mm(r.dur||0)+T(' صدا هزینه دارد (معمولاً حدود ۰٫۰۰۶ دلار در دقیقه). ادامه؟',' of audio (usually about $0.006/min). Continue?')))return;
  S.busy=id;ui();const lang=(db.set.lang==='en')?'en':'fa';
  try{for(let i=0;i<n;i++){if(r.tx[i]!=null)continue;let t='';for(let k=0;k<3;k++){try{t=await sendSeg(r.segs[i],c,lang);break}catch(x){if(x.key)throw x;if(k===2)throw x;await new Promise(z=>setTimeout(z,1500*(k+1)))}}
      r.tx[i]=t||'';await put(r);ui()}
    say(T('تبدیل شد','Done'))}
  catch(x){say(x&&x.key?T('کلید پذیرفته نشد','The key was rejected'):T('تبدیل کامل نشد؛ بخش‌های انجام‌شده ذخیره است. دوباره «ادامهٔ تبدیل» را بزن','Not finished — finished parts are saved. Tap Resume again'))}
  S.busy='';ui()};
H.vs_text=async e=>{const r=await get(e.dataset.id);if(!r)return;const txt=(r.tx||[]).filter(x=>x!=null).join('\n\n');
  modal('<div style="max-width:440px">'+daniH('📝',E(r.title||''),'Transcript')+'<textarea id="vs-ta" rows="12" style="width:100%" dir="auto">'+E(r.edit!=null?r.edit:txt)+'</textarea><div class="m">'+T('متن اصلی تبدیل‌شده جدا نگه داشته می‌شود؛ ویرایش تو فقط نسخهٔ ویرایش‌شده است.','The original transcript is kept separately; your edit is stored as an edited copy.')+'</div>'
   +'<div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="p" data-a="vs_save" data-id="'+r.id+'">'+T('ذخیره‌ی ویرایش','Save edit')+'</button><button class="chip" data-a="vs_note" data-id="'+r.id+'">📝 '+T('ثبت به‌عنوان یادداشت','Save as note')+'</button><button class="chip" data-a="vs_copy">'+T('کپی','Copy')+'</button>'+(S.target&&document.getElementById(S.target)?'<button class="chip" data-a="vs_ins" data-id="'+r.id+'">⤵ '+T('درج در کادر','Insert')+'</button>':'')+'<button data-a="vs_back">'+T('بازگشت','Back')+'</button></div></div>')};
const cur=()=>{const t=document.getElementById('vs-ta');return t?t.value:''};
H.vs_back=()=>ui();
H.vs_save=async e=>{const r=await get(e.dataset.id);if(!r)return;r.edit=cur();await put(r);say(T('ذخیره شد','Saved'))};
H.vs_copy=()=>{const t=document.getElementById('vs-ta');if(!t)return;try{navigator.clipboard.writeText(t.value);say(T('کپی شد','Copied'))}catch(x){t.select();document.execCommand&&document.execCommand('copy')}};
H.vs_note=async e=>{const r=await get(e.dataset.id);const t=cur().trim();if(!t)return;db.notes.push({id:uid(),t:'🎙 '+(r&&r.title?r.title+'\n':'')+t,a:'',d:todayISO(),at:Date.now()});save();say(T('به یادداشت‌ها اضافه شد','Added to notes'))};
H.vs_ins=()=>{const el2=document.getElementById(S.target);if(!el2)return;el2.value=(el2.value?el2.value+'\n':'')+cur();el2.dispatchEvent(new Event('input',{bubbles:true}));el2.dispatchEvent(new Event('change',{bubbles:true}));closeM();say(T('درج شد','Inserted'))};
window.daniVoice={open:()=>H.vs_open({dataset:{}}),state:S};
})();
