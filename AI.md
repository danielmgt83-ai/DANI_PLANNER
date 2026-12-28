# AI.md — تنها فایلی که به هر هوش مصنوعی می‌دهی (قاعده‌ها + پرامپت + نقشه‌ی کد)

> کاربر فارسی‌زبان است، از گوشی اندروید کار می‌کند و Python/ترمینال ندارد. فارسی ساده بنویس و دستور خط فرمان نده.
> هر بار ساختار یا قاعده‌ای عوض شد، همین فایل را به‌روز کن (بخش ۹ «نقشه‌ی کد» هم).

## v306 — ابزارها: نوار زندهٔ خانه + آیزنهاور کشیدنی
- `tools.js`: بخش `wp` خانه از یک چیپ به نوار ردیفی با وضعیت زندهٔ هر ابزار تبدیل شد (لمس = باز شدن همان ابزار) + ⚙ برای مخفی‌کردن ابزارها (`db.set.tls.hide`). صفحهٔ «ابزارها» در منو دست‌نخورده.
- آیزنهاور: نگه‌داشتن/کشیدن هر کار به خانهٔ دیگر (pointer events)، لمس کوتاه مثل قبل انتخاب؛ دکمهٔ ＋ در هر خانه. بدون APK.

## v305 — اعلان پین‌شده: شش دکمهٔ کاربردی
- حالت آماده: ▶ شروع (انتخابگر فعالیت `DaniQuickActivity mode=timer`)، 📝 یادداشت، ✅ انجام شد (`pdone` ← اولین برنامهٔ انجام‌نشدهٔ امروز)، ☕ استراحت (فعالیتی با نام استراحت/rest/break را شروع می‌کند وگرنه انتخابگر)، 📱 تلف شد (`waste` ← یادداشت زمان‌دار)، 🎤 ویس (RecognizerIntent سیستمی داخل یادداشت). نام فعالیت‌ها دیگر روی اعلان نیست.
- هنوز نیست: انتخاب دکمه‌ها از ⚙. نیاز به APK (کامپایل‌نشده).

## v304b — باگ قفل تمرکز + ⚙
- `DaniFocus`: باگ «صفحهٔ قفل بعد از پایان تایمر می‌ماند»: stop/hideCover از رشتهٔ پلاگین `removeView` می‌زد و روی رشتهٔ غیراصلی بی‌صدا خطا می‌داد ولی `cover=null` می‌شد (پنجره برای همیشه می‌ماند). حالا همه روی رشتهٔ اصلی؛ دکمهٔ «قفل را بردار» روی صفحه؛ `focusSync` با شروع/بازگشت به اپ حتماً stop می‌فرستد (fsig=null). نیاز به APK.
- `gear.js`: به‌جای جابه‌جایی فرزندان، کلاس `gearhid` (ساختار DOM دست‌نخورده؛ دو تست قبلی دوباره سبز).

## v304 — ⚙ در تنظیمات
- `js/gear.js` (جدید، بعد از setnav.js): هر کارت پرگزینهٔ صفحهٔ تنظیمات فقط سرتیتر + ⚙ نشان می‌دهد؛ لمس ⚙ گزینه‌های همان کارت را باز می‌کند (حالت در `__gearO` می‌ماند). چیزی حذف نمی‌شود. بدون APK.

## v303 — شروع از شورتکات/اعلان = همان تایمر کامل
- `DaniPin.side()`: تایمرِ شروع‌شده از شورتکات/اعلان بدون باز شدن اپ، حباب شناور و قفل تمرکز را هم راه می‌اندازد و با مکث/پایان قطع می‌کند. تنظیمات از JS با `cfgSet` (SharedPreferences `dani_cfg`) می‌رسد (`cfgSync`).
- `permWiz`: بعد از اجازهٔ اعلان، «نمایش روی سایر اپ‌ها» و «دسترسی به مصرف اپ‌ها» هم یک‌جا (یک‌بار) خواسته می‌شود. نیاز به APK (کامپایل‌نشده).

## v302b — انتخاب فایل صوتی
- `nlq.js`: `H.nlq_file` دیگر `await` ندارد (کلیک فایل‌انتخاب خارج از لمس کاربر ازدست می‌رفت ← «هیچی نمی‌شد»)؛ بعد از ذخیرهٔ کلید، انتخابگر خودکار باز می‌شود. بدون APK.

## v302 — رفع ویجت‌ها و اعلان پین‌شده
- `dani_wl_item.xml`: `<View>` ممنوع در RemoteViews ← `ImageView` (علت «ابزارک را نمی‌توان بار کرد»). متن خالی ویجت خط زمانی توضیح می‌دهد.
- `DaniPin`: نمای بسته همیشه فشرده (فقط آیکون‌ها، بدون سربرگ)؛ برش‌خوردن رفع شد. نیاز به APK جدید (کامپایل‌نشده).

## v301 — قفل تمرکز و Vosk آفلاین (اختیاری)
- DaniFocus.java (جدید): هر ۲ ثانیه با `UsageStatsManager` اپ جلو را می‌خواند؛ اگر در فهرست انتخابی بود، صفحهٔ «برگرد» (overlay) می‌گذارد. فقط هنگام تایمر روشن (`focusSync` در livesync.js)؛ `appsList/focusStart/focusStop` در پلاگین؛ مجوزها همان «مصرف اپ‌ها» و «نمایش روی اپ‌ها». چیپ‌ها در کارت «ویجت و اعلان زنده».
- Vosk آفلاین (اختیاری و جدا از ساخت اصلی): `android-shell/optional/DaniVosk.java` + فایل خالی `android-shell/ENABLE_VOSK` (اگر وجود داشته باشد apply.mjs کلاس و وابستگی gradle را اضافه می‌کند؛ اگر ساخت خطا داد فایل را حذف کن). دانلود یک‌بارهٔ مدل `vosk-model-small-fa-0.42`، رمزگشایی MediaCodec، تبدیل به مونوی ۱۶k، رویداد `voskEvent`. پلاگین با reflection صدایش می‌زند (بدون ماژول هم کامپایل می‌شود). JS: 📁 → انتخاب «آفلاین/آنلاین» (nlq.js). ضبط چندساعتهٔ پس‌زمینه ساخته نشد (نیازمند foreground service).

## v300 — حباب لبه‌ای و پنل پین‌شدهٔ مرتب‌تر
- DaniBubble: ظاهر `e` (قرص بدون نام، ۸۵٪ شفاف، پس از رها کردن به نزدیک‌ترین لبه می‌چسبد: `snap`)؛ چیپ «لبه‌ای» در کارت اعلان زنده. DaniPin/dani_pin.xml: سرتیتر «DANI · شروع سریع» (فقط حالت آماده)، برچسب‌ها ۱۱sp، «پایان و ثبت» → «پایان». نیاز به APK.

## v299 — اصلاح تایپ صوتی، کارت پروژه‌ها، اعلان تکراری
- DaniNativePlugin: ساخت `SpeechRecognizer` با سرویس گوگل (`GoogleRecognitionService`) و در صورت خطا دوباره با سرویس پیش‌فرض؛ `PREFER_OFFLINE` فقط وقتی `offline:true` (قبلاً همیشه روشن بود و بدون بستهٔ آفلاین خطا می‌داد)؛ کد خطا به `speechEnd.err` و پیام دقیق در nlq.js (`errMsg`). projects.js: ردیف عنوان/خلاصهٔ کارت «پروژه‌ها (امروز)» `flex-wrap` (نام دیگر روی متن نمی‌افتد). DaniPin: وقتی `lvOn` و تایمر روشن است اعلان پین حذف می‌شود (بدون تکرار)؛ با `liveStop`/پایان دوباره نمایش داده می‌شود. نیاز به APK.

## v298 — فایل صوتی به متن (آنلاین)
- nlq.js: 📁 کنار `#tx-note`/`#qn`/`#nt` (همه‌جا، نه فقط اندروید) → `H.nlq_file` فایل صوتی را با `fetch` به `{آدرس}/audio/transcriptions` (سازگار با OpenAI Whisper) می‌فرستد؛ کلید/آدرس/مدل در `localStorage['dani_stt']` (در پشتیبان نمی‌آید) با پنجرهٔ `H.nlq_keymodal`. سقف ۲۵ مگابایت. مرحلهٔ بعد (هنوز نساخته): تبدیل آفلاین Vosk و ضبط طولانی بومی (نیاز به APK و تأیید طرح).

## v297 — تایپ صوتی زنده
- اندروید: `speechStart/speechStop` با `SpeechRecognizer` (نتیجهٔ نیمه‌کاره `speechPartial`، پایان `speechEnd`، اجازهٔ `RECORD_AUDIO` با alias `mic`)؛ اگر سرویس تشخیص گفتار نبود به پنجرهٔ `speech` (v296) برمی‌گردد. nlq.js: دکمهٔ 🎤 حالت ضبط (⏹ قرمز) و نوشتن زنده در خانه؛ ۶۰ ثانیه سقف. کامپایل‌نشده — نیاز به APK.

## v296 — تایپ با صدا
- nlq.js: `H.nlq_mic` و دکمهٔ 🎤 کنار `#pa` و `#tx-note` (فقط وقتی `DaniNative.speech` هست). اندروید: `speech` با `RecognizerIntent` (EXTRA_PREFER_OFFLINE) و `speechDone`؛ بدون مدل جدا و بدون افزایش حجم؛ فارسی آفلاین نیازمند نصب «بستهٔ زبان فارسی» در تنظیمات تشخیص گفتار گوگل. متن گفته‌شده از همان تحلیل‌گر v294 رد می‌شود. کامپایل‌نشده — نیاز به APK.

## v295 — مصرف اپ‌ها در پایبندی
- adhere.js: `usage()` زیر پیام «این ساعت چه کردی؟» سه اپ پرمصرفِ همان بازه را نشان می‌دهد؛ اگر اجازه نیست دکمهٔ `ad_usperm` (باز کردن تنظیمات «دسترسی به مصرف اپ‌ها»). اندروید: `usageCan/usagePerm/usageTop` (UsageStatsManager.queryEvents، نام اپ با برچسب، بدون اپ خودش/لانچر/کیبورد) و مجوزهای `PACKAGE_USAGE_STATS` و `QUERY_ALL_PACKAGES` در apply.mjs. کامپایل‌نشده — نیاز به APK.

## v294 — نوشتن سریع
- js/nlq.js (جدید): `daniNlq(متن)` و شنونده‌ی `change` روی `#pa` (افزودن به برنامه): «نام + ساعت/بازه/مدت» را جدا می‌کند و `p1/p2/p3` را پر می‌کند (ارقام فارسی، عصر/شب/صبح، «تا»، «دقیقه/ساعت»). فقط وقتی خانه‌ها خالی‌اند پر می‌کند. بدون APK.

## v293 — اعلان قفل صفحه
- livesync.js: خط «🎯 بعدی در برنامه» در متن اعلان (از `daniNextPlan`)، `H.ls_pv` (`db.set.lv.pv`) و پارامتر `pv`؛ DaniNativePlugin: `setPublicVersion` (فقط عدد، بدون نام) و `VISIBILITY_PRIVATE` وقتی پنهان‌سازی روشن است. کامپایل‌نشده — نیاز به APK.

## v292 — شناور مثل XRecorder
- timerx.js: `sArm` (حالت «مطمئنی؟» دیگر در DOM نیست و با بازسازی نوار نمی‌پرد؛ ۴٫۵ ثانیه)، ناحیهٔ ✕ هنگام کشیدن نوار (`xZone/xHot/xCancel`) = لغو بدون ثبت. اندروید: `DaniNativePlugin.postLive/liveAct` (حالت اعلان زنده در حافظهٔ native؛ مکث/ادامه/پایان از اعلان و منوی حباب با `DaniPinAction` بدون باز شدن برنامه و صف‌کردن tpause/tresume/tstop)، `timerPending` تا رویداد به برنامه نرسیده حالت کهنهٔ JS را بازنویسی نکند، `DaniBubble` هدف ✕ (حباب تا بازگشت به برنامه پنهان؛ تایمر ادامه دارد). ظاهر حباب انتخابی (`db.set.lv.bs` = کارت/قرص/حلقه، `bn` = نمایش نام فعالیت؛ `H.ls_bs/ls_bn` در کارت اعلان زنده) با رنگ فعالیت؛ منوی حباب: مکث/ادامه (یکی)، پایان، یادداشت، باز کردن (گزینهٔ «شروع فعالیت» حذف شد چون تایمر در حال اجراست). کامپایل‌نشده — نیاز به APK.

## v291 — یکی شدن تایمرها
- پنل سریع/شورتکات دیگر تایمر جدا نیست: رویدادهای `tstart/tpause/tresume/tstop/tcancel` با زمان واقعی در صف `dani_widget.q` می‌روند و `widgetPop` در livesync.js آن‌ها را روی `db.timer` اعمال می‌کند (شروع با `t0` قدیمی). `pinSync` وضعیت تایمر برنامه را با `pinSet{run,rid,base,acc,paused}` به پنل برمی‌گرداند (تا وقتی صف خالی نشده بازنویسی نمی‌کند و `applied:false` برمی‌گرداند). خواندن `base/ms` در پلاگین با `lng()` (عدد اعشاری دیگر به صفر نمی‌رسد) + `Math.round` در JS. نیاز به APK جدید (کامپایل‌نشده).

## v290 — اعلان تایمر ساده‌تر
- `liveStart` پارامترهای `color` (رنگ فعالیت) و `sub` (حالت: کرنومتر/معکوس/تا ساعت) می‌گیرد؛ عنوان فقط نام فعالیت؛ دو دکمه (مکث/ادامه و پایان)؛ حالت مکث فقط «⏸ mm:ss». نیاز به APK جدید (کامپایل‌نشده).

## v289 — اندازه‌ی تایمر شناور
- پیش‌فرض کوچک‌تر شد (۸۰٪) و قابل تنظیم است (۵۰ تا ۱۲۰٪) با − و ＋ کنار انتخابگر پوسته (`db.set.tx.z`، `H.tx_z`، `window.daniTxSkins()`). نوار داخل برنامه با متغیر CSS ‏`--z` و واحد em مقیاس می‌شود (متن با … کوتاه می‌شود و از کادر بیرون نمی‌زند). حباب بیرونی هم پارامتر `z` می‌گیرد (`DaniBubble.zs`) — نیاز به APK جدید دارد.

## v288 — پایبندی، ۱۰ پوسته‌ی تایمر، ۶ ظاهر تمرکز
- js/adhere.js (تازه، صفحه‌ی تازه ندارد): «پایبندی به برنامه» روی «ساعت‌های من»/برنامه‌ی امروز. `db.set.ad={on,fu,fr}`؛ چیپ «🎯 پایبندی» کنار 🔔 در «ساعت‌های من» (۵/۱۰/۱۵/۲۰ دقیقه یا خاموش).
  · اعلان پیگیری (daniExtraPlan، کلید `adf-<تاریخ>-<شناسه>`): N دقیقه بعد از شروع بازه اگر تایمر/ثبتی نیست؛ لمس ← پنجره‌ی «این ساعت چه کردی؟» (شروع تایمر / کار دیگری کردم → `dy_gap` / وقتم تلف شد → ثبت با اولین فعالیت نوع اتلاف).
  · لمس اعلان شروعِ بازه (`dcp-`، همان اعلان موجود «ساعت‌های من») نزدیک ساعت شروع ← پنجره‌ی «الان وقتِ برنامه‌ات است: شروع تایمر».
  · تذکر ملایم (toast) اگر وسط یک بازه‌ی برنامه‌ریزی‌شده تایمرِ غیرمفید شروع شود؛ ثبت انجام می‌شود (`TM.start` هوک شد؛ بعد از هر شروع `Notifier.reschedule`).
  · درصد پایبندی (دقیقه‌ی ثبت‌شده‌ی همان فعالیت داخل بازه ÷ دقیقه‌ی برنامه‌ریزی‌شده، بازه‌های تمام‌شده) + «بیشترین جاماندگی» داخل کارت «وقت مفید و اتلاف» (usetime.js `full()` ← `daniAdherence.html(k)`).
  · مکملِ checkin.js (اعلان ساعتی) و guardian.js (نگهبان مسیر روشن)؛ جایگزین نیست.
- timerx.js: فهرست `SKS` (۱۰ پوسته: d,l,g,gl,nx,pp,rg,nm,ac,fg) و `LKS` (۶ ظاهر تمرکز: ring,calm,num,line,sand,paper)؛ افزودن مورد تازه = یک ردیف + کلاس CSS. انتخاب: «⚙ ظاهر» صفحه‌ی تمرکز، دکمه‌ی 🎨 کنار «تمرکز» در کارت ثبت فعالیت (چرخشی)، و کارت «ویجت و اعلان زنده» در تنظیمات. `window.daniTxSkins()`.
- پوسته‌ی اعلان تایمر/حباب هنوز ثابت است (نیاز به APK).

## v287 — منوی حباب + تا ساعت خواب
- daycanvas.js: `daniDayCanvas.sleepStart()`؛ daily.js: چیپ «😴 تا ساعت خواب» در حالت تا ساعت (از تنظیم خواب «ساعت‌های من»).
- DaniBubble.java: لمس حباب منوی کناری را باز/بسته می‌کند: مکث/ادامه و پایان‌وثبت (با همان intentهای دکمه‌های اعلان؛ برنامه باز می‌شود چون تایمر در جاوااسکریپت است)، یادداشت سریع و شروع فعالیت (`DaniQuickActivity`، بدون باز شدن برنامه)، باز کردن برنامه. کشیدن حباب مثل قبل.
- طرح «لبه‌ی باریک» جدا ساخته نشد (حباب کافی است)؛ پوسته‌ی اعلان تایمر هنوز تغییر نکرده. کد اندروید کامپایل‌نشده؛ با APK جدید امتحان شود.

## v286 — تایمر: «تا ساعت…»، پوسته‌ها، دکمه‌ی پایان
- daily.js: حالت `ut` (⏰ تا ساعت) در ثبت فعالیت؛ ساعت دلخواه + چیپ‌های پیشنهادی: پایان کارهای برنامه‌ی امروز، پایان بازه‌ی آزادِ فعلی در «ساعت‌های من» (`daniDayCanvas.stats().freeIv`)، ساعت‌های گرد بعدی؛ نمایش وقت آزاد امروز + دکمه‌ی باز کردن «ساعت‌های من». شروع = `TM.start('cd', …, دقیقه‌ی مانده)` و `db.timer.until`. زنگ پایان همان زنگ شمارش‌معکوس (notifier timer-end).
- بعد از تمام شدن تایمر: دکمه‌ی «+۱۰ دقیقه» و خط «بعدش طبق برنامه: …» (`window.daniNextPlan`) هم در کارت ثبت و هم در صفحه‌ی تمرکز.
- timerx.js: نوار کوچک با سه پوسته (`db.set.tx.bs` d/l/g؛ انتخاب در «⚙ ظاهر» صفحه‌ی تمرکز)، نقطه‌ی زنده، دکمه‌ی قرمز «⏹ پایان» با تأیید دو‌لمسی (۲٫۵ ثانیه) و دکمه‌ی پایانِ قرمز در صفحه‌ی تمرکز.
- اعلان تایمر: متن «تا ساعت HH:MM» برای این حالت.
- مرحله‌ی ۲ (نیاز به APK): منوی لبه‌ی کناریِ شناور و پوسته‌ی اعلان.

## v285 — اصلاح اعلان، ویجت‌ها، میان‌بر و حباب
- باگ: `mmss` در livesync.js مقدار را به ثانیه تبدیل می‌کرد و بعد دوباره مثل میلی‌ثانیه حساب می‌کرد ← زمان مکث همیشه 00:00. درست شد (متن مکث اعلان و حباب).
- ویجت‌های لیستی (کارهای امروز، خط زمانی، هفته، تقویم): به‌جای ListView+RemoteViewsService (روی گوشی کاربر برای همیشه «در حال بارکردن» می‌ماند) سطرها با `addView` داخل ویجت چیده می‌شوند (تا ۱۲ سطر، لمس هر سطر تیک/باز کردن). `DaniListService` دیگر استفاده نمی‌شود.
- ویجت آیزنهاور: لمس روی هر چهار خانه و عنوان هم برنامه را باز می‌کند.
- میان‌بر «شروع تایمر»: `DaniQuickActivity` با mode=timer؛ فهرست فعالیت‌ها (از `dani_pin.acts`) ← لمس = شروع تایمر بومی (`DaniPin.quickStart`)، اگر در حال اجرا باشد مکث/ادامه/پایان‌وثبت. پنل سریع اگر خاموش بود موقتاً روشن و بعد از پایان خاموش می‌شود. ثبت با `tlog` در صف می‌ماند.
- حباب: خودکار با onPause/onResume افزونه (بدون وابستگی به JS در پس‌زمینه)؛ پرسیدن مجوز یک‌بار هنگام روشن بودن تایمر (`bubbleAsk`).
- نیاز به APK جدید. هنوز انجام نشده: طرح تازه‌ی نوار تایمر داخل برنامه، اعلان و حباب (منتظر تأیید طرح).

