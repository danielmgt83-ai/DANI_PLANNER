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
    public static String bStyle = "c", bColor = "#f59e0b";
    public static boolean bName = true;
    private static View menu;
    private static boolean curRun = true;

    public static boolean isShown() { return view != null; }

    private static View dropV;
    private static boolean dropOn;

    /* هدف حذف پایین صفحه (مثل XRecorder): حباب را روی ✕ رها کنی، فقط حباب تا بازگشت به برنامه پنهان می‌شود؛ تایمر ادامه دارد */
    private static void showDrop(Context app) {
        try {
            if (dropV != null) return;
            float d = app.getResources().getDisplayMetrics().density;
            TextView x = new TextView(app);
            x.setText("✕");
            x.setTextColor(Color.WHITE);
            x.setTextSize(22);
            x.setGravity(Gravity.CENTER);
            GradientDrawable g = new GradientDrawable();
            g.setShape(GradientDrawable.OVAL);
            g.setColor(Color.parseColor("#CCEF4444"));
            x.setBackground(g);
            int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
            WindowManager.LayoutParams lp = new WindowManager.LayoutParams((int) (58 * d), (int) (58 * d), type,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.TRANSLUCENT);
            lp.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
            lp.y = (int) (60 * d);
            dropV = x;
            wm.addView(x, lp);
        } catch (Exception ignored) { dropV = null; }
    }

    private static void hideDrop() {
        try { if (dropV != null && wm != null) wm.removeView(dropV); } catch (Exception ignored) {}
        dropV = null;
        dropOn = false;
    }

    private static boolean overDrop(Context app, WindowManager.LayoutParams lp, View v) {
        try {
            android.util.DisplayMetrics dm = app.getResources().getDisplayMetrics();
            float cx = lp.x + v.getWidth() / 2f, cy = lp.y + v.getHeight() / 2f;
            float tx = dm.widthPixels / 2f, ty = dm.heightPixels - 60 * dm.density - 29 * dm.density;
            float r = 70 * dm.density;
            return Math.abs(cx - tx) < r && Math.abs(cy - ty) < r;
        } catch (Exception e) { return false; }
    }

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
        hideDrop();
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
            final boolean ring = "r".equals(bStyle), edge = "e".equals(bStyle), pill = "p".equals(bStyle) || edge;
            int ac;
            try { ac = Color.parseColor(bColor); } catch (Exception e) { ac = Color.parseColor("#f59e0b"); }
            LinearLayout box = new LinearLayout(app);
            box.setOrientation(pill ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
            box.setGravity(Gravity.CENTER);
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(Color.parseColor("#E61E293B"));
            if (ring) {
                bg.setShape(GradientDrawable.OVAL);
                bg.setStroke((int) (3 * d), ac);
                int pd = (int) (10 * d);
                box.setPadding(pd, pd, pd, pd);
                box.setMinimumWidth((int) (62 * d));
                box.setMinimumHeight((int) (62 * d));
            } else {
                bg.setCornerRadius((pill ? 40 : 28) * d);
                bg.setStroke((int) (2 * d), ac);
                box.setPadding((int) ((pill ? 12 : 14) * d), (int) ((pill ? 6 : 8) * d), (int) ((pill ? 12 : 14) * d), (int) ((pill ? 6 : 8) * d));
            }
            box.setBackground(bg);
            if (edge) box.setAlpha(0.85f);
            if (bName && !ring && !edge) {
                TextView t = new TextView(app);
                t.setTextColor(Color.WHITE);
                t.setTextSize(pill ? 12 * zs : 11 * zs);
                t.setMaxWidth((int) ((pill ? 90 : 130) * d));
                t.setSingleLine(true);
                t.setEllipsize(android.text.TextUtils.TruncateAt.END);
                t.setText(label);
                if (pill) t.setPadding(0, 0, (int) (8 * d), 0);
                box.addView(t);
            }
            float tsz = ring ? 14 : (pill ? 16 : 20);
            if (running) {
                Chronometer ch = new Chronometer(app);
                ch.setTextColor(Color.WHITE);
                ch.setTextSize(tsz * zs);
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
                p.setTextSize((tsz - (ring ? 1 : 4)) * zs);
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
                                hideMenu();
                                showDrop(app);
                                lp.x = (int) (sx + mx); lp.y = (int) (sy + my);
                                boolean ov = overDrop(app, lp, v);
                                if (dropV != null) dropV.setScaleX(ov ? 1.25f : 1f);
                                if (dropV != null) dropV.setScaleY(ov ? 1.25f : 1f);
                                dropOn = ov;
                                px = lp.x; py = lp.y;
                                try { wm.updateViewLayout(v, lp); } catch (Exception ignored) {}
                            }
                            return true;
                        case MotionEvent.ACTION_UP:
                            if (!moved) toggleMenu(app, lp);
                            else if (dropOn) { DaniNativePlugin.bbSnooze = true; hide(); }
                            else if (edge) snap(app, lp, v);
                            hideDrop();
                            return true;
                    }
                    return false;
                }
            });
            view = box;
            wm.addView(box, lp);
            if (edge) box.post(new Runnable() { public void run() { snap(app, lp, view); } });
        } catch (Exception ignored) {
            view = null;
        }
    }

    /* حالت «لبه‌ای»: حباب بعد از رها شدن به نزدیک‌ترین لبهٔ صفحه می‌چسبد */
    private static void snap(Context app, WindowManager.LayoutParams lp, View v) {
        try {
            if (v == null) return;
            int w = app.getResources().getDisplayMetrics().widthPixels;
            lp.x = (lp.x + v.getWidth() / 2 < w / 2) ? 0 : Math.max(0, w - v.getWidth());
            px = lp.x;
            wm.updateViewLayout(v, lp);
        } catch (Exception ignored) {}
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

    /* v309: دکمهٔ گرد آیکونی (به‌جای ردیف متنی) */
    private static TextView rbtn(final Context app, String icon, int color, final Runnable r) {
        float d = app.getResources().getDisplayMetrics().density * zs;
        TextView t = new TextView(app);
        t.setText(icon);
        t.setTextSize(18 * zs);
        t.setTextColor(Color.WHITE);
        t.setGravity(Gravity.CENTER);
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setColor(color);
        t.setBackground(g);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams((int) (42 * d), (int) (42 * d));
        p.setMargins((int) (4 * d), 0, (int) (4 * d), 0);
        t.setLayoutParams(p);
        t.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) { hideMenu(); r.run(); }
        });
        return t;
    }

    private static void toggleMenu(final Context app, WindowManager.LayoutParams blp) {
        if (menu != null) { hideMenu(); return; }
        try {
            float d = app.getResources().getDisplayMetrics().density;
            LinearLayout m = new LinearLayout(app);
            m.setOrientation(LinearLayout.HORIZONTAL);
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(Color.parseColor("#F21E293B"));
            bg.setCornerRadius(30 * d);
            m.setBackground(bg);
            m.setPadding((int) (8 * d), (int) (8 * d), (int) (8 * d), (int) (8 * d));
            m.addView(rbtn(app, curRun ? "⏸" : "▶", Color.parseColor("#3B82F6"), new Runnable() { public void run() { DaniNativePlugin.liveAct(app, curRun ? "pause" : "resume"); } }));
            m.addView(rbtn(app, "⏹", Color.parseColor("#EF4444"), new Runnable() { public void run() { DaniNativePlugin.liveAct(app, "stop"); } }));
            m.addView(rbtn(app, "📝", Color.parseColor("#F59E0B"), new Runnable() { public void run() { quick(app, null); } }));
            m.addView(rbtn(app, "↗", Color.parseColor("#64748B"), new Runnable() { public void run() { act(app, null); } }));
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
