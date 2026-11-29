package app.dani.planner;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONObject;

/* منبع داده‌ی ListView ویجت‌های لیستی (v199) */
public class DaniListService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new Factory(getApplicationContext(), intent.getIntExtra("mode", 0));
    }

    static class Factory implements RemoteViewsFactory {
        private final Context c;
        private final int mode;
        private JSONArray items = new JSONArray();

        Factory(Context c, int mode) { this.c = c; this.mode = mode; }

        private int rid(String name, String kind) {
            return c.getResources().getIdentifier(name, kind, c.getPackageName());
        }

        @Override public void onCreate() { load(); }
        @Override public void onDataSetChanged() { load(); }
        @Override public void onDestroy() { }

        private void load() {
            try {
                SharedPreferences sp = c.getSharedPreferences("dani_widget", Context.MODE_PRIVATE);
                JSONArray a = new JSONObject(sp.getString("wx", "{}")).optJSONArray("ls" + (mode == 3 ? 0 : mode));
                items = a != null ? a : new JSONArray();
            } catch (Exception e) { items = new JSONArray(); }
        }

        @Override public int getCount() { return items.length(); }

        @Override
        public RemoteViews getViewAt(int pos) {
            RemoteViews rv = new RemoteViews(c.getPackageName(), rid("dani_wl_item", "layout"));
            JSONObject o = items.optJSONObject(pos);
            if (o == null) return rv;
            int tm = rid("wl_tm", "id"), tt = rid("wl_t", "id"), bar = rid("wl_bar", "id"), row = rid("wl_row", "id");
            String k = o.optString("k", "t");
            if ("h".equals(k) || "e".equals(k)) {
                rv.setTextViewText(tt, o.optString("t", ""));
                rv.setTextColor(tt, "h".equals(k) ? Color.parseColor("#8AB4FF") : Color.parseColor("#7F8AB8"));
                rv.setViewVisibility(tm, View.GONE);
                rv.setViewVisibility(bar, View.INVISIBLE);
                rv.setOnClickFillInIntent(row, new Intent());
                return rv;
            }
            boolean done = o.optInt("x", 0) == 1;
            String t = o.optString("t", "");
            rv.setTextViewText(tt, (mode == 0 || mode == 3 ? (done ? "✅ " : "⬜ ") : "") + t);
            rv.setTextColor(tt, done ? Color.parseColor("#7F8AB8") : Color.WHITE);
            String time = o.optString("tm", "");
            rv.setTextViewText(tm, time);
            rv.setViewVisibility(tm, time.isEmpty() ? View.GONE : View.VISIBLE);
            rv.setViewVisibility(bar, View.VISIBLE);
            try { rv.setInt(bar, "setBackgroundColor", Color.parseColor(o.optString("c", "#438DF5"))); } catch (Exception ignored) { }
            Intent fill = new Intent();
            if (mode == 0 || mode == 3) fill.putExtra("q", "pl:" + o.optString("d") + ":" + o.optString("i") + ":" + (done ? "0" : "1"));
            rv.setOnClickFillInIntent(row, fill);
            return rv;
        }

        @Override public RemoteViews getLoadingView() { return null; }
        @Override public int getViewTypeCount() { return 1; }
        @Override public long getItemId(int pos) { return pos; }
        @Override public boolean hasStableIds() { return false; }
    }
}
