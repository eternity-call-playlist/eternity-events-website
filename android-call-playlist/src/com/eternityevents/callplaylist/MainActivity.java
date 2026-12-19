package com.eternityevents.callplaylist;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.webkit.*;
import android.widget.Toast;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import org.json.JSONObject;
import org.json.JSONTokener;
import java.io.OutputStream;

public final class MainActivity extends Activity {
 private static final String HOST="eternity-call-playlist.github.io";
 private static final String BASE="https://"+HOST+"/eternity-events-website/";
 private static final String START=BASE+"Eternity_Call_Playlist.html";
 private static final int PICK=100, SAVE=101;
 private WebView web;
 private ValueCallback<Uri[]> picker;
 private byte[] pendingExport;
 private final Handler handler=new Handler(Looper.getMainLooper());
 private int exportSequence=0;
 private static boolean crashReporterInstalled=false;

 private boolean trusted(Uri u) {
  String p=u.getPath();
  return "https".equalsIgnoreCase(u.getScheme()) && HOST.equalsIgnoreCase(u.getHost()) &&
   ("/eternity-events-website/Eternity_Call_Playlist.html".equals(p) ||
    "/eternity-events-website/Eternity_Call_Login.html".equals(p)) && (u.getPort()==-1 || u.getPort()==443);
 }
 private boolean trustedPage(){String u=web==null?null:web.getUrl();return u!=null&&trusted(Uri.parse(u));}
 private static synchronized void installCrashReporter(Context context){
  if(crashReporterInstalled)return;
  crashReporterInstalled=true;
  final Context app=context.getApplicationContext();
  final Thread.UncaughtExceptionHandler previous=Thread.getDefaultUncaughtExceptionHandler();
  Thread.setDefaultUncaughtExceptionHandler((thread,error)->{
   try{
    // Save only the exception class and first code location locally, not call data.
    String code=error.getClass().getSimpleName();
    StackTraceElement[] frames=error.getStackTrace();
    if(frames.length>0)code+=" at "+frames[0].getClassName()+"."+frames[0].getMethodName()+":"+frames[0].getLineNumber();
    app.getSharedPreferences("diagnostics",Context.MODE_PRIVATE).edit().putString("lastCrash",code).commit();
   }catch(RuntimeException ignored){}
   if(previous!=null)previous.uncaughtException(thread,error);
   else {android.os.Process.killProcess(android.os.Process.myPid());System.exit(1);}
  });
 }
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  installCrashReporter(this);
  getWindow().setStatusBarColor(0xff3730a3);
  getWindow().setNavigationBarColor(0xff3730a3);
  try { initializeWeb(state); } catch(RuntimeException | LinkageError e){
   android.util.Log.e("CallPlaylist", "WebView failed to start", e);
   showRecovery("The Android WebView could not start. Update Android System WebView and Chrome, then try again.");
  }
  SharedPreferences diag=getSharedPreferences("diagnostics",MODE_PRIVATE);
  String lastCrash=diag.getString("lastCrash",null);
  if(lastCrash!=null){
   diag.edit().remove("lastCrash").apply();
   new AlertDialog.Builder(this).setTitle("Previous app stop").setMessage(lastCrash+"\nPlease share a screenshot if the problem continues.").setPositiveButton("OK",null).show();
  }
 }
 private void initializeWeb(Bundle state){
  web=new WebView(this);
  // Never parcel the WebView back/forward state when Android opens a file manager.
  web.setSaveEnabled(false);
  web.setSaveFromParentEnabled(false);
  setContentView(web);
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(true);
  s.setJavaScriptCanOpenWindowsAutomatically(false);
  s.setSupportMultipleWindows(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  s.setMediaPlaybackRequiresUserGesture(true);
  CookieManager.getInstance().setAcceptCookie(true);
  CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
    if(!req.isForMainFrame()) return false;
    Uri u=req.getUrl();
    if(trusted(u)) return false;
    openExternal(u);
    return true;
   }
   @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail detail){
    android.util.Log.e("CallPlaylist","WebView renderer stopped; crashed="+detail.didCrash());
    cancelPicker();
    exportSequence++;
    handler.removeCallbacksAndMessages(null);
    showRecovery("The Android web screen stopped. Tap Retry to reopen without clearing your saved data.");
    return true;
   }
   @Override public void onReceivedSslError(WebView v, SslErrorHandler h, android.net.http.SslError e){ h.cancel(); }
  });
  web.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
    if(!trustedPage()){cb.onReceiveValue(null); return true;}
    cancelPicker();
    picker=cb;
    try{
     // Some Android document providers report Excel and CSV as generic binary types.
     // Allow the user to choose a document without relying on provider MIME mappings.
     Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);
     i.addCategory(Intent.CATEGORY_OPENABLE);
     i.setType("*/*");
     i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
     startActivityForResult(i,PICK);
    }catch(ActivityNotFoundException ex){
     try{
      Intent i=new Intent(Intent.ACTION_GET_CONTENT);
      i.addCategory(Intent.CATEGORY_OPENABLE);
      i.setType("*/*");
      i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
      startActivityForResult(i,PICK);
     }catch(RuntimeException fallback){cancelPicker();toast("No file picker available");}
    }catch(RuntimeException e){cancelPicker();toast("Unable to open file picker");}
    return true;
   }
  });
  web.setDownloadListener((url,ua,disposition,mime,length)->download(url,mime));
  web.loadUrl(START);
 }
 private void cancelPicker(){
  ValueCallback<Uri[]> callback=picker;picker=null;
  if(callback!=null){try{callback.onReceiveValue(null);}catch(RuntimeException ignored){}}
 }
 private void showRecovery(String message){
  WebView failed=web;web=null;
  LinearLayout panel=new LinearLayout(this);
  panel.setOrientation(LinearLayout.VERTICAL);
  panel.setPadding(32,32,32,32);
  TextView info=new TextView(this);info.setText(message);panel.addView(info);
  Button retry=new Button(this);retry.setText("Retry");panel.addView(retry);
  retry.setOnClickListener(v->{try{initializeWeb(null);}catch(RuntimeException | LinkageError e){
   android.util.Log.e("CallPlaylist","WebView retry failed",e);showRecovery("Unable to reopen. Update Android System WebView and Chrome and retry.");}});
  Button browser=new Button(this);browser.setText("Open website in browser");panel.addView(browser);
  browser.setOnClickListener(v->openExternal(Uri.parse(START)));
  setContentView(panel);
  if(failed!=null){try{failed.destroy();}catch(RuntimeException ignored){}}
 }
 private void openExternal(Uri uri){
  String scheme=uri.getScheme();
  if("tel".equalsIgnoreCase(scheme)){
   try{startActivity(new Intent(Intent.ACTION_DIAL,uri));}catch(Exception e){toast("No dialer available");}
  }else if("https".equalsIgnoreCase(scheme)||"http".equalsIgnoreCase(scheme)||"whatsapp".equalsIgnoreCase(scheme)||"mailto".equalsIgnoreCase(scheme)||"sms".equalsIgnoreCase(scheme)){
   try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}catch(Exception e){toast("No suitable app available");}
  }else toast("Unsupported link");
 }
 private void download(String url,String mime){
  if(!trustedPage()||url==null)return;
  if(url.startsWith("blob:")||url.startsWith("data:")){
   int token=++exportSequence;
   String key="__eeExport"+token;
   String q=JSONObject.quote(url),k=JSONObject.quote(key);
   String script="(function(){window["+k+"]=null;fetch("+q+").then(r=>r.blob()).then(b=>{if(b.size>24000000){window["+k+"]='ERROR';return;}const f=new FileReader();f.onload=()=>{window["+k+"]=String(f.result).split(',')[1]};f.onerror=()=>window["+k+"]='ERROR';f.readAsDataURL(b)}).catch(()=>window["+k+"]='ERROR');})()";
   web.evaluateJavascript(script,null);
   pollExport(token,key,0);
  }else openExternal(Uri.parse(url));
 }
 private void pollExport(int token,String key,int count){
  if(token!=exportSequence||!trustedPage())return;
  if(count>=100){toast("Export timed out");return;}
  web.evaluateJavascript("window["+JSONObject.quote(key)+"]",value->{
   if(token!=exportSequence||!trustedPage())return;
   try{
    Object result=new JSONTokener(value).nextValue();
    if(result instanceof String){
     String data=(String)result;
     web.evaluateJavascript("delete window["+JSONObject.quote(key)+"]",null);
     if("ERROR".equals(data)){toast("Export failed");return;}
     pendingExport=Base64.decode(data,Base64.DEFAULT);
     Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);
     i.addCategory(Intent.CATEGORY_OPENABLE);
     i.setType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
     i.putExtra(Intent.EXTRA_TITLE,"Call_Playlist_Backup.xlsx");
     startActivityForResult(i,SAVE);
     return;
    }
   }catch(Exception e){pendingExport=null;toast("Export unavailable");return;}
   handler.postDelayed(()->pollExport(token,key,count+1),200);
  });
 }
 @Override protected void onActivityResult(int request,int result,Intent data){
  super.onActivityResult(request,result,data);
  if(request==PICK&&picker!=null){
   ValueCallback<Uri[]> callback=picker;picker=null;
   Uri[] files=null;
   if(result==RESULT_OK&&data!=null){
    Uri selected=data.getData();
    if(selected==null&&data.getClipData()!=null&&data.getClipData().getItemCount()>0)
     selected=data.getClipData().getItemAt(0).getUri();
    if(selected!=null&&"content".equals(selected.getScheme()))files=new Uri[]{selected};
   }
   try{callback.onReceiveValue(files);}catch(RuntimeException e){
    android.util.Log.e("CallPlaylist","File picker result failed",e);toast("Select the file again");
   }
  }else if(request==PICK){
   toast("File selection was interrupted. Please select it again.");
  }else if(request==SAVE){
   if(result==RESULT_OK&&data!=null&&data.getData()!=null&&pendingExport!=null){
    try(OutputStream out=getContentResolver().openOutputStream(data.getData())){
     if(out==null)throw new IllegalStateException();out.write(pendingExport);toast("Excel backup saved");
    }catch(Exception e){toast("Unable to save backup");}
   }
   pendingExport=null;
  }
 }
 @Override protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b); /* WebView data remains in persistent web storage; do not save WebView history into Binder state. */ }
 @Override public void onBackPressed(){if(web!=null&&web.canGoBack())web.goBack();else super.onBackPressed();}
 private void toast(String t){Toast.makeText(this,t,Toast.LENGTH_LONG).show();}
 @Override protected void onDestroy(){cancelPicker();handler.removeCallbacksAndMessages(null);if(web!=null)web.destroy();super.onDestroy();}
}