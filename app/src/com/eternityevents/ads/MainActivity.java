package com.eternityevents.ads;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.view.WindowInsets;
import android.graphics.Insets;
import android.graphics.Color;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.widget.Toast;

public class MainActivity extends Activity {
  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().setStatusBarColor(Color.rgb(19, 19, 19));
    getWindow().setNavigationBarColor(Color.rgb(19, 19, 19));
    WebView view = new WebView(this);
    view.setBackgroundColor(Color.rgb(19, 19, 19));
    view.getSettings().setJavaScriptEnabled(true);
    view.getSettings().setDomStorageEnabled(true);
    view.getSettings().setAllowFileAccess(false);
    view.getSettings().setAllowContentAccess(false);
    view.setWebViewClient(new WebViewClient() {
      private boolean route(Uri url) {
        if ("https".equals(url.getScheme()) && "ads.google.com".equals(url.getHost())) {
          try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
          catch (Exception e) { Toast.makeText(MainActivity.this, "Open Google Ads in a browser", Toast.LENGTH_SHORT).show(); }
          return true;
        }
        return !url.toString().equals("file:///android_asset/index.html");
      }
      @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { return route(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView w, String u) { return route(Uri.parse(u)); }
    });
    if (Build.VERSION.SDK_INT >= 35) {
      view.setOnApplyWindowInsetsListener((v, insets) -> {
        Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
        v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
        return insets;
      });
    }
    setContentView(view);
    view.loadUrl("file:///android_asset/index.html");
  }
}
