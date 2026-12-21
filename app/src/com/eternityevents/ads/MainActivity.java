package com.eternityevents.ads;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.text.InputType;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.widget.EditText;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.atomic.AtomicInteger;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;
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
  private static final String ENDPOINT="https://lulspgfuatcypknyuhhx.supabase.co/functions/v1/ads-report";
  private static final String AES_ALIAS="eternity_ads_sync_device";
  private final ExecutorService worker=Executors.newSingleThreadExecutor();
  private final AtomicInteger requestVersion=new AtomicInteger();
  private WebView view;
  private SharedPreferences prefs(){return getSharedPreferences("sync_encrypted", MODE_PRIVATE);}
  private SecretKey key(boolean create) throws Exception {
    KeyStore store=KeyStore.getInstance("AndroidKeyStore");
    store.load(null);
    if(!store.containsAlias(AES_ALIAS)){
      if(!create) throw new IllegalStateException("No key");
      KeyGenerator generator=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
      generator.init(new KeyGenParameterSpec.Builder(AES_ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
      generator.generateKey();
    }
    return (SecretKey)store.getKey(AES_ALIAS,null);
  }
  private void saveToken(String token) throws Exception {
    Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
    c.init(Cipher.ENCRYPT_MODE,key(true));
    prefs().edit().putString("iv",Base64.encodeToString(c.getIV(),Base64.NO_WRAP))
      .putString("token",Base64.encodeToString(c.doFinal(token.getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP)).apply();
  }
  private String token() throws Exception {
    String encrypted=prefs().getString("token",null),iv=prefs().getString("iv",null);
    if(encrypted==null||iv==null)return null;
    Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
    c.init(Cipher.DECRYPT_MODE,key(false),new GCMParameterSpec(128,Base64.decode(iv,Base64.NO_WRAP)));
    return new String(c.doFinal(Base64.decode(encrypted,Base64.NO_WRAP)),StandardCharsets.UTF_8);
  }
  private static String js(String value){return JSONObject.quote(value).replace("\u2028","\\u2028").replace("\u2029","\\u2029");}
  private void result(int request,String date,int status,String json){
    runOnUiThread(()->{if(!isFinishing()&&requestVersion.get()==request&&view!=null){
      view.evaluateJavascript("window.onLiveSyncResult("+js(date)+","+status+","+js(json)+")",null);
    }});
  }
  public final class SyncBridge {
    @JavascriptInterface public boolean configured(){return prefs().contains("token");}
    @JavascriptInterface public void configure(){
      runOnUiThread(()->{
        EditText input=new EditText(MainActivity.this);
        input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
        input.setHint("32+ character device sync token");
        AlertDialog dialog=new AlertDialog.Builder(MainActivity.this).setTitle("Secure report sync")
          .setMessage("Enter the APP_SYNC_TOKEN you saved in your private backend. Do not enter the Windsor API key.")
          .setView(input).setNegativeButton("Cancel",null).setPositiveButton("Save",(d,w)->{
            String value=input.getText().toString().trim();
            if(!value.matches("[A-Za-z0-9_-]{32,128}")) {
              Toast.makeText(MainActivity.this,"Use a random token of 32–128 letters, digits, '-' or '_'.",Toast.LENGTH_LONG).show();return;
            }
            try {
              requestVersion.incrementAndGet();
              saveToken(value);
              view.evaluateJavascript("window.onSyncConfigured()",null);
            }catch(Exception ignored){Toast.makeText(MainActivity.this,"Could not save secure token",Toast.LENGTH_SHORT).show();}
          }).create();
        dialog.show();
        if(dialog.getWindow()!=null)dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
      });
    }
    @JavascriptInterface public void disconnect(){
      runOnUiThread(()->{
        requestVersion.incrementAndGet();
        prefs().edit().clear().apply();
        view.evaluateJavascript("window.onSyncDisconnected()",null);
      });
    }
    @JavascriptInterface public void sync(String date){
      if(date==null||!date.matches("\\d{4}-\\d{2}-\\d{2}"))return;
      final int request=requestVersion.incrementAndGet();
      worker.execute(()->{
        if(request!=requestVersion.get())return;
        HttpsURLConnection c=null;
        try {
          String auth=token();
          if(auth==null){result(request,date,0,"");return;}
          c=(HttpsURLConnection)new URL(ENDPOINT).openConnection();
          c.setInstanceFollowRedirects(false);
          c.setConnectTimeout(15000);c.setReadTimeout(35000);c.setUseCaches(false);
          c.setRequestMethod("POST");c.setDoOutput(true);
          c.setRequestProperty("Content-Type","application/json");
          c.setRequestProperty("Accept","application/json");
          c.setRequestProperty("X-Sync-Token",auth);
          byte[] body=new JSONObject().put("date",date).toString().getBytes(StandardCharsets.UTF_8);
          c.setFixedLengthStreamingMode(body.length);
          try(OutputStream os=c.getOutputStream()){os.write(body);}
          int status=c.getResponseCode();
          if(status!=200){result(request,date,status,"");return;}
          try(InputStream is=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buffer=new byte[4096];int n;while((n=is.read(buffer))!=-1){if(out.size()+n>512000)throw new IllegalStateException("Response too large");out.write(buffer,0,n);}
            JSONObject obj=new JSONObject(out.toString("UTF-8"));
            if(!date.equals(obj.optString("date")))throw new IllegalStateException("Wrong date");
            result(request,date,200,obj.toString());
          }
        }catch(Exception ignored){result(request,date,-1,"");}
        finally{if(c!=null)c.disconnect();}
      });
    }
  }
  @Override protected void onDestroy(){
    requestVersion.incrementAndGet();
    worker.shutdownNow();
    if(view!=null){view.removeJavascriptInterface("AdsSync");view.destroy();view=null;}
    super.onDestroy();
  }
  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().setStatusBarColor(Color.rgb(19, 19, 19));
    getWindow().setNavigationBarColor(Color.rgb(19, 19, 19));
    view = new WebView(this);
    view.setBackgroundColor(Color.rgb(19, 19, 19));
    view.getSettings().setJavaScriptEnabled(true);
    view.getSettings().setDomStorageEnabled(true);
    view.getSettings().setAllowFileAccess(false);
    view.getSettings().setAllowContentAccess(false);
    view.getSettings().setBlockNetworkLoads(true);
    view.addJavascriptInterface(new SyncBridge(),"AdsSync");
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