## v284 — حباب شناور تایمر
- اندروید: `DaniBubble.java` (پنجره‌ی شناور کشیدنی با کرنومتر/شمارش‌معکوس؛ لمس = بازکردن برنامه) + متدهای `bubbleCan/bubblePerm/bubbleShow/bubbleHide` در DaniNativePlugin + مجوز SYSTEM_ALERT_WINDOW در apply.mjs. کامپایل نشده (محیط ساخت اندروید اینجا نیست)؛ باید با APK جدید امتحان شود.
- JS (livesync.js): وقتی صفحه پنهان و تایمر روشن است حباب نشان داده می‌شود، با برگشت به برنامه پنهان می‌شود. دکمه‌ی «حباب شناور» کنار «تایمر زنده در اعلان» (`lv.bb`، پیش‌فرض روشن؛ بدون مجوز کاری نمی‌کند).
- محدودیت: بدون سرویس پیش‌زمینه است؛ اگر اندروید برنامه را ببندد حباب هم می‌رود (اعلان تایمر باقی می‌ماند).

## v283 — میان‌برهای آیکون
- JS: `daniShortcut` بعد از رفتن به صفحه، کار اصلی را هم می‌کند (`scAct` در quickaccess.js): درس→ادامه‌ی درس، فلش‌کارت→مرور، ثبت→اسکرول به کارت ثبت، برنامه→تب امروز.
- اندروید: چهار آیکن برداری `dani_sc_*` و `android:icon` در shortcuts.xml (علت مربع خالی). نیاز به APK جدید.
- پیش‌نمایش ویجت‌ها بررسی شد: همه‌ی `previewImage` فایل دارند (گم‌شده نیست)؛ علت ویجت خالی هنوز نامعلوم، به عکس/توضیح کاربر نیاز دارد.

## v282 — تایمر روان‌تر
- نوار تایمر: `touch-action:none`، و هر ۰٫۵ ثانیه وسط کشیدن دوباره به جای ذخیره‌شده برنمی‌گردد (علت پریدن/کندی). آستانه‌ی کشیدن ۶ پیکسل.
- اعلان تایمر بیرون از برنامه (livesync، از قبل در APK): اجازه‌ی اعلان در اندروید ۱۳+ هنگام شروع تایمر پرسیده می‌شود.
- شناور روی بقیه‌ی برنامه‌ها (overlay) هنوز ساخته نشده: نیاز به مجوز «نمایش روی برنامه‌های دیگر» و APK جدید.

## ⚡ خلاصه‌ی کار (اول این را بخوان؛ جزئیاتش در بخش‌های ۲ تا ۷ است)
وقتی کاربر **کل پروژه (zip) + همین `AI.md`** را می‌فرستد و کاری می‌خواهد:
1. کار را انجام بده؛ هیچ ویژگی، تم، داده یا کیفیتی کم نشود و کار هوش مصنوعی‌های قبلی حفظ شود.
2. **فقط فایل‌هایی را که واقعاً عوض شده یا تازه‌اند** برگردان (کامل، با همان مسیر و نام، در یک zip با همان پوشه‌بندی). فایل دست‌نخورده نفرست؛ کاربر فقط همین‌ها را در GitHub جایگزین/آپلود می‌کند.
3. **رعایت حجم (بخش ۴):** کمترین بایت ممکن، با استفاده از چیزهای موجود، بدون کم‌کردن ویژگی یا کیفیت؛ در گزارش حجم «قبل ← بعد» هر فایل را بنویس.
4. **`AI.md` را هر بار به‌روز کن** (نقشه‌ی کد، ترتیب اسکریپت‌ها، قاعده‌ها، تنظیم‌ها و افزونه‌های تازه، `CHANGELOG.md` هم یک خط) و **همیشه همراه فایل‌های به‌روز در همان zip بفرست**، حتی اگر فقط یک خط عوض شده؛ تا هوش مصنوعی بعدی با آخرین نسخه‌ی راهنما کار کند.
5. همراه zip سه فهرست بنویس: **جایگزین کن** (مسیر کامل)، **اضافه کن** (مسیر کامل)، **حذف کن** (یا «هیچ فایلی حذف نشود») و بگو APK دوباره ساخته شود یا فقط آپلود کافی است.
6. نکته‌های فنی (ترتیب اسکریپت‌ها، ترجمه‌ی انگلیسی، کش `sw.js`/`?v=`، ذخیره‌ی فایل در اپ) را رعایت کن و گزارش پایانی را طبق بخش ۷ بده.

## ★ اصول محصول (خواسته‌ی صاحب پروژه؛ هر کار تازه باید رعایتشان کند)
1. **چرخه‌ی کار:** اول **پیش‌بینی و برنامه‌ریزی** (چه کارهایی باید انجام شود)، بعد **اجرا و ثبت زمان**، در پایان **نتیجه، گزارش و مشکلات**. هر مرحله اعلان/یادآوری مناسب خودش را دارد و هدفش **حفظ پیوستگی** (زنجیره‌ی روزها) است؛ ویژگی تازه باید در همین چرخه جا بگیرد (`rhythm.js`).
2. **حق انتخاب:** هر سیستم تازه کنار سیستم قدیمی می‌آید (نه جایگزینش). مثال: خانه‌ی جدید / کلاسیک. انتخاب‌ها در جای موجودشان (ظاهر، زمان و اعلان) جمع می‌شوند؛ **منوی اصلی شلوغ نشود**. شیک، مینیمال و «بدون گشتن» باشد.
3. **سربرگ ثابت خانه‌ی جدید:** آیکون برنامه + سلام (صبح/ظهر/عصر بخیر، شب بخیر) + تاریخ طبق تقویم انتخابی + ساعت گوشی؛ در هیچ شخصی‌سازی حذف یا عوض نمی‌شود.
4. **جمله‌ها و تم جمله‌ها هرگز حذف نمی‌شوند** (نه داده، نه بخش). فقط از داخل خود بخش جمله‌ها می‌شود بستشان (جمع‌کردن) یا محدودشان کرد.
5. همه‌ی قابلیت‌های تازه در حالت انگلیسی هم کامل باشند و هیچ قابلیتی حذف نشود.

## ۱) پروژه
DANI Planner: پلنر شخصی فارسی (RTL، با لایه‌ی ترجمه‌ی انگلیسی)، چندفایلی، بدون سرور، HTML/CSS/JS ساده. داده در `localStorage` (کلید `hamrah_v3`). روی GitHub Pages منتشر می‌شود و با اپ اندروید (Capacitor، حالت live) باز می‌شود. شامل: برنامه‌ریز و تایمر، لاگ، یادآور و اعلان، عادت و اهداف، ددلاین، آکادمی (فلش‌کارت SM-2، دوره‌ها)، جمله‌ها، تم‌ها (Itachi، Eren، Barcelona، AOT) و پشتیبان‌گیری.
**شرط اصلی صاحب پروژه: هیچ قابلیتی حذف نشود؛ فقط اضافه یا بهتر شود.**

## ۲) شروع کار (اجباری)
1. هیچ فایلی از پیام‌های قبلی را «آخرین نسخه» فرض نکن؛ فقط فایل‌هایی معتبرند که همین حالا فرستاده شده. اول بپرس: «از وقتی فایل‌ها را آخرین بار گرفتم، هوش مصنوعی دیگری چیزی عوض کرده؟ اگر بله، آخرین ZIP را بفرست.»
2. فایل لازم را نداری؟ فقط نام دقیقش را بگو و صبر کن. حدس نزن و کد را از حافظه بازنویسی نکن.
3. فقط همین یک کار را بکن. هر چه خودت نساخته‌ای ولی در فایل هست (کار هوش مصنوعی دیگر) نگه دار و در گزارش بنویس.
4. قبل از تحویل دوباره بپرس: «از شروع کار تا الان چیزی در فایل‌ها عوض شده؟» اگر فایلی فرستاد، تغییرهایت را روی آن اعمال کن و مطمئن شو ویژگی‌های هر دو طرف مانده.
5. اگر مطمئن نیستی فایل کاربر آخرین نسخه است، صریح بگو و منتظر بمان.

## ۳) خروجی «فایل قابل‌وارد‌کردن» را به تغییر GitHub ترجیح بده
اگر کار یکی از این‌هاست، فقط یک فایل بساز که کاربر داخل برنامه وارد کند و بقیه‌ی پروژه را عوض نکن:
- تم یا ظاهر: `dani-themepack` یا `hamrah-theme` (عکس‌ها `data:image` داخل همان فایل).
- جمله‌ها: `dani-quotepack`.
- درس، فلش‌کارت، ویجت خانه، صفحه‌ی تازه، CSS: افزونه‌ی DANI (API در `js/extensions.js`؛ اگر نمی‌دانی، همان فایل را بخواه).
- دوره: بسته‌ی دوره‌ی ماژول courses (`js/courses.js`).
فقط اگر کار واقعاً تغییر هسته می‌خواهد (تایمر، اعلان و زنگ، ذخیره‌سازی، تغییر فایل موجود، ساختار) اول بنویس «این کار داخل برنامه ممکن نیست و باید GitHub را عوض کنیم» و دلیلش را بگو.
پایان کار فایل قابل‌وارد‌کردن: الف) نام فایل، ب) مراحل دقیق وارد کردن (کدام صفحه، کدام دکمه)، ج) تست‌شده‌ها و اینکه روی پروژه‌ی خودش تست نشده (اگر چنین است)، د) محدودیت‌ها.

## ۴) کم‌حجم‌ترین ساخت با همه‌ی ویژگی‌ها (اجباری؛ حجم = هزینه‌ی دانلود، آپلود با گوشی و توکن هوش مصنوعی)
هدف: کمترین بایت، بدون کم‌شدن یا بدشدن هیچ ویژگی و بدون خطر برای کدهای موجود.
- **اول از چیزهای موجود استفاده کن:** توابع، متغیرهای CSS، موتور تم (`skins.css` + `themes-engine.js`)، آیکون‌ها، عکس‌های مشترک (`js/data/du.js`) و دیکشنری‌های موجود. کد یا داده‌ی موجود را کپی نکن؛ فقط به آن ارجاع بده.
- **ممنوع:** کتابخانه، فریم‌ورک، CDN، فونت یا فایل خارجی؛ عکس/صدا به‌صورت base64 داخل کد (جز فایل تم/افزونه‌ی وارداتی)؛ فایل نمونه، دمو یا نسخه‌ی تکراری؛ کامنت‌های طولانی.
- **کد را مینیفای/مبهم نکن.** فایل‌ها باید برای کاربر و هر هوش مصنوعی بعدی قابل‌ویرایش بمانند؛ GitHub Pages خودش gzip می‌کند. پاکسازی کد نامرتبط هم نکن (قاعده‌ی «فقط یک کار»).
- **ویژگی تازه:** در یک فایل کوچک جدید یا افزونه بساز و در فایل مشترک فقط یک خط اضافه کن. چند چیز کوچک را در یک فایل جمع کن (هر فایل = یک درخواست شبکه‌ی اضافه). فایل‌های بزرگ (`courses.js`، `quotes-data.js`، `baked.js`، `i18n-extra.js`) را فقط اگر لازم است باز کن و ببر.
- **عکس تازه:** در `img/`، حداکثر ۸۳۰ پیکسل عرض (پس‌زمینه‌ی گوشی)، JPEG پروگرسیو با کیفیتی که SSIM≥۰٫۹۸۵ و PSNR≥۳۷ نسبت به اصل بماند (معمولاً ۷۰ تا ۸۰)، هدف ≤۸۰KB و سقف ۱۵۰KB؛ برای آیکون/تزئین SVG یا PNG پالتی. WebP برای عکس **تازه** مجاز است (بررسی‌کننده‌ی تم `webp` را می‌پذیرد). عکس موجود را دوباره‌فشرده نکن (قبلاً به حد خودش رسیده؛ اندازه‌ی بزرگ‌ترین‌ها: `aot-eren-scout-collage.jpg` ۴۰۱KB).
- **صدای تازه:** صدای داخل برنامه را با WebAudio بساز (بدون فایل؛ نمونه: `joyEv` در `sound-notify-backup.js`). اگر فایل لازم است: mp3 تک‌کاناله ۳۲kbps یا Ogg Vorbis تک‌کاناله؛ هرگز WAV (نمونه: زنگ ۳۳ ثانیه‌ای WAV ۱٫۴MB بود، Ogg همان ۶۴KB). صدای اعلان اندروید: `android-shell/res/raw/نام.ogg`.
- **داده و ترجمه:** برای هر متن جدید فقط یک خط `"فارسی":"English"` در `js/i18n-extra.js`؛ جمله و داده‌ی تکراری اضافه نکن؛ داده‌ای را که در `quotes-data.js` یا جای دیگر هست در `baked.js` تکرار نکن.
- **حسابرسی حجم در گزارش:** برای هر فایل تحویلی «قبل ← بعد» بر حسب KB بنویس. اگر تغییر بیش از ۲۰KB کد یا ۱۵۰KB دارایی اضافه می‌کند، دلیلش را بنویس و راه کم‌حجم‌تر را هم بگو.
- **بودجه‌ی فعلی (مبنای مقایسه، بعد از آخرین کاهش):** کد (js+css+html) ۱٫۲۲MB خام، حدود ۳۷۵KB با gzip؛ `img/` ۳٫۱MB؛ `audio/` ۲۴۸KB؛ `icons/` ۱۲۹KB؛ `android-shell/` ۴۳۹KB؛ کل مخزن حدود ۵٫۲MB. از این بالاتر نرود مگر با دلیل.

## ۵) پوشه‌بندی، ترتیب و قاعده‌های فنی
1. اسکریپت‌ها **کلاسیک‌اند، نه ES module**؛ همه یک فضای سراسری مشترک دارند. `import/export` اضافه نکن.
2. ترتیب `<script>` در `index.html` مهم است؛ بدون دلیل عوض نکن. فایل جدید را درست بعد از فایلی بگذار که به آن وابسته است. کد سطح‌بالای یک فایل نباید تابعی را صدا بزند که در فایل **بعدی** تعریف می‌شود (خطای `X is not defined`). `LANGEN`/`LANGBI` برای همین در ابتدای `core.js` هستند.
3. فایل‌های CSS کنار `index.html` بمانند (مسیر `img/…` داخل متغیرهای CSS نسبت به محل CSS حل می‌شود).
4. نام عکس/صدا: فقط `img/نام.jpg|png|webp` با حروف انگلیسی، عدد، `-`، `_`، `.`؛ بدون فاصله و زیرپوشه. صدا در `audio/`.
5. `js/data/baked.js` فقط یک‌بار روی هر مرورگر اعمال می‌شود (کلید `dani_baked_v1`)؛ تغییرش روی داده‌ی موجود اثر ندارد. افزونه‌ی `acadlessons` بعد از اولین اجرا در `localStorage` (`dani_ext_acadlessons`) می‌ماند و از همان‌جا اجرا می‌شود.
6. **نام فایل‌ها و مسیر عکس‌ها را عوض نکن** (مسیرها داخل داده‌ی ذخیره‌شده‌ی کاربر و تم‌ها هستند)؛ حذف/تغییر نام فقط با درخواست صریح.
7. **دانلود/ذخیره‌ی فایل (مهم برای اپ اندروید):** WebView اندروید دانلود `blob:` را ساکت نادیده می‌گیرد. `js/native-save.js` هر `<a download>` با آدرس blob/data را در اپ مستقیم در `Download/DANI` ذخیره می‌کند (افزونه‌ی بومی `DaniNative`؛ اگر نبود، پنجره‌ی اشتراک‌گذاری)؛ پس برای خروجی فایل فقط از `dl()` (core.js)، `download()` (courses.js) یا یک `<a download href=blob:>` استفاده کن، یا مستقیم `daniSaveFile(نام, blob)` را صدا بزن. هرگز با `window.open`، `location.href` یا `data:` در تب جدید دانلود نساز. تغییر افزونه‌های Capacitor (مثل filesystem/share) یعنی **باید APK دوباره ساخته شود**؛ این را به کاربر بگو.
8. اعلان و زنگ در اپ: `js/notifier.js` (کانال‌ها `dani-alarm-v2` و `dani-remind-v2`، صدا `res/raw/dani_alarm.ogg` و `dani_ping.ogg`). تغییر در `android-shell/`، صدا، آیکون یا مجوزها = ساخت دوباره‌ی APK. تغییر در سایت (js/css/img) = فقط آپلود در GitHub.
9. هیچ تم یا قابلیت قبلی (`itu1..3`, `itv1..3`, `eren2`, `aoe1..3`, `aow1`, `aol1`, `aom1` و غیره) حذف نشود.

## ۶-الف) قانون دوزبانه برای هر چیز تازه (اجباری؛ خواسته‌ی صاحب پروژه)
برنامه سه حالت زبان دارد: فارسی، انگلیسی، دوزبانه (پیش‌فرض: عنوان‌ها «English / فارسی»). هر ویژگی تازه باید در هر سه درست دیده شود:
1. همه‌ی متن‌ها فقط با `T(fa,en)` نوشته شود: `const T=window.daniT;` (فایل `js/dani-t.js`؛ باید قبل از فایل تو بارگذاری شود). `T` جفت را در دیکشنری ثبت می‌کند تا حالت دوزبانه هم کار کند. متن فارسیِ بدون `T` ممنوع.
2. عنوان کارت/بخش/پنجره فقط با `daniH(آیکون, fa, en)` یا یک `<h3>`/`<summary>` ساده نوشته شود، نه `<b>` یا `<div class="m">`؛ آیکون/ایموجی در همان عنوان باید در `<span>` جدا باشد (`daniH` خودش این کار را می‌کند). در حالت دوزبانه فقط h1–h4، summary، تب‌ها و placeholder دوزبان می‌شوند.
3. عنوان‌ها عدد داخل متن نداشته باشند (مثلاً «برنامه‌ی هفته» نه «برنامه‌ی ۷ روزه»).
4. بعد از ساخت، با Playwright سه حالت `db.set.lang='fa'|'en'|'bi'` را امتحان کن: در `en` هیچ حرف فارسی جز داده‌ی خود کاربر نماند؛ در `bi` هر `h3.dh` یک `.bi` داشته باشد.
5. اگر `#dksh` یا هر المان بیرون از `#pg/#ovl` ساختی، `data-nobi` روی آن نگذار (مگر بخواهی دوزبان نشود).

## ۶) ترجمه‌ی انگلیسی (برای هر متن جدید)
- رابط فارسی است و انگلیسی با لایه‌ی ترجمه‌ی زمان‌اجرا ساخته می‌شود. هر متن فارسی جدید (دکمه، پیام، عنوان، راهنما، خطا) را به‌صورت `"فارسی":"English",` به `js/i18n-extra.js` اضافه کن؛ کلید باید دقیقاً همان قطعه‌ی فارسی داخل کد باشد.
- بخش‌های `#qa-ovl`، `.qa-side`، `.qa-nav` و `#crs` را `js/i18n-late.js` ترجمه می‌کند؛ ترجمه‌اش باز هم در `i18n-extra.js` می‌آید.
- داده‌ی دوزبانه (جمله و …) فیلد انگلیسی جدا دارد (`en`).
- حالت انگلیسی را آزمایش کن (اگر مرورگر داری): نباید متن فارسی بماند، جز داده‌ی خود کاربر. در گزارش: «ترجمه‌ی انگلیسی: انجام شد، N عبارت».

## ۷) تحویل (همیشه به همین شکل)
1. **فقط فایل‌های تغییرکرده** را بفرست (نه کل پروژه و نه فایل دست‌نخورده)، هر کدام **کامل** (نه تکه‌کد)، با همان مسیر و نام؛ اگر می‌توانی در یک zip فقط با همان فایل‌ها و همان پوشه‌بندی. کاربر همان فایل‌ها را در GitHub جایگزین یا آپلود می‌کند.
   - همراهش همیشه سه فهرست دقیق با مسیر کامل بنویس: **«جایگزین کن»** (فایل‌های موجود)، **«اضافه کن»** (فایل‌های تازه)، **«حذف کن»** (فقط اگر لازم؛ اگر چیزی حذف نمی‌شود صریح بنویس «هیچ فایلی حذف نشود»).
   - کنار هر فایل بنویس سایت است یا اپ: تغییر `android-shell/`، `.github/` یا صدا/آیکون اندروید = ساخت دوباره‌ی APK؛ بقیه فقط آپلود در GitHub.
2. فایل یا عکس تازه: نام انگلیسی بدون فاصله؛ و `index.html` و `sw.js` هم به‌روز.
3. نسخه‌ی کش: اگر `index.html` متغیر `DANI_VER` دارد فقط آن را یکی بالا ببر و بگو «DANI_VER از X به X+1»؛ در غیر این صورت `?v=` فقط فایل‌های عوض‌شده را بالا ببر. در `sw.js` عدد `VERSION` یکی بالا برود و لیست `PRECACHE` با فایل‌های مجاز بازسازی شود (`tools/update-sw.py` را خودت اجرا کن؛ کاربر Python ندارد). اگر `index.html` را نفرستاده، بخواه؛ عدد را حدس نزن.
4. یک خط در `CHANGELOG.md` (جدیدترین بالا): چه فایلی، چه کاری، چه چیزی دست نخورد، حجم قبل ← بعد.
5. **`AI.md` همیشه به‌روز و همراه تحویل باشد** (نه فقط وقتی ساختار عوض شد): نقشه‌ی کد (بخش ۹)، ترتیب اسکریپت‌ها (بخش ۸)، قاعده‌ها، تنظیم‌ها و افزونه‌های تازه را بازتاب بده و فایل را در همان zip بگذار تا هوش مصنوعی بعدی با آخرین نسخه کار کند.
   - zip تحویلی فقط فایل‌های تغییرکرده + `AI.md` + `CHANGELOG.md` + (در صورت تغییر) `index.html` و `sw.js` را دارد.
   - حجم هر فایل تحویلی را با بخش ۴ بسنج؛ اگر بالا رفت، راه کم‌حجم‌تر را هم بگو.
