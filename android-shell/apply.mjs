// DANI · android-shell/apply.mjs
// دو مرحله دارد (توسط .github/workflows/build-android.yml صدا زده می‌شود؛ نیازی نیست دستی اجرا کنی):
//   node apply.mjs prepare  → پوشه‌ی www و تنظیمات را آماده می‌کند (حالت live یا bundled)
//   node apply.mjs android  → بعد از «npx cap add android»: مجوزها، صداها و آیکون‌ها را به پروژه‌ی اندروید اضافه می‌کند
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const step = process.argv[2];
const mode = (process.env.DANI_MODE || 'live').toLowerCase();
const LIVE_URL = 'https://danielmgt83-ai.github.io/DANI_PLANNER/';

function prepare() {
  const www = path.join(here, 'www');
  fs.rmSync(www, { recursive: true, force: true });
  fs.mkdirSync(www, { recursive: true });
  const cfgPath = path.join(here, 'capacitor.config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  cfg.server = cfg.server || {};
  if (mode === 'bundled') {
    const items = ['index.html', 'manifest.webmanifest', 'aot-quotes.json', 'sw.js', 'dani.css', 'skins.css', 'themes-itachi.css', 'themes-eren.css', 'themes-aot.css', 'js', 'img', 'audio', 'icons'];
    for (const it of items) {
      const src = path.join(root, it);
      if (fs.existsSync(src)) fs.cpSync(src, path.join(www, it), { recursive: true });
      else console.warn('هشدار: پیدا نشد →', it);
    }
    delete cfg.server.url; // برنامه از فایل‌های داخل خودش اجرا می‌شود
    console.log('حالت bundled: فایل‌های سایت داخل برنامه کپی شد.');
  } else {
    cfg.server.url = cfg.server.url || LIVE_URL;
    fs.writeFileSync(path.join(www, 'index.html'),
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:sans-serif;background:#080b22;color:#fff;text-align:center;padding:40px">' +
      '<h2>DANI</h2><p>برای بار اول اینترنت لازم است.<br>First launch needs internet.</p>' +
      '<p><a style="color:#8ab4ff" href="' + cfg.server.url + '">باز کردن / Open</a></p></body>');
    console.log('حالت live: برنامه سایت را از', cfg.server.url, 'بارگذاری می‌کند.');
  }
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
}

function android() {
  const app = path.join(here, 'android', 'app', 'src', 'main');
  if (!fs.existsSync(app)) throw new Error('پروژه‌ی اندروید پیدا نشد؛ ابتدا «npx cap add android» اجرا شود.');
  // 1) مجوزها
  const mf = path.join(app, 'AndroidManifest.xml');
  let x = fs.readFileSync(mf, 'utf8');
  const perms = ['POST_NOTIFICATIONS', 'SYSTEM_ALERT_WINDOW', 'SCHEDULE_EXACT_ALARM', 'USE_EXACT_ALARM', 'VIBRATE', 'WAKE_LOCK', 'RECEIVE_BOOT_COMPLETED', 'READ_CALENDAR', 'WRITE_CALENDAR', 'PACKAGE_USAGE_STATS', 'RECORD_AUDIO', 'QUERY_ALL_PACKAGES'];
  const add = perms.filter(p => !x.includes('android.permission.' + p))
    .map(p => '    <uses-permission android:name="android.permission.' + p + '" />').join('\n');
  if (add) {
    if (!x.includes('</manifest>')) throw new Error('AndroidManifest.xml قالب ناشناخته دارد');
    x = x.replace('</manifest>', add + '\n</manifest>');
    fs.writeFileSync(mf, x);
  }
  // 2) صداها، آیکون‌ها و رنگ‌ها (res/ ما روی res/ پروژه کپی می‌شود)
  fs.cpSync(path.join(here, 'res'), path.join(app, 'res'), { recursive: true });
  // 3) افزونه‌ی بومی DaniNative (ذخیره‌ی فایل در گوشی، PDF، تقویم، آهنگ از حافظه‌ی گوشی)
  const cfg = JSON.parse(fs.readFileSync(path.join(here, 'capacitor.config.json'), 'utf8'));
  const javaDir = path.join(app, 'java', ...String(cfg.appId).split('.'));
  fs.mkdirSync(javaDir, { recursive: true });
  for (const f of ['MainActivity.java', 'DaniNativePlugin.java', 'DaniBubble.java', 'DaniWidget.java', 'DaniWidgetSmall.java', 'DaniWidgetLarge.java', 'DaniWidgetAction.java', 'DaniWidgetX.java', 'DaniWidgetEi.java', 'DaniWidgetCd.java', 'DaniWidgetHm.java', 'DaniWidgetFo.java', 'DaniWidgetAd.java', 'DaniWidgetSt.java', 'DaniWidgetUn.java', 'DaniWidgetL.java', 'DaniWidgetL0.java', 'DaniWidgetL1.java', 'DaniWidgetL2.java', 'DaniWidgetL3.java', 'DaniWidgetMo.java', 'DaniWidgetWk.java', 'DaniWidgetHd.java', 'DaniWidgetHw.java', 'DaniWidgetHr.java', 'DaniWidgetHh.java', 'DaniWidgetPm.java', 'DaniWidgetTd.java', 'DaniWidgetAr.java', 'DaniWidgetGp.java', 'DaniListService.java', 'DaniPin.java', 'DaniPinAction.java', 'DaniFocus.java', 'DaniQuickActivity.java']) {
    let src = fs.readFileSync(path.join(here, 'native', f), 'utf8');
    src = src.replace(/^package\s+[\w.]+;/m, 'package ' + cfg.appId + ';');
    fs.writeFileSync(path.join(javaDir, f), src);
  }
  // v301: تبدیل آفلاین Vosk فقط اگر فایل خالی android-shell/ENABLE_VOSK گذاشته شده باشد (اگر ساخت خطا داد، فایل را حذف کن)
  if (fs.existsSync(path.join(here, 'ENABLE_VOSK'))) {
    let vs = fs.readFileSync(path.join(here, 'optional', 'DaniVosk.java'), 'utf8');
    vs = vs.replace(/^package\s+[\w.]+;/m, 'package ' + cfg.appId + ';');
    fs.writeFileSync(path.join(javaDir, 'DaniVosk.java'), vs);
    const gp = path.join(app, '..', '..', 'build.gradle');
    if (fs.existsSync(gp)) {
      let g = fs.readFileSync(gp, 'utf8');
      if (!g.includes('vosk-android')) {
        g = g.replace(/dependencies\s*\{/, "dependencies {\n    implementation 'com.alphacephei:vosk-android:0.3.47'\n    implementation 'net.java.dev.jna:jna:5.13.0@aar'");
        fs.writeFileSync(gp, g);
      }
    }
  }
  const printDir = path.join(app, 'java', 'android', 'print');
  fs.mkdirSync(printDir, { recursive: true });
  fs.copyFileSync(path.join(here, 'native', 'DaniPdfPrint.java'), path.join(printDir, 'DaniPdfPrint.java'));
  // 4) ویجت صفحه‌ی خانه: ثبت در مانیفست (فقط یک‌بار)
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('.DaniWidget"')) {
    const mk = (n, xml) => '        <receiver android:name=".' + n + '" android:exported="false" android:label="@string/' + xml.replace('_info', '') + '_l">\n' +
      '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
      '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/' + xml + '" />\n' +
      '        </receiver>\n';
    if (!x.includes('</application>')) throw new Error('AndroidManifest.xml بدون application');
    let rec = mk('DaniWidget', 'dani_widget_info');
    if (!x.includes('.DaniWidgetSmall')) rec += mk('DaniWidgetSmall', 'dani_widget_small_info');
    if (!x.includes('.DaniWidgetLarge')) rec += mk('DaniWidgetLarge', 'dani_widget_large_info');
    if (!x.includes('.DaniWidgetAction')) rec += '        <receiver android:name=".DaniWidgetAction" android:exported="false" />\n';
    x = x.replace('</application>', rec + '    </application>');
    fs.writeFileSync(mf, x);
  } else if (!x.includes('.DaniWidgetSmall')) {
    /* نصب قدیمی که فقط ویجت متوسط داشت: دو اندازه‌ی دیگر و گیرنده‌ی دکمه‌ها را اضافه کن */
    const mk = (n, xml) => '        <receiver android:name=".' + n + '" android:exported="false" android:label="@string/' + xml.replace('_info', '') + '_l">\n' +
      '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
      '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/' + xml + '" />\n' +
      '        </receiver>\n';
    const rec = mk('DaniWidgetSmall', 'dani_widget_small_info') + mk('DaniWidgetLarge', 'dani_widget_large_info') +
      '        <receiver android:name=".DaniWidgetAction" android:exported="false" />\n';
    x = x.replace('</application>', rec + '    </application>');
    fs.writeFileSync(mf, x);
  }
  // چهار ویجت تازه (v180): آیزنهاور، شمارش معکوس، گرمایی، تمرکز
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('.DaniWidgetEi')) {
    const mkx = (n, xml) => '        <receiver android:name=".' + n + '" android:exported="false" android:label="@string/' + xml.replace('_info', '') + '_l">\n' +
      '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
      '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/' + xml + '" />\n' +
      '        </receiver>\n';
    x = x.replace('</application>', mkx('DaniWidgetEi', 'dani_wx_ei_info') + mkx('DaniWidgetCd', 'dani_wx_cd_info') + mkx('DaniWidgetHm', 'dani_wx_hm_info') + mkx('DaniWidgetFo', 'dani_wx_fo_info') + '    </application>');
    fs.writeFileSync(mf, x);
  }
  // v198: افزودن سریع، آمار، انجام‌نشده‌ها (نصب‌های قدیمیِ v180 هم این‌ها را می‌گیرند)
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('.DaniWidgetAd')) {
    const mky = (n, xml) => '        <receiver android:name=".' + n + '" android:exported="false" android:label="@string/' + xml.replace('_info', '') + '_l">\n' +
      '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
      '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/' + xml + '" />\n' +
      '        </receiver>\n';
    x = x.replace('</application>', mky('DaniWidgetAd', 'dani_wx_ad_info') + mky('DaniWidgetSt', 'dani_wx_st_info') + mky('DaniWidgetUn', 'dani_wx_un_info') + '    </application>');
    fs.writeFileSync(mf, x);
  }
  // v199: ویجت‌های لیستی (کارهای امروز، خط زمانی، هفته) + سرویس ListView
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('.DaniWidgetL0')) {
    const mkl = (n, xml) => '        <receiver android:name=".' + n + '" android:exported="false" android:label="@string/' + xml.replace('_info', '') + '_l">\n' +
      '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
      '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/' + xml + '" />\n' +
      '        </receiver>\n';
    x = x.replace('</application>', mkl('DaniWidgetL0', 'dani_wl0_info') + mkl('DaniWidgetL1', 'dani_wl1_info') + mkl('DaniWidgetL2', 'dani_wl2_info') +
      '        <service android:name=".DaniListService" android:permission="android.permission.BIND_REMOTEVIEWS" android:exported="false" />\n    </application>');
    fs.writeFileSync(mf, x);
  }
  // v200: ماه، نوار هفته، تقویم + کارها
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('.DaniWidgetMo')) {
    const mkm = (n, xml) => '        <receiver android:name=".' + n + '" android:exported="false" android:label="@string/' + xml.replace('_info', '') + '_l">\n' +
      '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
      '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/' + xml + '" />\n' +
      '        </receiver>\n';
    x = x.replace('</application>', mkm('DaniWidgetMo', 'dani_wx_mo_info') + mkm('DaniWidgetWk', 'dani_wx_wk_info') + mkm('DaniWidgetL3', 'dani_wl3_info') + '    </application>');
    fs.writeFileSync(mf, x);
  }
  // v201: عادت‌ها، Pomo، توزیع زمانی
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('.DaniWidgetGp')) {
    const mkh = (n, xml) => '        <receiver android:name=".' + n + '" android:exported="false" android:label="@string/' + xml.replace('_info', '') + '_l">\n' +
      '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
      '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/' + xml + '" />\n' +
      '        </receiver>\n';
    x = x.replace('</application>', mkh('DaniWidgetHd', 'dani_wx_hd_info') + mkh('DaniWidgetHw', 'dani_wx_hw_info') + mkh('DaniWidgetHr', 'dani_wx_hr_info') + mkh('DaniWidgetHh', 'dani_wx_hh_info') + mkh('DaniWidgetPm', 'dani_wx_pm_info') + mkh('DaniWidgetTd', 'dani_wx_td_info') + mkh('DaniWidgetAr', 'dani_wx_ar_info') + mkh('DaniWidgetGp', 'dani_wx_gp_info') + '    </application>');
    fs.writeFileSync(mf, x);
  }
  // پنل سریع پین‌شده (v92): گیرنده‌ی دکمه‌ها و پنجره‌ی انتخاب فعالیت
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('.DaniPinAction')) {
    x = x.replace('</application>',
      '        <receiver android:name=".DaniPinAction" android:exported="false" />\n' +
      '        <activity android:name=".DaniQuickActivity" android:exported="false" android:excludeFromRecents="true" android:taskAffinity="" android:theme="@android:style/Theme.DeviceDefault.Dialog.NoActionBar" />\n' +
      '    </application>');
    fs.writeFileSync(mf, x);
  }
  // خواندن لغت‌ها (v170): از اندروید ۱۱ به بعد برنامه باید «سرویس متن به گفتار» را در مانیفست ببیند
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('android.intent.action.TTS_SERVICE')) {
    x = x.replace('</manifest>', '    <queries>\n        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>\n    </queries>\n</manifest>');
    fs.writeFileSync(mf, x);
  }
  // میان‌بر آیکون (v256): نگه‌داشتن آیکون برنامه
  x = fs.readFileSync(mf, 'utf8');
  if (!x.includes('android.app.shortcuts')) {
    const re = /(<activity[^>]*android:name="[^"]*MainActivity"[\s\S]*?)(<\/activity>)/;
    if (re.test(x)) {
      x = x.replace(re, '$1    <meta-data android:name="android.app.shortcuts" android:resource="@xml/shortcuts" />\n        $2');
      fs.writeFileSync(mf, x);
    } else console.warn('هشدار: MainActivity در مانیفست پیدا نشد؛ میان‌بر آیکون اضافه نشد');
  }
  console.log('مجوزها:', add ? 'اضافه شد' : 'از قبل بود', '| res کپی شد | افزونه‌ی DaniNative اضافه شد');
}

if (step === 'prepare') prepare();
else if (step === 'android') android();
else { console.error('استفاده: node apply.mjs prepare | android'); process.exit(1); }
