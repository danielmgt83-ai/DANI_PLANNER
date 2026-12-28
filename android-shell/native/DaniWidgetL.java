package app.dani.planner;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.widget.RemoteViews;
import android.graphics.Color;
import android.view.View;

import org.json.JSONObject;

/* ویجت‌های لیستی (v199): کارهای امروز با تیک، خط زمانی، هفته — با ListView اسکرولی (DaniListService).
   داده از prefs «dani_widget» کلید «wx»: ls0/ls1/ls2. */
public class DaniWidgetL extends AppWidgetProvider {
    protected int mode() { return 0; }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) push(c, m, mode(), id);
    }

    static int rid(Context c, String name, String kind) {
        return c.getResources().getIdentifier(name, kind, c.getPackageName());
    }

    static int flags(boolean mutable) {
        int f = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 31) f |= mutable ? PendingIntent.FLAG_MUTABLE : PendingIntent.FLAG_IMMUTABLE;
        else if (Build.VERSION.SDK_INT >= 23 && !mutable) f |= PendingIntent.FLAG_IMMUTABLE;
        return f;
    }

    static void push(Context c, AppWidgetManager m, int mode, int wid) {
        try {
            m.updateAppWidget(wid, build(c, mode, wid));
        } catch (Throwable ignored) { }
    }

    /* v285: سطرها مستقیم داخل ویجت چیده می‌شوند (بدون ListView/سرویس)؛ چون سرویس لیست روی بعضی گوشی‌ها برای همیشه «در حال بارکردن» می‌ماند. */
    static RemoteViews item(Context c, int mode, JSONObject o, int idx) {
        RemoteViews rv = new RemoteViews(c.getPackageName(), rid(c, "dani_wl_item", "layout"));
        int tm = rid(c, "wl_tm", "id"), tt = rid(c, "wl_t", "id"), bar = rid(c, "wl_bar", "id"), row = rid(c, "wl_row", "id");
        String k = o.optString("k", "t");
        if ("h".equals(k) || "e".equals(k)) {
            rv.setTextViewText(tt, o.optString("t", ""));
            rv.setTextColor(tt, "h".equals(k) ? Color.parseColor("#8AB4FF") : Color.parseColor("#7F8AB8"));
            rv.setViewVisibility(tm, View.GONE);
            rv.setViewVisibility(bar, View.INVISIBLE);
            return rv;
        }
        boolean done = o.optInt("x", 0) == 1;
        rv.setTextViewText(tt, (mode == 0 || mode == 3 ? (done ? "✅ " : "⬜ ") : "") + o.optString("t", ""));
        rv.setTextColor(tt, done ? Color.parseColor("#7F8AB8") : Color.WHITE);
        String time = o.optString("tm", "");
        rv.setTextViewText(tm, time);
        rv.setViewVisibility(tm, time.isEmpty() ? View.GONE : View.VISIBLE);
        rv.setViewVisibility(bar, View.VISIBLE);
        try { rv.setInt(bar, "setBackgroundColor", Color.parseColor(o.optString("c", "#438DF5"))); } catch (Exception ignored) { }
        try {
            if (mode == 0 || mode == 3) {
                Intent bi = new Intent(c, DaniWidgetAction.class);
                bi.setAction("dani.widget.q");
                bi.setData(Uri.parse("dani://wlq/" + mode + "/" + idx));
                bi.putExtra("q", "pl:" + o.optString("d") + ":" + o.optString("i") + ":" + (done ? "0" : "1"));
                rv.setOnClickPendingIntent(row, PendingIntent.getBroadcast(c, 7800 + idx, bi, flags(false)));
            } else {
                Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
                if (li != null) rv.setOnClickPendingIntent(row, PendingIntent.getActivity(c, 7830 + mode, li, flags(false)));
            }
        } catch (Throwable ignored) { }
        return rv;
    }

    static RemoteViews build(Context c, int mode, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), rid(c, mode == 3 ? "dani_wl_cal" : "dani_wl", "layout"));
        SharedPreferences sp = c.getSharedPreferences("dani_widget", Context.MODE_PRIVATE);
        String title = "";
        JSONObject wxo = new JSONObject();
        try { wxo = new JSONObject(sp.getString("wx", "{}")); title = wxo.optString("t_l" + mode, ""); } catch (Exception ignored) { }
        if (mode == 3) {
            int iid = rid(c, "wl_img", "id");
            if (iid != 0) { try { v.setImageViewBitmap(iid, DaniWidgetX.month(wxo, 560, 440)); } catch (Throwable ignored) { } }
        }
        int tid = rid(c, "wl_t", "id"), lid = rid(c, "wl_list", "id"), eid = rid(c, "wl_empty", "id");
        v.setTextViewText(tid, title);
        int n = 0;
        try {
            org.json.JSONArray a = wxo.optJSONArray("ls" + (mode == 3 ? 0 : mode));
            v.removeAllViews(lid);
            if (a != null) {
                for (int i = 0; i < a.length() && n < 12; i++) {
                    JSONObject o = a.optJSONObject(i);
                    if (o == null) continue;
                    try { v.addView(lid, item(c, mode, o, i)); n++; } catch (Throwable ignored) { }
                }
            }
        } catch (Throwable ignored) { }
        v.setTextViewText(eid, mode == 1 ? "برنامهٔ ساعت‌دار برای امروز نیست\nNo timed plans today" : "—");
        v.setViewVisibility(eid, n == 0 ? View.VISIBLE : View.GONE);
        v.setViewVisibility(lid, n == 0 ? View.GONE : View.VISIBLE);
        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (li != null) v.setOnClickPendingIntent(tid, PendingIntent.getActivity(c, 7780 + mode, li, flags(false)));
        return v;
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        Class<?>[] cl = {DaniWidgetL0.class, DaniWidgetL1.class, DaniWidgetL2.class, DaniWidgetL3.class};
        for (int t = 0; t < 4; t++) {
            int[] ids = m.getAppWidgetIds(new ComponentName(c, cl[t]));
            if (ids != null) for (int id : ids) push(c, m, t, id);
        }
    }
}