6. قبل از تحویل اگر ابزار داری: `node --check` برای همه‌ی `js/*.js`، باز کردن برنامه در مرورگر و دیدن خطاها، حالت انگلیسی، و چند صفحه‌ی اصلی.
7. **گزارش پایانی:** الف) چه چیزی عوض کردی (فایل و کار هر کدام)؛ ب) چه چیزی عوض نکردی و حفظ کردی (از جمله کار دیگران)؛ ج) چه تست کردی و چه چیزی را نتوانستی تست کنی؛ د) حجم قبل ← بعد؛ هـ) فهرست دقیق «جایگزین کن» (فایل‌های موجود، با مسیر کامل) و «اضافه کن» (فایل‌های تازه) و «حذف کن» (فقط اگر لازم، با دلیل)؛ و) اگر باید APK دوباره ساخته شود، صریح بنویس.

## ۸) ترتیب اسکریپت‌ها (همان index.html؛ جابه‌جایی‌اش خطرناک است)
`js/data/du.js` ← `js/data/baked.js` ← `seed.js` ← `errorlog.js` ← `core.js` ← `dashboard-planner.js` ← `home-weekly.js` ← `sound-notify-backup.js` ← `themes-engine.js` ← `theme-eren.js` ← `quotes-data.js` ← `theme-aot.js` ← `modules-habits-reminders-quotes.js` ← `academy.js` ← `modules-deadlines.js` ← `theme-studio-export.js` ← `extensions.js` ← `home-desk.js` ← `notifier.js` ← `native-save.js` ← `native-extras.js` ← `quick-health.js` ← `pomodoro.js` ← `smartnext.js` ← `rhythm.js` ← `home2.js` ← `i18n.js` ← `i18n-extra.js` ← `boot.js` ← `courses.js` ← `quickaccess.js` ← `i18n-late.js`
(`courses.js` صفحه‌ی `PG.acd` را بازنویسی می‌کند؛ آکادمی از `academy.js` + `courses.js` + افزونه‌ی `acadlessons` داخل `baked.js` ساخته می‌شود.)
فایل‌های غیر js: `index.html` (فقط اسکلت)، `dani.css` (پایه)، `skins.css` (موتور تم)، `themes-itachi.css` / `themes-eren.css` / `themes-aot.css`، `manifest.webmanifest`، `sw.js`، `aot-quotes.json`، `icons/`، `img/`، `audio/`، `android-shell/`، `.github/workflows/build-android.yml`، `tools/` (`update-sw.py`، `make-single-file.py`، `zip-compare.html`)، `run-local.*` (اجرای محلی با Python).

## ۹) نقشه‌ی کد (فقط وقتی لازم است بخوان؛ ستون‌ها: بخش‌های هر فایل، صفحه‌های `PG.x`، عمل‌های `H.x`، نام‌های سراسری مهم؛ برای جلوگیری از تداخل نام)
ستون‌ها: بخش‌های هر فایل (کامنت‌های `=====`)، صفحه‌هایی که ثبت می‌کند (`PG.x`)، و نام توابع و متغیرهای مهم.

## js/errorlog.js  (2 KB)
- نام‌های مهم سطح‌بالا (0 مورد): 

## js/core.js  (67 KB)
- بخش‌ها:
  - تابع‌های جابه‌جاشده این تابع‌ها در فایل اصلی (تک‌اسکریپت) hoist می‌شدند و از اول بارگذاری در دسترس بودند. بعد 
  - پایان تابع‌های جابه‌جاشده
  - utils & dates
  - data
  - timeline / gaps
  - plan & analysis
  - timer
  - ui helpers
  - pages
  - exports
  - actions
- نام‌های مهم سطح‌بالا (115 مورد، ۴۵ تای اول): `LANGEN()`، `LANGBI()`، `$`، `$$`، `FD`، `fa`، `en`، `pad`، `iso`، `P`، `addD`، `todayISO`، `nowHM`، `uid`، `esc`، `g2j()`، `j2g()`، `JM`، `WD`، `J`، `fmtD`، `fmtDL`، `readD()`، `tm`، `hm`، `fT`، `dur`، `mm`، `pct`، `hms`، `toast()`، `KEY`، `CATS`، `SEED_ORIG`، `SEED`، `db`، `page`، `vd`، `rng`، `calM`، `calV`، `stR`، `acQ`، `nQ`، `defSet`

## js/dashboard-planner.js  (55 KB)
- بخش‌ها:
  - v5: سه بخش اصلی، ثبت یکپارچه، فعالیت سریع
  - DANI v1: 14 dashboard layouts + 6 activity designs (two independent settings: db.set.dlay, db.set.alay)
  - DANI v1: Planner upgrades - extra statuses, carry-over with history and reason, overdue list, repeating tasks
  - DANI v1: Today's checklist (tick-off list) + success-rate comparison over days and weeks
  - DANI v1: planner priority + search/filter, and a 30-day trend line
  - DANI v1: Icon Studio (style + size, independent of the theme) and a background mood for every page
  - DANI v1: calendar export (.ics) - lets the phone's own calendar ring the alarms even when the app is closed
- عمل‌ها (H.*): تعداد 42 ؛ نمونه: `rmode`، `rpick`، `rgo2`، `alay`، `dlay`، `dcw`، `qadd`، `arec`، `sadd`، `sdel`، `sadd2`، `srm`
- نام‌های مهم سطح‌بالا (67 مورد، ۴۵ تای اول): `dt`، `rt`، `stt`، `RM`، `DT`، `RT`، `ST`، `tabBar`، `dlA`، `chips`، `catSel`، `prSel`، `recCard()`، `resolveAct()`، `ALLK`، `CK_N`، `DLAY`، `ALAY`، `alist`، `alBtns`، `logCards()`، `logTL()`، `wkIso`، `weekStrip()`، `cwList`، `cwEditor()`، `dlSel()`، `dashToday()`، `actForm()`، `subRow`، `repHTML()`، `setPage()`، `PG`، `PL_ST`، `PR_D`، `plOverdue()`، `overdueCard()`، `hOverdue()`، `plCarry()`، `prList`، `recurCard()`، `plRecur()`، `sumU()`، `hCheck()`، `ckRate()`

## js/home-weekly.js  (22 KB)
- بخش‌ها:
  - DANI v1: Home - customizable sections (db.set.hs), weekly review, bad-day mode, rotating quotes
  - v6: صحت داده، کیفیت یادگیری، وقفه، برنامه هفتگی، مقایسه بازه‌ها
- صفحه‌هایی که ثبت می‌کند (PG): `home`
- عمل‌ها (H.*): تعداد 7 ؛ نمونه: `qrot`، `hs`، `hgoal`، `badday`، `hwsave`، `ssug`، `wpl`
- نام‌های مهم سطح‌بالا (40 مورد): `HM`، `homeTarget()`، `hTgt()`، `hFocus()`، `hLinks()`، `hDl()`، `hReview()`، `QR()`، `qPool()`، `QS_OPEN`، `qState()`، `qDue()`، `qPick()`، `qCur()`، `qNav()`، `hqInner()`، `hQuote()`، `HSEC`، `HS_DEF`، `hsList()`، `hsRender()`، `hNoteForm()`، `hMgr()`، `homeHTML`، `overlapsOf()`، `allOv`، `confOf`، `ovCard()`، `covLine`، `nextCard`، `weekCard()`، `_plan`، `compareHTML()`، `qualityHTML()`، `cutHTML()`، `integrityHTML()`، `_rep`، `_st`، `verifyHTML()`، `_sp`

