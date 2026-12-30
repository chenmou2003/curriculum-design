package cool.cscurriculumdesign.heji;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Process;
import android.util.Base64;
import android.view.ViewGroup;
import android.view.Gravity;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Button;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;

/**
 * 禾集安卓壳：WebView 加载随包 assets/www 中的前端构建产物（离线可用）。
 *
 * WebView 的 shouldInterceptRequest 不提供 POST 请求体，因此 /api 的 POST
 * 不能靠拦截转发。本壳通过 addJavascriptInterface 注入 HejiNative.fetch：
 * 前端 api.js 在安卓端把 fetch('/api/...') 改走原生 HttpURLConnection，
 * 原生异步执行后把 {status, headers, bodyBase64} 经 evaluateJavascript
 * 回调给页面，页面据此构造标准 Response。网页浏览器端无此对象，自动回退标准 fetch。
 * /photo 图片同样经原生取回后以 data URL 回填 <img>，避免 file:// 跨源与 CORS 问题。
 *
 * 后端基址默认 http://10.0.2.2:8686（模拟器回连宿主机）；真机改电脑局域网 IP，
 * Debug 只接受编译时明确配置或文档示例地址；release 不接受 Intent 覆盖。
 */
public class MainActivity extends AppCompatActivity {

    private WebView webView;
    private final NativePageScope pageScope = new NativePageScope();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private static final long BACK_RESPONSE_MS = 2000;
    private final NativeFileSelection<Uri> fileSelection = new NativeFileSelection<>();
    private ActivityResultLauncher<Intent> filePicker;
    private static final String FILE_PICKER_OUTSTANDING = "heji.filePickerOutstanding";
    private final ExecutorService httpExecutor = Executors.newCachedThreadPool();


    /** 暴露给页面的原生 fetch 桥。所有方法在 WebView 绑定的后台线程调用。 */
    public class HejiNativeBridge {
        private final String apiBase;

        HejiNativeBridge(String apiBase) {
            this.apiBase = apiBase;
        }

        @JavascriptInterface
        public void setOrientation(String orientation) {
            if (!"landscape".equals(orientation) && !"portrait".equals(orientation)) return;
            final long ticket = pageScope.ticket();
            runOnUiThread(() -> {
                if (!pageScope.accepts(ticket) || !activeView(webView)) return;
                try {
                    setRequestedOrientation("landscape".equals(orientation)
                            ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                            : ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT);
                } catch (RuntimeException ignored) {
                    Toast.makeText(MainActivity.this, "暂时无法切换屏幕方向", Toast.LENGTH_SHORT).show();
                }
            });
        }

        /** 前端在安卓端调用：发起后端请求并把结果回填页面。callbackId 与页面约定。 */
        @JavascriptInterface
        public void fetch(String callbackId, String method, String path,
                          String bodyJson, String headersJson) {
            final long ticket = pageScope.ticket();
            if (!pageScope.accepts(ticket)) return;
            try {
                httpExecutor.execute(() -> {
                    // An accepted submission may already be in progress. Let it finish,
                    // but never deliver its response into another document.
                    JSONObject result = new JSONObject();
                    HttpURLConnection conn = null;
                    try {
                        if (!NativeUrlPolicy.isApiPath(path)) throw new IllegalArgumentException("Unsupported API path");
                        conn = (HttpURLConnection) new URL(apiBase + path).openConnection();
                        conn.setConnectTimeout(8000);
                        conn.setReadTimeout(20000);
                        conn.setInstanceFollowRedirects(false);
                        String m = (method == null || method.isEmpty()) ? "GET" : method.toUpperCase();
                        conn.setRequestMethod(m);
                        if (headersJson != null && !headersJson.isEmpty()) {
                            JSONObject headers = new JSONObject(headersJson);
                            Iterator<String> keys = headers.keys();
                            while (keys.hasNext()) {
                                String k = keys.next();
                                conn.setRequestProperty(k, headers.optString(k));
                            }
                        }
                        if (bodyJson != null && !bodyJson.isEmpty()
                                && ("POST".equals(m) || "PUT".equals(m) || "PATCH".equals(m))) {
                            byte[] body = bodyJson.getBytes(StandardCharsets.UTF_8);
                            conn.setDoOutput(true);
                            conn.setFixedLengthStreamingMode(body.length);
                            try (OutputStream out = conn.getOutputStream()) {
                                out.write(body);
                            }
                        }
                        int code = conn.getResponseCode();
                        String contentType = conn.getContentType();
                        InputStream in = code >= 400 ? conn.getErrorStream() : conn.getInputStream();
                        byte[] data = readAll(in);
                        result.put("status", code);
                        result.put("contentType", contentType == null ? "" : contentType);
                        result.put("bodyBase64", Base64.encodeToString(data, Base64.NO_WRAP));
                    } catch (Exception e) {
                        result = networkFailure();
                    } finally {
                        if (conn != null) try { conn.disconnect(); } catch (RuntimeException ignored) {}
                    }
                    deliver(ticket, callbackId, result);
                });
            } catch (RejectedExecutionException ignored) {
                // Destruction may win the race against the bridge's worker submission.
                if (pageScope.accepts(ticket)) deliver(ticket, callbackId, networkFailure());
            }
        }

