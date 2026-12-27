package app.dani.planner;

import android.content.Context;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;

import com.getcapacitor.JSObject;

import org.vosk.LibVosk;
import org.vosk.LogLevel;
import org.vosk.Model;
import org.vosk.Recognizer;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/* v301 (اختیاری): تبدیل آفلاین صدا به متن با Vosk — مدل کوچک فارسی (~۵۳MB، یک‌بار دانلود) و فایل صوتی طولانی.
   فقط وقتی کامپایل می‌شود که فایل android-shell/ENABLE_VOSK وجود داشته باشد (apply.mjs وابستگی را هم اضافه می‌کند). */
public class DaniVosk {
    static final String MODEL_URL = "https://alphacephei.com/vosk/models/vosk-model-small-fa-0.42.zip";

    static File dir(Context c) { return new File(c.getFilesDir(), "vosk-model-fa"); }

    public static boolean ready(Context c) { return new File(dir(c), "conf/model.conf").exists() || new File(dir(c), "am/final.mdl").exists(); }

    private static void ev(DaniNativePlugin p, String kind, int pct, String text, String msg) {
        try {
            JSObject o = new JSObject();
            o.put("kind", kind);
            o.put("pct", pct);
            if (text != null) o.put("text", text);
            if (msg != null) o.put("msg", msg);
            p.emit("voskEvent", o);
        } catch (Exception ignored) {}
    }

    public static void run(final Context c, final DaniNativePlugin p, final String op, final String uri) {
        new Thread(new Runnable() {
            public void run() {
                try {
                    if ("model".equals(op)) download(c, p);
                    else transcribe(c, p, Uri.parse(uri));
                } catch (Throwable t) {
                    ev(p, "error", 0, null, String.valueOf(t.getMessage()));
                }
            }
        }).start();
    }

    private static void download(Context c, DaniNativePlugin p) throws Exception {
        File out = dir(c);
        File tmp = new File(c.getFilesDir(), "vosk-model-fa.tmp");
        deleteAll(tmp);
        tmp.mkdirs();
        HttpURLConnection h = (HttpURLConnection) new URL(MODEL_URL).openConnection();
        h.setConnectTimeout(20000);
        h.setReadTimeout(30000);
        long total = h.getContentLength();
        InputStream in = h.getInputStream();
        ZipInputStream z = new ZipInputStream(in);
        ZipEntry e;
        byte[] buf = new byte[64 * 1024];
        long done = 0;
        int lastPct = -1;
        while ((e = z.getNextEntry()) != null) {
            String n = e.getName();
            int sl = n.indexOf('/');
            if (sl >= 0) n = n.substring(sl + 1);
            if (n.isEmpty() || n.contains("..")) continue;
            File f = new File(tmp, n);
            if (e.isDirectory()) { f.mkdirs(); continue; }
            f.getParentFile().mkdirs();
            FileOutputStream fo = new FileOutputStream(f);
            int r;
            while ((r = z.read(buf)) > 0) {
                fo.write(buf, 0, r);
                done += r;
            }
            fo.close();
            /* پیشرفت تقریبی: حجم فشرده نامعلوم است؛ از حجم بازشده تخمین می‌زنیم (~۱٫۴ برابر) */
            if (total > 0) {
                int pct = (int) Math.min(99, done * 100 / (total * 14 / 10));
                if (pct != lastPct) { lastPct = pct; ev(p, "progress", pct, null, "model"); }
            }
        }
        z.close();
        deleteAll(out);
        if (!tmp.renameTo(out)) throw new Exception("rename");
        ev(p, "done", 100, null, "model");
    }

    private static void deleteAll(File f) {
        if (f == null || !f.exists()) return;
        File[] k = f.listFiles();
        if (k != null) for (File x : k) deleteAll(x);
        f.delete();
    }

