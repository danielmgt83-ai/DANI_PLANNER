package app.dani.planner;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.print.DaniPdfPrint;
import android.provider.CalendarContract;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.TimeZone;

/*
 * DANI · DaniNativePlugin
 *  - saveFromCache : کپی فایل از حافظه‌ی موقت اپ به Downloads/DANI یا Documents/DANI (MediaStore؛ بدون نیاز به مجوز)
 *  - prune         : نگه‌داشتن فقط N پشتیبان آخر
 *  - openUri / shareUri : باز کردن یا اشتراک‌گذاری فایل ذخیره‌شده
 *  - htmlToPdf     : ساخت PDF واقعی از HTML گزارش و ذخیره در Downloads/DANI
 *  - calendarAdd   : افزودن مستقیم موعد/یادآور به تقویم گوشی (تقویم محلی «DANI»)
 *  - pickAudio / playUri / stopPlay / soundChannel : انتخاب آهنگ از حافظه‌ی گوشی بدون کپی داخل اپ
 *  - ttsSpeak / ttsStop / ttsInstall / ttsSettings : خواندن لغت‌ها با موتور «متن به گفتار» خود اندروید (بدون وابستگی به WebView؛ v170)
 */
@CapacitorPlugin(
        name = "DaniNative",
        permissions = {
                @Permission(alias = "calendar", strings = {Manifest.permission.READ_CALENDAR, Manifest.permission.WRITE_CALENDAR}),
                @Permission(alias = "mic", strings = {Manifest.permission.RECORD_AUDIO})
        })
public class DaniNativePlugin extends Plugin {
    private static final String TAG_DESC = "[DANI]";
    private MediaPlayer mp;
    private android.speech.tts.TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean ttsIniting = false;
    private WebView pdfView;

    /* ---------------------------------------------------------- فایل */
    private Uri collection(String folder) {
        return "Download".equals(folder) ? MediaStore.Downloads.EXTERNAL_CONTENT_URI : MediaStore.Files.getContentUri("external");
    }