## js/sound-notify-backup.js  (18 KB)
- بخش‌ها:
  - v7: صدای پیش‌فرض (سونات مهتاب، ~۱ دقیقه، سنتز داخلی) و اعلان مطمئن‌تر
  - v8: چند صدای پیش‌فرض مرموز (کلاسیک‌های عمومی + یک قطعه‌ی اورجینال)
  - v9: PWA و اعلان از طریق Service Worker
  - v10: سونات مهتاب با پیانوی نرم و جعبه‌موزیکی؛ حذف بقیه‌ی قطعه‌ها
  - DANI v1: ringtones - all older pieces removed; two original, cheerful, bell-like tunes (pure WebAudio, no file
  - v11: ارسال پشتیبان با اشتراک‌گذاری/ایمیل
  - v12-light: removed embedded MP3 tracks; retain synthesized Web Audio tones
  - v12: import vetting (runs only on imported backup files, never on stored data)
- عمل‌ها (H.*): تعداد 5 ؛ نمونه: `stopsnd`، `snd`، `notif`، `ntest`، `xshare`
- نام‌های مهم سطح‌بالا (25 مورد): `MOON`، `MSTEP`، `MLEN`، `moonSchedule()`، `SND`، `stopSound()`، `playMoon()`، `_sp2`، `seqSched()`، `mountainEv()`، `toccataEv()`، `gymnoEv()`، `nightEv()`، `PIECES`، `tonesOpts`، `playPiece()`، `_ps`، `showN()`، `makeIR()`، `softSched()`، `_ps2`، `joyEv()`، `_sp3`، `ovUnion()`، `vetImport()`

## js/themes-engine.js  (16 KB)
- بخش‌ها:
  - v14: skin engine (data-driven themes; theme files are validated data, never code)
  - Itachi Uchiha themes (3 skins): art, icon sets, sidebar decor and dashboards
  - Theme packs (developer mode): icons, CSS and optional code; signed with a passphrase
  - Itachi new themes: assets, icons, menu decor, dashboards (additive; every home section is kept)
- نام‌های مهم سطح‌بالا (29 مورد): `ICONS`، `icon`، `SK_DEF`، `SK_BTN`، `SK_ICW`، `ITU_IMG`، `ITU_SET`، `ITU_IC`، `ITU_Q`، `ITU_FAN`، `ITU_SHA`، `ituQ()`، `ituApply()`، `ituDecor()`، `ituStrip()`، `ituHero()`، `ituGal()`، `ituHome()`، `PKR`، `PK_IC`، `PK_REC`، `PKAPI`، `IV_SET`، `IV_KJ`، `ivBrand()`، `ivHead()`، `ivChips()`، `ivTicker()`، `ivHome()`

## js/theme-eren.js  (12 KB)
- بخش‌ها:
  - Eren Yeager · Paths of Freedom (eren2): images, icons, quotes, brand, home
- عمل‌ها (H.*): تعداد 1 ؛ نمونه: `pk`
- نام‌های مهم سطح‌بالا (18 مورد): `ERN_IMG`، `ERN_Q`، `ERN_WING`، `ernQ()`، `ernTick()`، `ernTiles()`، `pkOn()`، `pkSig()`، `pkVet()`، `pkRegister()`، `pkSave()`، `pkLoadAll()`، `pkBoot()`، `pkRead()`، `pkCrypto`، `pkImport()`، `pkSign()`، `pkCardHTML()`

## js/quotes-data.js  (124 KB)
- بخش‌ها:
  - Quote packs (bilingual, data only) + theme banner quote
- عمل‌ها (H.*): تعداد 4 ؛ نمونه: `hq`، `qp`، `dim`، `pos`
- نام‌های مهم سطح‌بالا (44 مورد): `QPACKS`، `HQ_SEED`، `qpVet()`، `qpQ()`، `qPackAll()`، `qpRegister()`، `qpSave()`، `qpBoot()`، `qpImport()`، `heroCfg()`، `heroPool()`، `hqPool()`، `hqState()`، `HQ_OPENED`، `hqDue()`، `hqPick()`، `heroQuote()`، `hqNav()`، `heroQB()`، `qpCards()`، `SKINS`، `SK_BUILTIN`، `vetTheme()`، `registerSkin()`، `IMG`، `CUST`، `skId`، `skImgSel`، `imgUrl`، `heroUrl`، `setFavicon()`، `applySkin()`، `decorateIcons()`، `skinCardHTML()`، `injectSkinCard()`، `_renderBase`، `skSet()`، `skFile()`، `skImport()`، `skExport()`، `QT_TOPICS`، `QUOTES`، `I18_EN`، `I18_QEN`

## js/modules-habits-reminders-quotes.js  (49 KB)
- بخش‌ها:
  - v15 modules core + habits
  - v15 reminders: in-app alerts, optional system notifications (while the app is open), missed-list on open
  - v15 quotes
- صفحه‌هایی که ثبت می‌کند (PG): `hab`، `rem`، `qt`
- عمل‌ها (H.*): تعداد 1 ؛ نمونه: `items`
- نام‌های مهم سطح‌بالا (68 مورد، ۴۵ تای اول): `MODULES`، `modOn`، `NAV_BASE`، `syncNav()`، `zMS`، `S_`، `mDate`، `mTime`، `zMD`، `zmg`، `zarr`، `zobj`، `zHB`، `zRM`، `zQT`، `zAC`، `zcommit`، `zMA`، `keepFocus()`، `mBtn`، `mTabs`، `zCOLORS`، `zdow`، `zWD`، `WDN`، `WORDER`، `hOk`، `hItems`، `hExp`، `hSt`، `hStats()`، `hDots`، `hForm()`، `RSTEPS`، `RREP`، `rOk`، `rItems`، `rSet`، `rOcc()`، `rTs`، `rSteps`، `dayOf`، `rFires()`، `rNext()`، `inQuiet`

## js/academy.js  (16 KB)
- بخش‌ها:
  - v15 academy (infrastructure + real resource list; other entities reserved, not shown as active)
  - DANI v1: Academy - flashcards with spaced repetition (SM-2 style), practice-test log, weak topics, learning re
- صفحه‌هایی که ثبت می‌کند (PG): `acd`
- نام‌های مهم سطح‌بالا (19 مورد): `ACAT`، `aOk`، `zSOON`، `zAX`، `AR`، `srsOk`، `tsOk`، `srsNext()`، `srsPrev`، `srsDue()`، `acTopics()`، `acdTabs()`، `acdReview()`، `acdCards()`، `acdAcc()`، `acdTests()`، `acdReport()`، `_acdRes`، `hSrs()`

## js/modules-deadlines.js  (16 KB)
- بخش‌ها:
  - module settings card + dashboard quote + import vetting
  - DANI v1: Deadlines module (data in db.mods.dl; times are stored as local wall-clock ISO date + HH:MM, independ
- صفحه‌هایی که ثبت می‌کند (PG): `dl`
- نام‌های مهم سطح‌بالا (22 مورد): `modCardHTML()`، `BL()`، `BH()`، `BT()`، `BD()`، `DL_CATS`، `DL_IMP`، `DL_STY`، `zDL`، `dlCats`، `dlCat`، `dlCL`، `dlOpt`، `dlOk`، `dlTs`، `dlParts`، `dl2`، `dlCD()`، `dlRow()`، `dlDashHTML()`، `qStep()`، `qRotCard()`

## js/theme-studio-export.js  (18 KB)
- بخش‌ها:
  - DANI v1: Theme Studio - create / edit / copy custom themes inside the app (stored like imported themes, so the
  - DANI v1: real Word (.docx) export - no libraries: stored ZIP + WordprocessingML (RTL, tables). Opens and edits
  - DANI v1: deadline reminders - each deadline can carry offsets (1 day / 1 hour / ... before); they ride on the 
- عمل‌ها (H.*): تعداد 2 ؛ نمونه: `st`، `xdocx`
- نام‌های مهم سطح‌بالا (21 مورد): `STU`، `ST_DEFS`، `ST_VN`، `ST_OPT`، `stFrom()`، `stPreview()`، `studioCard()`، `stInput()`، `stBuild()`، `CRC_T`، `crc32()`، `zipStore()`، `wx`، `wP`، `wTbl()`، `docxBuild()`، `mmP`، `docxExport()`، `days_over()`، `dlRems()`، `dlAlertHint()`

## js/extensions.js  (9 KB)
- بخش‌ها:
  - DANI v1: attachable extensions and packs. Anything new can be built as a small file and attached here (file, l
- عمل‌ها (H.*): تعداد 5 ؛ نمونه: `extget`، `extpaste`، `extt`، `extd`، `exte`
- نام‌های مهم سطح‌بالا (18 مورد): `EXT_PAGES`، `EXT_ON`، `EXT_ERR`، `EXT_K`، `extIndex()`، `extSaveIndex()`، `extId`، `extHeader()`، `extStore()`، `daniApi()`، `extRun()`، `extLoadAll()`، `extInstall()`، `themeAdd()`، `daniImport()`، `extLoadOne()`، `extCard()`، `extDo()`

## js/home-desk.js  (12 KB)
- بخش‌ها:
  - DANI v1: "Desk" home layout (3-column dashboard) used by the Itachi / Focus Minimal themes; switchable in Home
- صفحه‌هایی که ثبت می‌کند (PG): `qt`
- عمل‌ها (H.*): تعداد 3 ؛ نمونه: `hstart`، `hql`، `hlay`
- نام‌های مهم سطح‌بالا (15 مورد): `homeLay()`، `hmsTxt`، `hFocusTimer()`، `hSummary()`، `hSchedule()`، `hQuickLog()`، `hNoteDesk()`، `hActionsDesk()`، `hGoalsBars()`، `deskHTML()`، `deskHTML0()`، `vetMods()`، `_rMods`، `_rPk`، `_pgqt`

## js/i18n.js  (40 KB)
- بخش‌ها:
  - v16 i18n: Persian (default, untouched) + English via a runtime translation layer
- نام‌های مهم سطح‌بالا (26 مورد): `I18_LET`، `I18_FA`، `I18_MAP`، `I18_RE`، `I18_M2`، `i18Build()`، `I18_DIG`، `I18_MEMO`، `I18_US`، `i18Collect()`، `i18Mask()`، `I18_MISS`، `i18Tr()`، `I18_ATTR`، `BI_DONE`، `BI_P`، `BI_L`، `biEn`، `biTree()`، `H_EN`، `i18Tree()`، `i18Html()`، `i18Apply()`، `i18Obs`، `i18Card()`، `_renderI18`

## js/boot.js  (0 KB)
- نام‌های مهم سطح‌بالا (0 مورد): 

## js/courses.js  (121 KB)
- بخش‌ها:
  - DANI Courses (آکادمی دوره‌ها) v1 — ماژول افزوده؛ به داده‌های قبلی پلنر دست نمی‌زند
- صفحه‌هایی که ثبت می‌کند (PG): `set`، `acd`
- نام‌های مهم سطح‌بالا (0 مورد): 

## js/quickaccess.js  (28 KB)
- بخش‌ها:
  - DANI Quick Access (دسترسی سریع) v1 — ماژول افزوده؛ هیچ بخشی از پلنر را حذف یا بازنویسی نمی‌کند
- عمل‌ها (H.*): تعداد 2 ؛ نمونه: `crs_allexp`، `qa_open`
- نام‌های مهم سطح‌بالا (0 مورد):

## js/pomodoro.js  (جدید)
- پومودورو و حالت تمرکز روی تایمر معکوس (`TM.start('cd',…)`)؛ استراحت جدا و بدون ثبت در لاگ. کارت بالای «امروز و ثبت» (با بازتعریف `recCard`)؛ عمل‌ها `pm_go`، `pm_stop`، `pm_skip`، `pm_fin`، `pm_reset`، `pm_foc1/0`. داده: `db.set.pomo`. `window.daniPomoStart(actId)` و `window.daniPomoCard`. زنگ پایان استراحت در اپ با `window.daniExtraPlan` (آرایه‌ی توابع `now→[{id,at,title,body,ch,key,ongoing?}]`؛ `notifier.js` در `plan()` می‌خواند؛ کلید پومودورو با `pomo` شروع شود).

## js/smartnext.js  (جدید)
- «بعدی چی؟»: `cands()` امتیازدهی (برنامه‌ی امروز + ★ + زمان، عقب‌افتاده‌ها، موعدها، `srsDue`، عادت‌ها)؛ عمل‌ها `nx_go`، `nx_sw`، `nx_skip`، `nx_reset`، `nx_save`، `nx_off`؛ داده `db.set.nx`. کارت را به `PG.home` و `recCard` و `HSEC.nx` وصل می‌کند. اعلان صبح/شب ۳ روز با `daniExtraPlan` (صبح: «کپسول دیروز» + اولین کار). `window.daniNextTop()`.

## js/home2.js  (جدید)
- «خانه‌ی جدید» (انتخابی؛ کلاسیک می‌ماند): `PG.home` را بازتعریف می‌کند. سربرگ ثابت (آیکون، سلام، تاریخ، ساعت)، جمله‌ی ثابت قابل‌بستن (`h2_qc`؛ حذف‌شدنی نیست)، کاتالوگ `CAT` (بخش‌های `HSEC` + کارت‌های میزکار `d:*` + `banner` + `pm` + `rhythm`)، پیش‌تنظیم‌ها `PRE`. عمل‌ها `h2_edit`، `h2_pre`، `h2_off`، `h2_mv`، `h2_close`، `h2_no`. داده `db.set.h2`. بخش تازه = یک ورودی به `CAT`. کارت «سبک خانه» در تنظیمات ← ظاهر.
- هوک در `dashboard-planner.js` (`dashToday`): اگر `window.daniWant` (آرایه‌ی کلیدها) باشد HTML همان کارت‌ها را برمی‌گرداند؛ `window.daniNoExtra` کارت‌های «بعدی چی؟»/پومودورو را از `recCard` کنار می‌گذارد.

## js/quick-health.js  (جدید)
- «شروع سریع» (چیپ‌های فعالیت‌های پرکاربرد؛ فرم کامل زیر «جزئیات و ثبت دستی»): `recCard` را از داخل می‌پیچد، پس **قبل از `pomodoro.js`** بیاید. `qk_go`، `qk_pm`، `qk_t`؛ `db.set.qk`. «سلامت اعلان‌ها» در تنظیمات ← زمان و اعلان. نکته: `Notifier` یک `const` سراسری است؛ با `typeof Notifier!=='undefined'` بخوان.

## js/rhythm.js  (جدید)
- «چرخه‌ی امروز»: برنامه ← اجرا ← بازبینی + زنجیره‌ی 🔥 + مشکلات؛ `window.daniRhythmCard`؛ `rh_plan`، `rh_eod`، `rh_save`؛ `db.set.rh`. اعلان‌ها (`daniExtraPlan`): برنامه‌ی فردا ۲۰:۳۰، محافظت زنجیره ۲۱:۳۰، بازبینی هفتگی جمعه‌ها، و اعلان سنجاق‌شده (پیش‌فرض خاموش؛ `ongoing:true` روی کانال بی‌صدای `dani-pin-v1`؛ `at` پایدار تا متن عوض شود).

## js/notifier.js
- لایه‌ی یکپارچه‌ی اعلان و زنگ (اپ اندروید Capacitor + وب). نام: `Notifier` (`init`، `sync`، `refresh`، `plan`، `isNative`، `cardHTML`)
- عمل‌ها (H.*): `nt_perm`، `nt_exact`، `nt_t10`، `nt_t60`. بازتعریف می‌کند: `showN`، `notify`، `sysNotify`، `TM.*`، `setPage` (کارت در تنظیمات ← زمان). کانال‌ها: `dani-alarm-v2`، `dani-remind-v2`.

## js/native-save.js  (جدید)
- ذخیره‌ی فایل در اپ اندروید: هر `<a download>` با blob/data را با Filesystem(CACHE)+Share به پنجره‌ی اشتراک‌گذاری می‌فرستد؛ در مرورگر/PWA بی‌اثر. سراسری: `window.daniSaveFile(name, blob)`. نیاز: `@capacitor/filesystem` و `@capacitor/share` در `android-shell/package.json`. جایگزین‌ها اگر افزونه نبود: Web Share ← کپی متن در کلیپ‌بورد (فقط متن/JSON) ← پیام راهنما.

## js/theme-aot.js
- تم‌های Attack on Titan: Eren (aoe1..3)، Erwin (aow1)، Levi (aol1)، Mikasa (aom1)؛ جمله، عکس، آیکون، برند و خانه. نام‌ها: `AOT_CH`، `AOT_Q`، `AOT_I`، `aotImg`، `AOT`، `AOT_KJ`، `AOT_W`، `aotK`، `AOTQ`، `_aotApply`، `_aotDecor`، `aotExtra`، `aotTicker`، `aotGal`، `aotHome`. فقط اضافه می‌کند (بعد از `quotes-data.js`). استایل: `themes-aot.css`؛ جمله‌ها: `aot-quotes.json`.

## js/i18n-extra.js و js/i18n-late.js
- `i18n-extra.js`: دیکشنری `I18_EXTRA` (`"فارسی":"English"`)؛ ترجمه‌ی جدید فقط اینجا اضافه شود (کلید تکراری ← این فایل برنده است).
- `i18n-late.js`: ترجمه‌ی منوی دسترسی سریع و برچسب‌های درس‌ها + پنهان‌کردن خط فارسی جمله‌ها در حالت انگلیسی.

## android-shell/ (پوسته‌ی اندروید) و ساخت
- `capacitor.config.json`، `package.json` (افزونه‌ها: android، cli، core، filesystem، local-notifications، share)، `apply.mjs` (prepare / android)، `res/` (صداهای `raw/dani_alarm.ogg` و `dani_ping.ogg`، آیکون‌ها). ساخت: `.github/workflows/build-android.yml` (Actions ← Build Android app ← Run workflow).

## ۱۰) پیوست: بخش‌هایی از راهنمای قدیمی که عیناً حفظ شد
### نقش هر فایل js (توضیح کوتاه)
| فایل | محتوا |
|---|---|
| `errorlog.js` | گزارش خطای قابل‌مشاهده با دکمه‌ی کپی (تنظیمات › داده) |
| `core.js` | ابزارها و تاریخ، داده و ذخیره (`db`, `save`)، تایم‌لاین، برنامه‌ریز، تایمر، صفحه‌ها (`PG`)، خروجی‌ها، اکشن‌ها (`H`) |
| `dashboard-planner.js` | ۱۴ چیدمان داشبورد، وضعیت‌ها، چک‌لیست امروز، اولویت و جستجو، Icon Studio، خروجی `.ics` |
| `home-weekly.js` | خانه (بخش‌های قابل‌تنظیم `HSEC`)، مرور هفتگی، روز بد، صحت داده |
| `sound-notify-backup.js` | صداها، اعلان با سرویس‌ورکر، زنگ‌ها، اشتراک پشتیبان، بررسی فایل واردشده |
| `themes-engine.js` | موتور تم + تم‌های Itachi + بسته‌های تم |
| `theme-eren.js` | تم Eren Yeager |
| `theme-aot.js` | تم‌های Attack on Titan: Eren (aoe1..3)، Erwin، Levi، Mikasa؛ فقط اضافه می‌کند (بعد از `quotes-data.js`) |
| `quotes-data.js` | داده‌ی جمله‌ها (حجیم؛ بیشتر داده است) |
| `notifier.js` | لایه‌ی یکپارچه‌ی اعلان و زنگ: `Notifier` (زمان‌بندی تایمر/یادآورها در اندروید با Capacitor، اعلان قوی‌تر وب، wake lock، کارت «اعلان و زنگ» در تنظیمات ← زمان). بعد از `home-desk.js` بارگذاری می‌شود |
| `native-save.js` | ذخیره‌ی فایل در اپ اندروید (اشتراک‌گذاری)؛ سراسری: `daniSaveFile(name, blob)` |
| `modules-habits-reminders-quotes.js` | عادت‌ها، یادآورها (اعلان داخل برنامه و سیستمی)، جمله‌ها |
| **`academy.js`** | **آکادمی: زیرساخت، منابع، فلش‌کارت SM-2، لاگ آزمون تمرینی (`PG.acd`)** |
| `modules-deadlines.js` | تنظیم ماژول‌ها، ددلاین‌ها |
| `theme-studio-export.js` | Theme Studio، خروجی Word (.docx)، یادآور ددلاین |
| `extensions.js` | سیستم افزونه‌ها (فایل، لینک یا متن) |
| `home-desk.js` | چیدمان «Desk» (۳ ستونه) |
| `i18n.js` | ترجمه‌ی فارسی ← انگلیسی در زمان اجرا |
| `i18n-extra.js` | فرهنگ‌لغت تکمیلی انگلیسی (`"فارسی":"English"`)؛ ترجمه‌ی جدید را فقط اینجا اضافه کن |
| `i18n-late.js` | ترجمه‌ی منوی دسترسی سریع و برچسب‌های درس‌ها + پنهان‌کردن خط فارسی جمله‌ها در حالت انگلیسی |
| `boot.js` | راه‌اندازی: `?go=` ، `extLoadAll()` ، اولین `render()` |
| **`courses.js`** | **ماژول دروس آکادمی (بزرگ‌ترین فایل؛ `PG.acd` را بازنویسی می‌کند)** |
| `quickaccess.js` | دسترسی سریع |

آکادمی از سه جا ساخته می‌شود: `academy.js` (فلش‌کارت و منابع) + `courses.js` (دروس) + افزونه‌ی `acadlessons` (محتوای درس‌ها، گرامر فصل ۳) که داخل `js/data/baked.js` به‌صورت رشته‌ی کد نگهداری می‌شود. آیکون‌ها: ماه کامل + نوشته‌ی Dani.

### الف) چه چیزهایی نسبت به فایل تک‌فایل v3 عوض شد (همه‌ی دستکاری‌ها) چه چیزهایی نسبت به فایل تک‌فایل v3 عوض شد (همه‌ی دستکاری‌ها)
- عکس‌ها و صدا از متن base64 به فایل تبدیل شدند (`img/`, `audio/`)؛ مسیرها جای متن را گرفتند.
- `js/seed.js`: به‌جای خواندن بلوک‌های JSON داخل HTML، از `window.DANI_BAKED_SRC` می‌خواند.
- بررسی‌کننده‌های تصویر تم (۳ جا) و دو شرط `startsWith('data:image/')` حالا مسیر `img/…` را هم می‌پذیرند.
- آیکون اعلان از `icon-192.png` به `icons/icon-192.png` رفت.
- ترتیب و توابع: بند ۳-۲ بالا.
- بقیه‌ی کد عیناً همان v3 است، فقط بین فایل‌ها بر اساس بخش‌بندی خودِ کد (کامنت‌های `/* ===== … ===== */`) تقسیم شده.
- تست: ۵۲۷ نام سراسری، لیست تم‌ها، حافظه‌ی مرورگر و ۴۰ اسکرین‌شات (همه‌ی تم‌ها و صفحه‌ها) با فایل اصلی مقایسه شد؛ تنها تفاوت، نوار جمله‌های متحرک بود.

### ب) کار روزمره (اجرای محلی، نسخه‌ی تک‌فایل، عکس، بخش جدید) کار روزمره
- **اجرای محلی:** `run-local.bat` (ویندوز) یا `run-local.command` / `run-local.sh` (مک و لینوکس)؛ نیاز به Python دارد. باز کردن مستقیم `index.html` با دوبار کلیک کار نمی‌کند (سرور لازم است).
- **انتشار:** `README.md`.
- **نسخه‌ی تک‌فایل برای ارسال/پشتیبان:** `python3 tools/make-single-file.py` ← `dist/DANI_Planner_single.html`.
- **افزودن عکس به بخش‌ها:** فایل را در `img/` بگذار و مسیرش را در همان بخش بنویس (یا از چت بخواه). آیکون جدید: SVG یا PNG در `icons/` یا `img/`.
- **افزودن بخش جدید:** یک `js/نام.js` بساز، `"use strict";` را بالایش بگذار، در `index.html` قبل از `boot.js` اضافه کن (صفحه‌ی جدید با `PG.نام=function…` ثبت می‌شود؛ نمونه: `academy.js`)، بعد `update-sw.py`.

### ج) نقشه‌ی راه (بر اساس تصمیم‌های صاحب پروژه) نقشه‌ی راه (بر اساس تصمیم‌های صاحب پروژه)
1. ✔️ جداکردن فایل‌ها، PWA (manifest، سرویس‌ورکر)، آیکون Dani.
2. ✔️ (کد نوشته و با شبیه‌ساز تست شد؛ ساخت APK هنوز روی GitHub امتحان نشده) اعلان و زنگ واقعی روی گوشی: لایه‌ی یکپارچه‌ی `Notifier`؛ اعلان پایان تایمر در لحظه‌ی شروع زمان‌بندی شود؛ خروجی `.ics` (از قبل در برنامه هست) برای زنگ تقویم گوشی؛ برای زنگ دقیق در اندازه‌ی اپ، پوسته‌ی Capacitor برای اندروید با `LocalNotifications` و مجوز آلارم دقیق (`SCHEDULE_EXACT_ALARM`) و صدای سفارشی. (iOS رایگان فقط تا حد PWA و تقویم.)
3. پشتیبان خودکار و یادآور هفتگی بکاپ؛ انتقال ذخیره به IndexedDB.
4. تایمر پومودورو، جستجوی سراسری، گزارش هفتگی/ماهانه.
5. **حالت انگلیسی کامل:** با انتخاب English همه‌ی متن‌ها، آیتم‌ها و زیرمنوها و صفحه‌های داخلی انگلیسی شوند و هیچ متن فارسی نماند (کار بعدی، بعد از اعلان و زنگ).
6. دکمه‌ی «انتشار» داخل برنامه (ارسال فایل‌های تغییرکرده به GitHub با توکن محدود، رایگان).
7. افزونه‌ی `acadlessons` به فایل واقعی در `js/` تبدیل شود و با نسخه‌اش به‌روز شود (الان فقط بار اول نصب می‌شود).
8. ✔️ ذخیره‌ی فایل (دانلود/پشتیبان) در اپ اندروید با `native-save.js`؛ نیاز به ساخت دوباره‌ی APK و امتحان روی گوشی.


## افزونه‌ی بومی DaniNative (اندروید)
- کد جاوا: `android-shell/native/` (کپی خودکار توسط `apply.mjs`). متدها: `saveFromCache`، `prune`، `openUri`، `shareUri`، `htmlToPdf`، `calendarAdd`، `pickAudio`، `playUri`، `stopPlay`، `soundChannel`.
- سمت وب: `js/native-save.js` (ذخیره) و `js/native-extras.js` (پشتیبان خودکار، PDF، تقویم، آهنگ از گوشی). هر تغییر در `android-shell/` = ساخت دوباره‌ی APK.
- تنظیم‌های تازه در `db.set`: `abk` (پشتیبان خودکار)، `abkd` (هر چند روز)، `calAuto`، `soundUri` ({uri,name,sys}).

### js/quicklog.js
کارت «ثبت ۵ ثانیه‌ای» (`window.daniQuickLog`)؛ در home2 با کلید `ql`. بارگذاری قبل از home2.js. داده‌ی جدید ندارد.

### js/dock.js
نوار ابزار سریع پایین صفحه (`#dkbar` + برگه‌ی `#dksh`)، `db.set.dk={on,list}`. بعد از home2.js بارگذاری شود. آیتم جدید = یک ورودی در `ITEMS`.

### js/setsearch.js
جستجوی تنظیمات (`#sqbox`)؛ آخرین فایل بعد از dock.js. تب‌ها را برای ساخت شاخص رندر می‌کند.

### js/setnav.js
تنظیمات = فهرست ← صفحه‌ی جدا ← برگشت (`window.daniSetSub`: '' فهرست، کلید صفحه؛ undefined = ورود مستقیم و از `stt` به بخش نگاشت می‌شود. `PG.set` در حالت فهرست خالی برمی‌گرداند). دسته‌بندی با تابع `cls(tab,node)` روی فرزندان `#pg` بعد از هر رندر؛ فقط کلاس `snv-x` (پنهان) می‌گذارد، چیزی حذف نمی‌شود. کارت تازه‌ی تنظیمات را در `cls` به یک بخش وصل کن. `H.go` را برای `data-p=set` می‌پیچد. آخرین فایل قبل از boot.js.

### js/pjnav.js
صفحه‌ی پروژه‌ها: محتوای `#dlmv` را بعد از رندر در `details#pjs-{list,add,fc,free,alerts,cats,set}` می‌چیند (تابع `kind(node,prev)`)، ردیف پرش `#pjjump`، و باز/بسته بودن + اسکرول را بین رندرها نگه می‌دارد. کارت تازه در موعدها = یک شرط در `kind()`. بعد از dlmove.js و setnav.js بارگذاری شود.

### js/emptycta.js
دکمه‌ی «قدم اول» کنار پیام‌های خالی خانه/میزکار (RULES = regex ← دکمه‌ها). بعد از setsearch.js بارگذاری شود.

### js/insight.js + js/quicklog.js + home2.js (به‌روزرسانی)
- `insight.js`: کارت «الگوی تو» (`daniInsightCard`, کلید `in`). `quicklog.js`: کارت‌های `ql` (ثبت ۵ ثانیه‌ای) و `tk` (یک کار برای امروز) + دکمه‌ی برگردان.
- `home2.js`: دکمه‌ی «شخصی‌سازی خانه» پایین صفحه (`custBtn`)؛ حالت کلاسیک: `db.set.h2.cx` (ابزارهای اضافه) و `db.set.h2.cl={o,x}` (ترتیب/پنهان‌کردن کارت‌های هر تم، `applyCL()` بعد از render).

### js/soundcenter.js
صدای جدا برای هر دسته‌ی اعلان (alarm/rem/habit/gen). `db.set.snd2`, `db.set.sndCh`, `window.daniChFor`. دسته‌ی alarm همان `db.set.soundUri` (native-extras) است. متد native جدید: `pickRingtone` در DaniNativePlugin.java (نیازمند APK جدید).
قانون تاریخ: هیچ‌جا `<input type="date">` نگذار؛ از متن + `fmtD`/`readD` استفاده کن تا تقویم انتخابی تنظیمات رعایت شود.

### js/qa-more.js · js/capsule.js · js/onboard.js
- `qa-more.js`: ورودی‌های جستجوی سراسری (آرایه‌ی X) + `daniQADyn`. قابلیت جدید = یک خط در X.
- `capsule.js`: مدیریت کپسول (`db.days[d].tomorrow`).
- `onboard.js`: راهنمای شروع؛ گام جدید = یک شیء در آرایه‌ی S (k, t, why, done(), body()) + هندلرهای `ob_*`. بعد از qa-more.js بارگذاری شود.

### js/dani-t.js · js/onboard.js (v2)
- `dani-t.js`: `daniT(fa,en)` و `daniH(icon,fa,en)` (قانون ۶-الف).
- `onboard.js` v2: راه‌اندازی (اول زبان)، «پروژه‌ی جدید» (فعالیت+موعد+برنامه‌ی هفته+یادآور)، «مرکز راهنما» (۱۴ قابلیت با تیک از داده). گام/قابلیت جدید = یک ورودی در `ST` یا `FEATS`.

### js/livesync.js (+ فایل‌های بومی ویجت)
- هر متن جدید با `T(fa,en)`. قابلیت‌های بومی با `DN().liveStart/widgetSet/syncPick` تشخیص داده می‌شوند؛ اگر نبود، چیزی خراب نمی‌شود.
- `save` پوشانده شده تا اعلان/ویجت به‌روز و همگام‌سازی خودکار (۲۰ ثانیه تأخیر) زمان‌بندی شود. ادغام نباید `db.set` را لمس کند (تنظیمات هر دستگاه جداست).
- کانال اعلان زنده: `dani-live-v1` (بی‌صدا). شناسه‌ی اعلان ۷۷۱۰.

- ویجت سه اندازه دارد؛ دکمه‌های بدون‌بازشدن از صف `dani_widget.q` (فرمت `hab:<id>:1|0` و `log:<دقیقه>`) با `widgetPop` اعمال می‌شوند. فرمت جدید را بدون به‌روزکردن `DaniWidgetAction` و `widgetPop` تغییر نده.

### js/helpfab.js
- دکمه‌ی راهنما (`#hfab`) با `data-nobi`. متن‌ها با `T(fa,en)`. راهنما را از `daniOnboard.hub` باز می‌کند.

### js/compact.js
- منوی ادغام‌شده فقط نمایش است؛ هیچ صفحه/داده‌ای حذف نشده. صفحه‌ی `cm` گذراست: `page` را به آخرین تب تغییر می‌دهد. کارت‌های جدید در تنظیمات اگر `h3` مستقیم داشته باشند خودکار جمع‌شونده می‌شوند.

### همگام‌سازی (به‌روز)
- جایگزینیِ کامل فقط وقتی انجام می‌شود که این دستگاه از آخرین همگام‌سازی تغییری نداشته (`dani_sync_dirty` خالی). هر ذخیره‌ی عادی آن را روشن می‌کند؛ ذخیره‌های داخلِ همگام‌سازی با `busy` استثنا هستند.

### js/bin.js · js/growth.js
- سطل بازیافت فقط شناسه‌دار بودن را می‌خواهد؛ مسیرهای ردیابی‌شده در `MP`/`now()` هستند. بخش جدیدی که حذف می‌کند و می‌خواهی در سطل باشد را همان‌جا اضافه کن.
- برنامه‌ی فردا فقط می‌خواند و فقط به `db.plans[فردا]` می‌نویسد.

### js/safety.js
- `window.daniPlanFilter(out,now)` را notifier.js صدا می‌زند. هر اعلانِ ضروری (کانال alarm یا key با timer/pomo شروع شود) تعویق نمی‌خورد.

### js/phase2.js
- هیچ فرمِ موجودی تغییر نکرده؛ همه با پوشاندن PX/PG یا DOM بعد از render. اهداف ایندکسی‌اند (بدون id) پس زیرمرحله‌ها با ایندکس هدف کار می‌کنند.

### js/fx.js
- هر نسخه‌ی مهم: `VER` و آرایه‌ی `WN` (دوزبانه) را به‌روز کن تا «چه چیزی تازه است» یک‌بار نمایش داده شود.

## js/lock.js  (جدید، مرحله ۶)
- قفل PIN (۴/۶ رقم): هش PBKDF2 در `localStorage.dani_lock` (فقط همین دستگاه، نه پشتیبان/همگام‌سازی)، `dani_lock_f` (تلاش اشتباه)، کد بازیابی، «پاک‌کردن همه‌ی داده» به‌عنوان آخرین راه. `index.html` در `<head>` با یک اسکریپت کوچک تا بارگذاری `lock.js` محتوا را پنهان می‌کند (`html[data-lk]`)؛ اگر `lock.js` تا ۱۲ ثانیه بالا نیامد پنهان‌سازی برداشته می‌شود (جلوگیری از قفل‌ماندن).
- رمزگذاری فایل همگام‌سازی: `window.daniCrypt {on,isEnv,enc,dec,ask,setPw,clear}` (AES-GCM + PBKDF2 ۲۰۰هزار دور؛ رمز در `dani_sync_pw`). `livesync.js` در `doSync` و ادغام دستی از آن استفاده می‌کند (`decTxt/encTxt`). پاکت فایل: `{"dani_enc":1,...}`.
- عمل‌ها: `lk_set lk_chg lk_off lk_now lk_pw lk_pwoff lk_mke`. کارت در تنظیمات ← داده‌ها.

## js/share-csv.js  (جدید، مرحله ۶)
- کارت اشتراک پیشرفت: تب `shr` در نتیجه‌گیری (`RT`)؛ بوم ۱۰۸۰×۱۳۵۰؛ `db.set.sc {p,names,habits,dark,who}`؛ `H.sc_save` با `daniSaveFile`/Web Share/دانلود.
- ورود CSV: کارت در تنظیمات ← داده‌ها؛ `daniCsvImport.parseCSV/analyze`؛ ثبت‌ها با `src:'csv'`؛ قبل از نوشتن `snap()`.

## js/notifx.js  (جدید، بقیه‌ی مرحله ۵)
- اعلان گروهی (`db.set.ng`، هوک `window.daniNoteExtra` در `toNote` از `notifier.js`) و تاریخچه‌ی اعلان‌ها (`dani_ns` برنامه‌ی آینده، `dani_nh` تاریخچه؛ از طریق پوشاندن `daniPlanFilter`، بعد از `safety.js`). کارت در تنظیمات ← زمان.
- `notifier.js`: نوع اعلان `dani-hab` با دکمه‌ی `hdone` برای یادآورِ متصل به عادت (`tickHabit`).

> ترتیب تازه‌ی انتهای `index.html`: … `safety.js` ← `notifx.js` ← `phase2.js` ← `lock.js` ← `share-csv.js` ← `fx.js` ← `qa-more.js` ← `onboard.js` ← `i18n-late.js`.

## js/smart.js  (جدید، v38)
- افزودن سریع با جمله (`H.qn_add`, `daniQuickParse`؛ کارت بالای تب «برنامه»؛ فقط `db.plans[روز]` می‌نویسد)، ساعت‌های طلایی (تب `gld` در نتیجه‌گیری)، مناسبت‌ها و تعطیلات (`daniOccasions`؛ شمسی ثابت دقیق، قمری با Intl islamic-civil ±۱ روز؛ `db.set.oc`)، آینه‌ی IndexedDB (`dani_mirror`، پیشنهاد بازگردانی اگر داده‌ی اصلی خالی بود).
- `share-csv.js`: گزینه‌ی «یک سال» در کارت اشتراک (جمع‌بندی سال).

## js/daily.js و js/tomorrow.js  (جدید، v39 = «مرحله‌ی الف: چرخه‌ی روز»)
- `daily.js`: منوی ساده (`db.set.nv.mode` = `simple` پیش‌فرض | `classic` = منوی قبلی بدون تغییر): امروز، فردا، موعد و عادت، نتیجه‌گیری، بیشتر؛ صفحه‌ی `PG.day` (راه‌اندازی یک‌بار، برنامه‌ی امروز با پیشرفت، «برگرد به برنامه»، ثبت یکپارچه [کرنومتر/شمارش‌معکوس/پومودورو/ثبت سریع + تبدیل کرنومتر به پومودورو]، تایم‌لاین با بازه‌های ثبت‌نشده‌ی قابل‌ضربه، نتیجه)، تب `eod` («نتیجه‌ی امروز») در نتیجه‌گیری، `PG.mx` («بیشتر/راه‌اندازی»: خانه، میزکار، تنظیمات و همه‌ی بخش‌ها). شخصی‌سازی صفحه‌ی امروز: `db.set.dy {hide,order,gaps,setup}`.
- `tomorrow.js`: `PG.tmr` = ویرایشگر برنامه‌ی فردا/امروز (`daniPlanOpen(date)`): کادر چندخطی ← ردیف‌ها (فعالیت+زیرمجموعه+مدت+ساعت+★)، ظرفیت واقعی ۱۴ روز، پیشنهادها (`daniSuggest` از growth.js)، «توقع من» (`db.days[d].exp`)، مهم‌ترین کار (`db.days[d].goal`)، چیدن در ساعت‌ها. اعلان‌ها: تکرار شب (`db.set.tn {rep,gap}`) و «نتیجه‌ی امروز» (`tn.eod/tEod`) از `daniExtraPlan`؛ ضربه روی اعلان (`localNotificationActionPerformed` با `tap` و پیام SW) مستقیم صفحه‌ی درست را باز می‌کند (`route`).
- `H.rh_plan` (چرخه) و `window.daniPlanOpen` به همین صفحه می‌روند.

## js/datefield.js و js/pgband.js  (v41 — «مرتب‌سازی»، نه حالت جدید)
- `datefield.js`: `daniDF.html(id,iso)` / `daniDF.get(id)` — کادر تاریخ طبق `db.set.cal` (شمسی: سه لیست؛ میلادی: input date). **قانون: هر ورودی تاریخ جدید فقط با این بسازید** (هیچ `type=date` خام در حالت شمسی).
- `pgband.js`: نوار تم بالای همه‌ی صفحه‌ها جز خانه/تنظیمات (آیکون+سلام+تاریخ و ساعت+جمله‌ی شخصیت تم از `heroQuote(SKINS[skId()].qchar)` یا `tag`)؛ `db.set.bd {all,q,off:{page:1}}`؛ کارت `#bdcard` در تنظیمات←ظاهر؛ وقتی نوار هست `#qcard` (جمله‌ی امروز) پنهان می‌شود.
- «برنامه‌ی فردا» حالا تب `tmr` در میزکار است (`DT`, `PX.tmr`)؛ `daniPlanOpen` در منوی کلاسیک به آن می‌رود. منوی «ساده» (daily.js) **دیگر پیش‌فرض نیست** (`db.set.nv.mode` پیش‌فرض `classic`).
- قرار مرتب‌سازی (v42…): ۱) یک کارت «ثبت» به‌جای همه‌ی ابزارهای ثبت (کرنومتر/شمارش‌معکوس/پومودورو/تمرکز/ثبت سریع/۵ثانیه‌ای/دسترسی سریع/ریتم/بعدی‌چی) با «شیوه‌ی اندازه‌گیری» برای هر فعالیت؛ ۲) میزکار با تب‌های روشن (برنامه ← زیرتب‌ها)؛ ۳) پروژه+موعد+هدف یک بخش (موعد اختیاری، عادت/یادآور/ساعت)؛ ۴) هر کارتی که تکراری شد با کلید روشن/خاموش به همان یکی وصل شود.

