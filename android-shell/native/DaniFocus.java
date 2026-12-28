package app.dani.planner;

import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.util.HashSet;
import java.util.Set;

/* v301: «قفل تمرکز» — وقتی تایمر کار می‌کند و اپ حواس‌پرتی (انتخاب‌شده توسط کاربر) جلو می‌آید، یک صفحهٔ ملایم «برگرد» روی آن می‌نشیند.
   بدون سرویس دسترسی‌پذیری: فقط «دسترسی به مصرف اپ‌ها» + «نمایش روی سایر اپ‌ها» که قبلاً برای حباب/پایبندی خواسته می‌شوند.
   فقط وقتی فعال است که تایمر روشن باشد؛ هر ۲ ثانیه یک پرس‌وجوی سبک. */
public class DaniFocus {
    private static final Handler H = new Handler(Looper.getMainLooper());
    private static Set<String> blocked = new HashSet<String>();
    private static boolean on = false;
    private static View cover;
    private static WindowManager wm;
    private static String coverTitle = "";
    private static Context ctx;

    private static final Runnable TICK = new Runnable() {
        public void run() {
            if (!on) return;
            try {
                String fg = foreground();
                if (fg != null) {
                    if (blocked.contains(fg)) showCover(); else hideCover();
                }
            } catch (Exception ignored) {}
            H.postDelayed(this, 2000);
        }
    };

    public static void start(Context c, Set<String> pk, String title) {
        ctx = c.getApplicationContext();
        blocked = pk;
        coverTitle = title == null ? "" : title;
        if (blocked.isEmpty()) { stop(); return; }
        if (!on) {
            on = true;
            H.post(TICK);
        }
    }

    public static void stop() {
        on = false;
        /* v304: باگ — stop از رشتهٔ پلاگین صدا زده می‌شد و removeView روی رشتهٔ غیراصلی خطا می‌داد؛ صفحهٔ قفل برای همیشه می‌ماند */
        if (Looper.myLooper() == Looper.getMainLooper()) { H.removeCallbacksAndMessages(null); hideCover(); }
        else H.post(new Runnable() { public void run() { if (on) return; H.removeCallbacksAndMessages(null); hideCover(); } });
    }

    private static String last = null;

    private static String foreground() {
        try {
            UsageStatsManager um = (UsageStatsManager) ctx.getSystemService(Context.USAGE_STATS_SERVICE);
            long now = System.currentTimeMillis();
            UsageEvents ev = um.queryEvents(now - 15000, now);
            UsageEvents.Event e = new UsageEvents.Event();
            while (ev.hasNextEvent()) {
                ev.getNextEvent(e);
                if (e.getEventType() == UsageEvents.Event.MOVE_TO_FOREGROUND) last = e.getPackageName();
            }
        } catch (Exception ignored) {}
        return last;
    }

    private static void showCover() {
        try {
            if (cover != null) return;
            if (Build.VERSION.SDK_INT >= 23 && !android.provider.Settings.canDrawOverlays(ctx)) return;
            wm = (WindowManager) ctx.getSystemService(Context.WINDOW_SERVICE);
            float d = ctx.getResources().getDisplayMetrics().density;
            LinearLayout box = new LinearLayout(ctx);
            box.setOrientation(LinearLayout.VERTICAL);
            box.setGravity(Gravity.CENTER);
            box.setBackgroundColor(Color.parseColor("#F20F172A"));
            int p = (int) (32 * d);
            box.setPadding(p, p, p, p);
            TextView t1 = new TextView(ctx);
            t1.setText("🎯 در حال تمرکز");
            t1.setTextColor(Color.WHITE);
            t1.setTextSize(24);
            t1.setGravity(Gravity.CENTER);
            box.addView(t1);
            TextView t2 = new TextView(ctx);
            t2.setText(coverTitle.isEmpty() ? "تایمرت هنوز روشن است." : coverTitle + "\n\nتایمرت هنوز روشن است.");
            t2.setTextColor(Color.parseColor("#CBD5E1"));
            t2.setTextSize(15);
            t2.setGravity(Gravity.CENTER);
            t2.setPadding(0, (int) (12 * d), 0, (int) (24 * d));
            box.addView(t2);
            Button b = new Button(ctx);
            b.setText("برگرد به DANI");
            b.setAllCaps(false);
            b.setTextColor(Color.WHITE);
            GradientDrawable g = new GradientDrawable();
            g.setColor(Color.parseColor("#6366F1"));
            g.setCornerRadius(40 * d);
            b.setBackground(g);
            b.setPadding((int) (28 * d), (int) (10 * d), (int) (28 * d), (int) (10 * d));
            b.setOnClickListener(new View.OnClickListener() {
                public void onClick(View v) {
                    try {
                        Intent li = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
                        if (li != null) {
                            li.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                            ctx.startActivity(li);
                        }
                    } catch (Exception ignored) {}
                    hideCover();
                }
            });
            box.addView(b);
            TextView off = new TextView(ctx);
            off.setText("قفل را بردار");
            off.setTextColor(Color.parseColor("#94A3B8"));
            off.setTextSize(13);
            off.setPadding(0, (int) (22 * d), 0, 0);
            off.setGravity(Gravity.CENTER);
            off.setOnClickListener(new View.OnClickListener() {
                public void onClick(View v) { stop(); }
            });
            box.addView(off);
            int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT, type,
                    WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.TRANSLUCENT);
            wm.addView(box, lp);
            cover = box;
        } catch (Exception ignored) { cover = null; }
    }

    private static void hideCover() {
        if (Looper.myLooper() != Looper.getMainLooper()) {
            H.post(new Runnable() { public void run() { hideCover(); } });
            return;
        }
        try { if (cover != null && wm != null) wm.removeView(cover); cover = null; } catch (Exception e) { cover = null; }
        last = null;
    }
}
