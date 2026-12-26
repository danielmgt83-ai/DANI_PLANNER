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
import android.view.View;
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

    static String ACC = "#8AB4FF";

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
        String[] lay = {"dani_wx_ei", "dani_wx_cd", "dani_wx_hm", "dani_wx_fo", "dani_wx_ad", "dani_wx_st", "dani_wx_un", "dani_wx_mo", "dani_wx_mo", "dani_wx_hd", "dani_wx_mo", "dani_wx_mo", "dani_wx_mo", "dani_wx_pm", "dani_wx_mo", "dani_wx_hd", "dani_wx_hd"};
        RemoteViews v = new RemoteViews(c.getPackageName(), rid(c, lay[type], "layout"));
        JSONObject o = new JSONObject();
        try { o = new JSONObject(sp.getString("wx", "{}")); } catch (Exception ignored) { }
        String[] ti = {"ei", "cd", "hm", "fo", "ad", "st", "un", "mo", "wk", "hd", "hw", "hr", "hh", "pm", "td", "ar", "gp"};
        txt(c, v, "wx_t", o.optString("t_" + ti[type], ""));
        ACC = "#8AB4FF";
        try {
            JSONObject sty = o.optJSONObject("sty");
            if (sty != null) {
                String a = sty.optString("a", "#8AB4FF");
                Color.parseColor(a);
                ACC = a;
                String m = sty.optString("m", "dark");
                int bg = "glass".equals(m) ? rid(c, "dani_widget_bg_gl", "drawable") : "clear".equals(m) ? rid(c, "dani_widget_bg_cl", "drawable") : 0;
                int root = rid(c, "wx_root", "id");
                if (bg != 0 && root != 0) v.setInt(root, "setBackgroundResource", bg);
            }
        } catch (Throwable ignored) { }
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
            int ac = Color.parseColor(ACC) & 0x00FFFFFF;
        int[] col = {0x22FFFFFF, 0x55000000 | ac, 0x88000000 | ac, 0xCC000000 | ac, 0xFF000000 | ac};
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
        } else if (type == 7 || type == 8) {
            int imgId = rid(c, "wx_img", "id");
            if (imgId != 0) {
                try { v.setImageViewBitmap(imgId, type == 7 ? month(o, 560, 520) : week(o, 560, 200)); } catch (Throwable ignored) { }
            }
        } else if (type >= 9) {
            buildH(c, v, o, type);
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
            if (type == 0) { /* v285: آیزنهاور؛ لمس روی هر چهار خانه هم برنامه را باز کند */
                String[] kids = {"wx_t", "wx_e1", "wx_e2", "wx_e3", "wx_e4"};
                for (String kd : kids) {
                    int kid = rid(c, kd, "id");
                    if (kid != 0) v.setOnClickPendingIntent(kid, PendingIntent.getActivity(c, 7740, li, flags()));
                }
            }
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

    /* v201: عادت‌ها، Pomo، توزیع زمانی */
    private static void buildH(Context c, RemoteViews v, JSONObject o, int type) {
        int imgId = rid(c, "wx_img", "id");
        try {
            if (type == 15 || type == 16) {
                JSONObject g = o.optJSONObject(type == 15 ? "ar" : "gp");
                String ex = type == 15 ? "acd" : "cp";
                if (g != null) {
                    txt(c, v, "wx_t", g.optString("l", ""));
                    txt(c, v, "wx_hn", g.optString("a", ""));
                    txt(c, v, "wx_hs", g.optString("b", ""));
                    txt(c, v, "wx_hb", type == 15 ? "▶" : "🛡");
                }
                Intent li2 = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
                int bid2 = rid(c, "wx_hb", "id");
                if (li2 != null && bid2 != 0) {
                    Intent st2 = new Intent(li2);
                    st2.setAction("dani.widget." + ex);
                    st2.putExtra("dani_live", ex);
                    st2.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                    v.setOnClickPendingIntent(bid2, PendingIntent.getActivity(c, 7795 + type, st2, flags()));
                }
            } else if (type == 9) {
                JSONObject hd = o.optJSONObject("hd");
                if (hd == null) {
                    txt(c, v, "wx_hn", "—");
                    txt(c, v, "wx_hs", o.optString("hdn", ""));
                    txt(c, v, "wx_hb", "");
                } else {
                    boolean d = hd.optInt("d", 0) == 1;
                    txt(c, v, "wx_hn", (d ? "✅ " : "") + hd.optString("n", ""));
                    txt(c, v, "wx_hs", "🔥 " + hd.optString("sk", "0") + " " + o.optString("hdk", "") + " · " + o.optString("hdn", ""));
                    txt(c, v, "wx_hb", d ? "↩" : "✓");
                    int bid = rid(c, "wx_hb", "id");
                    if (bid != 0) v.setOnClickPendingIntent(bid, DaniWidget.q(c, "hab:" + hd.optString("id") + ":" + (d ? "0" : "1"), 7790));
                }
            } else if (type == 10 && imgId != 0) {
                v.setImageViewBitmap(imgId, weekHabits(o.optJSONArray("hw"), 560, 360));
            } else if (type == 11 && imgId != 0) {
                v.setImageViewBitmap(imgId, ring(o.optJSONObject("hr"), 420));
            } else if (type == 12 && imgId != 0) {
                v.setImageViewBitmap(imgId, habitHeat(o.optString("hh", ""), 560, 240));
            } else if (type == 13) {
                JSONObject pm = o.optJSONObject("pm");
                int pt = rid(c, "wx_pt", "id"), ch = rid(c, "wx_ch", "id"), go = rid(c, "wx_go", "id");
                if (pm != null) {
                    txt(c, v, "wx_t", pm.optString("l", "") + " · " + pm.optString("dn", "0"));
                    txt(c, v, "wx_go", pm.optString("go", "▶"));
                    boolean on = pm.optInt("on", 0) == 1;
                    if (on) {
                        long until = pm.optLong("until", 0);
                        long base = android.os.SystemClock.elapsedRealtime() + Math.max(0, until - System.currentTimeMillis());
                        if (ch != 0) {
                            v.setViewVisibility(ch, View.VISIBLE);
                            v.setChronometer(ch, base, null, true);
                            if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(ch, true);
                        }
                        if (pt != 0) v.setViewVisibility(pt, View.GONE);
                    } else {
                        if (ch != 0) v.setViewVisibility(ch, View.GONE);
                        if (pt != 0) { v.setViewVisibility(pt, View.VISIBLE); v.setTextViewText(pt, pm.optString("w", "")); }
                    }
                }
                Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
                if (li != null && go != 0) {
                    Intent st = new Intent(li);
                    st.setAction("dani.widget.pomo");
                    st.putExtra("dani_live", "pomo");
                    st.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                    v.setOnClickPendingIntent(go, PendingIntent.getActivity(c, 7791, st, flags()));
                }
            } else if (type == 14 && imgId != 0) {
                v.setImageViewBitmap(imgId, timeSplit(o.optJSONObject("td"), 560, 420));
            }
        } catch (Throwable ignored) { }
    }

    private static Bitmap weekHabits(JSONArray hw, int w, int h) {
        Bitmap bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        if (hw == null) return bm;
        int n = Math.min(5, hw.length());
        float rowH = (float) h / 5f, x0 = 200f, cw = (w - x0) / 7f;
        Paint nm = tp("#FFFFFF", 26f), dot = new Paint(Paint.ANTI_ALIAS_FLAG);
        nm.setTextAlign(Paint.Align.LEFT);
        for (int r = 0; r < n; r++) {
            JSONObject o = hw.optJSONObject(r);
            if (o == null) continue;
            float cy = rowH * r + rowH / 2f;
            String nmS = o.optString("n", "");
            cv.drawText(nmS.length() > 9 ? nmS.substring(0, 9) + "…" : nmS, 6f, cy + 9f, nm);
            String v = o.optString("v", "-------");
            for (int i = 0; i < 7 && i < v.length(); i++) {
                char ch = v.charAt(i);
                float cx = x0 + cw * i + cw / 2f;
                if (ch == '1') dot.setColor(Color.parseColor(ACC));
                else if (ch == 'x') dot.setColor(Color.parseColor("#55E5484D"));
                else if (ch == '0') dot.setColor(Color.parseColor("#3A3A55"));
                else dot.setColor(Color.parseColor("#16FFFFFF"));
                cv.drawCircle(cx, cy, ch == '-' ? 6f : 15f, dot);
            }
        }
        return bm;
    }

    private static Bitmap ring(JSONObject hr, int s) {
        Bitmap bm = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        if (hr == null) return bm;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(36f);
        p.setColor(Color.parseColor("#2A2F5E"));
        RectF r = new RectF(40f, 40f, s - 40f, s - 40f);
        cv.drawArc(r, 0f, 360f, false, p);
        p.setColor(Color.parseColor(ACC));
        p.setStrokeCap(Paint.Cap.ROUND);
        cv.drawArc(r, -90f, 360f * Math.min(100, hr.optInt("p", 0)) / 100f, false, p);
        cv.drawText(hr.optInt("p", 0) + "%", s / 2f, s / 2f + 4f, tp("#FFFFFF", 78f));
        cv.drawText(hr.optString("t", ""), s / 2f, s / 2f + 64f, tp("#C9D1FF", 34f));
        return bm;
    }

    private static Bitmap habitHeat(String hh, int w, int h) {
        Bitmap bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        int ac = Color.parseColor(ACC) & 0x00FFFFFF;
        int[] col = {0x22FFFFFF, 0x55000000 | ac, 0x88000000 | ac, 0xCC000000 | ac, 0xFF000000 | ac};
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        float cw = (float) w / 7f, ch = (float) h / 5f;
        for (int i = 0; i < 35 && i < hh.length(); i++) {
            int lv = hh.charAt(i) - '0';
            if (lv < 0 || lv > 4) lv = 0;
            p.setColor(col[lv]);
            int c = i % 7, r = i / 7;
            cv.drawRoundRect(new RectF(cw * c + 4f, ch * r + 4f, cw * (c + 1) - 4f, ch * (r + 1) - 4f), 10f, 10f, p);
        }
        return bm;
    }

    private static Bitmap timeSplit(JSONObject td, int w, int h) {
        Bitmap bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        if (td == null) return bm;
        JSONArray ser = td.optJSONArray("s"), lab = td.optJSONArray("l");
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        Paint t = tp("#B8C2E6", 24f);
        float slot = (float) w / 7f, bw = slot * 0.56f, base = h - 100f, top = 20f;
        int ns = ser != null ? ser.length() : 0;
        int mx = 1;
        for (int d = 0; d < 7; d++) {
            int sum = 0;
            for (int k = 0; k < ns; k++) { JSONObject so = ser.optJSONObject(k); JSONArray v = so != null ? so.optJSONArray("v") : null; if (v != null) sum += v.optInt(d, 0); }
            mx = Math.max(mx, sum);
        }
        for (int d = 0; d < 7; d++) {
            float cx = slot * d + slot / 2f, y = base;
            for (int k = 0; k < ns; k++) {
                JSONObject so = ser.optJSONObject(k);
                JSONArray v = so != null ? so.optJSONArray("v") : null;
                int m = v != null ? v.optInt(d, 0) : 0;
                if (m <= 0) continue;
                float bh = (base - top) * m / mx;
                try { p.setColor(Color.parseColor(so.optString("c", "#438DF5"))); } catch (Exception e) { p.setColor(Color.parseColor("#438DF5")); }
                cv.drawRect(new RectF(cx - bw / 2f, y - bh, cx + bw / 2f, y), p);
                y -= bh;
            }
            cv.drawText(lab != null ? lab.optString(d, "") : "", cx, base + 30f, t);
        }
        float lx = 10f, ly = h - 22f;
        Paint lt = tp("#FFFFFF", 22f);
        lt.setTextAlign(Paint.Align.LEFT);
        for (int k = 0; k < ns && k < 5; k++) {
            JSONObject so = ser.optJSONObject(k);
            if (so == null) continue;
            try { p.setColor(Color.parseColor(so.optString("c", "#438DF5"))); } catch (Exception e) { p.setColor(Color.parseColor("#438DF5")); }
            cv.drawCircle(lx + 8f, ly - 7f, 8f, p);
            String nm = so.optString("n", "");
            cv.drawText(nm, lx + 24f, ly, lt);
            lx += 34f + lt.measureText(nm);
        }
        return bm;
    }

    private static Paint tp(String col, float sz) {
        Paint t = new Paint(Paint.ANTI_ALIAS_FLAG);
        t.setColor(Color.parseColor(col));
        t.setTextSize(sz);
        t.setTextAlign(Paint.Align.CENTER);
        return t;
    }

    /* شبکه‌ی ماه ۷×۶ (تقویم طبق تنظیمات برنامه؛ همه‌ی متن‌ها از JS) */
    static Bitmap month(JSONObject o, int w, int h) {
        Bitmap bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        JSONObject mo = o.optJSONObject("mo");
        if (mo == null) return bm;
        JSONArray cells = mo.optJSONArray("cells"), wl = mo.optJSONArray("wl");
        if (cells == null) return bm;
        float cw = (float) w / 7f, hh = 34f, ch = (h - hh) / 6f;
        Paint head = tp("#8AB4FF", 22f);
        for (int i = 0; i < 7; i++) cv.drawText(wl != null ? wl.optString(i, "") : "", cw * i + cw / 2f, 24f, head);
        Paint num = tp("#FFFFFF", 26f), dim = tp("#55608F", 26f), dot = new Paint(Paint.ANTI_ALIAS_FLAG), ring = new Paint(Paint.ANTI_ALIAS_FLAG);
        dot.setColor(Color.parseColor("#8AB4FF"));
        ring.setColor(Color.parseColor("#3B6CF6"));
        for (int k = 0; k < 42 && k < cells.length(); k++) {
            JSONObject cell = cells.optJSONObject(k);
            if (cell == null) continue;
            int col = k % 7, row = k / 7;
            float cx = cw * col + cw / 2f, cy = hh + ch * row + ch / 2f;
            if (cell.optInt("t", 0) == 1) cv.drawCircle(cx, cy - 4f, Math.min(cw, ch) * 0.38f, ring);
            cv.drawText(cell.optString("n", ""), cx, cy + 4f, cell.optInt("c", 1) == 1 ? num : dim);
            int d = cell.optInt("k", 0);
            for (int j = 0; j < d; j++) cv.drawCircle(cx + (j - (d - 1) / 2f) * 10f, cy + ch * 0.34f, 3.5f, dot);
        }
        return bm;
    }

    /* نوار هفته‌ی جاری */
    static Bitmap week(JSONObject o, int w, int h) {
        Bitmap bm = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        JSONArray wk = o.optJSONArray("wk");
        if (wk == null) return bm;
        float cw = (float) w / 7f;
        Paint head = tp("#8AB4FF", 24f), num = tp("#FFFFFF", 34f), dot = new Paint(Paint.ANTI_ALIAS_FLAG), ring = new Paint(Paint.ANTI_ALIAS_FLAG);
        dot.setColor(Color.parseColor("#8AB4FF"));
        ring.setColor(Color.parseColor("#3B6CF6"));
        for (int i = 0; i < 7 && i < wk.length(); i++) {
            JSONObject d = wk.optJSONObject(i);
            if (d == null) continue;
            float cx = cw * i + cw / 2f;
            cv.drawText(d.optString("l", ""), cx, 34f, head);
            if (d.optInt("t", 0) == 1) cv.drawCircle(cx, 98f, 34f, ring);
            cv.drawText(d.optString("n", ""), cx, 110f, num);
            int k = d.optInt("k", 0);
            for (int j = 0; j < k; j++) cv.drawCircle(cx + (j - (k - 1) / 2f) * 14f, 160f, 5f, dot);
        }
        return bm;
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        Class<?>[] cl = {DaniWidgetEi.class, DaniWidgetCd.class, DaniWidgetHm.class, DaniWidgetFo.class, DaniWidgetAd.class, DaniWidgetSt.class, DaniWidgetUn.class, DaniWidgetMo.class, DaniWidgetWk.class, DaniWidgetHd.class, DaniWidgetHw.class, DaniWidgetHr.class, DaniWidgetHh.class, DaniWidgetPm.class, DaniWidgetTd.class, DaniWidgetAr.class, DaniWidgetGp.class};
        for (int t = 0; t < 17; t++) {
            int[] ids = m.getAppWidgetIds(new ComponentName(c, cl[t]));
            for (int id : ids) m.updateAppWidget(id, build(c, t));
        }
        DaniWidgetL.refresh(c);
    }
}
