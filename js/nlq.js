/* v294: نوشتن سریع در «افزودن به برنامه»: در خانهٔ فعالیت بنویس «ریاضی ۱۶ تا ۱۷:۳۰» یا «مطالعه عصر ۵ ۴۵ دقیقه»
   و با خروج از خانه، ساعت شروع/پایان/هدف خودکار پر می‌شود (بدون صفحه یا دکمهٔ تازه). */
(function(){
const dg=s=>String(s).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
const p2=n=>String(n).padStart(2,'0');
function parse(raw){
  let s=' '+dg(raw).replace(/[،,]/g,' ')+' ';let pm=/(عصر|بعد\s*از\s*ظهر|بعدازظهر|شب|pm)/i.test(s),am=/(صبح|am)/i.test(s);
  s=s.replace(/(عصر|بعد\s*از\s*ظهر|بعدازظهر|شب|صبح|ظهر|pm|am)/ig,' ');
  const T=(h,m)=>{h=+h;m=+(m||0);if(h>23||m>59)return null;if(pm&&h<12)h+=12;if(am&&h===12)h=0;return p2(h)+':'+p2(m)};
  let st='',en='',goal=0,m;
  if(m=s.match(/(?:ساعت\s*)?(\d{1,2})(?::(\d{2}))?\s*(?:تا|الی|-|–)\s*(?:ساعت\s*)?(\d{1,2})(?::(\d{2}))?/)){st=T(m[1],m[2]);en=T(m[3],m[4]);if(st&&en&&en<=st&&pm===false&&+m[3]<12){const e2=T(+m[3]+12,m[4]);if(e2>st)en=e2}s=s.replace(m[0],' ')}
  else if(m=s.match(/(?:ساعت\s*)?(\d{1,2}):(\d{2})/)||s.match(/ساعت\s*(\d{1,2})()/)){st=T(m[1],m[2]);s=s.replace(m[0],' ')}
  if(m=s.match(/(\d+(?:\.\d+)?)\s*(دقیقه|دقیقه‌ای|ساعت|min|h)/i)){goal=Math.round(+m[1]*(/ساعت|h/i.test(m[2])?60:1));s=s.replace(m[0],' ')}
  const name=s.replace(/\s+/g,' ').trim();
  return{name,st,en,goal}}
window.daniNlq=parse;
document.addEventListener('change',e=>{const el=e.target;if(!el||el.id!=='pa')return;
  const r=parse(el.value);if(!r.st&&!r.goal)return;if(!r.name)return;
  const set=(id,v)=>{const x=document.getElementById(id);if(x&&v&&!x.value)x.value=v};
  el.value=r.name;set('p1',r.st);set('p2',r.en);set('p3',r.goal||'');
  try{toast((window.daniT||((a,b)=>a))('ساعت و مدت از نوشته‌ات پر شد','Time and duration filled from your text'))}catch(x){}
},true);

/* v296: 🎤 تایپ با صدا کنار «افزودن به برنامه» و «یادداشت جلسه» (فقط اندروید؛ از تشخیص گفتار خود گوشی) */
const D=()=>{try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins.DaniNative&&(C.Plugins.DaniNative.speechStart||C.Plugins.DaniNative.speech)?C.Plugins.DaniNative:null}catch(e){return null}};
let live=null;
const errMsg=(c,T2)=>c===12||c===13?T2('زبان فارسی روی تشخیص گفتار این گوشی پشتیبانی نمی‌شود؛ در تنظیمات گوشی ← مدیریت عمومی ← زبان ← «تایپ با صدا» فارسی را اضافه کن','Persian is not available in this phone’s speech recognition; add it in phone settings → Voice typing'):c===2||c===4||c===11?T2('اینترنت لازم است (یا بستهٔ آفلاین فارسی را نصب کن)','Internet is needed (or install the offline Persian pack)'):c===9?T2('اجازهٔ میکروفون داده نشده','Microphone permission missing'):c===3?T2('میکروفون در دسترس نیست','Microphone unavailable'):T2('تشخیص گفتار انجام نشد (کد ','Speech recognition failed (code ')+(c==null?'?':c)+T2(')',')');
const say=m=>{try{toast(m)}catch(x){}};
function micOff(){if(!live)return;const b=document.getElementById('mic-'+live.id);if(b){b.textContent='🎤';b.classList.remove('on');b.style.cssText=''}clearTimeout(live.to);clearTimeout(live.w);try{live.hs.forEach(h=>h.remove&&h.remove())}catch(x){}live=null}
H.nlq_mic=async e=>{const id=e.dataset.t,el=document.getElementById(id),d=D();if(!el||!d)return;const T2=(a,b)=>(window.daniT||((x,y)=>x))(a,b);
  if(live){try{d.speechStop&&d.speechStop()}catch(x){}return}
  const fa=T2('1','0')==='1',lang=fa?'fa-IR':'en-US';
  if(!d.speechStart){try{const r=await d.speech({lang});if(r&&r.text){el.value=(el.value?el.value+' ':'')+r.text;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}}catch(x){}return}
  const base=el.value,join=t=>(base?base+' ':'')+t;
  live={id,hs:[],to:setTimeout(()=>{try{d.speechStop()}catch(x){}},60000)};
  const fin=r=>{const t=(r&&r.text)||'';if(t){el.value=join(t);el.dispatchEvent(new Event('input',{bubbles:true}))}micOff();if(t)el.dispatchEvent(new Event('change',{bubbles:true}));else if(r&&r.ok===false)say(errMsg(r.err,T2));else say(T2('چیزی شنیده نشد؛ نزدیک‌تر و واضح‌تر بگو','Nothing heard; speak closer and clearer'))};
  try{live.hs.push(await d.addListener('speechPartial',r=>{if(live)live.got=1;if(live&&r&&r.text){el.value=join(r.text);el.dispatchEvent(new Event('input',{bubbles:true}))}}));live.hs.push(await d.addListener('speechEnd',fin))}catch(x){}
  const b=document.getElementById('mic-'+id);if(b){b.textContent='⏹';b.classList.add('on');b.style.cssText='background:#ef4444;color:#fff;animation:nlqp 1s infinite'}
  try{const r=await d.speechStart({lang});
    if(r&&r.ok!==false&&live)live.w=setTimeout(()=>{if(live&&!live.got){try{d.speechStop()}catch(x){}micOff();say(T2('گوشی صدا را تبدیل نمی‌کند. از «🎙 استودیوی صدا» (دکمهٔ 📁) استفاده کن','The phone is not converting speech. Use “🎙 Voice Studio” (the 📁 button)'))}},12000);
    if(!r||r.ok===false){micOff();if(r&&r.reason==='na'){const q=await d.speech({lang});if(q&&q.text){el.value=join(q.text);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}}else say(r&&r.reason==='denied'?T2('اجازهٔ میکروفون داده نشد','Microphone permission was denied'):T2('تشخیص گفتار در دسترس نیست','Speech recognition is not available'))}}catch(x){micOff()}};
{const st=document.createElement('style');st.textContent='@keyframes nlqp{50%{opacity:.55}}';document.head.appendChild(st)}
/* v298: 📁 تبدیل فایل صوتی (ضبط طولانی، ویس تلگرام…) به متن با سرویس آنلاین سازگار با OpenAI Whisper و کلید خودِ کاربر.
   کلید فقط در localStorage می‌ماند (در خروجی/پشتیبان برنامه نمی‌آید). فایل بیش از ۲۵ مگابایت را سرویس نمی‌پذیرد. */
const KEY='dani_stt',cfg=()=>{try{return Object.assign({u:'https://api.openai.com/v1',m:'whisper-1',k:''},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{u:'https://api.openai.com/v1',m:'whisper-1',k:''}}};
const T3=(a,b)=>(window.daniT||((x,y)=>x))(a,b);
let kT=null;
H.nlq_keymodal=()=>{const c=cfg();modal('<div style="max-width:420px">'+(window.daniH?daniH('🎧','تبدیل صدا به متن (آنلاین)','Audio to text (online)'):'<h3>🎧</h3>')+'<div class="m">'+T3('برای فایل‌های طولانی. کلید API خودت را بگذار (مثلاً OpenAI). کلید فقط روی همین گوشی می‌ماند. صدا برای تبدیل به سرور آن سرویس فرستاده می‌شود و هزینه دارد.','For long files. Paste your own API key (e.g. OpenAI). The key stays on this phone only. Audio is sent to that service and costs money.')+'</div>'
 +'<label>'+T3('آدرس سرویس','Service URL')+'</label><input id="stt-u" dir="ltr" value="'+esc(c.u)+'"><label>'+T3('مدل','Model')+'</label><input id="stt-m" dir="ltr" value="'+esc(c.m)+'"><label>'+T3('کلید API','API key')+'</label><input id="stt-k" dir="ltr" type="password" value="'+esc(c.k)+'">'
 +'<div class="row" style="margin-top:10px"><button class="p" data-a="nlq_keysave">'+T3('ذخیره','Save')+'</button><button data-a="cl">'+T3('بستن','Close')+'</button></div></div>')};
H.nlq_keysave=()=>{const g=i=>(document.getElementById(i)||{}).value||'';try{localStorage.setItem(KEY,JSON.stringify({u:g('stt-u').trim().replace(/\/+$/,''),m:g('stt-m').trim(),k:g('stt-k').trim()}))}catch(e){}closeM();if(cfg().k&&kT&&document.getElementById(kT)){const t=kT;kT=null;H.nlq_file2({dataset:{t}})}else if(window.daniVoice)window.daniVoice.open();else say(T3('ذخیره شد؛ دوباره 📁 را بزن','Saved; tap 📁 again'))};
H.nlq_online=e=>{closeM();H.nlq_file2(e)};
H.nlq_file2=e=>{const id=e.dataset.t,el=document.getElementById(id);if(!el)return;if(!cfg().k){kT=id;return H.nlq_keymodal()}
  const f=document.createElement('input');f.type='file';f.accept='audio/*,video/*,.ogg,.opus,.m4a,.mp3,.wav,.aac';
  f.onchange=async()=>{const file=f.files&&f.files[0];if(!file)return;const c=cfg();
    if(file.size>25*1024*1024)return say(T3('فایل بیشتر از ۲۵ مگابایت است؛ سرویس نمی‌پذیرد. فایل را کوتاه‌تر کن','The file is over 25 MB; the service will not accept it. Use a shorter file'));
    const b=document.getElementById('fl-'+id);if(b)b.textContent='⏳';say(T3('در حال تبدیل صدا به متن… ممکن است چند دقیقه طول بکشد','Transcribing… this can take a few minutes'));
    try{const fd=new FormData();fd.append('file',file,file.name||'audio.ogg');fd.append('model',c.m);fd.append('response_format','text');fd.append('language',T3('1','0')==='1'?'fa':'en');
      const r=await fetch(c.u+'/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+c.k},body:fd});
      if(r.status===401||r.status===403){say(T3('کلید پذیرفته نشد','The key was rejected'));H.nlq_keymodal();return}
      if(!r.ok)throw new Error(r.status);const t=(await r.text()).trim();
      if(!t)return say(T3('متنی شنیده نشد','No speech found'));
      el.value=(el.value?el.value+'\n':'')+t;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));say(T3('تبدیل شد','Done'))
    }catch(x){say(T3('تبدیل انجام نشد؛ اینترنت، کلید و اعتبار را بررسی کن','Failed; check internet, key and credit'))}
    finally{const b2=document.getElementById('fl-'+id);if(b2)b2.textContent='📁'}};
  f.click()};

/* v301: مسیر آفلاین Vosk (فقط اگر APK با ENABLE_VOSK ساخته شده باشد: D.voskState().avail) */
let vkId=null,vkL=false;
const vdn=()=>{try{const C=window.Capacitor,D=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins.DaniNative;return D&&D.voskState?D:null}catch(e){return null}};
async function vkListen(D){if(vkL)return;vkL=true;await D.addListener('voskEvent',r=>{const el=vkId&&document.getElementById(vkId),b=vkId&&document.getElementById('fl-'+vkId),p=document.getElementById('vk-p');
  if(r.kind==='progress'){if(p)p.textContent=fa(r.pct)+'٪';if(b&&r.msg==='file')b.textContent='⏳ '+fa(r.pct)+'٪'}
  else if(r.kind==='error'){if(b)b.textContent='📁';closeM();say(T3('تبدیل انجام نشد: ','Failed: ')+(r.msg==='model'?T3('مدل دانلود نشده','model missing'):(r.msg||'')))}
  else if(r.kind==='done'&&r.msg==='model'){closeM();say(T3('مدل آماده شد؛ حالا فایل صوتی را انتخاب کن','Model ready; now pick an audio file'));setTimeout(()=>H.nlq_vpick({dataset:{t:vkId}}),400)}
  else if(r.kind==='done'){if(b)b.textContent='📁';const t=(r.text||'').trim();if(!t||!el)return say(T3('متنی شنیده نشد','No speech found'));el.value=(el.value?el.value+'\n':'')+t;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));say(T3('تبدیل شد','Done'))}})}