## v52 — خانه‌ی قابل‌شخصی‌سازی، فعالیت‌ها، راهنما
- daily.js: `homeParts()` خانه‌ی تم را به th/qt/ls می‌شکند؛ `SECS` = th,sp,pl,tr,tl,ed,ls,qt + اختیاری wk,cp,dl,nt (پیش‌فرض مخفی؛ `db.set.dy.seen`). `DY().order/hide`. نوار بالای خانه: ⚡ (`qa_open`) و ⚙ شخصی‌سازی. **کد بعد از IIFE باید `const T=window.daniT` خودش را بگیرد** (T سراسری چیز دیگری است).
- acts2.js: `act.fav`، `daniQuickActs()`، `db.set.qan` (تعداد دکمه‌ی سریع)، `H.act_new/afav/amv`؛ در ثبت، برنامه‌ی روز و صفحه‌ی فعالیت‌ها استفاده می‌شود.
- guide2.js: `H.ob_open` را بعد از onboard.js جایگزین می‌کند؛ `db.set.gd {i,done,fin,auto}`؛ ۸ قدم با دکمه‌ی رفتن به صفحه‌ی واقعی.
- quickaccess.js: لنگر منو `a[data-p=day]`؛ قا​لب جدید در qa-more.js (p2day, p2exp, p2busy, pj, note).

## v51 — فعالیت‌ها (`db.acts`) تنها منبع است؛ ویرایش از `dash/acts` (✏️ در Track، دکمه در Projects). `focusGoal(d)` در secPlan. `PX.stats` با `hCompare()` شروع می‌شود. regex `DUP` در heroTop گسترش یافت.

## v50 — `heroTop()` لیست‌سیاه (DUP regex) به‌جای لیست‌سفید: تم جدید خودکار کامل می‌ماند. انتهای daily.js: زبانه‌های dash today/plan/tmr/cal/goals از DT برداشته و `PG.dash` آن‌ها را به day/plan2/pj هدایت می‌کند.

## v49 — `heroTop()` برای همه‌ی تم‌ها (خانه‌ی تم یا میز پیش‌فرض) با لیست سفید؛ اگر `.deskhead` نبود سلام+آیکون+تاریخ افزوده می‌شود.

## v48 — منو «خانه»؛ `PG.mx` («ابزارهای من») دیگر باز نمی‌شود (به day می‌رود). شناسه‌ی داخلیِ صفحه هنوز `day` است.

## v47 — تم‌ها در «امروز»، مرکز پشتیبان
- `heroTop()` در daily.js: برای تم‌های دارای خانه‌ی اختصاصی (`PKR.home[k]`، itu، `home==='desk'`) خروجی `deskHTML()` را می‌گیرد و فقط عنصرهای لیست‌سفید را نگه می‌دارد (hero/tick/strip/chips/gal/scrolls/polar/aot-x/uch-g2/deskhead + «یک اندیشه»). تم جدید با کلاس‌های دیگر باید به `KEEP` اضافه شود. «بعدی‌چی؟»، «موعد بعدی»، «شخصی‌سازی خانه» عمداً نیستند.
- `js/backupc.js`: کارت `#bkc` بالای تب «داده‌ها» (پشتیبان کامل، بازیابی، یادآوری، وضعیت رمز). برگه‌ی `uch` (baked.js) در زمان اجرا به «افزونه‌ها و گزارش» تغییر نام می‌دهد.

## v46 — منوی تازه و plan2.js
- `js/plan2.js`: `PG.plan2` با زبانه‌های day|exp|busy|hab|rem|dl|cal|tpl؛ `window.daniP2Go(tab,date)`؛ ساعت‌های پر در `db.set.bz.items[{id,t,s,e,days,date,dnd}]` و `window.daniBusy(date)`؛ فیلتر اعلان در بازه‌ی dnd؛ انتظار هفته/ماه `p.wk/p.mo` و `x.wk` در پروژه‌ها؛ `daniWeekLines`.
- منو همیشه: day, plan2, pj, res, (acd), set. `PRIMARY` در daily.js. `daniPlanLoad(d)` فقط وقتی تاریخ عوض شده بارگذاری می‌کند.
- کارت‌های سبک منو/خانه‌ی تازه از تنظیمات برداشته شد.

## v45 — بازگردانی و ساده‌سازی (به‌درخواست کاربر)
- `studiocard`/`pkcard` (استودیوی تم و بسته‌های تم) **برگردانده شدند** — کاربر آن‌ها را لازم دارد؛ فقط در لیست حذف v43 بودند. حالت تمرکز (`pm_foc1`، صفحه‌ی تاریک) حالا در حالت «پومودورو»ی کارت «ثبت» دیده می‌شود (فرم کامل `daniPomoCard`: کار/استراحت/دور/خودکار).
- `tdCard` در home2.js وقتی «ثبت یکپارچه» روشن است فقط کارت «بعدی؟» + `daniLogCard` را نشان می‌دهد (به‌جای ۹ زبانه: بعدی، ثبت، شروع، کار، چرخه، تمرکز، الگو، مرور، فردا). `window.daniLogOn`.
- **مهم:** پیش از حذف یا مخفی‌کردن هر چیز با کاربر لیست نهایی را تأیید کن؛ او فقط بخش‌های «بی‌استفاده» را می‌خواهد حذف شود، نه ابزارهای ساخت (تم، تمرکز).

## v44 — پروژه‌ها = موعد + هدف + عادت + یادآور (js/projects.js)
- `p.hb` (شناسه‌ی عادت‌های `zHB().items`)، `p.rm` (شناسه‌ی یادآورهای `zRM().items`)، `p.dl` موعد؛ تاریخ دستی ← یک موعد خودکار در `zDL()` (`p.dlAuto`، هشدار ۱ روز و ۱ ساعت قبل) تا در بخش موعدها و اعلان‌ها هم باشد. موعدهای مستقل و `db.goals` در بخش «بدون پروژه» فهرست می‌شوند؛ `pj_fromdl`/`pj_fromgl` پروژه می‌سازند (`g.pj` علامت تبدیل). داده‌ی قبلی تغییر نمی‌کند. عادت‌ها/یادآورها از همان ماژول‌ها ساخته می‌شوند (قالب داده‌ی خودشان)، پس در صفحه‌ی عادت‌ها/یادآوری‌ها هم دیده می‌شوند.
- بعدی: نمایش در «میزکار» (تب پروژه) و ادغام صفحه‌ی موعدها با همین صفحه (الان هر دو هستند)، تطبیق جمله‌ی برنامه‌ی فردا با نام پروژه/بخش.

## v43 — حذف‌های تأییدشده + قانون تم
- با تأیید صاحب پروژه از **نمایش** برداشته شد (کد برای بازگشت مانده): بنر «خانه‌ی جدید» (home2.js)، «راستی‌آزمایی انتقال از v4» (home-weekly.js)، `pkcard` (home-desk.js) و `studiocard` (quotes-data.js `injectSkinCard`)، `pfdet` (growth.js؛ پیشنهاد فردا در تب «برنامه‌ی فردا» هست)، `dlSel` یا «چیدمان و طرح» (dashboard-planner.js).
- **قانون تم (از صاحب پروژه):** هر تم ویژگی‌های منحصر‌به‌فرد خودش را دارد (کادر جمله، عکس شخصیت، …). هیچ قالب/حالت تازه‌ای نباید آن‌ها را حذف یا جایگزین کند؛ کسی که ظاهر ساده می‌خواهد از تم‌های پیش‌فرض استفاده می‌کند. نوار تم (pgband.js) فقط از همان جمله/شخصیت تم فعلی می‌خواند.
- صاحب پروژه از «قالب‌ها/حالت‌های» ساخته‌شده توسط ما (منوی ساده، …) راضی نیست؛ بعداً درباره‌شان تصمیم می‌گیریم. تا آن موقع چیزی درباره‌شان تغییر نکند.

## v42 — ثبت یکپارچه و گروه‌بندی (js/daily.js، js/groups.js)
- کارت «ثبت» یکپارچه = `secTrack` در daily.js (`window.daniLogCard`): کرنومتر، شمارش‌معکوس، پومودورو، ثبت سریع (daniQuickLog)، ثبت دستی (فرم اصلی `window.daniRecRaw` از dashboard-planner.js)، زیرمجموعه، یادداشت جلسه، میانبرها. شیوه‌ی هر فعالیت: `db.set.lg.ms[actId]`. کلید: `db.set.lg.on` (پیش‌فرض ۱؛ خاموش = کارت‌های جدای قدیمی). وصل‌شده به `recCard` (میزکار←امروز)، `hFocusTimer` (خانه‌ی میز)؛ `hQuickLog` و `hActionsDesk` در حالت یکپارچه خالی‌اند. توجه: `recCard` را compact.js/pomodoro.js/quick-health.js/smartnext.js هم می‌پیچند؛ لایه‌ی daily.js آخرین است و در حالت روشن آن‌ها را دور می‌زند.
- `groups.js`: کارت‌های هم‌هدف را زیر `<details class="bgrp">` جمع می‌کند — روی خروجی متنیِ `setPage` و `PX.plan` (قبل از ترجمه) + `domPass()` برای کارت‌هایی که با DOM می‌آیند. تعریف گروه‌ها: `DEF` (کلید تب: look/time/data/plan). کارت «پشتیبان کامل» تکراری یک بار نشان داده می‌شود. خاموش: `db.set.gp.off`. **هر کارت تازه‌ی تنظیمات را در یکی از گروه‌های DEF ثبت کن (id یا زیررشته‌ی عنوان).**

## js/projects.js  (جدید، v40 = «مرحله‌ی ب: پروژه‌ها»)
- داده: `db.mods.pj {items:[{id,name,dl,due,hrs,from,arch,parts:[{id,a,s:[],hrs}]}],today,v}`. بخش = یک فعالیت (`a`)، نوع‌ها = زیرمجموعه‌های همان فعالیت (`s` خالی = همه). هیچ فیلدی روی ثبت‌ها اضافه نشده؛ حساب‌کردن از `E(a,b)` با فیلتر `actId/subId`. موعد: `dl` (شناسه‌ی موعد در `zDL().items`) یا `due` دستی. `stats(p,v)` → آهنگ لازم، هدف و انجام‌شده‌ی دوره (d/w/m؛ ماه از `rngDates` با `rng.p='m'`).
- صفحه‌ی `PG.pj` (دکمه‌های `pj_*`)، ویرایشگر مودال با وضعیت `ED`، کارت کوچک `#pjmini` در «امروز» و «برنامه‌ی فردا» (`db.mods.pj.today`)، دکمه‌ی «＋ فردا» با `window.daniPlanAdd(date,actId,subId,min)` (در tomorrow.js). در منوی ساده از «بیشتر» و در کلاسیک از منوی اصلی در دسترس است. ترتیب اسکریپت: بعد از `daily.js`.

## ★ نقشه‌ی راه (جایی که کار را نگه داشتیم)
وضعیت: مرحله‌های ۱ تا ۶، بقیه‌ی مرحله‌ی ۵، v38 (smart.js) و «مرحله‌ی الف» (v39) ساخته شده. کاربر باید v23 تا v39 را به ترتیب آپلود کند. خواسته‌های صاحب پروژه (همه‌ی بخش‌ها باید **قابل‌انتخاب و اختیاری** باشند؛ چیزی حذف نشود):
- **مرحله‌ی ب: انجام شد در v40 (projects.js)؛ باقی‌مانده: تطبیق جمله‌ی ویرایشگر فردا با نام پروژه/بخش، نمایش ساعت پروژه در تایم‌لاین، بخش مشترک بین چند پروژه بدون شمارش دوباره.** (شرح اولیه:) مثال: MBA (موعد، هدف ساعت) ← ریاضی/انگلیسی/GMAT ← تمرین/مرور جزوه/فیلم. هر ثبت زمان به یک بخش وصل شود؛ نمایش روز/هفته/ماه: روزهای مانده، ساعت لازم در روز، ساعت گذاشته‌شده، سهم هر بخش و نوع کار. فعالیت‌ها و زیرمجموعه‌های فعلی به بخش‌ها نگاشت شوند (بدون ازدست‌رفتن داده)؛ یک بخش می‌تواند در دو پروژه باشد. موعدها (`modules-deadlines.js`) پایه‌ی پروژه‌اند. در ویرایشگر فردا، تطبیق جمله با «پروژه/بخش/نوع» (الان فقط فعالیت+زیرمجموعه با `matchAct`).
- **مرحله‌ی ج (نیازمند APK):** اعلان ساعتی «این ساعت چه کردی؟» با ≤۳ دکمه‌ی فعالیت + «دیگر» + «کلاس/مشغول»؛ دکمه‌ها بدون باز شدن برنامه (گیرنده‌ی بومی مثل `DaniWidgetAction`)؛ تکرار بعد از ۵ دقیقه؛ بازه‌ی ساعت/فاصله/«همان قبلی» قابل‌انتخاب؛ «بلوک مشغول» (یک‌بار | همین هفته | هفتگی | روزهای و ساعت‌های دلخواه) که اعلان را خاموش و تایم‌لاین را پر می‌کند؛ ویجت تایم‌لاین روز (نوار رنگی + کار فعلی)؛ اعلان سنجاق‌شده‌ی «الان چه می‌کنی؟». اعلان تمام‌صفحه‌ی شبیه تماس در اندروید جدید برای برنامه‌های معمولی ممنوع است؛ heads-up + صدای کوتاه.
- ادغام بیشتر ابزارهای مشابه (کرنومتر، ثبت ۵ ثانیه‌ای، پومودورو، تمرکز، بعدی‌چی؟) در کارت «ثبت»؛ در `daily.js` شروع شده، خانه‌ی جدید و dock هنوز کارت‌های جدا دارند.
- بعد از آزمایش یک‌هفته‌ای: مشکل‌های کاربر ← انتقال کامل ذخیره‌سازی به IndexedDB (آینه‌ی `dani_mirror` فعلاً هست) ← ثبت صوتی، تقویم دوطرفه، خلق‌وخو، میان‌بر آیکون، سطح و نشان‌ها، اوقات شرعی، Health Connect.
قاعده‌ها همان است: هیچ قابلیتی حذف نشود، همه‌ی متن‌ها دوزبانه، تحویل در zip با فهرست «جایگزین/اضافه/حذف» به فارسی ساده و ذکر نیاز به APK.

## v53 — guide2.js (راهنمای شروع) و helpfab.js
- `js/guide2.js` باید بعد از onboard.js بارگذاری شود (`H.ob_open/ob_hub/ob_reset` را بازنویسی می‌کند). مراحل `STEPS`: lang,cal,pj,sch,exp,log,res,fin. وضعیت: `db.set.gd`. `window.daniPageTip()` نکته‌ی هر صفحه برای پنل «؟» (نقشه‌ی `TIPS`). ساخت پروژه با فعالیت cat:learn + زیرمجموعه‌ها + بخش با wk + موعد با `zDL().items`. کد بیرون IIFE باید `const T=window.daniT` خودش را داشته باشد.
- v54: guide2 first-run flag; step exp has live calc().

