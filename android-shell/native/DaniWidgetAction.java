package app.dani.planner;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

/* دکمه‌های ویجت که برنامه را باز نمی‌کنند: عمل را در صف prefs می‌گذارد و ویجت را فوراً به‌روز می‌کند. برنامه دفعه‌ی بعد صف را با widgetPop می‌خواند. */
public class DaniWidgetAction extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String q = i.getStringExtra("q");
        if (q == null || q.isEmpty()) return;
        try {
            SharedPreferences sp = c.getSharedPreferences("dani_widget", Context.MODE_PRIVATE);
            JSONArray a = new JSONArray(sp.getString("q", "[]"));
            if (a.length() < 100) a.put(q);
            SharedPreferences.Editor e = sp.edit();
            e.putString("q", a.toString());
            if (q.startsWith("hab:")) {
                String[] p = q.split(":");
                if (p.length >= 3) {
                    JSONArray hb = new JSONArray(sp.getString("hb", "[]"));
                    for (int k = 0; k < hb.length(); k++) {
                        JSONObject o = hb.getJSONObject(k);
                        if (o.optString("id").equals(p[1])) o.put("d", "1".equals(p[2]));
                    }
                    e.putString("hb", hb.toString());
                }
            }
            if (q.startsWith("hab:")) {
                String[] hp = q.split(":");
                if (hp.length >= 3) {
                    JSONObject wx2 = new JSONObject(sp.getString("wx", "{}"));
                    JSONObject hd = wx2.optJSONObject("hd");
                    if (hd != null && hd.optString("id").equals(hp[1])) {
                        hd.put("d", "1".equals(hp[2]) ? 1 : 0);
                        e.putString("wx", wx2.toString());
                    }
                }
            }
            if (q.startsWith("pl:")) {
                String[] p = q.split(":");
                if (p.length >= 4) {
                    JSONObject wx = new JSONObject(sp.getString("wx", "{}"));
                    JSONArray ls = wx.optJSONArray("ls0");
                    if (ls != null) {
                        for (int k = 0; k < ls.length(); k++) {
                            JSONObject o = ls.getJSONObject(k);
                            if (o.optString("i").equals(p[2]) && o.optString("d").equals(p[1])) o.put("x", "1".equals(p[3]) ? 1 : 0);
                        }
                        e.putString("wx", wx.toString());
                    }
                }
            }
            e.apply();
            DaniWidget.refresh(c);
        } catch (Exception ignored) {}
    }
}
