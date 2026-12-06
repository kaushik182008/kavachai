package in.kavachai.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {

    private static final int PAPER_LIGHT = 0xFFF1F2EE;
    private static final int PAPER_DARK = 0xFF0E1116;

    private WebView web;
    private FrameLayout root;
    private TextToSpeech tts;
    private volatile boolean ttsReady;
    private volatile boolean ttsBroken;
    private MediaPlayer player;
    private final Set<String> clips = new HashSet<>();
    private boolean clipsLoaded;
    private boolean dark;
    private long lastBack;
    private String pendingText;
    private String pendingLang;
    private float pendingRate = 0.9f;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;

        Window w = getWindow();
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            w.getAttributes().layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
        } else {
            w.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }

        root = new FrameLayout(this);
        root.setBackgroundColor(dark ? PAPER_DARK : PAPER_LIGHT);

        web = new WebView(this);
        web.setBackgroundColor(dark ? PAPER_DARK : PAPER_LIGHT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        web.addJavascriptInterface(new Bridge(), "KavachNative");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage message) {
                Log.d("KavachWeb", message.message() + " @" + message.lineNumber());
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                Log.i("KavachPage", "finished " + url);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request,
                                        android.webkit.WebResourceError error) {
                Log.e("KavachPage", "error " + error.getErrorCode() + " "
                        + error.getDescription() + " " + request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleUri(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleUri(Uri.parse(url));
            }
        });

        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT);
        root.addView(web, lp);
        setContentView(root);

        root.setOnApplyWindowInsetsListener((view, insets) -> {
            int top;
            int bottom;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
                top = bars.top;
                bottom = bars.bottom;
            } else {
                top = insets.getSystemWindowInsetTop();
                bottom = insets.getSystemWindowInsetBottom();
            }
            view.setPadding(0, top, 0, bottom);
            return insets;
        });
        root.requestApplyInsets();

        updateBarIcons();
        web.loadUrl("file:///android_asset/www/index.html");

        tts = new TextToSpeech(this, this);
    }

    private boolean handleUri(Uri uri) {
        if (uri == null) return true;
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
        if (scheme.equals("file") || scheme.equals("about") || scheme.equals("javascript")) return false;
        if (scheme.equals("http") || scheme.equals("https") || scheme.equals("tel")
                || scheme.equals("mailto") || scheme.equals("sms") || scheme.equals("geo")) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (ActivityNotFoundException e) {
                Toast.makeText(this, "No app can open this link", Toast.LENGTH_SHORT).show();
            }
            return true;
        }
        return true;
    }

    private void updateBarIcons() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(dark ? 0 : mask, mask);
            }
        } else {
            int vis = w.getDecorView().getSystemUiVisibility();
            int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) {
                flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            }
            if (dark) vis &= ~flags;
            else vis |= flags;
            w.getDecorView().setSystemUiVisibility(vis);
        }
    }

    /* ---------------- text to speech ---------------- */

    @Override
    public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS || tts == null) {
            ttsReady = false;
            ttsBroken = true;
            pendingText = null;
            notifyTtsReady();
            return;
        }
        ttsReady = true;
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String utteranceId) { notifySpeech(true); }
            @Override public void onDone(String utteranceId) { notifySpeech(false); }
            @Override public void onError(String utteranceId) { notifySpeech(false); }
            @Override public void onStop(String utteranceId, boolean interrupted) { notifySpeech(false); }
        });
        if (pendingText != null) {
            speakNow(pendingText, pendingLang, pendingRate);
            pendingText = null;
        }
        notifyTtsReady();
    }

    private void notifyTtsReady() {
        final WebView view = web;
        if (view == null) return;
        view.post(() -> {
            if (view != web) return;
            try {
                view.evaluateJavascript("window.__ttsReady&&window.__ttsReady()", null);
            } catch (Exception ignored) {}
        });
    }

    private void notifySpeech(final boolean speaking) {
        final WebView view = web;
        if (view == null) return;
        view.post(() -> {
            if (view != web) return;
            try {
                view.evaluateJavascript(
                        speaking ? "window.__speechStarted&&window.__speechStarted()"
                                : "window.__speechEnded&&window.__speechEnded()", null);
            } catch (Exception ignored) {}
        });
    }

    private static Locale toLocale(String tag) {
        if (tag == null || tag.isEmpty()) return Locale.ENGLISH;
        String[] parts = tag.replace('_', '-').split("-");
        if (parts.length >= 2 && parts[1].length() == 2) {
            return new Locale(parts[0], parts[1].toUpperCase(Locale.ROOT));
        }
        return new Locale(parts[0]);
    }

    private boolean speakNow(String text, String lang, float rate) {
        if (tts == null || !ttsReady) return false;
        Locale locale = toLocale(lang);
        int available = tts.isLanguageAvailable(locale);
        if (available < TextToSpeech.LANG_AVAILABLE) return false;
        int set = tts.setLanguage(locale);
        if (set < TextToSpeech.LANG_AVAILABLE) return false;

        // Some engines accept setLanguage() but still pick an English voice.
        // Explicitly bind a matching installed voice when one exists.
        try {
            android.speech.tts.Voice best = null;
            String want = locale.getLanguage();
            for (android.speech.tts.Voice v : tts.getVoices()) {
                String tag = v.getLocale().getLanguage();
                if (!tag.equals(want)) continue;
                if (best == null || v.getQuality() > best.getQuality()) best = v;
            }
            if (best != null) tts.setVoice(best);
        } catch (Exception ignored) {}

        tts.setSpeechRate(rate);
        tts.setPitch(1.0f);
        String id = "kavach-" + System.currentTimeMillis();
        return tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) == TextToSpeech.SUCCESS;
    }

    private boolean canSpeakLang(String lang) {
        if (tts == null || !ttsReady) return false;
        return tts.isLanguageAvailable(toLocale(lang)) >= TextToSpeech.LANG_AVAILABLE;
    }

    /* ---------------- bundled warning audio ---------------- */

    // The WAV/MP3 warnings shipped inside the APK are the primary voice:
    // they work offline on every phone, with no voice-data downloads.
    private synchronized void loadClips() {
        if (clipsLoaded) return;
        clipsLoaded = true;
        try {
            String[] files = getAssets().list("voice");
            if (files != null) {
                for (String f : files) clips.add(f);
            }
        } catch (Exception ignored) {}
    }

    private synchronized boolean hasClip(String lang) {
        loadClips();
        return clips.contains(lang + "-h.mp3") || clips.contains(lang + "-h.wav");
    }

    /** Accepts both short ("h"/"m"/"l") and long ("high"/"mid"/"low") levels. */
    private String clipLevel(String level) {
        if (level == null) return "l";
        String v = level.toLowerCase(java.util.Locale.ROOT);
        if (v.startsWith("h")) return "h";
        if (v.startsWith("m")) return "m";
        return "l";
    }

    private String clipPath(String lang, String level) {
        loadClips();
        String lv = clipLevel(level);
        String mp3 = lang + "-" + lv + ".mp3";
        if (clips.contains(mp3)) return "voice/" + mp3;
        String wav = lang + "-" + lv + ".wav";
        if (clips.contains(wav)) return "voice/" + wav;
        return null;
    }

    private void playClipNow(final String lang, final String level) {
        stopClipNow();
        final String path = clipPath(lang, level);
        if (path == null) {
            Log.e("KavachVoice", "no clip for " + lang + "/" + level);
            notifySpeech(false);
            return;
        }
        final java.io.File file = clipFile(path);
        if (file == null) {
            Log.e("KavachVoice", "clip copy failed: " + path);
            notifySpeech(false);
            return;
        }
        Log.i("KavachVoice", "playing " + path + " (" + file.length() + " bytes)");
        MediaPlayer mp = null;
        try {
            mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build());
            mp.setDataSource(file.getAbsolutePath());
            mp.setOnPreparedListener(p -> {
                if (player != p) return;
                try {
                    p.start();
                    Log.i("KavachVoice", "started " + path + " duration=" + p.getDuration());
                    notifySpeech(true);
                } catch (Exception e) {
                    Log.e("KavachVoice", "start failed", e);
                    notifySpeech(false);
                }
            });
            mp.setOnCompletionListener(p -> {
                Log.i("KavachVoice", "completed " + path);
                notifySpeech(false);
                releaseClip(p);
            });
            mp.setOnErrorListener((p, what, extra) -> {
                Log.e("KavachVoice", "media error " + what + "/" + extra + " for " + path);
                notifySpeech(false);
                releaseClip(p);
                return true;
            });
            player = mp;
            mp.prepareAsync();
        } catch (Exception e) {
            if (mp != null) {
                try { mp.release(); } catch (Exception ignored) {}
            }
            player = null;
            notifySpeech(false);
        }
    }

    /**
     * Assets inside an APK are compressed, and MediaPlayer cannot read them
     * directly. Copy the requested clip into the app cache once, then play.
     */
    private java.io.File clipFile(String assetPath) {
        try {
            java.io.File dir = new java.io.File(getCacheDir(), "voice");
            if (!dir.exists() && !dir.mkdirs()) return null;
            java.io.File out = new java.io.File(dir, assetPath.substring("voice/".length()));
            if (out.exists() && out.length() > 0) return out;
            java.io.InputStream in = getAssets().open(assetPath);
            java.io.FileOutputStream fos = new java.io.FileOutputStream(out);
            byte[] buffer = new byte[16384];
            int read;
            while ((read = in.read(buffer)) > 0) fos.write(buffer, 0, read);
            fos.close();
            in.close();
            if (out.length() == 0) {
                out.delete();
                return null;
            }
            return out;
        } catch (Exception e) {
            return null;
        }
    }

    private void releaseClip(MediaPlayer p) {
        if (player == p) player = null;
        try { p.release(); } catch (Exception ignored) {}
    }

    private void stopClipNow() {
        MediaPlayer p = player;
        player = null;
        if (p != null) {
            try { p.stop(); } catch (Exception ignored) {}
            try { p.release(); } catch (Exception ignored) {}
        }
    }

    /* ---------------- JS bridge ---------------- */

    private class Bridge {
        /**
         * Plays the bundled recording for this language + level.
         * Returns "0" when no recording exists, so the page can fall back to TTS.
         */
        @JavascriptInterface
        public String playWarning(String lang, String level) {
            if (!hasClip(lang)) return "0";
            pendingText = null;
            try { if (tts != null) tts.stop(); } catch (Exception ignored) {}
            runOnUiThread(() -> playClipNow(lang, level));
            return "1";
        }

        @JavascriptInterface
        public String speak(String text, String lang, String rate) {
            try {
                float r = Float.parseFloat(rate);
                r = Math.max(0.5f, Math.min(1.5f, r));
                if (ttsBroken) return "0";
                if (!ttsReady) {
                    // Queue it and report success so the page does not fall back to
                    // the WebView speech engine, which has no Indian voices.
                    pendingText = text;
                    pendingLang = lang;
                    pendingRate = r;
                    return "1";
                }
                return speakNow(text, lang, r) ? "1" : "0";
            } catch (Exception e) {
                return "0";
            }
        }

        /**
         * "1" = a voice is installed for this language,
         * "0" = the engine is ready but that language is missing,
         * "-1" = the engine is still starting.
         */
        @JavascriptInterface
        public String voiceState(String lang) {
            if (hasClip(lang)) return "1";
            if (ttsBroken) return "0";
            if (tts == null || !ttsReady) return "-1";
            return canSpeakLang(lang) ? "1" : "0";
        }

        @JavascriptInterface
        public void openTtsSettings() {
            try {
                Intent i = new Intent("com.android.settings.TTS_SETTINGS");
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Exception e) {
                try {
                    startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS));
                } catch (Exception ignored) {}
            }
        }

        @JavascriptInterface
        public void installVoiceData() {
            try {
                Intent i = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                if (i.resolveActivity(getPackageManager()) == null) {
                    openTtsSettings();
                    return;
                }
                startActivity(i);
            } catch (Exception e) {
                openTtsSettings();
            }
        }

        @JavascriptInterface
        public void stopSpeak() {
            pendingText = null;
            try { if (tts != null) tts.stop(); } catch (Exception ignored) {}
            runOnUiThread(MainActivity.this::stopClipNow);
        }

        @JavascriptInterface
        public String canSpeak(String lang) {
            return canSpeakLang(lang) ? "1" : "0";
        }

        @JavascriptInterface
        public void vibrate(String ms) {
            try {
                Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (v == null || !v.hasVibrator()) return;
                long millis = Long.parseLong(ms);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    v.vibrate(VibrationEffect.createOneShot(millis, VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    v.vibrate(millis);
                }
            } catch (Exception ignored) {}
        }

        @JavascriptInterface
        public void call(String number) {
            try {
                startActivity(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + number)));
            } catch (ActivityNotFoundException e) {
                Toast.makeText(MainActivity.this, "No dialler found", Toast.LENGTH_SHORT).show();
            }
        }

        @JavascriptInterface
        public void open(String url) {
            handleUri(Uri.parse(url));
        }

        @JavascriptInterface
        public void setTheme(String isDark) {
            final boolean next = "1".equals(isDark);
            runOnUiThread(() -> {
                dark = next;
                int color = dark ? PAPER_DARK : PAPER_LIGHT;
                root.setBackgroundColor(color);
                web.setBackgroundColor(color);
                updateBarIcons();
            });
        }

        @JavascriptInterface
        public void toast(String message) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public String version() {
            return "1.0.0";
        }
    }

    /* ---------------- lifecycle ---------------- */

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript(
                "(window.__handleBack && window.__handleBack()) ? '1' : '0'",
                value -> {
                    if ("\"1\"".equals(value) || "1".equals(value)) return;
                    long now = System.currentTimeMillis();
                    if (now - lastBack < 2200) {
                        finish();
                    } else {
                        lastBack = now;
                        Toast.makeText(MainActivity.this, "Press back again to exit", Toast.LENGTH_SHORT).show();
                    }
                });
    }

    @Override
    protected void onPause() {
        stopClipNow();
        try { if (tts != null) tts.stop(); } catch (Exception ignored) {}
        notifySpeech(false);
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            // Coming back from TTS settings: re-check installed voices.
            web.post(() -> web.evaluateJavascript(
                    "window.__ttsReady&&window.__ttsReady()", null));
        }
    }

    @Override
    protected void onDestroy() {
        stopClipNow();
        if (tts != null) {
            try { tts.stop(); tts.shutdown(); } catch (Exception ignored) {}
            tts = null;
        }
        if (web != null) {
            root.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