## v56 — برنامه (plan2.js) و مدیر فعالیت‌ها (acts2.js)
- plan2: `TABS` = day|exp|bh|cal؛ `OLD` نقشه‌ی کلیدهای قدیمی؛ `P2.sub` = busy|hab|rem. `embed()` نوار `.cmbar` ماژول‌ها را حذف می‌کند. `legacyCards([sel])` کارت‌های IIFE-محلیِ `PX.plan` (مثل `#tpcard`, `#ocdet`) را از خروجی HTML می‌کشد. `vd` را قبل از رندر کارت‌های قدیمی (`pst/ppr/pmv/pdel`) روی تاریخ صفحه بگذار.
- tomorrow.js: `addLine` جمله‌ی تاریخ‌دار را مستقیم در `db.plans[date]` می‌گذارد؛ `data-tpr` تکرار را در `db.set.prec` می‌سازد؛ `cfgHTML` در تنظیمات←time.
- acts2: `PX.acts` کارت‌محور؛ `PG.dash` وقتی dt==='acts' بدون tabBar؛ `H.ftag_add`, `H.trn`.

## v57 — تقویم یکپارچه (plan2.js)
- `calTab` با `monthOf(base)` (شمسی/میلادی) و `marks(d)`؛ حالت‌ها `P2.cm` (ماه نمایشی) و `P2.cs` (روز انتخابی)؛ دکمه‌ها `p2_cd/p2_cm/p2_cp/p2_cr/p2_cb`. `PX.cal` قدیمی دیگر در برنامه استفاده نمی‌شود (برای میزکار قدیمی می‌ماند).

## v59 — موتور پیش‌بینی (projects.js)
- `window.daniFcast(p)` → {pace(min/day), perDay/Week/Month, left, due, bud, rem, finish, days, margin, need, total, status}. `daniFcVerdict(f)` متن؛ `daniFcLine(p)`، `daniFcForDl(dlId)`، `daniFcFinishOn(date)`. آهنگ = `p.wk` (یا جمع `x.wk` بخش‌ها؛ اگر خالی: سرعت واقعی ۱۴ روز). ورودی UI: `p.pd`(ساعت/روز) و `p.dpw`(روز/هفته) → `p.wk=pd*dpw`. هر جای تازه‌ای که پروژه/موعد نشان می‌دهد باید از همین موتور استفاده کند، نه محاسبه‌ی جدا. `pj_save` فیلد `x.wk` بخش‌ها را حفظ می‌کند.

## v60 — results2.js
- `RT` = eod|stats|rep. `PG.res` را (آخرین لایه) می‌پیچد: `body(k)` خروجی زبانه‌ی قدیمی را بدون tabBar می‌گیرد، `fold()` کارت‌های بدون‌والد-`.c` با `h3` را به `<details>` تبدیل می‌کند. `OLD` نگاشت mon/gld→stats و shr→rep. اگر زبانه‌ی تازه‌ای به RT اضافه شد، همین‌جا ثبتش کن.

## v72 — guide continue
- `window.daniGuideProgress()` ← `{i,n}` یا null؛ `#gdbar` فقط وقتی راهنما شروع‌شده/ناتمام و `gd.hint` نیست؛ `H.gd_hint_x`.

## v71 — timeline (daily.js)
- `window.__tld` = روز دیده‌شده؛ `secTl()` فلش‌ها `H.tl_nav`، `H.tl_add`؛ `tlHTML(d,{pastGaps})`؛ بازه‌ی `.eb` دارای `data-a="eedit"`؛ `window.__gapDay` در `dy_gapsave`.

## v70 — usetime.js
- `cls(actId)` ← `a.use` یا خودکار؛ `calc(from,to)`/`range('d|w|m')`؛ `slim()`/`full(k)`؛ تزریق بعد از `render` (page `day` زیر کارت Result، `plan2` بعد از `.p2st`) و در `PG.res` برای `eod`/`rep`. فرم فعالیت: `select#fuse` و `H.asave` پیچیده.

## v69 — dlcard.js + sentences.js
- `db.set.dlh={hs,th[3],col,pulse,ph,fc,dir{},phr{}}`؛ `dlDashHTML/hDl` بازتعریف؛ سطح `level(ms)`؛ هر `#dlcard` داخل deskHTML در `homeParts` حذف می‌شود (کارت خانه از بخش‌های خانه می‌آید). sentences.js: `PG.qt` تب‌های set/mine را استاب می‌کند و محتوا را از `_qt` به `details#sntg` در Settings/look می‌برد.

## v68 — calm.js
- `db.set.dq={on}`؛ `apply()` بعد از هر `render` (و MutationObserver با debounce) کلاس `.dqh` را روی هیرو/گالری/کارت‌های غیر KEEP می‌گذارد؛ CSS `body.dq .dqh{display:none}`؛ `dqall` برای «نمایش همه». افزودن به ⚡ با `QA.catalog.push` (id `x-calm`).

## v67 — checkin.js
- `db.set.chk={on:false,ev,from,to}`؛ `daniExtraPlan` کلید `chk-<روز>-<دقیقه>`؛ `route('chk-…')` در tomorrow.js ← `daniCheckin.open()` ← `H.dy_gap({dataset:{s,e}})` با `lastGap()`. وب: `setInterval` ۳۰ثانیه؛ اگر تایمر `running` باشد نمی‌فرستد.

## v66 — results2.js group()
- در `rt==='stats'`: `group(fold(stats)+fold(gld),GR)`؛ GR چهار گروه با regex روی تیتر دوزبانه؛ هر گروه ≥۲ بخش دارد؛ بخش‌ها `div.sbg` می‌شوند. settings2.js `lookTab`: label «کارت‌های داشبورد» و چک‌باکس‌ها داخل `<details>`.

## v65 — backuppw.js
- `HTMLAnchorElement.prototype.click` پیچیده می‌شود: دانلود blob با نام `*.dani-all.zip` (غیر از DANI-safety) وقتی `db.set.bkpw` روشن است → `daniCrypt.ask` → `DANIENC1`+it(4)+salt(16)+iv(12)+AES-GCM. ورودی: capture روی `change` فایل `[data-crs-file=all]` به‌طور همگام متوقف می‌شود، اگر سرآیند قفل بود رمز می‌پرسد و فایل رمزگشایی‌شده را با رویداد change دوباره می‌فرستد (`_dn`).

## v64 — remain.js
- `db.set.rmn={on,t[],fired}`؛ `daniExtraPlan` کلید `rmn-<روز>-<ساعت>` (فقط امروز، فقط اگر `homeTarget().tgt>0` و `done<tgt`)؛ وب: `setInterval` ۳۰ثانیه با `sysNotify`. کارت `#rmc` بعد از `#qrc`.

## v63 — rating.js
- `save` پیچیده می‌شود؛ ثبت‌های تازه (≤۲ تا، غیر csv/import/smp) → `#qrs` (پنل ثابت پایین، ۱۴ ثانیه). `e.rt={en,fe,su,ac}`؛ تنظیم `db.set.qr={on,f[]}`. `PG.res` در `stats` کارت میانگین اضافه می‌کند؛ `render` در Settings/time کارت `#qrc` را بعد از `#ntc` می‌گذارد.

## v82 — notifroute.js
- `daniNotifRoute(k,n)`؛ کلید `<id>|<تاریخ>|<گام>` یادآوری (id با `dl_` = موعد، `link.type` = habit/act/res)؛ آیتم با `[data-m="rem:edit:<id>"]` / `[data-m^="hab:set:<id>:"]` پیدا و `flash()` می‌شود (۱۰ تلاش × ۲۵۰ms برای رندر دیرهنگام). برای افزودن نوع اعلان تازه: یک شاخه در `R()`.

## v81 — pace.js
- `daniPace(p)`: base=ریتم برنامه (`wk`) یا خط مستقیم تا موعد؛ gap=برنامه‌ی‌تا‌دیروز−انجام‌شده؛ target=`need` (باقی/روز مانده) یا base؛ `Fnow` از ریتم واقعی ۱۴ روز؛ `PF` پایان طبق برنامه؛ ledger ۷ روز؛ `w7` از `daniUseTime.calc`. `daniPaceLine` در انتهای `fcVerdict` (projects.js) افزوده می‌شود و کارت `.pcx` بعد از `render` زیر `.fcb` تزریق می‌شود.

## v80 — ثبت سریع با انتخاب
- `logSlot` به‌طور پیش‌فرض مودال انتخاب (`ckc_pick/ckc_other/ckc_quick`) نشان می‌دهد؛ فقط اگر `db.set.chk.quick` باشد حدس می‌زند (`est:1`). `slotOf/put/cands` در chkact.js.

## v79 — تست و ثبت سریع قابل‌اعتماد
- `tests/run.mjs` (Playwright؛ سرور ایستا؛ نسخه‌ی `VER` را از fx.js می‌خواند) — قبل از هر تحویل اجرا شود؛ تست XSS با تزریق در نام فعالیت/یادداشت/پروژه و رندر همه‌ی `PG`. CI: `.github/workflows/tests.yml`. ثبت‌های `src:'chk'` فیلد `est` دارند (1=تأییدنشده)؛ `daniChkAct.names/pick`. `extensions.js` پیش از `extInstall` برای کد اجرایی `confirm` می‌گیرد.

## v78 — chkact.js
- اعلان `chk-<تاریخ>-<دقیقه>` با `actionTypeId:'dani-chk'` (از `daniNoteExtra`)؛ اکشن‌ها `cu/cr/cw` → `daniChkAct.logSlot` آخرین فعالیتِ کلاس u / n,s / w را برای بازه‌ی [پایان آخرین ثبت یا ev دقیقه قبل، دقیقه‌ی اعلان] ثبت می‌کند (`src:'chk'`). `registerActionTypes` همه‌ی نوع‌ها را یک‌جا جایگزین می‌کند، پس نوع تازه فقط در notifier.js اضافه می‌شود.

## v77 — طرح solid
- `ICX_SOLID` در themes-engine.js (هر کلید `ICONS` را پوشش می‌دهد؛ `day=home`، `plan2=plan`) داخل `<g fill=currentColor stroke=none>`. `fam:'std'` فقط جایگزین آیکون‌های دست‌نقاشی‌شده‌ی تم‌ها با `ICONS` می‌شود (برای day/plan2/pj تفاوتی ندارد چون تم‌ها آن‌ها را override نمی‌کنند).

## v76 — iconstyle.js
- `db.set.icx={fam:''|'std'|'emoji',frame,col:''|'ac'|'rb',soft}`. `icon(k)` (themes-engine.js): ایموجی از `ICX_EMO`، `std` = فقط `ICONS` (نادیده‌گرفتن `PK_IC/ITU_IC`)، `rb` = رنگ از `ICX_COL` با `--icc`. قاب/رنگ/نرمی فقط با CSS و صفت‌های `html[data-icf|iccol|icsoft]` (در `apply()`). نوارهای اختصاصی تم (itu-strip، iv-chips، ern) قاب جدا نمی‌گیرند. پیش‌نمایش شش آیکون منو.

## v75 — دفترچه‌ی خطا (courses.js)
- `CR.ev` نمای جاری (all/lesson/topic/self). گروه‌بندی با `q.lessonIds[0]`/`q.topicIds[0]`؛ منبع = عنوان درس‌ها. خودآزمایی فقط متن سؤال را نشان می‌دهد؛ `crs_esres` شمارنده‌های `selfN/selfK` و `correctStreak` را به‌روز می‌کند. رشته‌های تازه با `TT()` (روی `daniT`).

## v74 — calio.js
- `icsBuild` (dashboard-planner.js) در calio.js پوشانده می‌شود تا VEVENT بلوک‌های `db.set.bz.items` (هفتگی=RRULE BYDAY، یک‌روزه) را اضافه کند. ورود: `H.cio_pick` (input file) → `parse()` → مودال → `H.cio_ok`؛ بلوک‌ها `uid` دارند برای جلوگیری از تکرار. دکمه بعد از `render` داخل کارتی که h3 آن «بلوک‌های مشغول» است تزریق می‌شود.

## v73 — iconswap.js
- `db.set.icmap={کلید:نویسه}`؛ `icon(k)` در themes-engine.js آن را (با مستعار day→home, plan2→plan, pj→dl, acd→acts) بر SVG مقدم می‌دارد. `iconStudio` در iconswap.js یک `<details>` اضافه می‌کند؛ `H.ics_pick/ics_set/ics_reset`. تم‌هایی با نوار آیکون اختصاصی (اوچیها) آیکون خود را نگه می‌دارند.

## v62 — کارت موعد خانه
- projects.js: `_dlOld` = `dlDashHTML` قدیمی؛ `dlDashHTML/hDl` به `dlHome()` بازتعریف شدند؛ `HSEC.dlc.r=hDl`. طرح‌ها در `DL_STY` (big/ring/bar/mini + hero/stack/line/pill)؛ `H.dl_cyc` طرح بعدی. عادت: `h.act`+`h.min` تیک خودکار؛ یادآور `repeat:'yearly'`؛ تقویم: `H.p2_qa`.

## v61 — settings2.js
- بعد از هر `render` اگر `page==='set'`: `stt==='time'` ← `timeTab()` کارت‌های اعلان را (با regex روی h3 دوزبانه) در `#ntc` جمع می‌کند؛ `stt==='look'` ← `lookTab()`. کارت تازه‌ی اعلان اضافه کردی: regex را در `timeTab` ثبت کن.


> v83: `boot.js` باید **آخرین** `<script>` در index.html بماند (اولین render و `window.__daniBooted`/رویداد `dani-booted`). هر کدی که به شروع سرد وابسته است (مثل `route` اعلان) تا `__daniBooted` صبر کند.

> v84: تنظیمات موعد فقط در `js/dlcard.js` (`group()`+`extra()`، hub `#dlhub` در صفحه‌ی موعدها) است؛ تنظیمات تازه‌ی موعد را همان‌جا اضافه کن، نه جای دیگر. ذخیره: `db.set.dlh` (+`x.hs` هر موعد). هشدار هوشمند: `js/dlnag.js`.

> v85: اسکریپتی که هنگام بارگذاری `render()` بزند اشکالی ندارد (صفحه‌ی `#bootv` پوشانده)، ولی `boot.js` باید آخرین اسکریپت بماند. اعلان در شروع سرد: بخش بومی `getLaunchNotif`.

> v86: ویجت = `widgetSync()` در livesync.js → `widgetSet({l1,l2,l3,hb,dn,du,dt,dc,qt,qp})` → `DaniWidget.build`. کلید جدید ویجت را هر سه جا (JS، افزونه، build) و layoutها اضافه کن.

> v87: ماه برنامه (آرم اعلان، صفحه‌ی آماده‌سازی) با یک SVG یکسان ساخته شده؛ برای تغییرش هر دو (`index.html#bootv` و PNGهای `android-shell/res`) را هم‌سبک نگه دار.

> v88: مرحله‌های موعد در `x.sub`؛ هر جا موعد را کپی/ادغام می‌کنی (تبدیل به پروژه، پشتیبان) این کلید را هم نگه دار.

> v89: کار پشتیبان تازه را فقط در `#bkc` (js/backupc.js `merge()`) اضافه کن؛ کارت پشتیبان جدا در تب داده‌ها نساز.

> v90: ادغام‌های کوچک بعد از رسم در `js/tidy.js`؛ کارت زبان+تقویم `#langcard`.

> v91: ترتیب بوت: `boot0.js` (extLoadAll) باید قبل از `courses.js` باشد؛ `boot.js` (render و آماده‌شدن) آخرین اسکریپت. این دو را جابه‌جا نکن.

> v119: اعلان نسخه‌ی تازه = daniUpdBanner در boot.js (نوار ماندگار + دکمه‌ی دریافت و بارگذاری). در APK (localhost بدون پورت) از آدرس کامل github.io می‌گیرد. اگر اینترنت کاربر github.io را فیلتر کند، OTA کار نمی‌کند → APK تازه.
> v118: update.html = بازنشانی کش/SW بدون دست زدن به داده (آدرس: …/DANI_PLANNER/update.html)؛ H.fx_upd همان کار را از دکمه‌ی راهنما می‌کند. SW برای script/style با content-type html کش/استفاده نمی‌کند. update-sw.py: windows-shell و update.html بیرون از PRECACHE.
> v117: موعد فقط در #dlmv صفحه‌ی پروژه‌ها (بخش «بدون پروژه» + فهرست + هشدارها + دسته‌ها + تنظیمات #dlhub). کارت #dlsxg در تنظیمات حذف شد.
> v116: «ساعت آخرین پشتیبان» فقط از window.daniLastBackup() (backupc.js) خوانده شود؛ هر نوع پشتیبان تازه یکی از ۴ کلید را بروز می‌کند. WN در fx.js: ۴ مورد بالا + بقیه زیر details.
> v115: دروازه‌ی نسخه = اسکریپت inline در head index.html (window.daniGate.s: 0 در انتظار،1 آماده،2 در حال reload). صفحه‌ی انتظار (`#bootv`) فقط وقتی کامل می‌شود که daniBootDone + daniGate.s==1 + ۱٫۸ث گذشته باشد. در localhost بدون پورت (APK) و 127.0.0.1 (ویندوز) غیرفعال. تست: tests/gate.mjs. توجه: هر انتشار باید ?v یکی از فایل‌ها را بالا ببرد وگرنه دروازه تغییر را نمی‌بیند.
> v114: نسخه‌ی ویندوز = windows-shell/ (Electron, main.js سرو محلی 127.0.0.1:47831 تا origin/داده ثابت بماند) + workflow build-windows.yml (windows-latest، electron-builder portable+nsis، Release windows-latest). بدون تست. فایل‌های وب در workflow به windows-shell/app کپی می‌شوند؛ اگر پوشه‌ی جدیدی به ریشه اضافه شد، به لیست `for it in …` اضافه کن.
> v113: آیکون اعلان = فانوس D (کاربر مرد/ماه را نپسندید؛ مینیمال + نمادین خواست). منبع SVG در اسکرچ‌پد؛ ic_stat 24-96px، dani_large 96-256px.
> v112: سفیدی ۵ثانیه‌ای شروع = otaHandle در sw.js برای فایل متنیِ هنوز-کش‌نشده تا ۸ثانیه منتظر GitHub می‌ماند؛ حالا ۲٫۵ث + otaDown ۱۰ دقیقه. capacitor.config.json: backgroundColor. حدس است؛ روی گوشی تأیید نشده.
> v111: مرد در آیکون‌های اعلان بزرگ‌تر شد (مقیاس ۱٫۶ در ساختار build7).
> v110: workflow اثر انگشت امضا (apksigner) را در لاگ/Release می‌نویسد؛ کاربر گزارش «تداخل با بسته‌ی قبلی» داد با اینکه کلید ثابت است — SHA-256 ساخت‌ها را مقایسه کن (باید یکی باشد؛ keystore md5 7ed41340…).
> v109: صفحه‌ی انتظار `#bootv` در index.html = فانوس‌های رو به بالا (آبی نیمه‌شب) + ماه + نوار پیشرفت + ستاره‌های نرم گرد (ستاره‌ی چهارپر را کاربر نپسندید)؛ `window.daniBootDone` از boot.js صدا زده می‌شود؛ اسکریپت ایمنی ۹ ثانیه را نگه دار. آیکون برنامه عمداً همان قبلی ماند (کاربر طرح ماه سفید/آبی/بنفش جدید را نپسندید).
> v108: آیکون‌های اعلان (`ic_stat_dani`, `dani_large` در res/drawable-*) = مرد روی قله زیر ماه (استخراج‌شده از تصویر کاربر). آیکون لانچر و splash هنوز عوض نشده‌اند. کد بدون تغییر.
> v107: پیام `dani-update` فقط برای html و با `rv` (شماره‌ی fx.js?v در index سایت). boot.js مقایسه با نسخه‌ی در حال اجرا و شمارنده‌ی localStorage `dani_ota_told`؛ ۳ تکرار → `dani-reset-html` به SW. توجه: sw.js اجراشونده همان داخل APK است (OTA فقط کش فایل‌ها را عوض می‌کند، نه خود SW).
> v106: مرجع موعدها = صفحه‌ی pj (`#dlmv` از `js/dlmove.js` که `PG.dl()` را جاسازی می‌کند). تب cal در plan2 دیگر `PG.dl` را جاسازی نمی‌کند؛ `H.p2_pj` به pj می‌رود.
> v105: `js/datamerge.js` — تب `uch` پنهان؛ محتوای `center()` (baked.js) در `#uchx` تب data. `results2.js` `analysis()` برای تب rep. دو نوع پشتیبان کامل متفاوت‌اند: `crs_allexp` (مرکز پشتیبان) و `ufull` (قالب dani-fullbackup).
> v104: `js/homemerge.js` (باید بعد از calm.js و sentences.js باشد) — `#menux` و `#homex` در تب look؛ `bd_q` داخل `#sntg`؛ `#cmcard` برداشته می‌شود.
> v103: `js/lookmerge.js` — تب look: `#thmx` شامل `#thmio` (import/export از skincard)، `#studiocard`، و `details[data-tk=pk]>#pkcard`. idempotent.
> v102: `js/notifcentre.js` — بعد از هر رندر تب time، کارت‌های `ntcard/qhcard/qrc/rmc/chc` را داخل بخش‌های `#ntc` (data-nk=p/s/t/x/g) می‌برد؛ idempotent؛ دکمه‌ی `nt_perm` اگر `notif` هست حذف می‌شود.
> v101: همگام‌سازی (`#lscard`) در تب data و داخل `#bkc` (backupc.merge)؛ `#ntvcard` (ویجت/تایمر زنده/پین) در تب time. کارت تکراریِ «نمایش جمله‌ها در صفحه‌ی اصلی» در sentences.js part('mine') حذف می‌شود (نسخه‌ی part('set') می‌ماند). همپوشانی‌های دیگر: فقط لیست شده، منتظر تأیید کاربر.
> v100: APK پیش‌فرض bundled؛ sw.js حالت OTA دارد (OTA = hostname localhost بدون port). index.html/بدون-v با مقایسه‌ی متن، js/css نسخه‌دار immutable. هر فایل متنی تازه باید ?v= بخورد وگرنه فقط با مقایسه‌ی متن در index/بدون-v به‌روز می‌شود. live برای کسی که فیلتر ندارد هنوز هست. تست: tests/sw-ota.mjs.
> v99: پنل پین = اعلان اختصاصی RemoteViews (layout dani_pin.xml، ۶ اسلات)؛ فعالیت‌ها از `pinActs()` (db.set.pin.m = auto|man|mix، sel ≤۴) به `pinSet({acts})` با فیلدهای id/n/e/c. بدون متن ماندگار؛ Toast. ⚡+۱۵ حذف (کاربر نخواست؛ برنگردان).
> v98: آرم اعلان به طرح v92 برگشت؛ طرح «آدم تنها روی قله» رد شد، دوباره پیشنهاد نده مگر کاربر بخواهد.
> v97: هفته‌ی اول ساده = `db.set.fw{on,start,added[]}` در guide2.js (`H.g2_fw`)؛ فقط modOff را عوض می‌کند.
> v96: اعلان پشتیبان در safety.js از `db.set.bk` پیروی می‌کند؛ مسیر `bk-nag-` → `#bkc`.
> v95: امضای ثابت: `android-shell/dani-debug.keystore` (alias androiddebugkey، رمز android) در workflow کپی می‌شود. کلید Play باید جدا و خصوصی باشد؛ این را عوض نکن مگر کاربر بخواهد.
> v94: ویجت `nx`/`sk` (livesync.js widgetSync → widgetSet → DaniWidget.build، فقط type≥1؛ id‌ها dw_nx/dw_sk).
> v93: dlnag.js سطح‌بندی لحن (lvl 1-3) از `lateDue` و روزهای مانده؛ `active` اگر `todayMin`≥سهمیه پیام امروز حذف می‌شود.
> v92: پنل سریع = `DaniPin` (بومی) + `pinSync()` در livesync.js؛ دکمه‌ی تازه‌ی پنل را هم‌زمان در `DaniPin.show` و `DaniPinAction` اضافه کن. صف: `tlog:<act>:<startMs>:<min>`، `note:<text>`، `log:<min>`.


