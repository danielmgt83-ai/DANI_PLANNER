package app.dani.planner;

import android.app.Activity;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import org.json.JSONArray;
import org.json.JSONObject;

/* پنجره‌ی کوچک «یادداشت سریع» (از دکمه‌ی 📝 پنل سریع). یادداشت در صف می‌رود و دفعه‌ی بعد که برنامه باز شود ذخیره می‌شود. */
public class DaniQuickActivity extends Activity {
    int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density); }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setFinishOnTouchOutside(true);
        getWindow().getDecorView().setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        if ("timer".equals(getIntent().getStringExtra("mode"))) { buildTimer(); return; }
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(16), dp(14), dp(16), dp(10));
        TextView t = new TextView(this);
        t.setText("📝 یادداشت سریع");
        t.setTextSize(17);
        t.setGravity(Gravity.CENTER);
        t.setPadding(0, 0, 0, dp(8));
        root.addView(t);
        final EditText et = new EditText(this);
        et.setHint("بنویس…");
        et.setMinLines(2);
        et.setMaxLines(5);
        root.addView(et);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        Button ok = new Button(this);
        ok.setText("ذخیره");
        ok.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String s = et.getText().toString().trim();
                if (s.length() > 0) {
                    DaniPin.queue(DaniQuickActivity.this, "note:" + s);
                    Toast.makeText(DaniQuickActivity.this, "📝 ذخیره شد", Toast.LENGTH_SHORT).show();
                }
                finish();
            }
        });
        Button x = new Button(this);
        x.setText("✖");
        x.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { finish(); }
        });
        row.addView(ok, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
        row.addView(x, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
        root.addView(row);
        setContentView(root);
        et.requestFocus();
    }

    /* v285: میان‌بر «شروع تایمر»: فعالیت را انتخاب کن، تایمر همان‌جا شروع می‌شود (بدون باز شدن برنامه) */
    private Button pill(String text, int color) {
        Button b = new Button(this);
        b.setText(text);
        b.setAllCaps(false);
        b.setTextColor(Color.WHITE);
        b.setTextSize(15);
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(dp(22));
        b.setBackground(g);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(46));
        lp.topMargin = dp(8);
        b.setLayoutParams(lp);
        return b;
    }

    private void buildTimer() {
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_HIDDEN);
        final SharedPreferences s = DaniPin.sp(this);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(18), dp(16), dp(18), dp(14));
        TextView t = new TextView(this);
        t.setTextSize(18);
        t.setGravity(Gravity.CENTER);
        t.setTypeface(null, android.graphics.Typeface.BOLD);
        root.addView(t);
        final String run = s.getString("rid", "");
        if (!run.isEmpty()) {
            boolean paused = s.getBoolean("paused", false);
            t.setText("⏱ " + s.getString("rn", ""));
            Button a = pill(paused ? "▶  ادامه" : "⏸  مکث", Color.parseColor("#438DF5"));
            a.setOnClickListener(new View.OnClickListener() { public void onClick(View v) {
                if (s.getBoolean("paused", false)) DaniPin.resume(DaniQuickActivity.this); else DaniPin.pause(DaniQuickActivity.this);
                finish();
            } });
            root.addView(a);
            Button st = pill("⏹  پایان و ثبت", Color.parseColor("#2E9E6B"));
            st.setOnClickListener(new View.OnClickListener() { public void onClick(View v) {
                String m = DaniPin.stop(DaniQuickActivity.this);
                if (!m.isEmpty()) Toast.makeText(DaniQuickActivity.this, m, Toast.LENGTH_LONG).show();
                finish();
            } });
            root.addView(st);
        } else {
            t.setText("⏱ کدام فعالیت؟");
            int k = 0;
            try {
                JSONArray arr = new JSONArray(s.getString("acts", "[]"));
                for (int j = 0; j < arr.length() && k < 8; j++) {
                    final JSONObject o = arr.getJSONObject(j);
                    int col;
                    try { col = Color.parseColor(o.optString("c", "#438DF5")); } catch (Exception e) { col = Color.parseColor("#438DF5"); }
                    Button b = pill(o.optString("e", "⏱") + "  " + o.optString("n"), col);
                    b.setOnClickListener(new View.OnClickListener() { public void onClick(View v) {
                        DaniPin.quickStart(DaniQuickActivity.this, o.optString("id"), o.optString("n"));
                        Toast.makeText(DaniQuickActivity.this, "⏱ " + o.optString("n"), Toast.LENGTH_SHORT).show();
                        finish();
                    } });
                    root.addView(b);
                    k++;
                }
            } catch (Exception ignored) { }
            if (k == 0) {
                TextView e = new TextView(this);
                e.setText("یک بار برنامه را باز کن تا فعالیت‌ها اینجا بیایند.");
                e.setGravity(Gravity.CENTER);
                e.setPadding(0, dp(10), 0, dp(6));
                root.addView(e);
            }
            Button op = pill("🏠  باز کردن برنامه", Color.parseColor("#8A94A6"));
            op.setOnClickListener(new View.OnClickListener() { public void onClick(View v) {
                try {
                    Intent li = getPackageManager().getLaunchIntentForPackage(getPackageName());
                    if (li != null) startActivity(li);
                } catch (Exception ignored) { }
                finish();
            } });
            root.addView(op);
        }
        setContentView(root);
    }
}
