/* DANI service worker
   - روش «اول حافظه، تازه‌سازی در پس‌زمینه»: برنامه فوری باز می‌شود (حتی با اینترنت کند یا بدون اینترنت) و فایل‌های تازه برای بار بعد گرفته می‌شود؛ اگر نسخه‌ی تازه‌ی صفحه‌ی اصلی آمده باشد به برنامه پیام «dani-update» می‌دهد.
   - لیست PRECACHE را با  python3 tools/update-sw.py  دوباره بساز (بعد از اضافه یا حذف فایل).
   - اعلان‌ها: برنامه با showNotification از همین سرویس‌ورکر استفاده می‌کند؛ کلیک روی اعلان برنامه را باز می‌کند. */
const VERSION='dani-v387';
const FILEHASH={"index.html":"7ee9d86e","dani.css":"219afb5c","js/academy.js":"11dd836f","js/acd3.js":"a0a592a9","js/acd4.js":"1d03ef1a","js/acdtime.js":"17367c0e","js/acts2.js":"f445ad98","js/adhere.js":"57958f8c","js/backnav.js":"fbd61a6d","js/backupc.js":"4a316a7d","js/backuppw.js":"5e69cc9c","js/bin.js":"6765f4b1","js/boot.js":"cc2e4a7f","js/boot0.js":"93484eff","js/calio.js":"642f7c1e","js/calm.js":"2dd22efd","js/capsule.js":"07f379ea","js/cards2.js":"ccd6ab8f","js/checkin.js":"581ce7b7","js/chkact.js":"99912ea1","js/clearpath.js":"eae75121","js/compact.js":"6d81927e","js/core.js":"63e08ac5","js/courses.js":"12113364","js/daily.js":"a408f621","js/dani-t.js":"71302f05","js/dashboard-planner.js":"87e74f53","js/data/baked.js":"c15646bd","js/data/du.js":"c64c8d75","js/datamerge.js":"ec3b1a9a","js/datefield.js":"ae819c4d","js/daycanvas.js":"c9b0a458","js/dlcard.js":"bf9ccfff","js/dlmove.js":"a25997fc","js/dlnag.js":"c908e9c6","js/dock.js":"e655423e","js/emptycta.js":"0181e6b8","js/errorlog.js":"356f77af","js/extensions.js":"73a618f0","js/focus.js":"c47904fe","js/fx.js":"b72bff7c","js/gear.js":"ee93955a","js/groups.js":"0e4046ae","js/growth.js":"242ce0d3","js/guardian.js":"fc4574b9","js/guide2.js":"6e2bf22e","js/helpfab.js":"e8b3164c","js/home-desk.js":"0b802e0b","js/home-weekly.js":"70f910b8","js/home2.js":"a38c41a0","js/home3.js":"06b479a4","js/homemerge.js":"c04198d0","js/i18n-extra.js":"73a8f4ca","js/i18n-late.js":"e1e95005","js/i18n.js":"c0f1800c","js/iconfam.js":"ddbb8fb0","js/iconstyle.js":"f4d29114","js/iconswap.js":"ec1db46b","js/insight.js":"676e3e08","js/keep3.js":"e7f39474","js/keepopen.js":"dd9741fc","js/livesync.js":"75c7536f","js/lock.js":"0a9cd7bf","js/look3.js":"db87292b","js/lookmerge.js":"80fae092","js/menucard.js":"267be4d4","js/menureg.js":"93e38bac","js/modules-deadlines.js":"1e78bc67","js/modules-habits-reminders-quotes.js":"3287bed0","js/mx.js":"0578b987","js/myphoto.js":"98259f1e","js/native-extras.js":"560579d8","js/native-save.js":"065c9a7e","js/nlq.js":"6be8aa9c","js/notifcentre.js":"bb244af9","js/notifier.js":"43559259","js/notifroute.js":"ffdf9979","js/notifx.js":"e59e07aa","js/onboard.js":"daa74105","js/pace.js":"7638c8b6","js/pgband.js":"d33c2ece","js/phase2.js":"3742016a","js/pj3.js":"c03b7c71","js/pjnav.js":"e84b9348","js/plan2.js":"61907f19","js/plan3.js":"3e0e3622","js/pomodoro.js":"e91dffdc","js/projects.js":"fce954d2","js/qa-more.js":"6872dc4b","js/quick-health.js":"c0f1e987","js/quickaccess.js":"79c956be","js/quicklog.js":"49ea4afd","js/quotes-data.js":"e5a826c6","js/rating.js":"dc5e31d6","js/remain.js":"6297a87f","js/results2.js":"503d3b6a","js/review2.js":"8fe27769","js/rhythm.js":"5a122e6f","js/safety.js":"8a2a108e","js/seed.js":"9de58068","js/sentences.js":"071b7360","js/setnav.js":"12bd899f","js/setsearch.js":"6daeda61","js/settings2.js":"48d0afdd","js/share-csv.js":"dbd3dfbc","js/smart.js":"b2715cee","js/smartnext.js":"79675943","js/sound-notify-backup.js":"92138850","js/soundcenter.js":"73b7f759","js/theme-aot.js":"136237f0","js/theme-eren.js":"d0190299","js/theme-studio-export.js":"3c7ca04e","js/themefull.js":"f65a193a","js/themes-engine.js":"40f42476","js/tidy.js":"bd708a89","js/tiles.js":"84ac4c39","js/timerx.js":"e336e585","js/today3.js":"c66c43ca","js/tomorrow.js":"8b40af94","js/tools.js":"075868d7","js/usetime.js":"5df21216","js/voice.js":"73d3c73b","js/wordtap.js":"69dd160c","mx.css":"2ed9b17c","skins.css":"4279724c","themes-aot.css":"a937e3b3","themes-eren.css":"e1001948","themes-itachi.css":"dbbcbf91"};
const PRECACHE=["./", "index.html", ".gitignore", "aot-quotes.json", "audio/alarm-default.mp3", "dani.css", "datamerge.js", "fonts/latinmodern-math-sub.woff", "fx.js", "icons/favicon-32.png", "icons/favicon-64.png", "icons/favicon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "img/aot-eren-beach.jpg", "img/aot-eren-eyes.jpg", "img/aot-eren-face.jpg", "img/aot-eren-mikasa-bw.jpg", "img/aot-eren-ocean.jpg", "img/aot-eren-port.jpg", "img/aot-eren-scout-blades.jpg", "img/aot-eren-scout-cloak.jpg", "img/aot-eren-scout-collage.jpg", "img/aot-eren-scout-jacket.jpg", "img/aot-eren-sky.jpg", "img/aot-eren-titan.jpg", "img/aot-erwin-horse.jpg", "img/aot-erwin-manga.jpg", "img/aot-erwin-port.jpg", "img/aot-erwin-sunset.jpg", "img/aot-levi-cape.jpg", "img/aot-levi-jump.jpg", "img/aot-levi-rain.jpg", "img/aot-levi-roof.jpg", "img/aot-mikasa-autumn.jpg", "img/aot-mikasa-blade.jpg", "img/aot-mikasa-duo.jpg", "img/aot-mikasa-odm.jpg", "img/aot-mikasa-scarf.jpg", "img/aot-wings.jpg", "img/ern-p1-d9adbb.jpg", "img/ern-p2-9bf6cd.jpg", "img/itachi-e2-1ebcc0.jpg", "img/itachi-e3-a5c85c.jpg", "img/itachi-f3-d98a25.jpg", "img/itachi-h1-7f74af.jpg", "img/itachi-h2-a1a754.jpg", "img/itachi-h3-29e3ae.jpg", "img/itachi-r1-ec680f.jpg", "img/itachi-r2-0d79e1.jpg", "img/itachi-r3-cbf230.jpg", "img/itachi-r4-bf5374.jpg", "img/itachi-s1-8e549c.jpg", "img/itachi-s2-8ca0a0.jpg", "img/itachi-s3-93be62.jpg", "img/itachi1-d134a5.jpg", "img/itachi2-a1c529.jpg", "img/itachi3-4ae60d.jpg", "img/itachi4-aa38ec.jpg", "img/skin-barcelona-cdb86e.jpg", "img/skin-eren-4b29ec.jpg", "img/theme-barcelona-b1-7363d2.jpg", "img/theme-eren-e1-214a70.jpg", "img/theme-eren-e2-059f20.jpg", "img/theme-uchiha-ua-66b349.jpg", "img/theme-uchiha-ub-a36033.jpg", "img/theme-uchiha-uc-b352e2.jpg", "img/theme-uchiha-ue-1c39e9.jpg", "js/academy.js", "js/acd3.js", "js/acd4.js", "js/acdtime.js", "js/acts2.js", "js/adhere.js", "js/backnav.js", "js/backupc.js", "js/backuppw.js", "js/bin.js", "js/boot.js", "js/boot0.js", "js/calio.js", "js/calm.js", "js/capsule.js", "js/cards2.js", "js/checkin.js", "js/chkact.js", "js/clearpath.js", "js/compact.js", "js/core.js", "js/courses.js", "js/daily.js", "js/dani-t.js", "js/dashboard-planner.js", "js/data/baked.js", "js/data/du.js", "js/datamerge.js", "js/datefield.js", "js/daycanvas.js", "js/dlcard.js", "js/dlmove.js", "js/dlnag.js", "js/dock.js", "js/emptycta.js", "js/errorlog.js", "js/extensions.js", "js/focus.js", "js/fx.js", "js/gear.js", "js/groups.js", "js/growth.js", "js/guardian.js", "js/guide2.js", "js/helpfab.js", "js/home-desk.js", "js/home-weekly.js", "js/home2.js", "js/home3.js", "js/homemerge.js", "js/i18n-extra.js", "js/i18n-late.js", "js/i18n.js", "js/iconfam.js", "js/iconstyle.js", "js/iconswap.js", "js/insight.js", "js/keep3.js", "js/keepopen.js", "js/livesync.js", "js/lock.js", "js/look3.js", "js/lookmerge.js", "js/menucard.js", "js/menureg.js", "js/modules-deadlines.js", "js/modules-habits-reminders-quotes.js", "js/mx.js", "js/myphoto.js", "js/native-extras.js", "js/native-save.js", "js/nlq.js", "js/notifcentre.js", "js/notifier.js", "js/notifroute.js", "js/notifx.js", "js/onboard.js", "js/pace.js", "js/pgband.js", "js/phase2.js", "js/pj3.js", "js/pjnav.js", "js/plan2.js", "js/plan3.js", "js/pomodoro.js", "js/projects.js", "js/qa-more.js", "js/quick-health.js", "js/quickaccess.js", "js/quicklog.js", "js/quotes-data.js", "js/rating.js", "js/remain.js", "js/results2.js", "js/review2.js", "js/rhythm.js", "js/safety.js", "js/seed.js", "js/sentences.js", "js/setnav.js", "js/setsearch.js", "js/settings2.js", "js/share-csv.js", "js/smart.js", "js/smartnext.js", "js/sound-notify-backup.js", "js/soundcenter.js", "js/theme-aot.js", "js/theme-eren.js", "js/theme-studio-export.js", "js/themefull.js", "js/themes-engine.js", "js/tidy.js", "js/tiles.js", "js/timerx.js", "js/today3.js", "js/tomorrow.js", "js/tools.js", "js/usetime.js", "js/voice.js", "js/wordtap.js", "manifest.webmanifest", "mx.css", "results2.js", "skins.css", "themes-aot.css", "themes-eren.css", "themes-itachi.css", "tools_ei.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(PRECACHE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* ===== حالت «داخل برنامه + به‌روزرسانی از اینترنت» (OTA، v100) =====
   وقتی برنامه‌ی اندروید در حالت bundled اجرا می‌شود (آدرس https://localhost بدون پورت)، فایل‌ها از داخل خود APK می‌آیند و برنامه
   حتی با وای‌فای فیلترشده یا بدون اینترنت باز می‌شود. هر وقت اینترنتِ رسیده به GitHub Pages باشد، فایل‌های متنی (html/js/css/json)
   در پس‌زمینه از سایت گرفته و در حافظه‌ی برنامه جایگزین می‌شوند و یک پیام «نسخه‌ی تازه» می‌آید. جواب مشکوک (صفحه‌ی فیلتر، خطا) رد می‌شود. */
const REMOTE='https://danielmgt83-ai.github.io/DANI_PLANNER/';
const OTA=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&location.port==='';
let otaTold=false,otaDown=0;
const remoteOf=u=>{const x=new URL(u);return REMOTE+x.pathname.replace(/^\//,'')+x.search};
const isTextPath=p=>p.endsWith('/')||/\.(html|js|css|json|webmanifest)$/.test(p);
const otaAt={};
async function otaFetch(r,m,ms){
  if(m&&otaAt[r.url]&&Date.now()-otaAt[r.url]<18e5)return null;otaAt[r.url]=Date.now();
  try{const u=new URL(r.url),ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),ms||20000);
    const res=await fetch(remoteOf(r.url),{cache:'no-cache',signal:ctl.signal});clearTimeout(t);
    if(!res||res.status!==200)return null;
    const ct=res.headers.get('content-type')||'',pth=u.pathname,isHtml=pth.endsWith('/')||pth.endsWith('.html');
    if(!isHtml&&/text\/html/i.test(ct))return null;
    const txt=await res.clone().text();
    if(isHtml){if(txt.indexOf('js/boot.js')<0)return null}else if(/\.(js|css)$/.test(pth)){if(txt.trimStart().charAt(0)==='<')return null}
    else if(/\.(json|webmanifest)$/.test(pth)){const c=txt.trimStart().charAt(0);if(c!=='{'&&c!=='[')return null}
    let diff=true;if(m){try{diff=(await m.clone().text())!==txt}catch(_){}}
    if(diff){const c=await caches.open(VERSION);await c.put(r,res.clone());
      /* پیام فقط برای صفحه‌ی اصلی؛ نسخه‌ی تازه (rv) از برچسب fx.js داخل index.html خوانده می‌شود تا صفحه بتواند «همین الان اجراست» را تشخیص دهد (v107) */
      if(m&&isHtml){const mt=/js\/fx\.js\?v=([^"'&\s]+)/.exec(txt);otaTold=true;const l=await self.clients.matchAll({type:'window',includeUncontrolled:true});l.forEach(c=>{try{c.postMessage({type:'dani-update',rv:mt?mt[1]:''})}catch(_){}})}}
    return res}catch(_){return null}}
async function otaHandle(e){
  const r=e.request,u=new URL(r.url),ver=/\.(js|css)$/.test(u.pathname)&&/[?&]v=/.test(u.search);
  let m=await caches.match(r);if(!m&&r.mode==='navigate')m=await caches.match(r,{ignoreSearch:true});
  if(m){if(isTextPath(u.pathname)&&!ver)e.waitUntil(otaFetch(r,m));return m}
  /* v112: اگر اینترنتِ رسیده به GitHub کند/فیلتر است، صفحه‌ی سفید ۵–۸ ثانیه نماند: مهلت کوتاه و بعد از اولین شکست ۱۰ دقیقه سراغ سایت نرو */
  if(isTextPath(u.pathname)&&Date.now()-otaDown>6e5){const x=await otaFetch(r,null,2500);if(x)return x;otaDown=Date.now()}
  try{const l=await fetch(r);if(l&&l.status===200)return l}catch(_){}
  return (await caches.match(r,{ignoreSearch:true}))||(await caches.match('index.html'))||Response.error()}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(new URL(r.url).searchParams.has('_g'))return; /* بررسی تازگی نسخه (دروازه‌ی v115): مستقیم از شبکه، بدون ذخیره */
  if(OTA){e.respondWith(otaHandle(e));return}
  /* سریع‌باز: اول از حافظه‌ی گوشی جواب بده، هم‌زمان در پس‌زمینه تازه بگیر (دفعه‌ی بعد تازه است). اگر هنوز در حافظه نبود، از شبکه. */
  e.respondWith(caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match(r,{ignoreSearch:true}):0)).then(m=>{
    /* v118: اگر به‌جای اسکریپت/استایل، صفحه‌ی HTML (مثلاً صفحه‌ی مسدودی اینترنت) ذخیره یا برگردانده شد، نادیده‌اش بگیر (خطای Unexpected token '<') */
    const asset=r.destination==='script'||r.destination==='style',htmlCT=x=>!!x&&/text\/html/i.test(x.headers.get('content-type')||'');
    if(m&&asset&&htmlCT(m))m=undefined;
    const net=fetch(r).then(res=>{
      if(res&&res.status===200&&asset&&htmlCT(res))return caches.match(r,{ignoreSearch:true}).then(x=>(x&&!htmlCT(x))?x:res);
      if(res&&res.status===200){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp)).catch(()=>{});
        if(m&&r.mode==='navigate'){const a=m.headers.get('etag')||m.headers.get('last-modified'),b=res.headers.get('etag')||res.headers.get('last-modified');
          if(a&&b&&a!==b)self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.forEach(c=>{try{c.postMessage({type:'dani-update'})}catch(_){}}))}}
      return res});
    if(m){e.waitUntil(net.catch(()=>{}));return m}
    return net.catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('index.html')))
  }));
});
/* خودترمیم (v107): اگر صفحه گفت «نسخه‌ی تازه» چند بار تکرار شد، نسخه‌های ذخیره‌شده‌ی صفحه‌ی اصلی پاک و دوباره از سایت گرفته می‌شود */
self.addEventListener('message',e=>{if(!(e.data&&e.data.type==='dani-reset-html')||!OTA)return;
  e.waitUntil((async()=>{try{const res=await fetch(REMOTE,{cache:'no-cache'});const txt=await res.clone().text();if(!res||res.status!==200||txt.indexOf('js/boot.js')<0)return;
    const c=await caches.open(VERSION);for(const k of await c.keys()){const p=new URL(k.url).pathname;if(p==='/'||p==='/index.html')await c.delete(k)}
    const o=location.origin+'/';await c.put(o,res.clone());await c.put(o+'index.html',res.clone())}catch(_){}})())});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    for(const c of l){try{c.postMessage({type:'dani-notif-click',tag:(e.notification.data&&e.notification.data.tag)||''})}catch(_){}}
    for(const c of l){if('focus' in c)return c.focus()}
    return self.clients.openWindow('./');
  }));
});
