package app.dani.planner;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.os.Build;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/* چهار ویجت تازه (v180): آیزنهاور، شمارش معکوس، نقشه‌ی گرمایی، آمار تمرکز.
   داده از SharedPreferences «dani_widget» کلید «wx» (یک JSON) که برنامه با widgetSet می‌نویسد. */
public class DaniWidgetX extends AppWidgetProvider {
    protected int type() { return 0; } /* 0 آیزنهاور، 1 شمارش معکوس، 2 گرمایی، 3 تمرکز */

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(c, type()));
    }

    private static int rid(Context c, String name, String kind) {
        return c.getResources().getIdentifier(name, kind, c.getPackageName());
    }

    private static int flags() {
        return Build.VERSION.SDK_INT >= 23 ? (PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE) : PendingIntent.FLAG_UPDATE_CURRENT;
    }

    private static void txt(Context c, RemoteViews v, String name, String t) {
        int id = rid(c, name, "id");
        if (id != 0) v.setTextViewText(id, t);
    }

    static RemoteViews build(Context c, int type) {
        SharedPreferences sp = c.getSharedPreferences("dani_widget", Context.MODE_PRIVATE);
        String[] lay = {"dani_wx_ei", "dani_wx_cd", "dani_wx_hm", "dani_wx_fo", "dani_wx_ad", "dani_wx_st", "dani_wx_un"};
        RemoteViews v = new RemoteViews(c.getPackageName(), rid(c, lay[type], "layout"));
        JSONObject o = new JSONObject();
        try { o = new JSONObject(sp.getString("wx", "{}")); } catch (Exception ignored) { }
        String[] ti = {"ei", "cd", "hm", "fo", "ad", "st", "un"};
        txt(c, v, "wx_t", o.optString("t_" + ti[type], ""));
        if (type == 0) {
            JSONArray n = o.optJSONArray("ei"), l = o.optJSONArray("el");
            String[] ic = {"🔥", "📌", "🤝", "🗑"};
            JSONArray ti2 = o.optJSONArray("eit");
            for (int i = 0; i < 4; i++) {
                String lab = l != null ? l.optString(i, "") : "";
                int cnt = n != null ? n.optInt(i, 0) : 0;
                StringBuilder sb = new StringBuilder(ic[i] + " " + lab + (cnt > 0 ? " · " + cnt : ""));
                JSONArray ts = ti2 != null ? ti2.optJSONArray(i) : null;
                if (ts != null) for (int k = 0; k < ts.length() && k < 3; k++) sb.append("\n• ").append(ts.optString(k, ""));
                if (cnt == 0 && (ts == null || ts.length() == 0)) sb.append("\n—");
                txt(c, v, "wx_e" + (i + 1), sb.toString());
            }
        } else if (type == 1) {
            txt(c, v, "wx_dn", o.optString("dn", "—"));
            txt(c, v, "wx_du", o.optString("du", ""));
            txt(c, v, "wx_dt", o.optString("dt", ""));
            int dnId = rid(c, "wx_dn", "id");
            try { if (dnId != 0) v.setTextColor(dnId, Color.parseColor(o.optString("dc", "#8AB4FF"))); } catch (Exception ignored) { }
        } else if (type == 2) {
            String hm = o.optString("hm", "");
            int[] col = {0x22FFFFFF, 0x553B82F6, 0x883B82F6, 0xCC3B82F6, 0xFF8AB4FF};
            for (int i = 0; i < 70; i++) {
                int id = rid(c, "wx_h" + i, "id");
                if (id == 0) continue;
                int lv = 0;
                if (i < hm.length()) { int d = hm.charAt(i) - '0'; if (d >= 0 && d <= 4) lv = d; }
                v.setInt(id, "setBackgroundColor", col[lv]);
            }
            txt(c, v, "wx_hs", o.optString("hs", ""));
        } else if (type == 4) {
            txt(c, v, "wx_ad", o.optString("adl", "＋"));
        } else if (type == 5) {
            txt(c, v, "wx_sd", o.optString("sd", "0"));
            txt(c, v, "wx_sl", o.optString("sl", ""));
            int imgId = rid(c, "wx_img", "id");
            if (imgId != 0) {
                try { v.setImageViewBitmap(imgId, bars(o.optJSONArray("st"), o.optJSONArray("stl"))); } catch (Throwable ignored) { }
            }
        } else if (type == 6) {
            txt(c, v, "wx_un", o.optString("un", "0"));
            txt(c, v, "wx_ul", o.optString("ul", ""));
        } else {
            txt(c, v, "wx_ft", o.optString("ft", "0"));
            txt(c, v, "wx_fl", o.optString("fl", ""));
            txt(c, v, "wx_wt", o.optString("wt", "0"));
            txt(c, v, "wx_wl", o.optString("wl", ""));
            txt(c, v, "wx_go", o.optString("go", "▶"));
        }
        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (li != null) {
            v.setOnClickPendingIntent(rid(c, "wx_root", "id"), PendingIntent.getActivity(c, 7740 + type, li, flags()));
            if (type == 4) {
                Intent ad = new Intent(li);
                ad.setAction("dani.widget.add");
                ad.putExtra("dani_live", "add");
                ad.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                v.setOnClickPendingIntent(rid(c, "wx_root", "id"), PendingIntent.getActivity(c, 7760, ad, flags()));
            }
            if (type == 3) {
                Intent st = new Intent(li);
                st.setAction("dani.widget.start");
                st.putExtra("dani_live", "start");
                st.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                int go = rid(c, "wx_go", "id");
                if (go != 0) v.setOnClickPendingIntent(go, PendingIntent.getActivity(c, 7750, st, flags()));
            }
        }
        return v;
    }

    /* نمودار ستونی ۷ روز (با Canvas، چون RemoteViews ارتفاع پویا ندارد) */
    static Bitmap bars(JSONArray vals, JSONArray labs) {
        int w = 480, h = 220;
        Bitmap bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        int n = vals != null ? Math.min(7, vals.length()) : 0;
        if (n == 0) return bm;
        int mx = 1;
        for (int i = 0; i < n; i++) mx = Math.max(mx, vals.optInt(i, 0));
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        Paint t = new Paint(Paint.ANTI_ALIAS_FLAG);
        t.setColor(Color.parseColor("#B8C2E6"));
        t.setTextSize(26f);
        t.setTextAlign(Paint.Align.CENTER);
        float slot = (float) w / n, bw = slot * 0.56f, base = h - 34f, top = 26f;
        for (int i = 0; i < n; i++) {
            int val = vals.optInt(i, 0);
            float bh = val <= 0 ? 6f : Math.max(10f, (base - top) * val / mx);
            float cx = slot * i + slot / 2f;
            p.setColor(i == n - 1 ? Color.parseColor("#8AB4FF") : Color.parseColor("#5E7BE0"));
            if (val <= 0) p.setColor(Color.parseColor("#33FFFFFF"));
            cv.drawRoundRect(new RectF(cx - bw / 2f, base - bh, cx + bw / 2f, base), 8f, 8f, p);
            if (val > 0) {
                Paint nn = new Paint(t);
                nn.setColor(Color.WHITE);
                nn.setTextSize(24f);
                cv.drawText(String.valueOf(val), cx, base - bh - 6f, nn);
            }
            cv.drawText(labs != null ? labs.optString(i, "") : "", cx, h - 6f, t);
        }
        return bm;
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        Class<?>[] cl = {DaniWidgetEi.class, DaniWidgetCd.class, DaniWidgetHm.class, DaniWidgetFo.class, DaniWidgetAd.class, DaniWidgetSt.class, DaniWidgetUn.class};
        for (int t = 0; t < 7; t++) {
            int[] ids = m.getAppWidgetIds(new ComponentName(c, cl[t]));
            for (int id : ids) m.updateAppWidget(id, build(c, t));
        }
        DaniWidgetL.refresh(c);
    }
}