        private JSONObject networkFailure() {
            JSONObject result = new JSONObject();
            try {
                result.put("status", 502);
                result.put("contentType", "application/json");
                String msg = "{\"error\":\"网络异常，请检查后端是否运行\"}";
                result.put("bodyBase64", Base64.encodeToString(
                        msg.getBytes(StandardCharsets.UTF_8), Base64.NO_WRAP));
            } catch (Exception ignored) {}
            return result;
        }

        private void deliver(long ticket, String callbackId, JSONObject result) {
            final String js = "window.__hejiNativeResolve && window.__hejiNativeResolve("
                    + JSONObject.quote(callbackId) + "," + result.toString() + ")";
            runOnUiThread(() -> {
                if (pageScope.accepts(ticket) && activeView(webView)) {
                    try { webView.evaluateJavascript(js, null); } catch (RuntimeException ignored) {}
                }
            });
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        fileSelection.restoreOutstanding(savedInstanceState != null && savedInstanceState.getBoolean(FILE_PICKER_OUTSTANDING));
        filePicker = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result ->
                completeFileSelection(result.getResultCode(), result.getData()));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.BLACK);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(true);
        webView.getSettings().setAllowContentAccess(false);
        webView.getSettings().setAllowFileAccessFromFileURLs(false);
        webView.getSettings().setAllowUniversalAccessFromFileURLs(false);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(false);

