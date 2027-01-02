package ru.xsenplay.coppervale;

import android.app.Activity;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.ViewGroup;
import android.view.WindowInsets;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".mp3")) return "audio/mpeg";
        return "text/plain";
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                Uri url = req.getUrl();
                String path = url.getPath();
                if ("https".equals(url.getScheme()) && HOST.equals(url.getAuthority()) &&
                    "GET".equals(req.getMethod()) && path != null && path.matches("/[a-zA-Z0-9_-]+[.][a-z]+[0-9]*")) {
                    try {
                        return new WebResourceResponse(mime(path), null, getAssets().open(path.substring(1), AssetManager.ACCESS_STREAMING));
                    } catch (IOException missing) { /* Return a local 404 below. */ }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(web);
        // Preserve touch targets around the cutout and navigation bar on edge-to-edge Android.
        if (android.os.Build.VERSION.SDK_INT >= 35) {
            web.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                ViewGroup.MarginLayoutParams params = (ViewGroup.MarginLayoutParams)view.getLayoutParams();
                params.setMargins(bars.left, bars.top, bars.right, bars.bottom);
                view.setLayoutParams(params);
                return WindowInsets.CONSUMED;
            });
        }
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::gameBack);
        }
        web.loadUrl("https://" + HOST + "/index.html");
    }
    @Override public void onBackPressed() { gameBack(); }
    private void gameBack() {
        // A handled event closes the panel or opens the menu. Leave the task
        // intact at the title and on errors, including failed checkpoints.
        web.evaluateJavascript("dispatchEvent(new Event('vale-android-back',{cancelable:true}))", result -> {
            if (!isDestroyed() && !"false".equals(result)) moveTaskToBack(true);
        });
    }
    @Override protected void onPause() {
        web.evaluateJavascript("dispatchEvent(new Event('vale-android-pause'))", null);
        web.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("dispatchEvent(new Event('vale-android-resume'))", null);
    }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
