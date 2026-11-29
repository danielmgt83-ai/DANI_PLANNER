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
            int lid = rid(c, "wl_list", "id");
            if (lid != 0) m.notifyAppWidgetViewDataChanged(wid, lid);
        } catch (Throwable ignored) { }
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
        Intent si = new Intent(c, DaniListService.class);
        si.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, wid);
        si.putExtra("mode", mode);
        si.setData(Uri.parse("dani://wl/" + mode + "/" + wid));
        v.setRemoteAdapter(lid, si);
        v.setEmptyView(lid, eid);
        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (mode == 0 || mode == 3) {
            Intent tpl = new Intent(c, DaniWidgetAction.class);
            tpl.setAction("dani.widget.q");
            v.setPendingIntentTemplate(lid, PendingIntent.getBroadcast(c, 7770 + mode, tpl, flags(true)));
        } else if (li != null) {
            v.setPendingIntentTemplate(lid, PendingIntent.getActivity(c, 7770 + mode, new Intent(li), flags(true)));
        }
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