        final String apiBase = resolveApiBase();
        webView.addJavascriptInterface(new HejiNativeBridge(apiBase), "HejiNative");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                // Only user-selected JPEGs from the existing, bundled merchant form.
                if (callback == null) return true;
                if (view != webView || !NativeUrlPolicy.isMerchantDocument(view.getUrl())
                        || params == null || params.getMode() != FileChooserParams.MODE_OPEN
                        || params.isCaptureEnabled() || !NativeFileSelection.acceptableTypes(params.getAcceptTypes())) {
                    deliverSelectedFile(callback, null);
                    return true;
                }
                if (!fileSelection.begin(uri -> deliverSelectedFile(callback, uri)))
                    return true;  // the first picker still owns its callback
                try {
                    Intent chooser = new Intent(Intent.ACTION_GET_CONTENT);
                    chooser.addCategory(Intent.CATEGORY_OPENABLE);
                    chooser.setType("image/jpeg");
                    chooser.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, false);
                    filePicker.launch(chooser);
                } catch (RuntimeException ignored) {
                    fileSelection.finish(null);
                    Toast.makeText(MainActivity.this, "未能打开图片选择器", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                // A new document cannot receive the previous document's file/API result or back callback.
                if (view != webView) return;
                pageScope.advance();
                fileSelection.cancelDocument();
                if (getRequestedOrientation() == ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE) {
                    try { setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT); }
                    catch (RuntimeException ignored) {}
                }
                super.onPageStarted(view, url, favicon);
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                // 仅两个受信随包文档留在桥环境；所有子框架导航拒绝。
                if (request.isForMainFrame() && NativeUrlPolicy.isBundledDocument(url)) return false;
                if (request.isForMainFrame() && NativeUrlPolicy.isExternalWeb(url)) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
                    catch (Exception ignored) { /* fail closed: never load outside into bridge */ }
                }
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                // /api POST 走 JS Bridge（拦截器无请求体）；GET 类（/photo、/health）在此同步转发即可
                String url = request.getUrl().toString();
                String method = request.getMethod() == null ? "GET" : request.getMethod().toUpperCase();
                if (request.isForMainFrame() && !NativeUrlPolicy.isBundledDocument(url))
                    return blockedResponse();
                String path = NativeUrlPolicy.localGetPath(url);
                if (path != null && "GET".equals(method)) return proxyGet(apiBase, path, request);
                if (NativeUrlPolicy.isLocalLucideAlias(url) && "GET".equals(method)) {
                    try {
                        return new WebResourceResponse("application/javascript", "UTF-8",
                                getAssets().open("www/lucide.min.js"));
                    } catch (Exception ignored) {
                        return null;
                    }
                }
                // Only bundled resources are loaded by WebView, not executable remote content.
                return NativeUrlPolicy.isBundledResource(url) ? null : blockedResponse();
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view != webView) return true;
                // Android requires the dead WebView to be discarded; do not reload it.
                // Show a native, user-controlled recovery screen instead of crashing or looping.
                pageScope.close();
                fileSelection.cancelDocument();
                httpExecutor.shutdownNow();
                discardWebView(view);
                if (!isFinishing() && !isDestroyed()) showRendererRecovery();
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request.isForMainFrame()) {
                    Toast.makeText(MainActivity.this, "页面加载失败，请检查网络后重试", Toast.LENGTH_SHORT).show();
                }
            }
        });

        setContentView(webView);
        webView.loadUrl("file:///android_asset/www/index.html");
    }

    private static void deliverSelectedFile(ValueCallback<Uri[]> callback, Uri uri) {
        try { callback.onReceiveValue(uri == null ? null : new Uri[]{uri}); }
        catch (RuntimeException ignored) { /* destroyed WebView callback cannot be reused */ }
    }

    private void completeFileSelection(int resultCode, Intent result) {
        Uri chosen = null;
        try {
            if (fileSelection.hasCallback() && resultCode == Activity.RESULT_OK
                    && result != null && webView != null
                    && NativeUrlPolicy.isMerchantDocument(webView.getUrl())) {
                Uri data = result.getData();
                ClipData clips = result.getClipData();
                int count = clips == null ? 0 : clips.getItemCount();
                Uri clip = count == 1 ? clips.getItemAt(0).getUri() : null;
                String selected = NativeFileSelection.selectedUri(data == null ? null : data.toString(),
                        count, clip == null ? null : clip.toString());
                if (selected != null) {
                    Uri uri = Uri.parse(selected);
                    // Only metadata of the URI explicitly returned by the system picker;
                    // no file enumeration, reading bytes, or persistent URI permission.
                    if (checkUriPermission(uri, Process.myPid(), Process.myUid(),
                            Intent.FLAG_GRANT_READ_URI_PERMISSION) == PackageManager.PERMISSION_GRANTED
                            && NativeFileSelection.isJpeg(getContentResolver().getType(uri))) chosen = uri;
                }
                if (chosen == null) Toast.makeText(this, "请选择一张 JPEG 图片", Toast.LENGTH_SHORT).show();
            }
        } catch (RuntimeException ignored) {
            Toast.makeText(this, "无法读取所选图片类型", Toast.LENGTH_SHORT).show();
        } finally {
            fileSelection.finish(chosen);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        outState.putBoolean(FILE_PICKER_OUTSTANDING, fileSelection.isOutstanding());
        super.onSaveInstanceState(outState);
    }

    private String resolveApiBase() {
        String extra = null;
        if (BuildConfig.DEBUG && getIntent() != null) {
            try { extra = getIntent().getStringExtra("apiBase"); }
            catch (RuntimeException ignored) { /* malformed extras use default */ }
        }
        return NativeUrlPolicy.resolveApiBase(BuildConfig.DEBUG, extra, BuildConfig.HEJI_DEBUG_API_BASE);
    }

    private static WebResourceResponse blockedResponse() {
        return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null,
                new ByteArrayInputStream(new byte[0]));
    }

    private static byte[] readAll(InputStream in) throws Exception {
        if (in == null) return new byte[0];
        try (InputStream src = in; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = src.read(buf)) != -1) out.write(buf, 0, n);
            return out.toByteArray();
        }
    }

    /** GET 同步转发：图片与健康检查无请求体，可直接在拦截器中取回。 */
    private WebResourceResponse proxyGet(String apiBase, String path, WebResourceRequest request) {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(apiBase + path).openConnection();
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(15000);
            conn.setInstanceFollowRedirects(false);
            conn.setRequestMethod("GET");
            for (java.util.Map.Entry<String, String> h : request.getRequestHeaders().entrySet()) {
                conn.setRequestProperty(h.getKey(), h.getValue());
            }
            int code = conn.getResponseCode();
            String mime = conn.getContentType();
            if (mime == null) mime = path.startsWith("/photo/") ? "image/jpeg" : "application/json";
            InputStream in = code >= 400 ? conn.getErrorStream() : conn.getInputStream();
            byte[] data = readAll(in);
            return new WebResourceResponse(mime, conn.getContentEncoding(), code, reasonPhrase(code),
                    null, new ByteArrayInputStream(data));
        } catch (Exception e) {
            String msg = "{\"error\":\"网络异常，请检查后端是否运行\"}";
            return new WebResourceResponse("application/json", "UTF-8", 502, "Bad Gateway",
                    null, new ByteArrayInputStream(msg.getBytes(StandardCharsets.UTF_8)));
        } finally {
            if (conn != null) try { conn.disconnect(); } catch (RuntimeException ignored) {}
        }
    }

    private static String reasonPhrase(int code) {
        switch (code) {
            case 200: return "OK";
            case 401: return "Unauthorized";
            case 404: return "Not Found";
            case 502: return "Bad Gateway";
            default: return "OK";
        }
    }

    private boolean activeView(WebView view) {
        return view != null && view == webView && !isFinishing() && !isDestroyed();
    }

    private void nativeBack(WebView target) {
        if (!activeView(target)) return;
        if (target.canGoBack()) target.goBack();
        else super.onBackPressed();
    }

    @Override
    public void onBackPressed() {
        final WebView target = webView;
        if (target == null) { super.onBackPressed(); return; }
        final long request = pageScope.beginBack();
        if (request == NativePageScope.NONE) return; // do not pile up async back callbacks
        if (request == NativePageScope.NATIVE_BACK) { nativeBack(target); return; }
        final Runnable timeout = () -> {
            if (pageScope.timeoutBack(request) && activeView(target))
                Toast.makeText(this, "页面暂未响应，再按返回离开当前页", Toast.LENGTH_SHORT).show();
        };
        mainHandler.postDelayed(timeout, BACK_RESPONSE_MS);
        try {
            target.evaluateJavascript("(function(){if(window.__hejiStartup&&window.__hejiStartup.active)return true;return !!(window.__hejiBack&&window.__hejiBack());})()", result -> {
                mainHandler.removeCallbacks(timeout);
                if (!pageScope.finishBack(request) || !activeView(target) || "true".equals(result)) return;
                nativeBack(target);
            });
        } catch (RuntimeException ignored) {
            mainHandler.removeCallbacks(timeout);
            timeout.run();
        }
    }

    private void discardWebView(WebView target) {
        if (target == null || target != webView) return;
        webView = null;
        if (target.getParent() instanceof ViewGroup)
            ((ViewGroup) target.getParent()).removeView(target);
        target.destroy();
    }

    private void showRendererRecovery() {
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setBackgroundColor(Color.BLACK);
        TextView message = new TextView(this);
        message.setText("页面显示已中断，请重新打开禾集。\n如刚提交操作，请刷新核对结果。");
        message.setTextColor(Color.WHITE);
        message.setGravity(Gravity.CENTER);
        Button retry = new Button(this);
        retry.setText("重新打开禾集");
        retry.setOnClickListener(v -> {
            retry.setEnabled(false);
            if (!isFinishing() && !isDestroyed()) recreate();
        });
        panel.addView(message);
        panel.addView(retry);
        setContentView(panel);
    }

    @Override
    protected void onPause() {
        if (webView != null) { webView.evaluateJavascript("window.dispatchEvent(new Event('heji:nativepause'))", null); webView.onPause(); }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) { webView.onResume(); webView.evaluateJavascript("window.dispatchEvent(new Event('heji:nativeresume'))", null); }
    }

    @Override
    protected void onDestroy() {
        pageScope.close();
        fileSelection.cancelDocument();
        httpExecutor.shutdownNow();
        discardWebView(webView);
        super.onDestroy();
    }
}
