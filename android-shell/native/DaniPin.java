package app.dani.planner;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/* پنل سریع پین‌شده (v99): اعلان اختصاصی با دکمه‌های «آیکون بالا، نام پایین».
   حالت آماده: تا ۴ فعالیت (یک لمس = شروع شمارش) + یادداشت + باز کردن برنامه.
   حالت شمارش: شمارنده‌ی بزرگ + مکث/ادامه، پایان و ثبت، لغو، باز کردن.
   نتیجه‌ها در صف dani_widget.q می‌روند و دفعه‌ی بعد که برنامه باز شود با widgetPop اعمال می‌شوند.
   هیچ متن ماندگاری در اعلان نمی‌ماند؛ بازخورد فقط با Toast کوتاه است. */
public final class DaniPin {
    public static final int ID = 7790;
    static final String CH = "dani-pin-v2";

    static SharedPreferences sp(Context c) { return c.getSharedPreferences("dani_pin", Context.MODE_PRIVATE); }

    static int flags() {
        int f = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) f |= PendingIntent.FLAG_IMMUTABLE;
        return f;
    }

    static PendingIntent bc(Context c, String a, String key, int rc, String id, String n) {
        Intent i = new Intent(c, DaniPinAction.class);
        i.setAction("dani.pin." + a);
        i.setData(Uri.parse("dani://pin/" + a + "/" + key));
        if (id != null) i.putExtra("id", id);
        if (n != null) i.putExtra("n", n);
        return PendingIntent.getBroadcast(c, rc, i, flags());
    }

    static String mmss(long ms) {
        long s = Math.max(0, ms / 1000);
        return String.format("%d:%02d", s / 60, s % 60);
    }

    static int rid(Context c, String name, String type) { return c.getResources().getIdentifier(name, type, c.getPackageName()); }

    /* یک دکمه‌ی اعلان: ایموجی روی دایره‌ی رنگی + نام زیرش */
    static void slot(Context c, RemoteViews rv, int i, String emoji, String label, int color, PendingIntent pi, boolean labels) {
        rv.setViewVisibility(rid(c, "pn_s" + i, "id"), 0);
        rv.setTextViewText(rid(c, "pn_e" + i, "id"), emoji);
        rv.setInt(rid(c, "pn_c" + i, "id"), "setColorFilter", color);
        rv.setTextViewText(rid(c, "pn_l" + i, "id"), label);
        rv.setViewVisibility(rid(c, "pn_l" + i, "id"), labels ? 0 : 8);
        rv.setOnClickPendingIntent(rid(c, "pn_s" + i, "id"), pi);
    }

    static RemoteViews build(Context c, SharedPreferences s, boolean big) {
        RemoteViews rv = new RemoteViews(c.getPackageName(), rid(c, "dani_pin", "layout"));
        for (int i = 1; i <= 6; i++) rv.setViewVisibility(rid(c, "pn_s" + i, "id"), 8);
        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        PendingIntent home = li == null ? null : PendingIntent.getActivity(c, 7791, li, flags());
        String run = s.getString("rid", "");
        rv.setViewVisibility(rid(c, "pn_hd", "id"), 8);
        rv.setTextViewText(rid(c, "pn_hd", "id"), "DANI  ·  شروع سریع");
        int GRAY = Color.parseColor("#8A94A6");
        if (!run.isEmpty()) {
            boolean paused = s.getBoolean("paused", false);
            rv.setViewVisibility(rid(c, "pn_top", "id"), 0);
            rv.setTextViewText(rid(c, "pn_nm", "id"), s.getString("rn", ""));
            if (paused) {
                rv.setViewVisibility(rid(c, "pn_chr", "id"), 8);
                rv.setViewVisibility(rid(c, "pn_tt", "id"), 0);
                rv.setTextViewText(rid(c, "pn_tt", "id"), "⏸ " + mmss(s.getLong("acc", 0)));
            } else {
                rv.setViewVisibility(rid(c, "pn_tt", "id"), 8);
                rv.setViewVisibility(rid(c, "pn_chr", "id"), 0);
                long el = System.currentTimeMillis() - s.getLong("base", System.currentTimeMillis());
                rv.setChronometer(rid(c, "pn_chr", "id"), SystemClock.elapsedRealtime() - el, null, true);
            }
            if (big) {
                if (paused) slot(c, rv, 1, "▶", "ادامه", Color.parseColor("#438DF5"), bc(c, "resume", "r", 7802, null, null), true);
                else slot(c, rv, 1, "⏸", "مکث", Color.parseColor("#438DF5"), bc(c, "pause", "p", 7802, null, null), true);
                slot(c, rv, 2, "⏹", "پایان", Color.parseColor("#2E9E6B"), bc(c, "stop", "s", 7803, null, null), true);
                slot(c, rv, 3, "✖", "لغو", Color.parseColor("#D9534F"), bc(c, "cancel", "x", 7804, null, null), true);
                if (home != null) slot(c, rv, 4, "🏠", "باز کردن", GRAY, home, true);
            }
        } else {
            rv.setViewVisibility(rid(c, "pn_top", "id"), 8);
            /* v311: دکمه‌ها و ترتیبشان از تنظیمات برنامه می‌آید (btns)؛ خالی = همان شش دکمهٔ پیش‌فرض */
            String cfg = s.getString("btns", "");
            if (cfg.isEmpty()) cfg = "start,note,done,rest,waste,voice";
            int n = 0;
            for (String k : cfg.split(",")) {
                if (n >= 6) break;
                if (k.equals("start")) {
                    Intent pk = new Intent(c, DaniQuickActivity.class);
                    pk.putExtra("mode", "timer");
                    pk.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS);
                    slot(c, rv, ++n, "▶", "شروع", Color.parseColor("#438DF5"), PendingIntent.getActivity(c, 7806, pk, flags()), big);
                } else if (k.equals("note")) {
                    Intent qi = new Intent(c, DaniQuickActivity.class);
                    qi.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS);
                    slot(c, rv, ++n, "📝", "یادداشت", Color.parseColor("#F0A23A"), PendingIntent.getActivity(c, 7805, qi, flags()), big);
                } else if (k.equals("done")) {
                    slot(c, rv, ++n, "✅", "انجام شد", Color.parseColor("#2E9E6B"), bc(c, "done", "d", 7807, null, null), big);
                } else if (k.equals("rest")) {
                    slot(c, rv, ++n, "☕", "استراحت", Color.parseColor("#B07CC6"), bc(c, "rest", "r", 7808, null, null), big);
                } else if (k.equals("waste")) {
                    slot(c, rv, ++n, "📱", "تلف شد", Color.parseColor("#D9534F"), bc(c, "waste", "w", 7809, null, null), big);
                } else if (k.equals("voice")) {
                    Intent vi = new Intent(c, DaniQuickActivity.class);
                    vi.putExtra("voice", true);
                    vi.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS);
                    slot(c, rv, ++n, "🎤", "ویس", GRAY, PendingIntent.getActivity(c, 7812, vi, flags()), big);
                } else if (k.equals("open") && home != null) {
                    slot(c, rv, ++n, "🏠", "باز کردن", GRAY, home, true);
                }
            }
        }
        return rv;
    }

    public static void show(Context c) {
        try {
            SharedPreferences s = sp(c);
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (!s.getBoolean("on", false) || Build.VERSION.SDK_INT < 24) { nm.cancel(ID); return; }
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "DANI quick panel", NotificationManager.IMPORTANCE_LOW);
                ch.setSound(null, null);
                ch.enableVibration(false);
                nm.createNotificationChannel(ch);
            }
            /* v299: وقتی «تایمر زنده در اعلان» روشن است و تایمر کار می‌کند، همان اعلان زنده کافی است؛ دو اعلان تکراری نشان نده */
            if (!s.getString("rid", "").isEmpty() && DaniNativePlugin.lvOn) { nm.cancel(ID); return; }
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
            int ic = rid(c, "ic_stat_dani", "drawable");
            b.setSmallIcon(ic != 0 ? ic : android.R.drawable.ic_lock_idle_alarm);
            b.setOngoing(true);
            b.setOnlyAlertOnce(true);
            b.setShowWhen(false);
            b.setStyle(new Notification.DecoratedCustomViewStyle());
            boolean running = !s.getString("rid", "").isEmpty();
            b.setCustomContentView(build(c, s, false));
            b.setCustomBigContentView(build(c, s, true));
            Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (li != null) b.setContentIntent(PendingIntent.getActivity(c, 7792, li, flags()));
            nm.notify(ID, b.build());
        } catch (Exception ex) {
            /* v310: اگر ساخت پنل خطا داد، حداقل یک اعلان ساده با متن خطا نشان بده تا بی‌صدا ناپدید نشود */
            try {
                NotificationManager nm2 = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
                Notification.Builder b2 = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
                b2.setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle("DANI · پنل سریع").setContentText(String.valueOf(ex)).setOngoing(true);
                nm2.notify(ID, b2.build());
            } catch (Exception ignored2) { }
        }
    }

    /* v315: مکث/ادامه/پایان از حباب یا اعلان زنده، حالت پنل سریع را هم عوض کند؛ وگرنه پنلِ کهنه همچنان می‌شمرد */
    static void mirror(Context c, String act) {
        SharedPreferences s = sp(c);
        if (s.getString("rid", "").isEmpty()) return;
        long now = System.currentTimeMillis();
        boolean paused = s.getBoolean("paused", false);
        if (act.equals("pause") && !paused) s.edit().putLong("acc", now - s.getLong("base", now)).putBoolean("paused", true).apply();
        else if (act.equals("resume") && paused) s.edit().putLong("base", now - s.getLong("acc", 0)).putBoolean("paused", false).apply();
        else if (act.equals("stop")) { s.edit().remove("rid").remove("rn").putBoolean("paused", false).apply(); endTmp(c); }
    }

    static void queue(Context c, String q) {
        try {
            SharedPreferences w = c.getSharedPreferences("dani_widget", Context.MODE_PRIVATE);
            JSONArray a = new JSONArray(w.getString("q", "[]"));
            if (a.length() < 100) a.put(q);
            w.edit().putString("q", a.toString()).apply();
        } catch (Exception ignored) { }
    }

    public static void start(Context c, String id, String name) {
        long now = System.currentTimeMillis();
        sp(c).edit().putString("rid", id).putString("rn", name).putLong("base", now).putLong("t0", now).putLong("acc", 0).putBoolean("paused", false).apply();
        queue(c, "tstart:" + id + ":" + now);
        show(c);
        side(c);
    }

    /* v285: شروع از میان‌بر آیکون، حتی اگر «پنل سریع» خاموش باشد؛ با پایان/لغو دوباره خاموش می‌شود */
    public static void quickStart(Context c, String id, String name) {
        SharedPreferences s = sp(c);
        if (!s.getBoolean("on", false)) s.edit().putBoolean("on", true).putBoolean("tmp", true).apply();
        start(c, id, name);
    }

    static void endTmp(Context c) {
        SharedPreferences s = sp(c);
        if (s.getBoolean("tmp", false)) s.edit().putBoolean("on", false).putBoolean("tmp", false).apply();
    }

    public static void pause(Context c) {
        SharedPreferences s = sp(c);
        if (s.getString("rid", "").isEmpty() || s.getBoolean("paused", false)) return;
        s.edit().putLong("acc", System.currentTimeMillis() - s.getLong("base", 0)).putBoolean("paused", true).apply();
        queue(c, "tpause:" + System.currentTimeMillis());
        show(c);
        side(c);
    }

    public static void resume(Context c) {
        SharedPreferences s = sp(c);
        if (!s.getBoolean("paused", false)) return;
        s.edit().putLong("base", System.currentTimeMillis() - s.getLong("acc", 0)).putBoolean("paused", false).apply();
        queue(c, "tresume:" + System.currentTimeMillis());
        show(c);
        side(c);
    }

    /* پیام کوتاه برای Toast برمی‌گرداند (در اعلان نمی‌ماند) */
    public static String stop(Context c) {
        SharedPreferences s = sp(c);
        String rid = s.getString("rid", "");
        if (rid.isEmpty()) return "";
        long el = s.getBoolean("paused", false) ? s.getLong("acc", 0) : System.currentTimeMillis() - s.getLong("base", 0);
        long min = Math.round(el / 60000.0);
        String msg;
        if (el < 30000) {
            queue(c, "tcancel:" + System.currentTimeMillis());
            msg = "لغو شد (کمتر از نیم‌دقیقه)";
        } else {
            if (min < 1) min = 1;
            queue(c, "tstop:" + System.currentTimeMillis());
            msg = "✅ " + min + " دقیقه ثبت شد: " + s.getString("rn", "");
        }
        s.edit().remove("rid").remove("rn").putBoolean("paused", false).apply();
        endTmp(c);
        show(c);
        side(c);
        return msg;
    }

    public static void cancelRun(Context c) {
        queue(c, "tcancel:" + System.currentTimeMillis());
        sp(c).edit().remove("rid").remove("rn").putBoolean("paused", false).apply();
        endTmp(c);
        show(c);
        side(c);
    }

    /* v303: تایمری که از شورتکات/اعلان شروع می‌شود، بدون باز شدن برنامه هم حباب و قفل تمرکز را راه بیندازد */
    static void side(final Context c0) {
        final Context c = c0.getApplicationContext();
        new android.os.Handler(android.os.Looper.getMainLooper()).post(new Runnable() {
            public void run() {
                try {
                    SharedPreferences s = sp(c), g = c.getSharedPreferences("dani_cfg", Context.MODE_PRIVATE);
                    String rid = s.getString("rid", "");
                    boolean paused = s.getBoolean("paused", false);
                    if (rid.isEmpty()) {
                        DaniFocus.stop();
                        DaniBubble.hide();
                        return;
                    }
                    if (g.getBoolean("fl", false) && !paused) {
                        java.util.HashSet<String> set = new java.util.HashSet<String>();
                        for (String k : g.getString("fp", "").split(",")) if (!k.trim().isEmpty()) set.add(k.trim());
                        if (!set.isEmpty()) DaniFocus.start(c, set, s.getString("rn", ""));
                    } else DaniFocus.stop();
                    if (g.getBoolean("bb", true) && !DaniNativePlugin.bbSnooze) {
                        long el = paused ? s.getLong("acc", 0) : System.currentTimeMillis() - s.getLong("base", 0);
                        DaniBubble.bStyle = g.getString("bs", "c");
                        DaniBubble.bName = g.getBoolean("bn", true);
                        DaniBubble.bColor = g.getString("bc", "#f59e0b");
                        DaniBubble.zs = Math.max(0.3f, Math.min(1.2f, g.getFloat("bz", 0.8f))) / 0.8f;
                        DaniBubble.show(c, s.getString("rn", "DANI"), !paused, false, el, "⏸");
                    }
                } catch (Throwable ignored) { }
            }
        });
    }
}