### js/timerx.js — تایمر یکپارچه
نوار `#txbar` (فقط وقتی `db.timer` فعال یا استراحت پومودورو است) + صفحه‌ی `#tx-foc` (H.tx_open/close/pause/res/fin/set/dim/photo). `db.set.tx={look:'ring'|'calm',bg:'theme'|'photo'|'plain',dim,photo}`. عکس تم: imgUrl→`--hero`→اولین background-image صفحه‌ی خانه (کش IMC). H.pm_foc1/pm_foc0 را بازنویسی می‌کند؛ overlay قدیمی pomodoro.js دیگر باز نمی‌شود. بعد از pomodoro.js و dock.js بارگذاری شود.

(v124) اعلان سنجاق‌شده: دکمه‌ها کاشی گوشه‌گرد ۳۸dp (dani_pin_circle.xml شکل rectangle)؛ نام drawable برای سازگاری همان ماند.

(v125) js/plan2.js: realism(d) → #p2real بالای vsCard در تب روز؛ ساعت بیداری ثابت ۷:۰۰–۲۳:۳۰ (قابل تنظیم‌شدن در آینده).

(v126) plan2.js: paceRatio() → realism() برنامه را در نسبت واقعی/برآورد ضرب می‌کند.

### js/acdtime.js
ثبت خودکار زمان مطالعه در آکادمی؛ db.set.at={on,act,pend}؛ ردیف #atrow بالای tab=courses؛ flush هنگام خروج. بعد از courses.js بارگذاری شود (قبل از setnav.js).

(v128) plan2.js: کلاس‌های .p2nav/.p2why/.p2num برای فشرده‌سازی سربرگ‌ها؛ projects.js ورودی آهنگ با placeholder.

(v129) theme-eren.js: بسته‌ی تم می‌تواند quotes داشته باشد → qpRegister + d.qchar.

(v130) rhythm.js: streakMap(sk) در کارت چرخه؛ guide2.js: art(ic,n) بالای بدنه‌ی هر قدم.

(v131) self-heal: index.html window.__sf + boot.js (dani_heal)؛ boot0.js shim daniDF؛ dlcard.js با window.*؛ دکمه‌های اجازه‌ی اعلان منتظر H.nt_perm.

### mx.css / js/mx.js — ظاهر مدرن
html[data-mx=1] فقط وقتی db.set.mx!==0 و تم ساده است (بدون hero/pack/qchar/custom). مرحله‌ی ۱ فقط CSS کارت/عنوان/دکمه؛ مراحل بعد: خانه، برنامه، نتایج. هر تم شخصیت‌دار ظاهر خودش را دارد.

(v133) smartnext.js NX(): n.v!==2 → n.off=1 (کارت nx پیش‌فرض در خانه نیست).

### js/home3.js (v134)
کارت موعد خالی یک ردیف (:has(>p[data-ecta]))؛ HSEC.lesson.r خالی ← پیام؛ لایه‌های شناور هنگام .ov کنار می‌روند. عنوان‌ها همان BH دوزبانه‌ی فعلی‌اند و دست نخورده‌اند.

(v135) daily.js SECS.ls: fallback به HSEC.lesson.r() وقتی homeParts().ls خالی است.

### js/today3.js (v136)
پس از render روی صفحه‌ی day: Timeline+Result(+Entries) ← #dytab با تب. گره‌ها move می‌شوند. db.set.tdt=0 خاموش. اسم‌ها/عنوان‌ها همان BH فعلی.

(v137) index.html: متای iOS PWA (capable, title DANI, status-bar black). اپ native iOS هنوز نیست؛ مسیر PWA در Safari.

(v138) plan2.js: centering تب فعال با getBoundingClientRect (RTL-safe).

