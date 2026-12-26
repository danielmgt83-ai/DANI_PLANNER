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
        try {
            if (view != null && wm != null) wm.removeView(view);
        } catch (Exception ignored) {}
        view = null;
    }

    public static void show(final Context app, String label, boolean running, boolean countdown, long ms, String pausedText) {
        try {
            if (!can(app)) return;
            hide();
            wm = (WindowManager) app.getSystemService(Context.WINDOW_SERVICE);
            float d = app.getResources().getDisplayMetrics().density;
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
            t.setTextSize(11);
            t.setMaxWidth((int) (150 * d));
            t.setSingleLine(true);
            t.setText(label);
            box.addView(t);
            if (running) {
                Chronometer ch = new Chronometer(app);
                ch.setTextColor(Color.WHITE);
                ch.setTextSize(20);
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
                p.setTextSize(16);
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
                            if (!moved) {
                                try {
                                    Intent li = app.getPackageManager().getLaunchIntentForPackage(app.getPackageName());
                                    if (li != null) { li.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT); app.startActivity(li); }
                                } catch (Exception ignored) {}
                            }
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
}