H.nlq_vpick=async e=>{try{closeM()}catch(x){}const D=vdn();if(!D)return;vkId=e.dataset.t;await vkListen(D);const st=await D.voskState();
  if(!st.ready){modal('<div style="max-width:420px">'+daniH('📥','مدل فارسی آفلاین','Offline Persian model')+'<div class="m">'+T3('برای تبدیل بدون اینترنت، یک‌بار مدل فارسی (حدود ۵۳ مگابایت) دانلود می‌شود. بهتر است با وای‌فای باشی.','For offline conversion a Persian model (about 53 MB) is downloaded once. Wi-Fi is recommended.')+'</div><div class="row" style="margin-top:10px"><button class="p" data-a="nlq_vdl">'+T3('دانلود','Download')+'</button><button data-a="cl">'+T3('بستن','Close')+'</button></div></div>');return}
  say(T3('فایل صوتی را انتخاب کن','Pick an audio file'));const r=await D.voskPick();if(r&&r.ok)say(T3('در حال تبدیل روی گوشی… ممکن است چند دقیقه طول بکشد','Converting on the phone… this can take a few minutes'))};
H.nlq_vdl=async()=>{const D=vdn();if(!D)return;await vkListen(D);modal('<div style="max-width:420px;text-align:center">'+daniH('📥','در حال دانلود مدل','Downloading model')+'<div class="big" id="vk-p" style="margin:14px 0">۰٪</div><div class="m">'+T3('تا پایان صبر کن؛ می‌توانی اپ را باز نگه داری.','Please wait; keep the app open.')+'</div></div>');const r=await D.voskModel();if(!r||!r.ok){closeM();say(T3('این APK بدون ماژول آفلاین ساخته شده','This APK was built without the offline module'))}};
let vkAv=null;try{const D0=vdn();if(D0)D0.voskState().then(r=>{vkAv=!!(r&&r.avail)}).catch(()=>{vkAv=false})}catch(x){}
/* v302: بدون await تا کلیک انتخاب فایل داخل لمس کاربر بماند (قبلاً وب‌ویو آن را نادیده می‌گرفت) */
H.nlq_file=e=>{const av=vkAv===true;
  if(!av)return H.vs_open?H.vs_open(e):H.nlq_file2(e);const id=e.dataset.t;if(!cfg().k)return H.nlq_vpick(e);
  modal('<div style="max-width:420px">'+daniH('🎧','تبدیل فایل صوتی به متن','Audio file to text')+'<div class="row" style="margin-top:10px"><button class="p" data-a="nlq_vpick" data-t="'+id+'">'+T3('آفلاین (روی گوشی، رایگان)','Offline (on phone, free)')+'</button></div><div class="row" style="margin-top:8px"><button data-a="nlq_online" data-t="'+id+'">'+T3('آنلاین (کلید API، دقیق‌تر)','Online (API key, more accurate)')+'</button></div></div>')};

function mics(){const dn=D(),T4=(x,y)=>(window.daniT||((q,w)=>q))(x,y);['pa','tx-note','qn','nt'].forEach(id=>{const el=document.getElementById(id);if(!el)return;let last=el;
  if(dn&&!document.getElementById('mic-'+id)){const b=document.createElement('button');b.id='mic-'+id;b.type='button';b.className='chip';b.setAttribute('data-a','nlq_mic');b.setAttribute('data-t',id);b.textContent='🎤';b.title=T4('تایپ با صدا','Dictate');el.insertAdjacentElement('afterend',b);last=b}else if(dn)last=document.getElementById('mic-'+id);
  if(id!=='pa'&&!document.getElementById('fl-'+id)){const f=document.createElement('button');f.id='fl-'+id;f.type='button';f.className='chip';f.setAttribute('data-a','nlq_file');f.setAttribute('data-t',id);f.textContent='📁';f.title=T4('تبدیل فایل صوتی به متن','Transcribe an audio file');last.insertAdjacentElement('afterend',f)}})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{mics()}catch(e){}return r}}
setInterval(()=>{try{mics()}catch(e){}},1500);
})();
