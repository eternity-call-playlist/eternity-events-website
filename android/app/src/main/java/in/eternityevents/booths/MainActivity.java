package in.eternityevents.booths;

import static in.eternityevents.booths.Booths.*;
import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.content.res.ColorStateList;
import android.net.Uri;
import android.os.*;
import android.text.*;
import android.view.*;
import android.view.inputmethod.InputMethodManager;
import android.widget.*;
import android.widget.LinearLayout.LayoutParams;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

public class MainActivity extends Activity {
    static final int BG=0xff101112, PANEL=0xff1e1f20, GOLD=0xfff0cb82, INK=0xff211a10,
        IVORY=0xfffff7e8, LIGHT=0xffc4c2bf, LINE=0xff383737, W=-1, H=-2;
    static final String PHONE="+919666744397";
    static final int[] ART={R.drawable.instant,R.drawable.magnet,R.drawable.strip,R.drawable.video};
    static final ZoneId INDIA=ZoneId.of("Asia/Kolkata");
    static final int HOME=0, LIST=1, SAVED=2, PLAN=3, DETAIL=4;
    final ArrayList<Item> items=new ArrayList<>();
    final Set<String> saved=new LinkedHashSet<>();
    SharedPreferences prefs;
    LinearLayout root, body;
    ScrollView scroll;
    int screen=HOME, origin=HOME, selected=0, city=0, fromPlan=HOME;
    boolean te=false;
    String guests="",venue="",query="",when="",clock="";
    LocalDate date;
    String T(String en,String local){return te?local:en;}
    int d(float n){return Math.round(n*getResources().getDisplayMetrics().density);}
    String cityName(){return (te?LOCALS:CITIES)[city];}
    String title(int i){return te&&i<4?LOCAL_NAME[i]:items.get(i).title;}
    String fee(){
        return city==0?T("Transport and setup both cost extra in Hyderabad.","హైదరాబాద్‌లో ట్రాన్స్‌పోర్ట్, సెటప్ రెండింటికీ అదనపు ఛార్జీలు ఉంటాయి."):
            T("Catalogue estimates only. Check availability, transport and setup for your venue.","అంచనా ధరలు మాత్రమే. మీ వేదికకు ట్రాన్స్‌పోర్ట్, సెటప్‌తో కలిపి ధర అడగండి.");
    }
    static class Item {
        final String id,title,path,tag,terms;
        Item(JSONObject j,int i)throws JSONException{
            id=j.getString("id");title=j.getString("title");path=j.getString("path");tag=j.getString("category");
            String alt=i<4?LOCAL_NAME[i]+new String[]{" instant prints ప్రింట్ వెంటనే"," fridge magnets ఫ్రిడ్జ్"," strip strips"," 360 degree photo booth 360 డిగ్రీ"}[i]:"";
            terms=clean(title+" EE"+id+" "+tag+' '+alt);
        }
    }
    @Override public void onCreate(Bundle data){
        super.onCreate(data);
        prefs=getSharedPreferences("choices",MODE_PRIVATE);
        te=prefs.getBoolean("telugu",false);
        city=prefs.getInt("city",0);
        saved.addAll(prefs.getStringSet("favourites",Collections.emptySet()));
        try(BufferedReader in=new BufferedReader(new InputStreamReader(getAssets().open("catalogue.json"),StandardCharsets.UTF_8))){
            StringBuilder buf=new StringBuilder();String line;
            while((line=in.readLine())!=null)buf.append(line);
            JSONArray a=new JSONArray(buf.toString());
            for(int i=0;i<a.length();i++)items.add(new Item(a.getJSONObject(i),i));
        }catch(Exception bad){throw new IllegalStateException("Invalid catalogue",bad);}
        if(data!=null){
            screen=data.getInt("screen");origin=data.getInt("origin");selected=data.getInt("selected");fromPlan=data.getInt("fromPlan");
            guests=data.getString("guests","");venue=data.getString("venue","");query=data.getString("query","");
            clock=data.getString("time","");when=data.getString("date","");if(!when.isEmpty())date=LocalDate.parse(when);
        }
        root=column();root.setBackgroundColor(BG);setContentView(root);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,w)->{
                Insets cut=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(cut.left,cut.top,cut.right,cut.bottom);return w;
            });root.requestApplyInsets();
        }
        if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::goBack);
        drawPage();
    }
    @Override public void onSaveInstanceState(Bundle out){
        super.onSaveInstanceState(out);
        out.putInt("screen",screen);out.putInt("origin",origin);out.putInt("selected",selected);out.putInt("fromPlan",fromPlan);
        out.putString("guests",guests);out.putString("venue",venue);out.putString("date",when);out.putString("time",clock);out.putString("query",query);
    }
    @Override public void onBackPressed(){goBack();}
    void goBack(){
        if(screen==HOME){finish();return;}
        go(screen==DETAIL?origin:screen==PLAN?fromPlan:HOME);
    }
    void go(int n){screen=n;drawPage();}
    void open(int i){origin=screen;selected=i;go(DETAIL);}
    void plan(int i){fromPlan=screen;selected=i;go(PLAN);}
    LinearLayout column(){LinearLayout c=new LinearLayout(this);c.setOrientation(LinearLayout.VERTICAL);return c;}
    LinearLayout row(){LinearLayout c=new LinearLayout(this);c.setGravity(Gravity.CENTER_VERTICAL);return c;}
    LayoutParams lp(int w,int h){return new LayoutParams(w,h);}
    LayoutParams weight(){return new LayoutParams(0,H,1);}
    void pad(View v,int x,int y){v.setPadding(d(x),d(y),d(x),d(y));}
    void gap(LinearLayout p,int n){p.addView(new Space(this),lp(p.getOrientation()==LinearLayout.HORIZONTAL?d(n):1,d(n)));}
    GradientDrawable round(int color,int r,int stroke){
        GradientDrawable g=new GradientDrawable();g.setColor(color);g.setCornerRadius(d(r));if(stroke!=0)g.setStroke(d(1),stroke);return g;
    }
    void box(View v,int bg,int r,int edge){
        v.setBackground(new RippleDrawable(ColorStateList.valueOf(0x27ffffff),round(bg,r,edge),null));
    }
    TextView text(String s,int size,int color,boolean bold){
        TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);
        t.setTypeface(Typeface.create("sans-serif"+(bold?"-medium":""),Typeface.NORMAL));t.setGravity(Gravity.CENTER_VERTICAL);return t;
    }
    TextView heading(String s,int size){TextView t=text(s,size,IVORY,false);t.setTypeface(Typeface.SERIF);t.setLineSpacing(0,1.03f);if(Build.VERSION.SDK_INT>=28)t.setAccessibilityHeading(true);return t;}
    void line(LinearLayout p,String s){TextView txt=text(s,15,LIGHT,false);txt.setLineSpacing(d(3),1);p.addView(txt,lp(W,H));}
    TextView tag(String s){TextView t=text(s,11,GOLD,true);t.setLetterSpacing(te?0:.12f);return t;}
    TextView button(String name,boolean prime,Runnable f){
        TextView b=text(name,15,prime?INK:GOLD,true);b.setGravity(Gravity.CENTER);b.setMinHeight(d(49));box(b,prime?GOLD:PANEL,13,prime?0:0xff63543e);pad(b,9,9);b.setOnClickListener(v->f.run());b.setFocusable(true);return b;
    }
    void append(View v){body.addView(v,lp(W,H));}
    void space(int px){gap(body,px);}
    void divide(){View v=new View(this);v.setBackgroundColor(LINE);root.addView(v,lp(W,1));}
    TextView link(String caption,Runnable f){TextView t=text(caption,14,GOLD,true);t.setGravity(Gravity.CENTER);t.setMinHeight(d(46));t.setOnClickListener(v->f.run());t.setFocusable(true);return t;}
    void drawPage(){
        View focused=getCurrentFocus();
        if(focused!=null)((InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(focused.getWindowToken(),0);
        root.removeAllViews();
        int edge=Math.max(16,(getResources().getConfiguration().screenWidthDp-570)/2);
        LinearLayout top=row();pad(top,edge,6);
        if(screen!=HOME){
            TextView back=link("‹",this::goBack);back.setTextSize(34);back.setContentDescription(T("Back","వెనుకకు"));top.addView(back,lp(d(40),d(46)));
        } else {
            ImageView logo=new ImageView(this);logo.setImageResource(R.drawable.brand);top.addView(logo,lp(d(44),d(44)));
        }
        TextView brand=heading("Eternity Events",21);brand.setTextColor(GOLD);brand.setMaxLines(1);brand.setAutoSizeTextTypeUniformWithConfiguration(14,21,1,android.util.TypedValue.COMPLEX_UNIT_SP);top.addView(brand,weight());
        TextView phone=link(T("Call","కాల్"),this::dial);
        phone.setContentDescription(T("Call Eternity Events","ఎటర్నిటీ ఈవెంట్స్‌కు కాల్ చేయండి"));
        top.addView(phone,lp(d(48),H));
        TextView lang=link(T("తెలుగు","English"),()->{te=!te;prefs.edit().putBoolean("telugu",te).apply();drawPage();});
        top.addView(lang,lp(d(69),H));root.addView(top,lp(W,H));divide();
        scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setVerticalScrollBarEnabled(false);
        body=column();body.setPadding(d(edge),d(15),d(edge),d(20));scroll.addView(body,new FrameLayout.LayoutParams(W,H));
        root.addView(scroll,new LayoutParams(W,0,1));
        switch(screen){case LIST: catalog(false);break;case SAVED:catalog(true);break;case PLAN:enquiry();break;case DETAIL:details();break;default:home();}
        divide();LinearLayout nav=row();nav.setBackgroundColor(0xff161719);pad(nav,4,5);
        String[] names={T("Explore","బూత్‌లు"),T("Services","సేవలు"),T("Saved","సేవ్ చేసినవి"),T("Enquiry","విచారణ")};
        for(int i=0;i<4;i++){
            final int j=i;boolean on=i==(screen==DETAIL?origin:screen);
            LinearLayout tab=column();tab.setGravity(Gravity.CENTER);pad(tab,0,5);
            tab.addView(new NavIcon(i,on?GOLD:LIGHT),lp(d(25),d(25)));
            TextView label=text(names[i],12,on?GOLD:LIGHT,on);label.setGravity(Gravity.CENTER);tab.addView(label,lp(W,H));
            tab.setSelected(on);tab.setOnClickListener(v->{if(j==PLAN)fromPlan=HOME;go(j);});tab.setFocusable(true);nav.addView(tab,weight());
        }
        root.addView(nav,lp(W,H));
    }
    class NavIcon extends View{
        final Paint pen=new Paint(Paint.ANTI_ALIAS_FLAG);int type;
        NavIcon(int j,int color){super(MainActivity.this);type=j;pen.setColor(color);pen.setStyle(Paint.Style.STROKE);pen.setStrokeWidth(1.7f);pen.setStrokeCap(Paint.Cap.ROUND);pen.setStrokeJoin(Paint.Join.ROUND);}
        @Override protected void onDraw(Canvas c){c.scale(getWidth()/24f,getHeight()/24f);
            if(type==0){c.drawRoundRect(2,6,22,20,4,4,pen);c.drawCircle(12,13,4,pen);c.drawLine(9,3,15,3,pen);}
            if(type==1)for(int x:new int[]{3,14})for(int y:new int[]{3,14})c.drawRoundRect(x,y,x+7,y+7,1.7f,1.7f,pen);
            if(type==2){Path p=new Path();p.moveTo(5,21);p.lineTo(5,4);p.lineTo(19,4);p.lineTo(19,21);p.lineTo(12,16);p.close();c.drawPath(p,pen);}
            if(type==3){c.drawRoundRect(2,3,22,18,5,5,pen);c.drawLine(5,21,10,18,pen);for(int i=7;i<=17;i+=5)c.drawPoint(i,10.5f,pen);}
        }
    }
    void location(){
        LinearLayout l=row();box(l,PANEL,13,LINE);pad(l,14,10);l.addView(text(T("Event location","ఈవెంట్ ప్రాంతం"),14,LIGHT,false),weight());
        TextView current=text(cityName()+"  ▾",15,GOLD,true);current.setMaxWidth(d(174));l.addView(current);
        l.setMinimumHeight(d(50));l.setOnClickListener(v->new AlertDialog.Builder(this).setTitle(T("Event location","ఈవెంట్ ప్రాంతం")).setSingleChoiceItems(te?LOCALS:CITIES,city,(di,n)->{city=n;prefs.edit().putInt("city",city).apply();di.dismiss();drawPage();}).show());append(l);
    }
    ImageView art(int i){
        ImageView img=new ImageView(this);img.setImageResource(ART[i]);img.setAdjustViewBounds(true);img.setScaleType(ImageView.ScaleType.FIT_CENTER);
        img.setBackground(round(PANEL,14,0));img.setClipToOutline(true);return img;
    }
    void home(){
        location();space(17);append(heading(T("Choose your booth","మీ బూత్ ఎంచుకోండి"),31));space(4);
        append(text(T("3-hour estimates","3 గంటల అంచనా ధరలు")+"   ·   "+cityName(),14,GOLD,true));space(6);
        line(body,fee());space(16);
        for(int k=0;k<2;k++){
            LinearLayout pair=row();pair.setGravity(Gravity.TOP);
            for(int j=0;j<2;j++){
                int i=k*2+j;
                LinearLayout card=column();box(card,PANEL,17,LINE);card.setClipToOutline(true);card.setOnClickListener(v->open(i));card.setFocusable(true);
                card.addView(art(i),lp(W,H));LinearLayout copy=column();pad(copy,11,10);
                TextView label=text(title(i),16,IVORY,true);label.setMinLines(te||getResources().getConfiguration().screenWidthDp<415||getResources().getConfiguration().fontScale>1?2:1);label.setGravity(Gravity.TOP);
                copy.addView(label,lp(W,H));gap(copy,4);LinearLayout price=row();
                price.addView(text(PRICE[i],18,GOLD,true),weight());price.addView(text("↗",17,LIGHT,false));copy.addView(price);card.addView(copy);
                if(j>0)gap(pair,12);pair.addView(card,weight());
            }
            append(pair);space(13);
        }
        append(button(T("Browse all 315 services","315 సేవలను చూడండి"),false,()->go(LIST)));space(5);contacts();
    }
    void contacts(){
        LinearLayout l=row();
        l.addView(link(T("Call 96667 44397","కాల్ చేయండి"),this::dial),weight());l.addView(link(T("About & privacy","వివరాలు & గోప్యత"),this::privacy),weight());append(l);
    }
    void favorite(int i){
        String id=items.get(i).id;
        if(!saved.add(id))saved.remove(id);prefs.edit().putStringSet("favourites",new HashSet<>(saved)).apply();
    }
    TextView save(int i){
        boolean f=saved.contains(items.get(i).id);TextView s=link(f?T("✓ Saved","✓ సేవ్ అయింది"):T("＋ Save","＋ సేవ్"),()->{});
        s.setOnClickListener(v->{favorite(i);s.setText(saved.contains(items.get(i).id)?T("✓ Saved","✓ సేవ్ అయింది"):T("＋ Save","＋ సేవ్"));if(screen==SAVED)drawPage();});
        return s;
    }
    void details(){
        Item item=items.get(selected);boolean booth=selected<4;
        if(booth){append(art(selected));space(12);}
        LinearLayout r=row();r.addView(tag("EE-"+item.id),weight());r.addView(save(selected),lp(d(92),H));append(r);
        append(heading(title(selected),29));space(6);
        if(booth){
            append(text(PRICE[selected]+T("   /   3 hours","   /   3 గంటలు"),21,GOLD,true));space(8);
            line(body,te?LOCAL_DESC[selected]:DESC[selected]);space(12);location();space(8);line(body,fee());space(15);
        } else {line(body,item.tag);space(15);location();space(15);}
        append(button(booth?T("Plan this booth","ఈ బూత్ ఎంచుకోండి"):T("Plan this service","ఈ సేవను ఎంచుకోండి"),true,()->plan(selected)));space(9);
        if(booth){
            append(button(T("Request a demo","డెమో అడగండి"),false,()->review(true)));space(21);
            append(heading(T("Venue checklist","వేదిక ఏర్పాట్లు"),23));space(8);line(body,te?LOCAL_SETUP[selected]:SETUP[selected]);
        }
        space(8);append(link(T("View photos & details online ↗","ఫోటోలు, వివరాలు ఆన్‌లైన్‌లో ↗"),()->visit(selected)));contacts();
    }
    void catalog(boolean onlySaved){
        append(heading(onlySaved?T("Saved services","సేవ్ చేసిన సేవలు"):T("All services","అన్ని సేవలు"),30));space(9);
        if(onlySaved&&saved.isEmpty()){
            line(body,T("Use Save on any service to keep your favourites together on this phone.","నచ్చిన సేవ వద్ద సేవ్ నొక్కితే ఇక్కడ కనిపిస్తుంది."));
            space(12);append(button(T("Explore services","సేవలు చూడండి"),true,()->go(LIST)));return;
        }
        TextView count=text("",14,GOLD,true);
        LinearLayout rows=column();
        if(!onlySaved){
            EditText q=input(T("Search services","సేవలు వెతకండి"),query,false);
            q.setContentDescription(T("Search services","సేవలు వెతకండి"));q.setSelection(query.length());q.addTextChangedListener(new Watch(s->{query=s;fill(rows,count,false);}));
            append(q);space(7);
        }
        append(count);space(6);append(rows);fill(rows,count,onlySaved);
    }
    void fill(LinearLayout rows,TextView count,boolean onlySaved){
        rows.removeAllViews();ArrayList<Integer> result=new ArrayList<>();Search filter=new Search(query);
        for(int i=0;i<items.size();i++){
            Item x=items.get(i);
            if(onlySaved?saved.contains(x.id):filter.test(x.terms))result.add(i);
        }
        count.setText(result.size()+T(result.size()==1?" service":" services"," సేవలు"));
        if(result.isEmpty())line(rows,T("Try a different name, ‘magnet’ or a code like EE-142.","మరో పేరు, మ్యాగ్నెట్ లేదా EE-142 ప్రయత్నించండి."));
        loadRows(rows,result,0);
    }
    void loadRows(LinearLayout rows,List<Integer> result,int start){
        int end=Math.min(start+20,result.size());
        for(int p=start;p<end;p++){
            int i=result.get(p);Item x=items.get(i);LinearLayout r=row();pad(r,0,6);
            LinearLayout copy=column();pad(copy,0,6);
            copy.addView(text(title(i),16,IVORY,true));gap(copy,4);
            copy.addView(text("EE-"+x.id+"  ·  "+(i<4?PRICE[i]+T(" / 3 hours"," / 3 గంటలు"):x.tag),12,i<4?GOLD:LIGHT,false));
            copy.setFocusable(true);copy.setOnClickListener(v->open(i));r.addView(copy,weight());r.addView(save(i),lp(d(82),H));
            rows.addView(r,lp(W,H));View edge=new View(this);edge.setBackgroundColor(LINE);rows.addView(edge,lp(W,1));
        }
        if(end<result.size()){
            TextView more=link(T("Show more services ↓","మరిన్ని సేవలు ↓"),()->{});
            more.setOnClickListener(v->{rows.removeView(more);loadRows(rows,result,end);});rows.addView(more,lp(W,H));
        }
    }
    static class Watch implements TextWatcher {
        final java.util.function.Consumer<String> action;
        Watch(java.util.function.Consumer<String> f){action=f;}
        public void onTextChanged(CharSequence text,int a,int b,int c){action.accept(text.toString());}
        public void beforeTextChanged(CharSequence t,int a,int b,int c){}
        public void afterTextChanged(Editable e){}
    }
    EditText input(String hint,String val,boolean number){
        EditText f=new EditText(this);f.setTextColor(IVORY);f.setTextSize(16);f.setHintTextColor(0xffaba9a7);
        f.setBackground(round(PANEL,13,LINE));f.setMinHeight(d(50));f.setSingleLine();
        f.setInputType(number?InputType.TYPE_CLASS_NUMBER:InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        f.setFilters(new InputFilter[]{new InputFilter.LengthFilter(number?6:96)});pad(f,14,8);
        f.setHint(hint);f.setText(val);f.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);return f;
    }
    void enquiry(){
        append(heading(T("Plan your event","ఈవెంట్ వివరాలు"),30));space(12);
        LinearLayout c=row();c.addView(text(title(selected),18,IVORY,true),weight());
        c.addView(link(T("Change","మార్చండి"),()->{query="";go(LIST);}),lp(d(85),H));append(c);
        if(selected<4){append(text(PRICE[selected]+T("  ·  3-hour estimate","  ·  3 గంటల అంచనా"),16,GOLD,true));space(8);line(body,fee());}
        space(12);location();space(11);
        append(text(T("Optional event details","ఈవెంట్ వివరాలు (ఐచ్ఛికం)"),14,LIGHT,false));space(7);
        LinearLayout dates=row();
        dates.addView(button(date==null?T("Select date","తేదీ"):date.format(DateTimeFormatter.ofPattern("dd MMM uuuu",Locale.ENGLISH)),false,this::pickDate),weight());
        gap(dates,10);
        dates.addView(button(clock.isEmpty()?T("Start time","ప్రారంభ సమయం"):clock+" IST",false,this::pickTime),weight());
        append(dates);space(10);EditText area=input(T("Venue or area","వేదిక లేదా ప్రాంతం"),venue,false);area.addTextChangedListener(new Watch(s->venue=s));append(area);
        space(10);EditText number=input(T("Expected guests","అతిథుల సంఖ్య"),guests,true);number.addTextChangedListener(new Watch(s->guests=s));append(number);
        space(16);append(button(T("Review WhatsApp message","వాట్సాప్ సందేశం చూడండి"),true,()->review(false)));space(8);
        line(body,T("Your draft opens in WhatsApp or your browser. You decide when to send. A booking needs separate confirmation.","మీ వివరాలు వాట్సాప్ లేదా బ్రౌజర్‌లో తెరుచుకుంటాయి. సందేశాన్ని మీరే పంపాలి. బుకింగ్‌కు ప్రత్యేక నిర్ధారణ కావాలి."));
        append(link(T("Clear event details","వివరాలు తీసివేయండి"),()->{venue=guests=when=clock="";date=null;drawPage();}));
        contacts();
    }
    void pickDate(){
        LocalDate now=LocalDate.now(INDIA),initial=date!=null&&!date.isBefore(now)?date:now;
        DatePickerDialog p=new DatePickerDialog(this,(v,y,m,day)->{date=LocalDate.of(y,m+1,day);when=date.toString();drawPage();},initial.getYear(),initial.getMonthValue()-1,initial.getDayOfMonth());
        p.getDatePicker().setMinDate(now.atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli());p.show();
    }
    void pickTime(){
        LocalTime start=clock.isEmpty()?LocalTime.of(18,0):LocalTime.parse(clock);
        new TimePickerDialog(this,(v,h,m)->{clock=String.format(Locale.ROOT,"%02d:%02d",h,m);drawPage();},start.getHour(),start.getMinute(),false).show();
    }
    void review(boolean demo){
        if(!demo&&date!=null){
            if(date.isBefore(LocalDate.now(INDIA))||(!clock.isEmpty()&&date.atTime(LocalTime.parse(clock)).isBefore(LocalDateTime.now(INDIA)))){
                toast(T("Select a future event date and time (IST).","రాబోయే తేదీ, సమయం ఎంచుకోండి."));return;
            }
        }
        if(!demo&&!guests.isEmpty()&&!guests.matches("[0-9]*[1-9][0-9]*")){
            toast(T("Enter a positive guest count or leave it blank.","అతిథుల సంఖ్య ఒకటి కంటే తక్కువ ఉండకూడదు."));return;
        }
        Item x=items.get(selected);
        String msg="Hi Eternity Events, "+(demo?"please share a demo video of ":"please check availability and quote for ")+x.title+" (EE-"+x.id+") in "+CITIES[city]+".";
        if(!demo){
            if(selected<4)msg+="\nDuration: 3 hours";
            if(date!=null)msg+="\nDate: "+date.format(DateTimeFormatter.ofPattern("dd MMM uuuu",Locale.ENGLISH));
            if(!clock.isEmpty())msg+="\nStart: "+clock+" IST";
            if(!venue.trim().isEmpty())msg+="\nVenue: "+venue.trim();
            if(!guests.isEmpty())msg+="\nGuests: "+guests;
            msg+="\nPlease list transport and setup charges separately and include the total.";
        }
        final String draft=msg;
        new AlertDialog.Builder(this).setTitle(T("Review message","సందేశం చూడండి")).setMessage(draft)
            .setPositiveButton(T("Open WhatsApp","వాట్సాప్ తెరవండి"),(a,b)->external(new Intent(Intent.ACTION_VIEW,Uri.parse("https://wa.me/919666744397?text="+Uri.encode(draft)))))
            .setNegativeButton(T("Back","వెనుకకు"),null).show();
    }
    void privacy(){
        String info=T("Eternity Events • Hyderabad, India\nCall +91 96667 44397\n\nThis catalogue works offline. Favourites, language and selected city stay on this phone. Clear app storage to remove them. Event details are kept for the current session and can be cleared on the Enquiry screen.\n\nThe app has no ads or analytics. Opening WhatsApp passes the draft to WhatsApp or your browser. You decide when to send. Photos and live pricing open on our website in your browser. These external services use their own privacy policies.\n\nPrices are estimates. Confirm terms and availability before paying.",
            "ఎటర్నిటీ ఈవెంట్స్ • హైదరాబాద్\n+91 96667 44397\n\nసేవల జాబితా ఆఫ్‌లైన్‌లో పనిచేస్తుంది. మీ భాష, ఎంపిక చేసిన నగరం, సేవ్ చేసిన సేవలు ఫోన్‌లోనే ఉంటాయి. యాప్ స్టోరేజ్ క్లియర్ చేస్తే అవి తొలగిపోతాయి. ఈవెంట్ వివరాలను విచారణ పేజీలో తీసివేయవచ్చు.\n\nయాప్‌లో ప్రకటనలు లేదా అనలిటిక్స్ లేవు. వాట్సాప్ తెరిస్తే సందేశం వాట్సాప్ లేదా బ్రౌజర్‌కు వెళ్తుంది. మీరే పంపాలి. వెబ్‌సైట్, వాట్సాప్ గోప్యతా విధానాలు విడిగా వర్తిస్తాయి. చెల్లించే ముందు ధర, బుకింగ్ నిర్ధారించుకోండి.");
        new AlertDialog.Builder(this).setTitle(T("About & privacy","వివరాలు & గోప్యత")).setMessage(info).setPositiveButton(T("Close","మూసివేయండి"),null)
            .setNeutralButton(T("Website","వెబ్‌సైట్"),(a,b)->external(new Intent(Intent.ACTION_VIEW,Uri.parse(SITE+"about.html")))).show();
    }
    void visit(int i){
        String url=SITE+(i<4&&city!=0?"photo-booths/"+SLUGS[city]+"/"+PAGES[i]+".html":items.get(i).path);
        external(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));
    }
    void dial(){external(new Intent(Intent.ACTION_DIAL,Uri.parse("tel:"+PHONE)));}
    void external(Intent i){
        try{startActivity(i);}catch(ActivityNotFoundException|SecurityException ex){toast(T("Please call +91 96667 44397.","దయచేసి +91 96667 44397 కి కాల్ చేయండి."));}
    }
    void toast(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
}
