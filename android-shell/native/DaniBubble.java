package app.dani.planner;

import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Chronometer;
import android.widget.LinearLayout;
import android.widget.TextView;

/* حباب شناور تایمر روی برنامه‌های دیگر (نیازمند مجوز «نمایش روی برنامه‌های دیگر»). کشیدنی؛ لمس ساده برنامه را باز می‌کند. */
public class DaniBubble {
    private static View view;
    private static WindowManager wm;
    private static int px = 40, py = 300;
    public static float zs = 1f;
    private static View menu;
    private static boolean curRun = true;

    public static boolean can(Context c) {
        return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c);
    }

    public static void askPerm(Context c) {
        try {
            Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + c.getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
        } catch (Exception ignored) {}
    }

    public static void hide() {
        hideMenu();
        try {
            if (view != null && wm != null) wm.removeView(view);
        } catch (Exception ignored) {}
        view = null;
    }

    public static void show(final Context app, String label, boolean running, boolean countdown, long ms, String pausedText) {
        try {
            if (!can(app)) return;
            hide();
            curRun = running;
            wm = (WindowManager) app.getSystemService(Context.WINDOW_SERVICE);
            float d = app.getResources().getDisplayMetrics().density * zs;
            LinearLayout box = new LinearLayout(app);
            box.setOrientation(LinearLayout.VERTICAL);
            box.setGravity(Gravity.CENTER);
            box.setPadding((int) (14 * d), (int) (8 * d), (int) (14 * d), (int) (8 * d));
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(Color.parseColor("#E61E293B"));
            bg.setCornerRadius(28 * d);
            box.setBackground(bg);
            TextView t = new TextView(app);
            t.setTextColor(Color.WHITE);
            t.setTextSize(11 * zs);
            t.setMaxWidth((int) (130 * d));
            t.setSingleLine(true);
            t.setText(label);
            box.addView(t);
            if (running) {
                Chronometer ch = new Chronometer(app);
                ch.setTextColor(Color.WHITE);
                ch.setTextSize(20 * zs);
                ch.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
                if (countdown && Build.VERSION.SDK_INT >= 24) {
                    ch.setCountDown(true);
                    ch.setBase(SystemClock.elapsedRealtime() + ms);
                } else {
                    ch.setBase(SystemClock.elapsedRealtime() - ms);
                }
                ch.start();
                box.addView(ch);
            } else {
                TextView p = new TextView(app);
                p.setTextColor(Color.parseColor("#FCD34D"));
                p.setTextSize(16 * zs);
                p.setText(pausedText);
                box.addView(p);
            }
            int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
            final WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, type,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.TRANSLUCENT);
            lp.gravity = Gravity.TOP | Gravity.START;
            lp.x = px;
            lp.y = py;
            box.setOnTouchListener(new View.OnTouchListener() {
                float dx, dy; int sx, sy; boolean moved;
                @Override
                public boolean onTouch(View v, MotionEvent e) {
                    switch (e.getAction()) {
                        case MotionEvent.ACTION_DOWN:
                            dx = e.getRawX(); dy = e.getRawY(); sx = lp.x; sy = lp.y; moved = false;
                            return true;
                        case MotionEvent.ACTION_MOVE:
                            float mx = e.getRawX() - dx, my = e.getRawY() - dy;
                            if (Math.abs(mx) + Math.abs(my) > 12) moved = true;
                            if (moved) {
                                lp.x = (int) (sx + mx); lp.y = (int) (sy + my);
                                px = lp.x; py = lp.y;
                                try { wm.updateViewLayout(v, lp); } catch (Exception ignored) {}
                            }
                            return true;
                        case MotionEvent.ACTION_UP:
                            if (!moved) toggleMenu(app, lp);
                            return true;
                    }
                    return false;
                }
            });
            view = box;
            wm.addView(box, lp);
        } catch (Exception ignored) {
            view = null;
        }
    }

    private static void hideMenu() {
        try { if (menu != null && wm != null) wm.removeView(menu); } catch (Exception ignored) {}
        menu = null;
    }

    private static void act(Context app, String id) {
        try {
            Intent li = app.getPackageManager().getLaunchIntentForPackage(app.getPackageName());
            if (li == null) return;
            li.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            if (id != null) li.putExtra("dani_live", id);
            app.startActivity(li);
        } catch (Exception ignored) {}
    }

    private static TextView item(final Context app, String label, final Runnable r) {
        float d = app.getResources().getDisplayMetrics().density * zs;
        TextView t = new TextView(app);
        t.setText(label);
        t.setTextColor(Color.WHITE);
        t.setTextSize(14 * zs);
        t.setPadding((int) (14 * d), (int) (9 * d), (int) (14 * d), (int) (9 * d));
        t.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) { hideMenu(); r.run(); }
        });
        return t;
    }

    /* منوی سریع کنار حباب (مثل ایکس‌ریکوردر): مکث/ادامه، پایان و ثبت، یادداشت، شروع فعالیت، باز کردن برنامه */
    private static void toggleMenu(final Context app, WindowManager.LayoutParams blp) {
        if (menu != null) { hideMenu(); return; }
        try {
            float d = app.getResources().getDisplayMetrics().density;
            LinearLayout m = new LinearLayout(app);
            m.setOrientation(LinearLayout.VERTICAL);
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(Color.parseColor("#F21E293B"));
            bg.setCornerRadius(18 * d);
            m.setBackground(bg);
            m.setPadding(0, (int) (6 * d), 0, (int) (6 * d));
            m.addView(item(app, curRun ? "⏸  مکث" : "▶  ادامه", new Runnable() { public void run() { act(app, curRun ? "pause" : "resume"); } }));
            m.addView(item(app, "⏹  پایان و ثبت", new Runnable() { public void run() { act(app, "stop"); } }));
            m.addView(item(app, "📝  یادداشت سریع", new Runnable() { public void run() { quick(app, null); } }));
            m.addView(item(app, "▶  شروع فعالیت", new Runnable() { public void run() { quick(app, "timer"); } }));
            m.addView(item(app, "🏠  باز کردن برنامه", new Runnable() { public void run() { act(app, null); } }));
            int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, type,
                    WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.TRANSLUCENT);
            lp.gravity = Gravity.TOP | Gravity.START;
            lp.x = blp.x;
            lp.y = blp.y + (int) (62 * d);
            menu = m;
            wm.addView(m, lp);
        } catch (Exception ignored) { menu = null; }
    }

    private static void quick(Context app, String mode) {
        try {
            Intent i = new Intent(app, DaniQuickActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS);
            if (mode != null) i.putExtra("mode", mode);
            app.startActivity(i);
        } catch (Exception ignored) {}
    }
}