    private static void transcribe(Context c, DaniNativePlugin p, Uri uri) throws Exception {
        if (!ready(c)) throw new Exception("model");
        LibVosk.setLogLevel(LogLevel.WARNINGS);
        Model model = new Model(dir(c).getAbsolutePath());
        Recognizer rec = new Recognizer(model, 16000.0f);
        MediaExtractor ex = new MediaExtractor();
        ex.setDataSource(c, uri, null);
        int tr = -1;
        MediaFormat fmt = null;
        for (int i = 0; i < ex.getTrackCount(); i++) {
            MediaFormat f = ex.getTrackFormat(i);
            String m = f.getString(MediaFormat.KEY_MIME);
            if (m != null && m.startsWith("audio/")) { tr = i; fmt = f; break; }
        }
        if (tr < 0) throw new Exception("noaudio");
        ex.selectTrack(tr);
        long durUs = fmt.containsKey(MediaFormat.KEY_DURATION) ? fmt.getLong(MediaFormat.KEY_DURATION) : 0;
        MediaCodec codec = MediaCodec.createDecoderByType(fmt.getString(MediaFormat.KEY_MIME));
        codec.configure(fmt, null, null, 0);
        codec.start();
        MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
        StringBuilder sb = new StringBuilder();
        boolean inDone = false, outDone = false;
        int ch = 1, sr = 16000, lastPct = -1;
        double pos = 0, step = 1.0;
        byte[] pcm = new byte[32000];
        int pn = 0;
        while (!outDone) {
            if (!inDone) {
                int ii = codec.dequeueInputBuffer(10000);
                if (ii >= 0) {
                    ByteBuffer b = codec.getInputBuffer(ii);
                    int n = ex.readSampleData(b, 0);
                    if (n < 0) {
                        codec.queueInputBuffer(ii, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                        inDone = true;
                    } else {
                        codec.queueInputBuffer(ii, 0, n, ex.getSampleTime(), 0);
                        ex.advance();
                    }
                }
            }
            int oi = codec.dequeueOutputBuffer(bi, 10000);
            if (oi == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                MediaFormat of = codec.getOutputFormat();
                ch = of.containsKey(MediaFormat.KEY_CHANNEL_COUNT) ? of.getInteger(MediaFormat.KEY_CHANNEL_COUNT) : 1;
                sr = of.containsKey(MediaFormat.KEY_SAMPLE_RATE) ? of.getInteger(MediaFormat.KEY_SAMPLE_RATE) : 16000;
                step = sr / 16000.0;
            } else if (oi >= 0) {
                ByteBuffer ob = codec.getOutputBuffer(oi);
                ob.position(bi.offset);
                ob.limit(bi.offset + bi.size);
                java.nio.ShortBuffer sbuf = ob.order(ByteOrder.LITTLE_ENDIAN).asShortBuffer();
                int frames = sbuf.remaining() / Math.max(1, ch);
                short[] s = new short[sbuf.remaining()];
                sbuf.get(s);
                /* ست‌کردن به مونوی ۱۶ کیلوهرتز با نمونه‌برداری ساده */
                while (pos < frames) {
                    int fi = (int) pos;
                    int sum = 0;
                    for (int k = 0; k < ch; k++) sum += s[fi * ch + k];
                    short v = (short) (sum / ch);
                    pcm[pn++] = (byte) (v & 0xff);
                    pcm[pn++] = (byte) ((v >> 8) & 0xff);
                    if (pn >= pcm.length) {
                        if (rec.acceptWaveForm(pcm, pn)) append(sb, rec.getResult());
                        pn = 0;
                    }
                    pos += step;
                }
                pos -= frames;
                codec.releaseOutputBuffer(oi, false);
                if ((bi.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) outDone = true;
                if (durUs > 0) {
                    int pct = (int) Math.min(99, bi.presentationTimeUs * 100 / durUs);
                    if (pct != lastPct) { lastPct = pct; ev(p, "progress", pct, null, "file"); }
                }
            }
        }
        if (pn > 0 && rec.acceptWaveForm(pcm, pn)) append(sb, rec.getResult());
        append(sb, rec.getFinalResult());
        codec.stop();
        codec.release();
        ex.release();
        rec.close();
        model.close();
        ev(p, "done", 100, sb.toString().trim(), "file");
    }

    private static void append(StringBuilder sb, String json) {
        try {
            String t = new org.json.JSONObject(json).optString("text", "");
            if (!t.isEmpty()) { if (sb.length() > 0) sb.append(' '); sb.append(t); }
        } catch (Exception ignored) {}
    }
}