    private JSObject store(File src, String name, String folder, String sub, String mime, boolean replace) throws Exception {
        if (Build.VERSION.SDK_INT < 29) throw new Exception("legacy");
        ContentResolver cr = getContext().getContentResolver();
        String rel = folder + "/" + sub;
        Uri coll = collection(folder);
        if (replace) {
            try {
                cr.delete(coll, MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + "=?",
                        new String[]{rel + "/", name});
            } catch (Exception ignored) {}
        }
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, rel);
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri u = cr.insert(coll, v);
        if (u == null) throw new Exception("insert failed");
        try (InputStream is = new FileInputStream(src); OutputStream os = cr.openOutputStream(u)) {
            if (os == null) throw new Exception("open failed");
            byte[] buf = new byte[65536];
            int n;
            while ((n = is.read(buf)) > 0) os.write(buf, 0, n);
        } catch (Exception e) {
            try { cr.delete(u, null, null); } catch (Exception ignored) {}
            throw e;
        }
        v.clear();
        v.put(MediaStore.MediaColumns.IS_PENDING, 0);
        cr.update(u, v, null, null);
        JSObject r = new JSObject();
        r.put("uri", u.toString());
        r.put("path", rel + "/" + name);
        return r;
    }

    /* پنل سریع پین‌شده: روشن/خاموش و فهرست فعالیت‌ها برای پنجره‌ی انتخاب */
    @PluginMethod
    public void pinSet(PluginCall call) {
        try {
            android.content.SharedPreferences.Editor e = DaniPin.sp(getContext()).edit();
            e.putBoolean("on", call.getBoolean("on", false));
            e.putString("acts", call.getString("acts", "[]"));
            e.putString("btns", call.getString("btns", ""));
            boolean applied = true;
            if (call.getData().has("run")) {
                /* تایمر برنامه مرجع است؛ تا وقتی رویدادهای پنل هنوز به برنامه نرسیده‌اند، حالت را بازنویسی نکن */
                String pend = getContext().getSharedPreferences("dani_widget", Context.MODE_PRIVATE).getString("q", "[]");
                if (pend.length() > 2) applied = false;
                else if (call.getBoolean("run", false)) {
                    e.putString("rid", call.getString("rid", "")).putString("rn", call.getString("rn", ""))
                     .putLong("base", lng(call, "base", System.currentTimeMillis())).putLong("acc", lng(call, "acc", 0))
                     .putBoolean("paused", call.getBoolean("paused", false));
                } else {
                    e.remove("rid").remove("rn").putBoolean("paused", false);
                }
            }
            e.apply();
            DaniPin.show(getContext());
            JSObject rr = new JSObject();
            rr.put("applied", applied);
            call.resolve(rr);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    @PluginMethod
    public void getLaunchNotif(PluginCall call) {
        JSObject r = new JSObject();
        String k = MainActivity.launchK;
        MainActivity.launchK = null;
        if (k != null) r.put("k", k);
        call.resolve(r);
    }

    @PluginMethod
    public void saveFromCache(PluginCall call) {
        try {
            File src = new File(getContext().getCacheDir(), call.getString("path", ""));
            JSObject r = store(src, call.getString("name", "dani-file"), call.getString("folder", "Download"),
                    call.getString("sub", "DANI"), call.getString("mime", "application/octet-stream"),
                    Boolean.TRUE.equals(call.getBoolean("replace", false)));
            src.delete();
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    @PluginMethod
    public void prune(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT < 29) { call.resolve(); return; }
            String folder = call.getString("folder", "Documents"), sub = call.getString("sub", "DANI/Backups");
            String prefix = call.getString("prefix", "dani-auto-");
            int keep = call.getInt("keep", 7);
            ContentResolver cr = getContext().getContentResolver();
            Uri coll = collection(folder);
            int removed = 0;
            try (Cursor c = cr.query(coll, new String[]{MediaStore.MediaColumns._ID},
                    MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ?",
                    new String[]{folder + "/" + sub + "/", prefix + "%"}, MediaStore.MediaColumns.DATE_MODIFIED + " DESC")) {
                int i = 0;
                while (c != null && c.moveToNext()) {
                    if (i++ < keep) continue;
                    try { cr.delete(ContentUris.withAppendedId(coll, c.getLong(0)), null, null); removed++; } catch (Exception ignored) {}
                }
            }
            JSObject r = new JSObject();
            r.put("removed", removed);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    @PluginMethod
    public void openUri(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(Uri.parse(call.getString("uri", "")), call.getString("mime", "*/*"));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(i, null));
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    @PluginMethod
    public void shareUri(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType(call.getString("mime", "*/*"));
            i.putExtra(Intent.EXTRA_STREAM, Uri.parse(call.getString("uri", "")));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(i, null));
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    /* ---------------------------------------------------------- PDF */
    @PluginMethod
    public void htmlToPdf(final PluginCall call) {
        final String html = call.getString("html", "");
        final String name = call.getString("name", "DANI-report.pdf");
        final String folder = call.getString("folder", "Download"), sub = call.getString("sub", "DANI");
        getActivity().runOnUiThread(() -> {
            try {
                pdfView = new WebView(getActivity());
                pdfView.getSettings().setJavaScriptEnabled(false);
                pdfView.setWebViewClient(new WebViewClient() {
                    boolean started = false;
                    @Override
                    public void onPageFinished(final WebView view, String url) {
                        if (started) return;
                        started = true;
                        new Handler(Looper.getMainLooper()).postDelayed(() -> {
                            try {
                                final File out = new File(getContext().getCacheDir(), "dani-report-" + System.currentTimeMillis() + ".pdf");
                                DaniPdfPrint.write(view.createPrintDocumentAdapter("DANI"), out, new DaniPdfPrint.Done() {
                                    @Override public void ok() {
                                        try {
                                            JSObject r = store(out, name, folder, sub, "application/pdf", true);
                                            out.delete();
                                            call.resolve(r);
                                        } catch (Exception e) { call.reject(String.valueOf(e.getMessage()), e); }
                                        cleanPdf();
                                    }
                                    @Override public void fail(String msg) { call.reject("pdf: " + msg); cleanPdf(); }
                                });
                            } catch (Throwable t) { call.reject("pdf: " + t); cleanPdf(); }
                        }, 600);
                    }
                });
                pdfView.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
            } catch (Throwable t) {
                call.reject("pdf: " + t);
                cleanPdf();
            }
        });
    }

    private void cleanPdf() {
        getActivity().runOnUiThread(() -> {
            try { if (pdfView != null) pdfView.destroy(); } catch (Exception ignored) {}
            pdfView = null;
        });
    }

    /* ---------------------------------------------------------- تقویم */
    @PluginMethod
    public void calendarAdd(PluginCall call) {
        if (getPermissionState("calendar") != PermissionState.GRANTED) {
            if (Boolean.TRUE.equals(call.getBoolean("noAsk", false))) { call.reject("denied"); return; }
            requestPermissionForAlias("calendar", call, "calPerm");
            return;
        }
        doCalendar(call);
    }

    @PermissionCallback
    private void calPerm(PluginCall call) {
        if (getPermissionState("calendar") == PermissionState.GRANTED) doCalendar(call);
        else call.reject("denied");
    }

    private long findCalendar(ContentResolver cr) {
        try (Cursor c = cr.query(CalendarContract.Calendars.CONTENT_URI, new String[]{CalendarContract.Calendars._ID},
                CalendarContract.Calendars.ACCOUNT_NAME + "=? AND " + CalendarContract.Calendars.ACCOUNT_TYPE + "=?",
                new String[]{"DANI", CalendarContract.ACCOUNT_TYPE_LOCAL}, null)) {
            if (c != null && c.moveToFirst()) return c.getLong(0);
        } catch (Exception ignored) {}
        try {
            ContentValues v = new ContentValues();
            v.put(CalendarContract.Calendars.ACCOUNT_NAME, "DANI");
            v.put(CalendarContract.Calendars.ACCOUNT_TYPE, CalendarContract.ACCOUNT_TYPE_LOCAL);
            v.put(CalendarContract.Calendars.NAME, "DANI");
            v.put(CalendarContract.Calendars.CALENDAR_DISPLAY_NAME, "DANI Planner");
            v.put(CalendarContract.Calendars.CALENDAR_COLOR, 0xFF2563EB);
            v.put(CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL, CalendarContract.Calendars.CAL_ACCESS_OWNER);
            v.put(CalendarContract.Calendars.OWNER_ACCOUNT, "DANI");
            v.put(CalendarContract.Calendars.VISIBLE, 1);
            v.put(CalendarContract.Calendars.SYNC_EVENTS, 1);
            v.put(CalendarContract.Calendars.CALENDAR_TIME_ZONE, TimeZone.getDefault().getID());
            Uri u = CalendarContract.Calendars.CONTENT_URI.buildUpon()
                    .appendQueryParameter(CalendarContract.CALLER_IS_SYNCADAPTER, "true")
                    .appendQueryParameter(CalendarContract.Calendars.ACCOUNT_NAME, "DANI")
                    .appendQueryParameter(CalendarContract.Calendars.ACCOUNT_TYPE, CalendarContract.ACCOUNT_TYPE_LOCAL).build();
            Uri r = cr.insert(u, v);
            if (r != null) return ContentUris.parseId(r);
        } catch (Exception ignored) {}
        /* اگر ساخت تقویم محلی ممکن نبود: اولین تقویم قابل‌نوشتن (ترجیحاً اصلی) */
        try (Cursor c = cr.query(CalendarContract.Calendars.CONTENT_URI,
                new String[]{CalendarContract.Calendars._ID, CalendarContract.Calendars.IS_PRIMARY},
                CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL + ">=?", new String[]{"500"},
                CalendarContract.Calendars.IS_PRIMARY + " DESC")) {
            if (c != null && c.moveToFirst()) return c.getLong(0);
        } catch (Exception ignored) {}
        return -1;
    }

    private void doCalendar(PluginCall call) {
        try {
            ContentResolver cr = getContext().getContentResolver();
            long cal = findCalendar(cr);
            if (cal < 0) { call.reject("nocalendar"); return; }
            cr.delete(CalendarContract.Events.CONTENT_URI,
                    CalendarContract.Events.CALENDAR_ID + "=? AND " + CalendarContract.Events.DESCRIPTION + " LIKE ?",
                    new String[]{String.valueOf(cal), "%" + TAG_DESC + "%"});
            JSArray arr = call.getArray("events", new JSArray());
            String tz = call.getString("tz", TimeZone.getDefault().getID());
            int added = 0;
            for (int i = 0; i < arr.length(); i++) {
                JSONObject e = arr.getJSONObject(i);
                String rr = e.optString("rrule", "");
                ContentValues v = new ContentValues();
                v.put(CalendarContract.Events.CALENDAR_ID, cal);
                v.put(CalendarContract.Events.TITLE, e.optString("title", "DANI"));
                String d = e.optString("desc", "");
                v.put(CalendarContract.Events.DESCRIPTION, (d.isEmpty() ? "" : d + "\n") + TAG_DESC);
                v.put(CalendarContract.Events.DTSTART, e.getLong("start"));
                v.put(CalendarContract.Events.EVENT_TIMEZONE, tz);
                if (rr.isEmpty()) v.put(CalendarContract.Events.DTEND, e.optLong("end", e.getLong("start") + 1800000L));
                else { v.put(CalendarContract.Events.RRULE, rr); v.put(CalendarContract.Events.DURATION, "PT30M"); }
                JSONArray al = e.optJSONArray("alarms");
                v.put(CalendarContract.Events.HAS_ALARM, al != null && al.length() > 0 ? 1 : 0);
                Uri ev = cr.insert(CalendarContract.Events.CONTENT_URI, v);
                if (ev == null) continue;
                added++;
                long id = ContentUris.parseId(ev);
                for (int k = 0; al != null && k < al.length(); k++) {
                    ContentValues rv = new ContentValues();
                    rv.put(CalendarContract.Reminders.EVENT_ID, id);
                    rv.put(CalendarContract.Reminders.MINUTES, Math.max(0, al.getInt(k)));
                    rv.put(CalendarContract.Reminders.METHOD, CalendarContract.Reminders.METHOD_ALERT);
                    try { cr.insert(CalendarContract.Reminders.CONTENT_URI, rv); } catch (Exception ignored) {}
                }
            }
            JSObject r = new JSObject();
            r.put("added", added);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    /* ---------------------------------------------------------- آهنگ از حافظه‌ی گوشی */
    @PluginMethod
    public void pickAudio(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("audio/*");
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        startActivityForResult(call, i, "pickDone");
    }

    private JSObject audioInfo(Uri u) {
        try { getContext().getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception ignored) {}
        String name = "audio";
        try (Cursor c = getContext().getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) name = c.getString(0);
        } catch (Exception ignored) {}
        String sys = "";
        try {
            if ("com.android.providers.media.documents".equals(u.getAuthority())) {
                String id = DocumentsContract.getDocumentId(u);
                if (id.startsWith("audio:")) sys = "content://media/external/audio/media/" + id.substring(6);
            }
        } catch (Exception ignored) {}
        JSObject o = new JSObject();
        o.put("uri", u.toString());
        o.put("name", name);
        o.put("sys", sys);
        return o;
    }

    @ActivityCallback
    private void pickDone(PluginCall call, ActivityResult res) {
        if (call == null) return;
        JSObject o = new JSObject();
        Intent d = res.getData();
        if (res.getResultCode() != Activity.RESULT_OK || d == null || (d.getData() == null && d.getClipData() == null)) {
            o.put("cancelled", true);
            call.resolve(o);
            return;
        }
        JSArray items = new JSArray();
        if (d.getClipData() != null) {
            for (int k = 0; k < d.getClipData().getItemCount(); k++) {
                Uri u = d.getClipData().getItemAt(k).getUri();
                if (u != null) items.put(audioInfo(u));
            }
        } else {
            items.put(audioInfo(d.getData()));
        }
        o.put("items", items);
        try {
            org.json.JSONObject f = items.getJSONObject(0);
            o.put("uri", f.getString("uri"));
            o.put("name", f.getString("name"));
            o.put("sys", f.getString("sys"));
        } catch (Exception ignored) {}
        call.resolve(o);
    }

    private void stopMp() {
        try { if (mp != null) { mp.stop(); } } catch (Exception ignored) {}
        try { if (mp != null) { mp.release(); } } catch (Exception ignored) {}
        mp = null;
    }

    @PluginMethod
    public void playUri(PluginCall call) {
        try {
            stopMp();
            float vol = (float) Math.max(0, Math.min(1, call.getDouble("volume", 0.8)));
            mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            mp.setDataSource(getContext(), Uri.parse(call.getString("uri", "")));
            mp.setVolume(vol, vol);
            mp.setLooping(Boolean.TRUE.equals(call.getBoolean("loop", false)));
            mp.setOnCompletionListener(m -> { stopMp(); notifyListeners("playEnd", new JSObject()); });
            mp.prepare();
            mp.start();
            JSObject r = new JSObject();
            r.put("duration", mp.getDuration());
            call.resolve(r);
        } catch (Exception e) {
            stopMp();
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    @PluginMethod
    public void stopPlay(PluginCall call) {
        stopMp();
        call.resolve();
    }

    /* کانال اعلان با آهنگ دلخواه (صدای کانال بعد از ساخت قابل‌تغییر نیست؛ پس شناسه به آدرس فایل وابسته است) */
    @PluginMethod
    public void soundChannel(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
                String id = call.getString("id", "dani-alarm-u");
                for (NotificationChannel c : nm.getNotificationChannels())
                    if (c.getId().startsWith("dani-alarm-u") && !c.getId().equals(id)) nm.deleteNotificationChannel(c.getId());
                NotificationChannel ch = new NotificationChannel(id, call.getString("name", "DANI alarm"), NotificationManager.IMPORTANCE_HIGH);
                ch.setSound(Uri.parse(call.getString("uri", "")), new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
                ch.enableVibration(true);
                nm.createNotificationChannel(ch);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    /* ---------------------------------------------------------- زنگ/اعلان‌های خودِ گوشی (انتخابگر سیستم) */
    @PluginMethod
    public void pickRingtone(PluginCall call) {
        int type = call.getInt("type", 2);
        Intent i = new Intent(RingtoneManager.ACTION_RINGTONE_PICKER);
        i.putExtra(RingtoneManager.EXTRA_RINGTONE_TYPE, type);
        i.putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_DEFAULT, true);
        i.putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, false);
        startActivityForResult(call, i, "ringDone");
    }

    @ActivityCallback
    private void ringDone(PluginCall call, ActivityResult res) {
        if (call == null) return;
        JSObject o = new JSObject();
        Intent d = res.getData();
        Uri u = null;
        if (d != null) {
            try { u = (Uri) d.getParcelableExtra(RingtoneManager.EXTRA_RINGTONE_PICKED_URI); } catch (Exception ignored) {}
        }
        if (res.getResultCode() != Activity.RESULT_OK || u == null) {
            o.put("cancelled", true);
            call.resolve(o);
            return;
        }
        String name = "";
        try {
            Ringtone r = RingtoneManager.getRingtone(getContext(), u);
            if (r != null) name = r.getTitle(getContext());
        } catch (Exception ignored) {}
        o.put("uri", u.toString());
        o.put("name", name);
        call.resolve(o);
    }

    /* ---------------------------------------------------------- تایمر زنده در اعلان (کرنومتر خودِ اندروید؛ بدون مصرف باتری اضافه) */
    private static final int LIVE_ID = 7710;
    /* v285: حباب شناور خودکار: وقتی برنامه به پس‌زمینه می‌رود و تایمر زنده روشن است، بدون کمک جاوااسکریپت حباب را نشان بده */
    static boolean lvOn = false, lvRun = true, lvCd = false, bbOn = true;
    static long lvBase = 0;
    static String lvTitle = "DANI", lvText = "";

    /* عدد را حتی اگر اعشاری یا Double آمده باشد درست بخوان (قبلاً مقدار اعشاری به صفر/الان برمی‌گشت) */
    private static long lng(PluginCall call, String k, long d) {
        try { return (long) call.getData().getDouble(k); } catch (Exception e) { return d; }
    }

    /* v303: تنظیمات قفل تمرکز و حباب را برای وقتی که تایمر از بیرون اپ شروع می‌شود نگه می‌دارد */
    @PluginMethod
    public void cfgSet(PluginCall call) {
        try {
            getContext().getSharedPreferences("dani_cfg", Context.MODE_PRIVATE).edit()
                    .putBoolean("fl", call.getBoolean("fl", false))
                    .putString("fp", call.getString("fp", ""))
                    .putBoolean("bb", call.getBoolean("bb", true))
                    .putString("bs", call.getString("bs", "c"))
                    .putBoolean("bn", call.getBoolean("bn", true))
                    .putString("bc", call.getString("bc", "#f59e0b"))
                    .putFloat("bz", call.getFloat("bz", 0.8f)).apply();
        } catch (Exception ignored) {}
        call.resolve();
    }

    @PluginMethod
    public void bubbleEnable(PluginCall call) {
        bbOn = call.getBoolean("on", true);
        call.resolve();
    }

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        try {
            if (!lvOn || !bbOn || bbSnooze) return;
            long now = System.currentTimeMillis();
            long ms = lvCd ? Math.max(0, lvBase - now) : Math.max(0, now - lvBase);
            String label = lvTitle.startsWith("⏱ ") ? lvTitle.substring(2) : lvTitle;
            DaniBubble.show(getContext().getApplicationContext(), label, lvRun, lvCd, ms, lvText);
        } catch (Exception ignored) {}
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        bbSnooze = false;
        try { DaniBubble.hide(); } catch (Exception ignored) {}
    }

    private static String lvSub = "", lvColor = "", lvActs = "[]";
    private static long lvPaused = 0;
    static boolean bbSnooze = false, lvPv = false;

    /* صف رویدادهای تایمر که هنوز به برنامه نرسیده؛ تا خالی نشده، حالت جاوااسکریپت (کهنه) نباید اعلان/حباب را بازنویسی کند */
    static boolean timerPending(Context c) {
        try {
            String q = c.getSharedPreferences("dani_widget", Context.MODE_PRIVATE).getString("q", "[]");
            return q.contains("\"tstart:") || q.contains("\"tpause:") || q.contains("\"tresume:") || q.contains("\"tstop:") || q.contains("\"tcancel:");
        } catch (Exception e) { return false; }
    }

    private static long lng(JSObject o, String k, long d) {
        try { return (long) o.getDouble(k); } catch (Exception e) { return d; }
    }

    private static android.widget.RemoteViews liveViews(Context c, String name) {
        int lay = c.getResources().getIdentifier(name, "layout", c.getPackageName());
        int idT = c.getResources().getIdentifier("lv_t", "id", c.getPackageName());
        int idC = c.getResources().getIdentifier("lv_c", "id", c.getPackageName());
        int idX = c.getResources().getIdentifier("lv_x", "id", c.getPackageName());
        if (lay == 0 || idT == 0 || idC == 0 || idX == 0) return null;
        android.widget.RemoteViews rv = new android.widget.RemoteViews(c.getPackageName(), lay);
        rv.setTextViewText(idT, lvTitle + (lvSub.isEmpty() ? "" : "  ·  " + lvSub));
        if (lvRun) {
            long base = android.os.SystemClock.elapsedRealtime() - (System.currentTimeMillis() - lvBase);
            rv.setViewVisibility(idC, android.view.View.VISIBLE);
            rv.setViewVisibility(idX, android.view.View.GONE);
            if (Build.VERSION.SDK_INT >= 24) rv.setChronometerCountDown(idC, lvCd);
            rv.setChronometer(idC, base, null, true);
        } else {
            rv.setViewVisibility(idC, android.view.View.GONE);
            rv.setViewVisibility(idX, android.view.View.VISIBLE);
            rv.setTextViewText(idX, lvText.isEmpty() ? "⏸" : lvText);
        }
        return rv;
    }

    /* ساخت/به‌روزرسانی اعلان زنده از حالت ذخیره‌شده در حافظه */
    static void postLive(Context c) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel("dani-live-v1") == null) {
                NotificationChannel ch = new NotificationChannel("dani-live-v1", "DANI timer", NotificationManager.IMPORTANCE_LOW);
                ch.setSound(null, null);
                ch.enableVibration(false);
                nm.createNotificationChannel(ch);
            }
            android.app.Notification.Builder b = Build.VERSION.SDK_INT >= 26
                    ? new android.app.Notification.Builder(c, "dani-live-v1")
                    : new android.app.Notification.Builder(c);
            int ic = c.getResources().getIdentifier("ic_stat_dani", "drawable", c.getPackageName());
            b.setSmallIcon(ic != 0 ? ic : android.R.drawable.ic_lock_idle_alarm);
            b.setContentTitle(lvTitle);
            if (!lvText.isEmpty()) b.setContentText(lvText);
            b.setOngoing(true);
            b.setOnlyAlertOnce(true);
            b.setCategory(android.app.Notification.CATEGORY_PROGRESS);
            b.setVisibility(lvPv ? android.app.Notification.VISIBILITY_PRIVATE : android.app.Notification.VISIBILITY_PUBLIC);
            try { if (!lvColor.isEmpty()) b.setColor(android.graphics.Color.parseColor(lvColor)); } catch (Exception ignored) {}
            if (!lvSub.isEmpty()) b.setSubText(lvSub);
            b.setShowWhen(true);
            if (lvRun) {
                b.setWhen(lvBase);
                b.setUsesChronometer(true);
                if (Build.VERSION.SDK_INT >= 24) b.setChronometerCountDown(lvCd);
            } else {
                b.setShowWhen(false);
                b.setUsesChronometer(false);
            }
            /* v309: عدد بزرگ (۳۸sp) در حالت باز · v315: حالت جمع‌شده چیدمان کوتاه خودش را دارد تا عدد بریده نشود */
            try {
                if (Build.VERSION.SDK_INT >= 24) {
                    android.widget.RemoteViews small = liveViews(c, "dani_live_s"), big = liveViews(c, "dani_live");
                    if (small != null && big != null) {
                        b.setStyle(new android.app.Notification.DecoratedCustomViewStyle());
                        b.setCustomContentView(small);
                        b.setCustomBigContentView(big);
                    }
                }
            } catch (Throwable ignored) { }
            Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            int fl = Build.VERSION.SDK_INT >= 23 ? (android.app.PendingIntent.FLAG_UPDATE_CURRENT | android.app.PendingIntent.FLAG_IMMUTABLE) : android.app.PendingIntent.FLAG_UPDATE_CURRENT;
            if (li != null) b.setContentIntent(android.app.PendingIntent.getActivity(c, 7711, li, fl));
            org.json.JSONArray acts = new org.json.JSONArray(lvActs);
            for (int i = 0; i < acts.length() && i < 3; i++) {
                org.json.JSONObject o = acts.getJSONObject(i);
                String id = o.optString("id");
                if (id.equals("pause") || id.equals("resume") || id.equals("stop")) {
                    /* بدون باز شدن برنامه */
                    Intent bi = new Intent(c, DaniPinAction.class);
                    bi.setAction("dani.live." + id);
                    bi.setData(android.net.Uri.parse("dani://live/" + id));
                    b.addAction(0, o.optString("title"), android.app.PendingIntent.getBroadcast(c, 7730 + i, bi, fl));
                } else if (li != null) {
                    Intent ai = new Intent(li);
                    ai.setAction("dani.live." + id);
                    ai.putExtra("dani_live", id);
                    ai.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                    b.addAction(0, o.optString("title"), android.app.PendingIntent.getActivity(c, 7720 + i, ai, fl));
                }
            }
            if (lvPv) {
                /* نسخهٔ قفل صفحه: فقط عدد، بدون نام فعالیت */
                android.app.Notification.Builder pb = Build.VERSION.SDK_INT >= 26
                        ? new android.app.Notification.Builder(c, "dani-live-v1") : new android.app.Notification.Builder(c);
                pb.setSmallIcon(ic != 0 ? ic : android.R.drawable.ic_lock_idle_alarm);
                pb.setContentTitle("DANI");
                if (lvRun) {
                    pb.setWhen(lvBase);
                    pb.setUsesChronometer(true);
                    if (Build.VERSION.SDK_INT >= 24) pb.setChronometerCountDown(lvCd);
                } else {
                    pb.setContentText(lvText);
                }
                b.setPublicVersion(pb.build());
            }
            nm.notify(LIVE_ID, b.build());
        } catch (Exception ignored) {}
    }

    private static String mmssN(long ms) {
        long t = Math.max(0, (ms + 999) / 1000), h = t / 3600, m = (t / 60) % 60, s = t % 60;
        return h > 0 ? String.format("%d:%02d:%02d", h, m, s) : String.format("%02d:%02d", t / 60, s);
    }

    /* مکث / ادامه / پایان از اعلان یا حباب، بدون باز کردن برنامه. رویداد با زمان واقعی در صف می‌رود و برنامه موقع باز شدن اعمالش می‌کند. */
    static void liveAct(Context c, String act) {
        try {
            if (!lvOn) return;
            long now = System.currentTimeMillis();
            if (act.equals("pause") && lvRun) {
                lvPaused = lvCd ? Math.max(0, lvBase - now) : Math.max(0, now - lvBase);
                lvRun = false;
                lvText = "⏸  " + mmssN(lvPaused);
                DaniPin.queue(c, "tpause:" + now);
            } else if (act.equals("resume") && !lvRun) {
                lvBase = lvCd ? now + lvPaused : now - lvPaused;
                lvRun = true;
                lvText = "";
                DaniPin.queue(c, "tresume:" + now);
            } else if (act.equals("stop")) {
                DaniPin.queue(c, "tstop:" + now);
                DaniPin.mirror(c, "stop");
                lvOn = false;
                ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(LIVE_ID);
                DaniBubble.hide();
                try { DaniPin.show(c); } catch (Exception ignored) {}
                android.widget.Toast.makeText(c, "✅ " + lvTitle, android.widget.Toast.LENGTH_SHORT).show();
                return;
            } else return;
            DaniPin.mirror(c, act);
            try { String ac = lvRun ? "[{\"id\":\"pause\",\"title\":\"" + lvT[0] + "\"},{\"id\":\"stop\",\"title\":\"" + lvT[2] + "\"}]" : "[{\"id\":\"resume\",\"title\":\"" + lvT[1] + "\"},{\"id\":\"stop\",\"title\":\"" + lvT[2] + "\"}]"; lvActs = ac; } catch (Exception ignored) {}
            postLive(c);
            try { DaniPin.show(c); } catch (Exception ignored) {}
            if (DaniBubble.isShown()) {
                long ms = lvCd ? Math.max(0, lvBase - now) : Math.max(0, now - lvBase);
                if (!lvRun) ms = lvPaused;
                DaniBubble.show(c.getApplicationContext(), lvTitle, lvRun, lvCd, ms, "⏸ " + mmssN(lvPaused));
            }
        } catch (Exception ignored) {}
    }
    private static String[] lvT = {"Pause", "Resume", "End"};

    @PluginMethod
    public void liveStart(PluginCall call) {
        try {
            Context c = getContext();
            lvRun = call.getBoolean("running", true);
            lvCd = call.getBoolean("countdown", false);
            lvBase = lng(call.getData(), "base", System.currentTimeMillis());
            lvTitle = call.getString("title", "DANI");
            lvText = call.getString("text", "");
            lvSub = call.getString("sub", "");
            lvColor = call.getString("color", "");
            lvPv = call.getInt("pv", 0) != 0;
            JSArray acts = call.getArray("actions");
            lvActs = acts != null ? acts.toString() : "[]";
            try {
                org.json.JSONArray aa = new org.json.JSONArray(lvActs);
                for (int i = 0; i < aa.length(); i++) {
                    String id = aa.getJSONObject(i).optString("id"), t = aa.getJSONObject(i).optString("title");
                    if (id.equals("pause")) lvT[0] = t; else if (id.equals("resume")) lvT[1] = t; else if (id.equals("stop")) lvT[2] = t;
                }
            } catch (Exception ignored) {}
            if (!lvRun) {
                long ms = 0;
                try { ms = (long) call.getData().getDouble("pms"); } catch (Exception ignored) {}
                lvPaused = ms;
            }
            if (timerPending(c)) { call.resolve(); return; }
            lvOn = true;
            postLive(c);
            try { DaniPin.show(c); } catch (Exception ignored) {}
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    /* دکمه‌های اعلان تایمر (مکث/ادامه/پایان): برنامه را باز می‌کنند و رویداد liveAction را به جاوااسکریپت می‌فرستند */
    @Override
    public void load() {
        try { liveFrom(getActivity().getIntent()); } catch (Exception ignored) {}
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        liveFrom(intent);
    }

    private void liveFrom(Intent i) {
        if (i == null) return;
        String a = i.getStringExtra("dani_live");
        if (a == null || a.isEmpty()) return;
        i.removeExtra("dani_live");
        JSObject o = new JSObject();
        o.put("action", a);
        notifyListeners("liveAction", o, true);
    }

    @PluginMethod
    public void liveStop(PluginCall call) {
        try {
            NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
            nm.cancel(LIVE_ID);
        } catch (Exception ignored) {}
        lvOn = false;
        try { DaniPin.show(getContext()); } catch (Exception ignored) {}
        call.resolve();
    }

    /* ---------------------------------------------------------- حباب شناور تایمر */
    @PluginMethod
    public void bubbleCan(PluginCall call) {
        JSObject o = new JSObject();
        o.put("ok", DaniBubble.can(getContext()));
        call.resolve(o);
    }

    /* ---------------------------------------------------------- مصرف اپ‌ها (اختیاری؛ نیازمند «دسترسی به مصرف اپ‌ها») */
    @PluginMethod
    public void usageCan(PluginCall call) {
        JSObject r = new JSObject();
        boolean ok = false;
        try {
            android.app.AppOpsManager ao = (android.app.AppOpsManager) getContext().getSystemService(Context.APP_OPS_SERVICE);
            int mode = ao.checkOpNoThrow(android.app.AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), getContext().getPackageName());
            ok = mode == android.app.AppOpsManager.MODE_ALLOWED;
        } catch (Exception ignored) {}
        r.put("ok", ok);
        call.resolve(r);
    }

    @PluginMethod
    public void usagePerm(PluginCall call) {
        try {
            Intent i = new Intent(android.provider.Settings.ACTION_USAGE_ACCESS_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception ignored) {}
        call.resolve();
    }

    @PluginMethod
    public void usageTop(PluginCall call) {
        try {
            long from = (long) call.getData().getDouble("from"), to = (long) call.getData().getDouble("to");
            Context c = getContext();
            android.app.usage.UsageStatsManager um = (android.app.usage.UsageStatsManager) c.getSystemService(Context.USAGE_STATS_SERVICE);
            android.app.usage.UsageEvents ev = um.queryEvents(from, to);
            android.app.usage.UsageEvents.Event e = new android.app.usage.UsageEvents.Event();
            java.util.HashMap<String, Long> tot = new java.util.HashMap<String, Long>(), st = new java.util.HashMap<String, Long>();
            while (ev.hasNextEvent()) {
                ev.getNextEvent(e);
                String p = e.getPackageName();
                int t = e.getEventType();
                if (t == android.app.usage.UsageEvents.Event.MOVE_TO_FOREGROUND) st.put(p, e.getTimeStamp());
                else if (t == android.app.usage.UsageEvents.Event.MOVE_TO_BACKGROUND && st.containsKey(p)) {
                    long d = e.getTimeStamp() - st.remove(p);
                    if (d > 0) tot.put(p, (tot.containsKey(p) ? tot.get(p) : 0L) + d);
                }
            }
            for (java.util.Map.Entry<String, Long> en : st.entrySet()) {
                long d = to - en.getValue();
                if (d > 0) tot.put(en.getKey(), (tot.containsKey(en.getKey()) ? tot.get(en.getKey()) : 0L) + d);
            }
            java.util.ArrayList<java.util.Map.Entry<String, Long>> L = new java.util.ArrayList<java.util.Map.Entry<String, Long>>(tot.entrySet());
            java.util.Collections.sort(L, new java.util.Comparator<java.util.Map.Entry<String, Long>>() {
                public int compare(java.util.Map.Entry<String, Long> a, java.util.Map.Entry<String, Long> b) { return Long.compare(b.getValue(), a.getValue()); }
            });
            JSArray arr = new JSArray();
            android.content.pm.PackageManager pm = c.getPackageManager();
            for (java.util.Map.Entry<String, Long> en : L) {
                if (arr.length() >= 3) break;
                String p = en.getKey();
                long min = Math.round(en.getValue() / 60000.0);
                if (min < 1 || p.equals(c.getPackageName()) || p.equals("com.android.systemui") || p.contains("launcher") || p.contains("inputmethod") || p.equals("android")) continue;
                String name;
                try { name = String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(p, 0))); }
                catch (Exception x) { name = p.substring(p.lastIndexOf('.') + 1); }
                org.json.JSONObject o = new org.json.JSONObject();
                o.put("n", name);
                o.put("m", min);
                arr.put(o);
            }
            JSObject r = new JSObject();
            r.put("apps", arr);
            call.resolve(r);
        } catch (Exception ex) {
            call.reject(String.valueOf(ex.getMessage()), ex);
        }
    }

    /* تایپ زنده با صدا داخل خود برنامه (مثل ChatGPT/Claude): بدون پنجرهٔ گوگل؛ متن نیمه‌کاره با رویداد speechPartial می‌آید و پایان با speechEnd */
    private android.speech.SpeechRecognizer sr;
    private String srLang = "fa-IR";
    private int srTry = 0;
    private boolean srOffline = false;

    @PluginMethod
    public void speechStart(PluginCall call) {
        srLang = call.getString("lang", "fa-IR");
        srOffline = Boolean.TRUE.equals(call.getBoolean("offline", false));
        srTry = 0;
        if (getPermissionState("mic") != PermissionState.GRANTED) {
            requestPermissionForAlias("mic", call, "micPerm");
            return;
        }
        doListen(call);
    }

    @PermissionCallback
    private void micPerm(PluginCall call) {
        if (getPermissionState("mic") == PermissionState.GRANTED) doListen(call);
        else { JSObject r = new JSObject(); r.put("ok", false); r.put("reason", "denied"); call.resolve(r); }
    }

    private void doListen(final PluginCall call) {
        final Context c = getContext();
        new Handler(Looper.getMainLooper()).post(new Runnable() {
            public void run() {
                JSObject r = new JSObject();
                try {
                    if (!android.speech.SpeechRecognizer.isRecognitionAvailable(c)) { r.put("ok", false); r.put("reason", "na"); if (call != null) call.resolve(r); return; }
                    if (sr != null) { try { sr.destroy(); } catch (Exception ignored) {} sr = null; }
                    sr = null;
                    if (srTry == 0) {
                        try { sr = android.speech.SpeechRecognizer.createSpeechRecognizer(c, new android.content.ComponentName("com.google.android.googlequicksearchbox", "com.google.android.voicesearch.serviceapi.GoogleRecognitionService")); } catch (Exception ignored) { sr = null; }
                    }
                    if (sr == null) sr = android.speech.SpeechRecognizer.createSpeechRecognizer(c);
                    sr.setRecognitionListener(new android.speech.RecognitionListener() {
                        public void onReadyForSpeech(Bundle b) {}
                        public void onBeginningOfSpeech() {}
                        public void onRmsChanged(float v) {}
                        public void onBufferReceived(byte[] b) {}
                        public void onEndOfSpeech() {}
                        public void onEvent(int t, Bundle b) {}
                        public void onPartialResults(Bundle b) {
                            java.util.ArrayList<String> L = b.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION);
                            if (L != null && !L.isEmpty()) { JSObject o = new JSObject(); o.put("text", L.get(0)); notifyListeners("speechPartial", o); }
                        }
                        public void onResults(Bundle b) {
                            java.util.ArrayList<String> L = b.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION);
                            JSObject o = new JSObject();
                            o.put("text", (L != null && !L.isEmpty()) ? L.get(0) : "");
                            o.put("ok", true);
                            notifyListeners("speechEnd", o);
                            try { sr.destroy(); } catch (Exception ignored) {}
                            sr = null;
                        }
                        public void onError(int e) {
                            if (srTry == 0 && (e == 5 || e == 11 || e == 12 || e == 13 || e == 3 || e == 8)) {
                                /* سرویس گوگل جواب نداد → یک بار با سرویس پیش‌فرض گوشی امتحان کن */
                                srTry = 1;
                                try { sr.destroy(); } catch (Exception ignored) {}
                                sr = null;
                                doListen(null);
                                return;
                            }
                            JSObject o = new JSObject();
                            o.put("text", "");
                            o.put("ok", e == android.speech.SpeechRecognizer.ERROR_NO_MATCH || e == android.speech.SpeechRecognizer.ERROR_SPEECH_TIMEOUT);
                            o.put("err", e);
                            notifyListeners("speechEnd", o);
                            try { sr.destroy(); } catch (Exception ignored) {}
                            sr = null;
                        }
                    });
                    Intent i = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, srLang);
                    i.putExtra(android.speech.RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                    if (srOffline) i.putExtra(android.speech.RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
                    i.putExtra(android.speech.RecognizerIntent.EXTRA_CALLING_PACKAGE, c.getPackageName());
                    sr.startListening(i);
                    r.put("ok", true);
                    if (call != null) call.resolve(r);
                } catch (Exception e) {
                    r.put("ok", false);
                    r.put("reason", "err");
                    if (call != null) call.resolve(r);
                }
            }
        });
    }

    @PluginMethod
    public void speechStop(final PluginCall call) {
        new Handler(Looper.getMainLooper()).post(new Runnable() {
            public void run() {
                try { if (sr != null) sr.stopListening(); } catch (Exception ignored) {}
                call.resolve();
            }
        });
    }

    /* ---------------------------------------------------------- تایپ با صدا (پنجرهٔ تشخیص گفتار خود اندروید؛ اگر بستهٔ فارسی آفلاین نصب باشد بدون اینترنت کار می‌کند) */
    @PluginMethod
    public void speech(PluginCall call) {
        try {
            Intent i = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, call.getString("lang", "fa-IR"));
            i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            startActivityForResult(call, i, "speechDone");
        } catch (Exception e) {
            JSObject r = new JSObject();
            r.put("text", "");
            r.put("ok", false);
            call.resolve(r);
        }
    }

    @ActivityCallback
    private void speechDone(PluginCall call, ActivityResult res) {
        if (call == null) return;
        JSObject r = new JSObject();
        String t = "";
        try {
            if (res.getResultCode() == Activity.RESULT_OK && res.getData() != null) {
                java.util.ArrayList<String> L = res.getData().getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
                if (L != null && !L.isEmpty()) t = L.get(0);
            }
        } catch (Exception ignored) {}
        r.put("text", t);
        r.put("ok", true);
        call.resolve(r);
    }

    /* ---------------------------------------------------------- قفل تمرکز (فهرست اپ‌ها + شروع/توقف) */
    @PluginMethod
    public void appsList(PluginCall call) {
        try {
            android.content.pm.PackageManager pm = getContext().getPackageManager();
            Intent q = new Intent(Intent.ACTION_MAIN);
            q.addCategory(Intent.CATEGORY_LAUNCHER);
            java.util.List<android.content.pm.ResolveInfo> L = pm.queryIntentActivities(q, 0);
            java.util.TreeMap<String, String> M = new java.util.TreeMap<String, String>();
            for (android.content.pm.ResolveInfo ri : L) {
                String p = ri.activityInfo.packageName;
                if (p.equals(getContext().getPackageName())) continue;
                M.put(String.valueOf(ri.loadLabel(pm)) + "\u0000" + p, p);
            }
            JSArray arr = new JSArray();
            for (java.util.Map.Entry<String, String> en : M.entrySet()) {
                org.json.JSONObject o = new org.json.JSONObject();
                o.put("n", en.getKey().substring(0, en.getKey().indexOf('\u0000')));
                o.put("p", en.getValue());
                try {
                    android.graphics.drawable.Drawable dr = pm.getApplicationIcon(en.getValue());
                    android.graphics.Bitmap bm = android.graphics.Bitmap.createBitmap(64, 64, android.graphics.Bitmap.Config.ARGB_8888);
                    android.graphics.Canvas cv = new android.graphics.Canvas(bm);
                    dr.setBounds(0, 0, 64, 64);
                    dr.draw(cv);
                    java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                    bm.compress(android.graphics.Bitmap.CompressFormat.PNG, 90, bo);
                    o.put("i", android.util.Base64.encodeToString(bo.toByteArray(), android.util.Base64.NO_WRAP));
                } catch (Throwable ignored) { }
                arr.put(o);
            }
            JSObject r = new JSObject();
            r.put("apps", arr);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    @PluginMethod
    public void focusStart(PluginCall call) {
        try {
            java.util.HashSet<String> set = new java.util.HashSet<String>();
            JSArray a = call.getArray("pkgs");
            if (a != null) for (int i = 0; i < a.length(); i++) set.add(a.getString(i));
            DaniFocus.start(getContext(), set, call.getString("title", ""));
        } catch (Exception ignored) {}
        call.resolve();
    }

    @PluginMethod
    public void focusStop(PluginCall call) {
        try { DaniFocus.stop(); } catch (Exception ignored) {}
        call.resolve();
    }

    /* ---------------------------------------------------------- تبدیل آفلاین Vosk (اختیاری؛ از طریق reflection تا بدون ماژول هم کامپایل شود) */
    public void emit(String ev, JSObject o) { notifyListeners(ev, o); }

    private Class<?> voskCls() {
        try { return Class.forName(getClass().getPackage().getName() + ".DaniVosk"); } catch (Throwable t) { return null; }
    }

    @PluginMethod
    public void voskState(PluginCall call) {
        JSObject r = new JSObject();
        boolean avail = false, ready = false;
        try {
            Class<?> k = voskCls();
            if (k != null) { avail = true; ready = (Boolean) k.getMethod("ready", Context.class).invoke(null, getContext()); }
        } catch (Throwable ignored) {}
        r.put("avail", avail);
        r.put("ready", ready);
        call.resolve(r);
    }

    private boolean voskRunOp(String op, String uri) {
        try {
            Class<?> k = voskCls();
            if (k == null) return false;
            k.getMethod("run", Context.class, DaniNativePlugin.class, String.class, String.class).invoke(null, getContext(), this, op, uri);
            return true;
        } catch (Throwable t) { return false; }
    }

    @PluginMethod
    public void voskModel(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ok", voskRunOp("model", ""));
        call.resolve(r);
    }

    @PluginMethod
    public void voskPick(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("*/*");
            i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"audio/*", "video/*", "application/ogg"});
            startActivityForResult(call, i, "voskPicked");
        } catch (Exception e) {
            JSObject r = new JSObject();
            r.put("ok", false);
            call.resolve(r);
        }
    }

    @ActivityCallback
    private void voskPicked(PluginCall call, ActivityResult res) {
        if (call == null) return;
        JSObject r = new JSObject();
        boolean ok = false;
        try {
            if (res.getResultCode() == Activity.RESULT_OK && res.getData() != null && res.getData().getData() != null) {
                ok = voskRunOp("file", res.getData().getData().toString());
            }
        } catch (Exception ignored) {}
        r.put("ok", ok);
        call.resolve(r);
    }

    @PluginMethod
    public void bubblePerm(PluginCall call) {
        DaniBubble.askPerm(getContext());
        call.resolve();
    }

    @PluginMethod
    public void bubbleShow(final PluginCall call) {
        final Context c = getContext().getApplicationContext();
        final String label = call.getString("label", "DANI");
        final boolean running = call.getBoolean("running", true);
        final boolean cd = call.getBoolean("countdown", false);
        final long ms = lng(call, "ms", 0L);
        final String pt = call.getString("paused", "");
        final float zz = call.getFloat("z", 0.8f);
        if (bbSnooze || timerPending(c)) { call.resolve(); return; }
        DaniBubble.bStyle = call.getString("style", "c");
        DaniBubble.bName = call.getInt("name", 1) != 0;
        DaniBubble.bColor = call.getString("color", "#f59e0b");
        new Handler(Looper.getMainLooper()).post(new Runnable() {
            public void run() { DaniBubble.zs = Math.max(0.3f, Math.min(1.2f, zz)) / 0.8f; DaniBubble.show(c, label, running, cd, ms, pt); }
        });
        call.resolve();
    }

    @PluginMethod
    public void bubbleHide(PluginCall call) {
        new Handler(Looper.getMainLooper()).post(new Runnable() {
            public void run() { DaniBubble.hide(); }
        });
        call.resolve();
    }

    /* ---------------------------------------------------------- ویجت صفحه‌ی خانه */
    @PluginMethod
    public void widgetSet(PluginCall call) {
        try {
            Context c = getContext();
            c.getSharedPreferences("dani_widget", Context.MODE_PRIVATE).edit()
                    .putString("l1", call.getString("l1", ""))
                    .putString("l2", call.getString("l2", ""))
                    .putString("l3", call.getString("l3", ""))
                    .putString("hb", call.getString("hb", "[]"))
                    .putString("dn", call.getString("dn", ""))
                    .putString("du", call.getString("du", ""))
                    .putString("dt", call.getString("dt", ""))
                    .putString("dc", call.getString("dc", "#8AB4FF"))
                    .putString("qt", call.getString("qt", ""))
                    .putInt("qp", call.getInt("qp", -1))
                    .putString("nx", call.getString("nx", ""))
                    .putString("sk", call.getString("sk", ""))
                    .putString("wx", call.getString("wx", "{}"))
                    .apply();
            DaniWidget.refresh(c);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    /* صف دکمه‌های ویجت (تیک عادت، +۱۵ دقیقه) را برمی‌گرداند و خالی می‌کند */
    @PluginMethod
    public void widgetPop(PluginCall call) {
        try {
            android.content.SharedPreferences sp = getContext().getSharedPreferences("dani_widget", Context.MODE_PRIVATE);
            String q = sp.getString("q", "[]");
            sp.edit().putString("q", "[]").apply();
            JSObject r = new JSObject();
            r.put("q", q);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    /* ---------------------------------------------------------- همگام‌سازی با یک فایل (پوشه‌ی Drive/Syncthing/…) */
    @PluginMethod
    public void syncPick(PluginCall call) {
        Intent i;
        if (call.getBoolean("create", false)) {
            i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.setType("application/json");
            i.putExtra(Intent.EXTRA_TITLE, "dani-sync.json");
        } else {
            i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            i.setType("*/*");
        }
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        startActivityForResult(call, i, "syncDone");
    }

    @ActivityCallback
    private void syncDone(PluginCall call, ActivityResult res) {
        if (call == null) return;
        JSObject o = new JSObject();
        Intent d = res.getData();
        if (res.getResultCode() != Activity.RESULT_OK || d == null || d.getData() == null) {
            o.put("cancelled", true);
            call.resolve(o);
            return;
        }
        Uri u = d.getData();
        try {
            getContext().getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        } catch (Exception ignored) {}
        o.put("uri", u.toString());
        call.resolve(o);
    }

    @PluginMethod
    public void syncRead(PluginCall call) {
        try {
            Uri u = Uri.parse(call.getString("uri", ""));
            java.io.InputStream in = getContext().getContentResolver().openInputStream(u);
            java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
            if (in != null) {
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                in.close();
            }
            JSObject o = new JSObject();
            o.put("text", bo.toString("UTF-8"));
            call.resolve(o);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    @PluginMethod
    public void syncWrite(PluginCall call) {
        try {
            Uri u = Uri.parse(call.getString("uri", ""));
            java.io.OutputStream out = getContext().getContentResolver().openOutputStream(u, "wt");
            if (out == null) throw new Exception("cannot open");
            out.write(call.getString("text", "").getBytes("UTF-8"));
            out.flush();
            out.close();
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()), e);
        }
    }

    /* ---------------------------------------------------------- متن به گفتار (v170) */
    private void ttsSay(String text, String lang, float rate, String voiceName, PluginCall call) {
        JSObject o = new JSObject();
        try {
            java.util.Locale loc = java.util.Locale.forLanguageTag(lang);
            int r = tts.setLanguage(loc);
            if (r == android.speech.tts.TextToSpeech.LANG_MISSING_DATA || r == android.speech.tts.TextToSpeech.LANG_NOT_SUPPORTED) {
                o.put("ok", false);
                o.put("reason", "lang");
                call.resolve(o);
                return;
            }
            if (voiceName != null && voiceName.length() > 0) {
                try {
                    java.util.Set<android.speech.tts.Voice> vs = tts.getVoices();
                    if (vs != null) for (android.speech.tts.Voice vv : vs) {
                        if (voiceName.equals(vv.getName())) { tts.setVoice(vv); break; }
                    }
                } catch (Throwable ignored) { }
            }
            tts.setSpeechRate(rate);
            tts.speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "dani");
            o.put("ok", true);
            call.resolve(o);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void ttsSpeak(final PluginCall call) {
        final String text = call.getString("text", "");
        final String lang = call.getString("lang", "en-US");
        Float rt = call.getFloat("rate", 0.9f);
        final float rate = (rt == null) ? 0.9f : rt.floatValue();
        final String voiceName = call.getString("voice", "");
        if (text == null || text.trim().length() == 0) {
            call.reject("empty");
            return;
        }
        try {
            if (tts != null && ttsReady) {
                ttsSay(text, lang, rate, voiceName, call);
                return;
            }
            if (ttsIniting) {
                JSObject b = new JSObject();
                b.put("ok", false);
                b.put("reason", "busy");
                call.resolve(b);
                return;
            }
            ttsIniting = true;
            tts = new android.speech.tts.TextToSpeech(getContext().getApplicationContext(), new android.speech.tts.TextToSpeech.OnInitListener() {
                @Override
                public void onInit(int status) {
                    ttsIniting = false;
                    if (status != android.speech.tts.TextToSpeech.SUCCESS) {
                        ttsReady = false;
                        tts = null;
                        JSObject f = new JSObject();
                        f.put("ok", false);
                        f.put("reason", "init");
                        call.resolve(f);
                        return;
                    }
                    ttsReady = true;
                    ttsSay(text, lang, rate, voiceName, call);
                }
            });
        } catch (Exception e) {
            ttsIniting = false;
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    /* v204: فهرست صداهای نصب‌شده‌ی موتور متن‌به‌گفتار برای یک زبان */
    private void ttsList(String lang, PluginCall call) {
        JSObject o = new JSObject();
        try {
            com.getcapacitor.JSArray arr = new com.getcapacitor.JSArray();
            java.util.Set<android.speech.tts.Voice> vs = tts.getVoices();
            String base = lang.split("-")[0].toLowerCase();
            if (vs != null) for (android.speech.tts.Voice vv : vs) {
                if (!vv.getLocale().getLanguage().equalsIgnoreCase(base)) continue;
                JSObject j = new JSObject();
                j.put("name", vv.getName());
                j.put("loc", vv.getLocale().toLanguageTag());
                j.put("q", vv.getQuality());
                j.put("net", vv.isNetworkConnectionRequired());
                arr.put(j);
            }
            o.put("voices", arr);
            o.put("ok", true);
            call.resolve(o);
        } catch (Throwable e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void ttsVoices(final PluginCall call) {
        final String lang = call.getString("lang", "en-US");
        try {
            if (tts != null && ttsReady) { ttsList(lang, call); return; }
            if (ttsIniting) {
                JSObject b = new JSObject();
                b.put("ok", false);
                b.put("reason", "busy");
                call.resolve(b);
                return;
            }
            ttsIniting = true;
            tts = new android.speech.tts.TextToSpeech(getContext().getApplicationContext(), new android.speech.tts.TextToSpeech.OnInitListener() {
                @Override
                public void onInit(int status) {
                    ttsIniting = false;
                    if (status != android.speech.tts.TextToSpeech.SUCCESS) {
                        ttsReady = false;
                        tts = null;
                        JSObject f = new JSObject();
                        f.put("ok", false);
                        f.put("reason", "init");
                        call.resolve(f);
                        return;
                    }
                    ttsReady = true;
                    ttsList(lang, call);
                }
            });
        } catch (Exception e) {
            ttsIniting = false;
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void ttsStop(PluginCall call) {
        try {
            if (tts != null && ttsReady) {
                tts.stop();
            }
        } catch (Exception ignored) {
        }
        call.resolve();
    }

    @PluginMethod
    public void ttsInstall(PluginCall call) {
        try {
            Intent i = new Intent(android.speech.tts.TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void ttsSettings(PluginCall call) {
        try {
            Intent i = new Intent("com.android.settings.TTS_SETTINGS");
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }
}