(v139) plan3.js: tidy پس از render برای زبانه‌ی برنامه‌ی روز؛ ⓘ فقط hidden را عوض می‌کند (گره‌ها حذف نمی‌شوند). state در حافظه (open).
(v140) plan3.js: note(p,key,anchor) پشت ⓘ برای زبانه‌های bh/cal؛ فقط hidden.
(v141) plan3.js tidyPJ: محتوای صفحه‌ی pj دیرتر از render ساخته می‌شود؛ tidy با setTimeout 0 هم اجرا می‌شود (idempotent).
(v142) keep3.js: رپر render بیرونی؛ scroll+details-open حفظ. لاگ Chrome = نبود dashboard-planner.js (آپلود ناقص) — آپلود همه‌ی فایل‌ها در یک commit.
(v143) daily.js homeParts: حذف کامل #dytr/dy_mode از deskHTML تم (باگ کپی Activity Log در حالت pm/ql).
(v144) clearpath.js: SECS.wp از طریق window.DANI_SECS؛ داده db.set.cpw.list؛ پیش‌فرض hidden.
(v145) pj3.js: سوییچ pj/dl، accordion پروژه با ۴ زبانه، ۳ گروه موعد؛ state در window.daniPj3؛ H.dl_hub هوک شده.
(v146) clearpath.js: برگشت به مسیر (CP.r، db.set.cpw.back، OB/RS کتابخانه‌ی مانع/راه‌حل)؛ errorlog.js: probe فایل ناقص.
(v147) courses.js: مرکز آزمون (pool با نشانه‌های چندتایی، exam، neg، konkur)؛ rhythm.js: daniStreakDay فقط ثبت مفید.
(v148) acd3.js: ناوبری آکادمی در ۴ گروه؛ نماها V[key,group,zMS tab,CR.tab]؛ academy.js کارت‌های کهنه حذف.
(v149) look3.js: ۵ زبانه برای ظاهر و تم؛ core.js: th='auto' با daniThMode().
(v150) acd4.js: مجموعه‌ها/درخت آکادمی، تسلط، فلش‌کارت مبحث (cards.lid)؛ courses.js: api export + hookها. مرحله‌ی بعد: فلش‌کارت در ZIP، آزمون‌ساز بین‌درسی، ادغام دوره‌ها.
(v151) acd3 نوار ۴گروهی؛ acd4: courseTabs/formulaBook/crumb/placed/zipCards؛ ZIP: `flashcards/*.json` و `manifest.collection` اختیاری؛ بلوک‌ها `name`/`page` اختیاری. باقی: آزمون‌ساز بین‌درسی، ادغام دوره‌ها، بسته‌ی جامع.
(v161) ظاهر و تم: db.set.skx[themeId]={lay,ic:{st,x},m,ac,rad} تنظیمات جدا برای هر تم؛ db.set.skn[id]={name,tag} تغییر نام؛ icx.set = id تمی که آیکون‌هایش استفاده می‌شود؛ db.set._sk = تم فعلیِ همگام‌شده. بسته‌های کامل/قالب‌ها/استودیو تم/تم‌های من حذف شدند.
(v160) آکادمی: lesson.role core|aid؛ question.src jozve|konkur|exercise|example|generated؛ course.kind language|math|gmat|general، course.unit (برچسب دسته)، course.paths؛ حذف‌های دستی در zAC().del{cid:{l,q,ch}} و جابه‌جایی در zAC().mv؛ manifest.remove؛ api: deleteQuestion/moveQuestion/deleteLesson/deleteChapter/savePath/setUnit.
(v159) فروشگاه ← بسته‌های کامل: BND=[id,fa,en,skin,iconPack,menu]؛ prevTheme شامل st/x وقتی ic=1.
(v158) فروشگاه ← نمادها: IPK پیش‌تنظیم‌ها؛ قاب‌های icx.frame: circle|squircle|hex|tile|gloss|neon|clay.
(v157) منوی #nav.o با کلیک بیرون/برگشت/Escape بسته می‌شود (history.pushState با state.danimenu).
(v156) look3.js: فروشگاه/سفارشی/تم‌های من/استودیو؛ db.set.lay2 و db.set.prevTheme؛ applySkin توسط look3 پوشش داده می‌شود. قالب‌های بسته‌ای (آیکون+رنگ+منو) هنوز ساخته نشده‌اند.
(v155.1) نام handler ها یکتا باشد (H.acd4_ren مجموعه؛ H.acd4_rn درس/فصل/مبحث). ❓ درس: .crs-lessonbar-ask درون‌صفحه، .crs-ask با انتخاب .crs-bq.sel.
(v155) cards2.js: srsDue با سقف روزانه‌ی کارت جدید؛ کارت: x (مثال)، cloze {{…}}، TTS؛ فلش‌کارت ZIP می‌تواند x داشته باشد.
(v167) `review2.js`: مرور موضوعی. `srsDue` فقط کارت‌های «بازشده» (progress درس / `A.unl` / مرورشده)؛ محدوده `SC={k:all|course|lesson|group}`؛ گروه سازنده `A.rg[cid]` + `card.g`؛ `rv_self` از آخر درس. فلش‌کارت = سنجش (قانون پک 1.5).
(v166) `tools.js`: صفحه‌ی `tools` در منو؛ `db.set.tls={tab,ei[],two[]}`؛ Clear Path فقط اینجا (روی خانه چیپ `DANI_SECS.wp`).
(v165) courses.js: `numAny` (جواب هم‌ارز)، `trapsOf`/`trapLine`، `vidBtn`/`chkVid`؛ کارت لغت split/syn/ant/fam/col/mn در `wf`؛ سقف کارت ۶۰۰۰؛ AI-PACK 1.4.
(v164.1) `themefull.js`: `daniThemeFull.build()`→{o,sum}؛ خروجی باید از `pkVet` بگذرد؛ تم داخلی js ندارد (کدش در js/theme-*.js است).
(v173: منوی «بیشتر» حذف؛ `hm_lv` سه‌حالته؛ `fx_feel`؛ ماژول‌ها در کارت منو) (v172: `it.ov='know'` + `effOk/recalcScore/knowHTML` در courses.js) (v171: صدا از DaniNative.ttsSpeak؛ `course.news` + کارت `.crs-news`؛ `catalogText`؛ پک ۱٫۹) (v170: فلش‌کارت با `ls/rn/pv` و قدم‌های بر حسب تعداد کارت؛ `course.sessions` + کارت `.crs-ses`؛ پک ۱٫۸) (v169: دوره‌ها `course.files`؛ `planPack(P,{target})`؛ UI فایل‌ها در vManage؛ `manifest.part` در پک ۱٫۷) (v168: منو نسخه‌ی ۲ — `mn` اکنون {sz 60–140 کل نوار, gp فاصله از لبه px, ic, op, lb, w, hd ''|t|s|none, cr, sh, hide}؛ zoom روی `#nav` در bottom/top/rail و روی آیتم‌ها در side؛ `.app` padding هماهنگ) (v164) `menucard.js`: `db.set.skx[id].mn={sz 70–140,lb ''|none|fa|en,w,hd:0,hide[]}`؛ `daniMenuCard.node()/apply()`؛ آیتم جدید NAV خودکار؛ شکل منو همچنان در پیش‌نمایش تم است.
(v163.3) `#studiocard` را look3 در پنل `cu` نگه می‌دارد؛ هرگز حذفش نکن (قاعده: Theme Studio حذف نشود).
(v163.2) icmap و icsz مال هر تم‌اند (`db.set.skx[id].ic.{map,sz}` با `restore()` در look3.js)؛ فهرست تعویض آیکون از `daniMenu.keys()`.
(v163.1) ادغام درس‌ها فقط در vManage (`daniAcd4.mergeCard`)؛ snapshot چندتایی `meta.mg_*`؛ `api.mergeList/undoMerge(key)`.
(v184) courses.js: بلوک‌های chart/plot (chartHTML/plotHTML، vNice/vFmt/VPAL)؛ پک ۱٫۱۰ راهنمای انتخاب نمودار/تصویر دارد؛ diagram بعداً.
(v183) PG.hab: بدون عادت → کارت روند نیست و دکمه‌ی جدید داخل کارت اول.
(v182) safety.js: toast پیچیده؛ متن یادآوری پشتیبان بسته‌ی Itachi ساکت (کد بسته دست‌نخورده است چون در db کاربر ذخیره است).
(v181) iconfam.js: `ICX_NEW[fam][key]` (soft/sketch/block، ۲۷ کلید)؛ icon() در themes-engine از آن می‌خواند وقتی db.set.icx.fam برابر یکی از آن‌هاست؛ کلید تازه‌ی منو باید به هر سه افزوده شود.
(v180) ویجت‌های تازه: android-shell/native/DaniWidgetX + Ei/Cd/Hm/Fo، layout `dani_wx_*`؛ داده در prefs کلید `wx` (JSON) از widgetSync؛ ثبت مانیفست در apply.mjs.
(v179) baked seed skin=classic؛ guide2 مرحله‌ی `look` + `H.g2_skin` (SKINS const است، window.SKINS ندارد).
(v178) myphoto.js: `db.set.skx[k].ph`؛ `PHI` از IDB `phbg_/phmn_`؛ `daniPhoto={rows,card,commit,apply,defs}`؛ `applySkin` پیچیده؛ look3 `PV.ph`.
(v177) look3.js: `thumb()` = خانه‌ی کوچک `.stm[data-l]`؛ `stTag`؛ فیلتر `ST.dk`+`applyFilter()` (جست‌وجو هم از آن)؛ `H.lk_dk`.
(v176) guardian.js: کارت نگهبان روی `daniClearPath.card`؛ `db.set.gd={on,pts[{t,p}],chip,away}`؛ `daniExtraPlan` کلید `gd-`؛ route در tomorrow.js؛ چیپ خانه روی `DANI_SECS.wp[0]`.
(v175) courses.js: `errors.due/ivl` + `qSched/qDue/qDueCount`؛ `errSelf` ۴ دکمه؛ `db.set.acdConf` + `it.conf` → `errors.conf/sugg`؛ `a.secs/a.skip/secState/secOfQ` (آزمون بخش‌دار؛ `startMulti({secs:[دقیقه…]})`)؛ review2.js کارت `qrevCard`؛ acd4 `S.secOn/S.secs`.
(v174) courses.js: `pool(cid,scope,diffs,flt)` با `flt={src:[],ses:Set}`؛ `fltFor(cid,{src,ses:'cid/sid'})` (null = جلسه‌ی درس دیگر)؛ `startMulti` گزینه‌ی src/ses؛ دفترچه‌ی خطا `CR.eq/CR.ef`؛ `plainRun` عبارت‌های لاتین+عملگر را `<bdi dir=ltr>` می‌کند. acd4.js: چیپ منبع/انتخاب جلسه در `xbuilder` (`S.src/S.ses`).
(v163) courses.js: question.type cloze|place|ds؛ course.passages/exams/slots؛ q.passageId/hints/timeSec/vars (`{{a}}`، `exprEval` امن)؛ `QR(q,it)` سؤال را با seed می‌گشاید و باید قبل از grade/stem/qInput صدا زده شود؛ `groupPass` سؤال‌های هم‌متن را کنار هم می‌گذارد.
(v162.3) focus.js: تمرکز آکادمی (`daniFocus.mode()`، `data-acf`، `#acfbar`، `db.set.acf`)؛ سنجاق با کلاس `.acf-pin` + `data-pid` (متن مشترک سؤال‌ها در گام بعد). ترتیب: courses ← cards2 ← menureg ← look3 ← focus ← keepopen ← boot.
(v162.2) menureg.js: `daniMenu` منبع واحد کلیدهای منو/نماد؛ هر آیتم تازه در ICONS/NAV خودکار در همهٔ تم‌ها دیده می‌شود. icon() در themes-engine برای ست‌های تم قاب `icfr` می‌گذارد. look3.js: `icSets` گروه‌بندی‌شده، `daniLook3.{icSets,icKey}`. ترتیب بارگذاری: themes-engine ← menureg ← look3.
(v162.1) keepopen.js: `daniKeepOpen` (حالت details تاشو بعد از render؛ باید آخرین wrapper رندر باشد، قبل از boot.js). look3.js: `effDark/appDark`؛ تم‌های بدون `vars.bg` از `daniThMode()` پیروی می‌کنند.
(v162) cards2.js بازنویسی (مرور انکی‌وار): `srsNext` تازه با `dt` (زمان یادگیری، ms)، `lbl(c,q)` برچسب فاصله، `srsDue` با کارت‌های یادگیری آخرِ صف، `st.undo` (حافظه‌ای، ۲۰ مرحله)، `c.flag` ۰–۴، `A.ft` (فارسی با لمس دوم). کارت لغت: `isWord`؛ فیلدهای اختیاری کارت `ipa,pos,def,fa,img,ex:[{en,fa}]` (پاک‌سازی `daniAcd4.wf`؛ `img` فقط https/data:image). handlerها `c2_*`؛ کلاس‌ها `.c2*`. بعد از تغییر `courses.js` دوباره `make_validator.py`.
(v154) exam builder: CR.setup.multi → daniAcd4.xbuilder؛ api.startMulti({items:[{cid,scope}],order,count,...}); attempt.courses=[cid…].
(v153) rename: api.renameItem(kind c|ch|l,cid,id,title) → db.mods.acd.ren؛ reapplyRen بعد از commitPack؛ api.addQuestion؛ builder در lessonExtra؛ migOld (کارت‌های افزونه‌ی acadlessons → مبحث‌های دوره).
(v152) merge: api.merge(newId,title,srcIds)/undoMerge؛ undo فقط آخرین ادغام.
(v185) courses.js: course.layout + چیپ جلسه‌ها/مبحث (CR.cv، crs_cv)؛ محتوا یک‌بار؛ پک ۱٫۱۱.
(v186) courses.js: بلوک diagram (dgCheck/diagramHTML، foreignObject برای متن)؛ پک ۱٫۱۲.
(v187) cards2.js: A.lq تکرار کمتر + قانون هم‌روز؛ review2.js: finishCard/A.rvd/rv_next/rv_again.
(v188) review2.js: statusCard/bucket (n,l,r,m,z)، scope ids؛ cards2.js/dani.css: .c2pin sticky.
(v189) review2.js: statusInline جای c2cnt؛ scopeCard جمع‌شونده (SC.sc).
(v190) review2.js: scopeFull ساده؛ بسته‌های پیشنهادی (reviewGroups) از UI حذف؛ پک ۱٫۱۴.
(v191) courses.js: stepOrder، CR.tools (⚙)، crs-cont؛ acd4.js: lessonExtra/lessonCards(tools).
(v192) courses.js: NAV/CR.stack/crs_ret؛ acd4.js: ui.ffl/ffc فیلتر فرمول؛ review2 rv_self → nav.push.
(v193) crs_open از تب دیگر: NAV.push({zt,tab}) + باز شدن در تب دوره‌ها.
(v200) ویجت تقویم: wx.mo/wk؛ X.month()/week() با Canvas؛ DaniWidgetMo/Wk/L3.
(v209) review2.js: inDaily/A.dly/rv_dly — مرور روزانه فقط کارت دستی + درس‌های 🔔.
(v208) review2.js: kind/parked/keep/kd؛ مرور «همه» فقط لغت؛ rv_pk/rv_pkk/rv_pkd.
(v207) courses.js ask-sheet: promptText عمومی با info()/lvl؛ wordtap.js حباب کنار کلمه + wtsnd.
(v206) js/wordtap.js: selectionchange → کادر کلمه (db.set.wtap)؛ H.wt_say/wt_add/wt_tog.
(v205) courses.js: it.gs «حدسی بود» → errors{gs:1,conf:'guess',due+2}.
(v204) cards2.js: صدا و سرعت (A.tv/A.tr)؛ DaniNative.ttsVoices + ttsSpeak{voice}.
(v203) courses.js chTopics(): موضوع‌های ریز هر فصل (details.crs-tp).
(v202) ویجت مرور/هدف: wx.ar/gp/sty؛ نوع ۱۵/۱۶ در DaniWidgetX؛ ظاهر: db.set.wst {m:dark|glass|clear,a:#hex}.
(v201) ویجت عادت/Pomo/زمان: wx.hd/hw/hr/hh/pm/td؛ DaniWidgetX نوع ۹..۱۴ (buildH)؛ Pomo با Chronometer و dani_live=pomo.
(v199) ویجت لیستی: DaniWidgetL0/1/2 + DaniListService؛ داده wx.ls0/1/2؛ تیک = q «pl:تاریخ:id:1|0» (قالب PendingIntent باید Mutable باشد).
(v198) ویجت: wx.eit/st/un/adl؛ DaniWidgetAd/St/Un؛ پیش‌نمایش‌ها res/drawable-nodpi/dani_pv_<k>.png؛ هر ویجت جدید = info xml + string <key>_l/_d + pv + apply.mjs.
(v197) vStudy: نوار ثابت crs-sbar (تمام کردم/ادامه) جای crs-cont.
(v196) فونت DaniMath در fonts/ + dani.css؛ tbl: تراز ستون align با -webkit-right.
(v195) plotHTML: arrows/areas/labels + اعتبارسنجی؛ پک ۱٫۱۵.
(v194) courses.js: vPrac/pracIntro/crs_pbegin/qmore/pskip/pnext (تمرین تک‌سؤالی با نوار ثابت)؛ آزمون همان vQuizRun قدیمی؛ NAV.push.rq → ادامه‌ی تمرین بعد از «مطالب مرتبط».

(v210) courses.js: sesRecord/sesPass/sesNextPart/sesAdvance/sesBanner — آزمونک جلسه ↔ تیک بخش با حد قبولی، تکرار اشتباه (ids:)، ادامه.

(v211) acd4.js S.cnt/items[].n + courses.js startMulti useN: تعداد هر درس در آزمون‌ساز؛ vQuizRun ⋯ (qmore) برای دکمه‌های کم‌کاربرد.

(v212) acd3_go nav.push برای بازگشت به درس؛ sesRecord best/h.

(v213) courses.js esOk/esBar محدوده‌ی دفترچه‌ی خطا؛ acd4.js acd4_ffl.

(v214) courses.js mastery(cid,f)/rsBar/crs_rs: محدوده‌ی فصل/مبحث در گزارش.

(v215) review2 چیپ سقف روزانه؛ courses mastery {ls} + sessionCard درصد مبحث.

(v216) errprac data-c/data-l: تمرین خطا فقط همان درس/مبحث (باگ قاطی‌شدن).

(v217) scDef پیش‌فرض یک درس؛ perCourse در vReview؛ flagprac data-c.

(v218) vReport چیپ درس + پیش‌فرض یک درس (CR.rpc).

(v219) cards2 cur() سنجاق st.cid؛ rate پاکش می‌کند.

(v220) cards2 learn-ahead A.la؛ acdtime همه‌ی تب‌ها/۲ دقیقه/ادغام/نگه‌داشتن بدون فعالیت.

(v221) js/daycanvas.js: ابزار «ساعت‌های من» (زبانه‌ی dc در tools.js): DC state پیش‌نویس از db.plans[روز]؛ stats()/union/subtract برای ساعت آزاد؛ کشیدن با pointer فقط روی .dcsel؛ db.set.dc={sl,hid,view}. مرحله‌ی ۲: اثر روی پروژه‌ها از daniPjX؛ مرحله‌ی ۳: اعلان از daniExtraPlan.


<!-- v222: tools.js launcher (tab 'home' = grid of tiles; tl_tab k=home goes back). daycanvas.js pjCard() impact card (CF().pjo toggle), H.pj_dc, window.daniDayCanvasGo. Next: redesign My Day (timeline A / grid B / inbox C) + shared design kit. -->


## v240
- kd ('w'|'k') روی کارت ذخیره می‌شود (acd4 wf). پک: flashcards/=لغت، concepts/=نکته (kd='k'). review2: cptList، H.rv_md cpt. courses.js: courseAIText/H.crs_aiexp، errOpts، CR.sy (اسکرول).

## v241
- صفحه‌ی دوره: hero+tiles در acd4.courseTabs؛ mixChips در lessonChip؛ chDef در courses.js.

## v242
- daycanvas: paData/paBar/paSum (برنامه در برابر واقعی از db.entries).

## v243
- daycanvas: lateItems/rebalance/H.dc_reb/rebBar (بازچینی از الان).

## v244
- daycanvas: الگوی هفتگی db.set.dc.wp (wpBar، dc_wps/wpa/wpd).

## v245
- review2 wOnly؛ courses: dropCards/orphanCards/crs_orphans؛ حذف دوره همه‌چیز را پاک می‌کند.

## v246
- صفحه‌ی آکادمی رنگی؛ kd ثابت (migKd)؛ concepts/ در پک (loadPackZip قبلاً)؛ DANI-ONE 2.3 قانون ۴-ت؛ خطا: errReveal/lerr؛ acHid.

## v247
- review2 scopeFull جمع‌شده/فقط لغت؛ crs_rstp.

## v248
- backnav.js: برگشت سراسری (history). ورودی جدید = تغییر کلید snapshot؛ مودال=ورودی؛ NAV.mark خاموش.

## v249
- core.js E(): early date filter (a0=addD(a,-1)..b)؛ پروفایل: tm/regex برای همه‌ی ثبت‌ها در هر فراخوانی گلوگاه بود.


## v250 — فشرده‌سازی عکس‌ها
تمام jpg/png در img و android-shell/res با PIL بازذخیره شد (PNG optimize، JPEG q82 progressive)؛ فقط اگر ≥۵٪ کوچک‌تر می‌شد. کدی عوض نشد. APK لازم نیست مگر بخواهد res جدید در APK برود.


## v251 — برگشت
علت بسته‌شدن برنامه با برگشتِ گوشی روی گوشی واقعی: history.pushState در WebView قابل‌اعتماد نبود. راه‌حل بومی: MainActivity قبل از بستن، window.daniBackNative() را اجرا می‌کند (پشته‌ی ST را خودش پاپ و restore می‌کند؛ true=کار شد، false=ببند). نیاز به APK جدید. دکمه‌های برگشت تکراری در حالت تمرکز پنهان (dani.css).


## v252
- review2 rate: کارتِ تمام‌شده قبل از _rate به SC.done می‌رود و daniCards2.force(id) تا cur() همان کارت را بدهد (قبلاً رندر کارت قبلی را نشان می‌داد). finishCard در حالت learn-ahead ('la'!==false) تا وقتی srsDue() خالی نشده تمام نمی‌شود (قبلاً ۱۰ کلمه یک‌بار می‌آمد).
- courses.js: نوار مطالعه #crs-rdb و علامت #crs-rd با tick هر ۷۰۰ms؛ p.rdi/p.rdn ذخیره (بی‌رندر). hh back/qpause داخل درس daniBackNative را صدا می‌زنند.
- backnav: snapshot آزمون یک ورودی (t:'quiz',q:0)؛ ورودی مودالِ بسته‌شده در daniBackNative حذف.


## v253
- dani.css: .acrv>.acshow بدون background (قبلاً سفید روی سفید). html:has(.acrv) فشرده‌سازی مرور. focus.js: کارت Academy در تمرکز بی‌قید پنهان.
- courses.js: studyOf/cardsStat/stChip/partStudy/lessonStudyChips/sesStudyChip.

## v254 (2026.11.218)
- courses.js: essay `crs_essa` (it.esa) show-answer; `scOk` supports `s.ls`; `ses_go` review→errors scoped to part lessons, cards→NAV.push+courseId.
- review2.js `statusInline`: groups rebuilt from session queue when srsDue non-empty.
- wordtap.js: `wt_net` (opt-in per tap: dictionaryapi.dev IPA/def + mymemory fa) and `wt_addn`.

## v255 (2026.11.219)
- dani.css: compact Anki-like review (tiles as one line, shorter .acb, bigger .c2card). CSS only.

## v256 (2026.11.220)
- android-shell: res/xml/shortcuts.xml (dani://go/<id>), strings, apply.mjs adds meta-data android.app.shortcuts to MainActivity, MainActivity.handleGo/tryGo/onNewIntent → window.daniShortcut(id) (quickaccess.js, reuses BYID/go). APK rebuild needed.

## v257 (2026.11.221)
- wordtap.js `wt_net`: adds synonyms/antonyms (dictionaryapi + datamuse rel_syn/rel_ant) and collocations (datamuse rel_jja/rel_jjb); stored on card as syn/ant/col; bubble shows ≈ ≠ 🔗.

## v258 (2026.11.222)
- wordtap.js: fetchInfo/infoHtml refactor; localStorage cache `dani_wtc` (cget/cput, cap 3000); `wt_pre` prefetch of card words (350ms spacing, stop, 3 failures abort, merges ipa/pos/def/syn/ant/col/fa into cards if missing). cards2.js voice modal gets the button + hint.

## v259 (2026.11.223)
- wordtap.js had no local `const T=window.daniT` → global T returned an object ([object Object]). Fixed. check(): strips bidi marks, uses commonAncestorContainer, allows buttons inside .crs-chs/.crs-lesson. Unknown-word bubble simplified (details for manual add).

## v260 (2026.11.224)
- courses.js LIM.json 8→48MB (entry cap 80MB, zip 300MB unchanged). Verified with real MBA-VOCAB 0.15.0 pack: zipRead+loadPackZip+validatePack 0 errors, importFile+commitPack ok in ~2s.

## v261 (2026.11.225)
- courses.js: `bz(text,pct)` fixed progress bar (#crs-bz), guard() re-entry lock + toast on error, commit button disabled while CR.busy, commitPack puts in chunks of 300 via Promise.all (was sequential awaits) with progress.

## v262 (2026.11.226)
- Card field `st`=1 means hard. cards2.js: `starSet`, `H.c2_star`, `daniCards2.star(id,on)`, srsNext shortens ivl for st; review2.js: SC.k==='star' scope + row; wordtap.js: hd star button, `wt_star`, phrase bubble (`showPhrase`, `wt_ph`) creating a card (deck '⭐ سخت‌ها', lid/cid/src, def=context sentence), `wt_addn` data-st.

## v263 (2026.11.227)
- review2.js: `extra(cid,ids)` builds SC.xi (hard cards of the same course from other lessons, hardScore≥6, top A.xn default 8; 0 = off); inScope('lessons') includes SC.xi; label '+ N earlier hard'; `H.rv_xn` cycles 0/5/8/12 (button in the cards voice modal). courses.js: ses_go cards calls extra(); `linkCard(q)` in recordErrors marks card qe/qd when the correct choice text equals a card word of the lesson.

## v264 (2026.11.228)
- courses.js: session `cards` part row gets `rv_xn` chip (data-s=1 short label + toast). Default A.xn undefined => 8 (already on).

## v265 (2026.11.229)
- UI English for «درس» = Course (was Subject) in acd3.js/acd4.js/courses.js; مبحث stays Topic, فصل Chapter. Historical fx.js WN texts untouched.

## v266 (2026.11.230)
- courses.js hidec: instant fade+remove of .a4hero2, busy lock, #crs-undo snackbar (restores previous acHid), deferred rerender; acd4.js .hx 40px.


## v267 (2026.11.231)
- courses.js: `crLoad(only)` — optional list of stores to reload (parallel Promise.all); `crIndex(only)` rebuilds only those maps. Callers that touch one store pass it (setUnit/savePath/saveCourse→['courses'], addQuestion→['questions'], deleteLesson→lessons/questions/progress/errors/bookmarks…). Full load only at first load/import/merge/restore. Rule: when you change a store in IDB, reload exactly those stores.
- Upload check: tools/update-sw.py writes `const FILEHASH={file:sha1[:8]}` into sw.js for index.html + every ?v= file in index.html (so ALWAYS run update-sw.py last, after the final edit of any file). boot.js `daniUploadCheck()` (25 s after boot, once per VER, retry ≤ every 6 h, skipped offline/saveData) fetches sw.js + each file with `?_g=` (SW bypass) and compares; `daniUploadBar(bad)` shows `#upwarn` only when mismatch (✕ remembers the list in localStorage dani_upwx).

## v268 (2026.11.232)
- courses.js: no top-level `T` exists here (a bare `T(` hits the global object ⇒ '[object Object]'); always use `TT(fa,en)` (line ~1151) in this file. Fixed 4 spots (bz in commitPack/guard, commit toast). Test 'v268 نوار ثبت…' guards it.

## v269 (2026.11.233)
- cards2.js: leech warning (lap>=4) gets a `c2_star` button. acd4.js: `weakTopics(c)` (memo by attempts/questions) + `weakLine(c)` in course hero: topics with n>=3 && p<60 (top 3); button `crs_weakprac` → courses.js `hh('weakprac')` → startQuiz scope ['topic:id',…] practice 20. courses.js `dlyAsk(P,pl)` after commit of a NEW language course with word cards: bar #crs-dly Yes/No (default No) → `H.rv_dly({dataset:{k:courseId}})`; acd4 cfg line shows course-level 🔔 chip for language courses (toggle any time). review2 rv_dly toast differs for course-level.

## v270 (2026.11.234)
- courses.js: `lessonCmp(cid)` (chapter.order → lesson.order → id numeric) now used by `lessonsOf`; packs where every stage restarts at order 1 used to tie and fall to id-alphabetical. `contNext(cid)` → {k:'ses'|'les'|'done'}: session courses use sesNextPart (first unfinished part), others first not-done lesson in lessonCmp order. `H.crs_cont` = sesAdvance. acd4.js: nextLes()/hero button/rowCourse use API().contNext (hero shows session+part or lesson+stage name).

## v271 (2026.11.235)
- Review path: `pathSteps(errList)` (top-3 lessons by open errors → steps L:<lid> review, Q:<lid> up to 8 error questions), state `zAC().px={d,done}` (daily reset), `zAC().pxOff`; quiz carries `px`, submitQuiz → `pxDone`. Prerequisite: `lesson.requires` (lesson ids; separate from the old free-text `prerequisites`), dismissed per lesson in `zAC().pre`. Mini check block `mq`: attempts with `scope:'mq'` are excluded from history lists (hero last-attempt, course results) but count in mastery/errors; `zAC().mqOff` global off. See AI-PACK-ADDENDUM-v271.md.

## v272 (2026.11.236)
- New lesson/solution blocks (courses.js, BLK_TYPES): `steps{title?,items:[str|{text,tex}]}` (1st visible, `crs_stp`/`crs_stpall` reveal), `compare{title,cols[2-4],rows[{label,cells[]}],when[]}`, `decide{title,start?,branches[{if,then,eg?}],else?}`. `plot` gained `params:[{name a-w,y,z,min,max,step,value,label}]` → `plotFig(b,PV)` + slider wrapper `.crs-plp` (global `input` listener redraws only `.plp-fig`). Lesson page: `cardsBox(l)` suggests concept cards (def/rule/theorem/pitfall with text 8–320 chars) → `crs_mkc` creates kd:'k' cards (dedupe by q per lid). Pack docs: DANI-ONE 2.4.

## v273 (2026.11.237)
- `js/tiles.js` (بعد از home2.js، قبل از backnav.js): موتور کاشی. پیش‌فرض صفحه‌ها در `DEF[page]` (فعلاً فقط `day`؛ plan2/pj/res بعداً). کارت‌ها همان کارت‌های واقعی‌اند و با کلاس `.tlh` (`display:none!important`) پنهان می‌شوند؛ شناسه‌ی کارت = `ckey` (عنوان h3/h2/b). هر کارت: انتخاب صریح `cfg.a[ckey]` ← وگرنه اولین کاشی که regex در `m` بخورد ← وگرنه جلوی چشم.
- کاشی «اقدام» (`act`/`go`): دکمه‌ی همان ردیف اصلی را می‌زند؛ دکمه‌ی اصلی فقط وقتی پنهان است که کاشی‌اش نمایان باشد.
- حالت باز: `daniTL.open`؛ نوار `.tlbk`؛ backnav.js فیلد `tl` در snap/restore.
- داده `db.set.tl={off,pg:{[page]:{t:[{id,ic,fa,en,m,act?,go?,sf,se}],x:[hidden],a:{ckey:tileId}}}}` فقط با اولین ویرایش ساخته می‌شود. با `db.set.h2.on` کنار می‌کشد.
- هندلرها `tz_*` (نه `tl_*`: tools.js دارد `H.tl_mv`). MutationObserver روی فرزندان `#pg` (بدون subtree) برای کارت‌های دیرهنگام.

## v274 (2026.11.238)
- tiles.js: DEF.day فقط `al` (Activity Log) و `su` (Set-up)؛ کاشی بدون کارت نمایش داده نمی‌شود (جز اقدام/کاشی کاربر)؛ دکمه‌ی qa_open و ردیف `.tldoor` با `tzh` پنهان (منو دارد). کلاس‌ها `tz*` (نه tl*: tools.js از `.tlbk/.tltile` استفاده می‌کند). برچسب کاشی `<h4>` + `window.daniT` تا حالت دوزبانه کار کند.
- core.js save(): در خطای quota ← حذف `_tmp`/`_snapshot` و نوشتن مستقیم + هشدار یک‌بار.

## v275 (2026.11.239)
- tiles.js: کلاس `tzon` روی #pg وقتی کاشی‌ها فعال‌اند (CSS فشرده‌سازی فقط زیر آن). `tz_dis` + `db.set.tzd={d:today,k:{ov,gb}}` برای پنهان‌کردن روزانه (کارت‌ها با ckey شناخته می‌شوند). `.tznote` = کارت یادداشت امروز. DEF.day: al, wk, su.
- dlcard.js foot(): اگر خط جبران (daniPaceForDl) داخل fcVerdict آمده بود دوباره اضافه نمی‌شود.

## v276 (2026.11.240)
- tiles.js: شکل کاشی `cfg.sty` ('b' آیکونی ۴ستونه `.tzsb` | 'c' کارت زنده ۲ستونه `.tzsc`). ویرایشگر = برگه‌ی `#tzsh` (`.tzsbd` بدنه — نام را با `.tzsb` شکل B قاطی نکن). `ST.ed` = کاشی در حال ویرایش. کلاس‌های فشرده‌ساز: `tzlesson,tzplan,tzdl,tznote` (فقط زیر `#pg.tzon`).

## v277 (2026.11.241)
- timerx.js: `posBar()` + درگ pointer روی `#txbar`؛ کلیکِ بعد از درگ در فاز capture خنثی می‌شود؛ `H.tx_home` موقعیت را برمی‌گرداند. (حباب جدا نساختیم؛ floatimer.js وجود ندارد.)
- tiles.js: `tzmin` (برنامه‌ی امروز خالی)، `tzq` (#hq) و کلیک toggle.

## v278 (2026.11.242)
- tiles.js عمومی برای هر صفحه‌ای که `DEF[page]` دارد: day، plan2، res. `PP()` صفحه‌ی جاری. غیر از خانه، کارت = فرزند مستقیم #pg که `.c` یا `details` یا `#rep` باشد. کارت‌های اختصاصی خانه (dismiss، فشرده‌سازی، qa) فقط `page==='day'`. تنظیم هر صفحه جدا در `db.set.tl.pg[page]`. pj عمداً ندارد.

## v279–v280 (2026.11.243)
- tiles.js: فشرده‌سازی خانه (`tzon`, ✕ dismiss, tznote…) قبل از بررسی `TL().off` اجرا می‌شود؛ فقط شبکه‌ی کاشی با خاموش‌شدن می‌رود. DEF فقط `day`؛ موتور برای صفحه‌های دیگر آماده ولی عمداً بی‌تعریف (کاربر کاشی را در برنامه/نتایج نخواست).
- plan2.js: `GRID` + `H.p2_g`؛ فعال‌بودن: day/tm از `P2.date` (تهی = فردا)، busy/hr از `P2.sub`. کلاس `p2nav` برای plan3.js حفظ شده.

## v281 (2026.11.244)
- results2.js: `tidyRep()` فقط وقتی `page==='res'&&rt==='rep'` بعد از هر render. «Useful vs wasted» در eod همان کارت باز است (بازه‌ی امروز)، در rep داخل `details.ut-fw` (هفت‌روزه‌ی خودش با ut_rk).

