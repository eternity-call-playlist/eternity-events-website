/* Detect a supported service area locally. No coordinates are stored or transmitted. */
(() => {
  "use strict";
  const script=document.currentScript;
  const isHome=script?.dataset.home==="true";
  const service=script?.dataset.service||"";
  const root=new URL("./",script.src);
  const cities={
    hyderabad:["Hyderabad","Telangana",17.385,78.487,60,"1007740"],bengaluru:["Bengaluru","Karnataka",12.972,77.595,60,"1007768"],
    chennai:["Chennai","Tamil Nadu",13.083,80.271,60,"1007809"],pune:["Pune","Maharashtra",18.520,73.856,50,"1007788"],
    mumbai:["Mumbai","Maharashtra",19.076,72.878,32,"1007785"],thane:["Thane","Maharashtra",19.218,72.978,22,"9040245"],
    "navi-mumbai":["Navi Mumbai","Maharashtra",19.033,73.029,26,"9040246"],vijayawada:["Vijayawada","Andhra Pradesh",16.506,80.648,55,"1007742"],
    visakhapatnam:["Visakhapatnam","Andhra Pradesh",17.687,83.218,55,"1007743"],goa:["Goa","Goa",15.49,73.83,35,"21268"],kerala:["Kerala","Kerala",10.85,76.27,45,"20461"]};
  const points=Object.entries(cities).map(([slug,c])=>[slug,c[2],c[3],c[4]]).concat([
    ["goa",15.28,73.96,34],["kerala",12.50,74.99,24],["kerala",11.87,75.37,35],["kerala",11.26,75.78,35],
    ["kerala",11.60,76.08,32],["kerala",10.53,76.21,35],["kerala",9.97,76.28,35],["kerala",9.59,76.52,32],
    ["kerala",9.49,76.33,28],["kerala",8.89,76.61,32],["kerala",8.52,76.94,35],["kerala",10.78,76.65,25]]);
  const slugs={"instant-photo-booth":"instant-photo-booth-ee-142","magnet-photo-booth":"photo-magnet-stall-ee-211","strip-photo-booth":"strip-photo-booth-ee-274","360-video-booth":"360-video-booth-ee-001"};
  const hub=slug=>slug==="hyderabad"?"hyderabad.html#photo-booths":slug==="mumbai"?"mumbai.html":"photo-booths/"+slug+"/";
  function page(slug,kind){return slug==="hyderabad"?"services/"+slugs[kind]+".html":"photo-booths/"+slug+"/"+kind+".html";}
  function dist(a,b,x,y){const r=Math.PI/180;const d=Math.sin((x-a)*r/2)**2+Math.cos(a*r)*Math.cos(x*r)*Math.sin((y-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,d)));}
  function match(lat,lon,accuracy){if(!Number.isFinite(lat)||!Number.isFinite(lon)||!Number.isFinite(accuracy)||accuracy>35000)return null;let best=null;for(const [slug,x,y,r] of points){const km=dist(lat,lon,x,y);if(km<=r&&(!best||km<best.km))best={slug,km};}return best?.slug||null;}
  function fromId(id){return Object.keys(cities).find(k=>cities[k][5]===id)||null;}
  const params=new URLSearchParams(location.search);
  const adArea=fromId(params.get("ee_interest"))||fromId(params.get("ee_geo"));

  // City-specific URLs and explicit visitor choices take priority over GPS.
  if (script?.dataset.adsOnly === "true" && !["ee_geo","gclid","gbraid","wbraid"].some(key=>params.has(key))) return;
  const ai = service === "ai-photo-booth";
  if (ai || (service && Object.hasOwn(slugs, service))) {
    const explicit = params.get("ee_city") || location.hash.match(/^#city-([a-z-]+)$/)?.[1];
    const known = slug => Object.prototype.hasOwnProperty.call(cities, slug);
    let stopped = false;
    function route(slug) {
      if (!known(slug) || stopped) return;
      if (ai) {
        const heading = document.querySelector("h1");
        if (heading) heading.textContent = "AI Photo Booth Rental in " + cities[slug][0];
        return;
      }
      const target = new URL(page(slug,service), root);
      if (target.pathname === location.pathname) return;
      target.search = location.search;
      target.hash = location.hash;
      location.replace(target.href);
    }
    if (known(explicit)) { route(explicit); return; }
    if (location.hash && !params.has("ee_geo")) return;
    if (adArea) { route(adArea); return; }
    // Do not move anyone who already started reading or filling the form.
    for (const type of ["pointerdown","keydown","input","scroll","hashchange","pagehide"]) {
      window.addEventListener(type, () => { stopped = true; }, {once:true, passive:true});
    }
    const key = "ee-service-area-hour-v1";
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      const age = saved && Date.now() - saved.at;
      if (saved && age >= 0 && age < 3600000) { route(saved.slug); return; }
    } catch {}
    const remember = slug => {
      try {localStorage.setItem(key, JSON.stringify({at:Date.now(),slug}));} catch {}
    };
    function detect() {
      if (document.visibilityState === "hidden" || stopped || !navigator.geolocation) return;
      document.removeEventListener("visibilitychange",detect);
      try {
        navigator.geolocation.getCurrentPosition(({coords}) => {
          const slug = match(coords.latitude, coords.longitude, coords.accuracy);
          remember(slug);
          route(slug);
        }, err => { if (err.code === 1) remember(null); },
        {enableHighAccuracy:false, maximumAge:300000, timeout:8000});
      } catch {}
    }
    if (document.visibilityState === "hidden") document.addEventListener("visibilitychange",detect);
    else detect();
    return;
  }
  if(!isHome)return;

  // State-level language suggestions, not a claim of a visitor's preferred language.
  const stateLangs={
    "Andaman and Nicobar Islands":"hi","Andhra Pradesh":"te","Arunachal Pradesh":"hi","Assam":"as","Bihar":"hi","Chandigarh":"pa","Chhattisgarh":"hi","Dadra and Nagar Haveli and Daman and Diu":"gu","Delhi":"hi","Goa":"kok","Gujarat":"gu","Haryana":"hi","Himachal Pradesh":"hi","Jammu and Kashmir":"ur","Jharkhand":"hi","Karnataka":"kn","Kerala":"ml","Ladakh":"hi","Lakshadweep":"ml","Madhya Pradesh":"hi","Maharashtra":"mr","Manipur":"mni","Meghalaya":"kha","Mizoram":"lus","Nagaland":"en","Odisha":"or","Puducherry":"ta","Punjab":"pa","Rajasthan":"hi","Sikkim":"ne","Tamil Nadu":"ta","Telangana":"te","Tripura":"bn","Uttar Pradesh":"hi","Uttarakhand":"hi","West Bengal":"bn"
  };
  // Native language label, short welcome message and enquiry label. Catalogue remains in English.
  const languageCopy={
    en:["English","Photo booth rentals and event services","Get Free Quote"],
    hi:["हिंदी","फोटो बूथ किराये और इवेंट सेवाएँ","मुफ़्त कोटेशन पाएं"],
    te:["తెలుగు","ఫోటో బూత్ అద్దె మరియు ఈవెంట్ సేవలు","ఉచిత కోట్ పొందండి"],
    kn:["ಕನ್ನಡ","ಫೋಟೋ ಬೂತ್ ಬಾಡಿಗೆ ಮತ್ತು ಕಾರ್ಯಕ್ರಮ ಸೇವೆಗಳು","ಉಚಿತ ದರಪಟ್ಟಿ ಪಡೆಯಿರಿ"],
    ta:["தமிழ்","போட்டோ பூத் வாடகை மற்றும் நிகழ்ச்சி சேவைகள்","இலவச விலை விவரம் பெறுங்கள்"],
    ml:["മലയാളം","ഫോട്ടോ ബൂത്ത് വാടകയും ഇവന്റ് സേവനങ്ങളും","സൗജന്യ ക്വോട്ട് നേടുക"],
    mr:["मराठी","फोटो बूथ भाड्याने आणि कार्यक्रम सेवा","मोफत कोटेशन मिळवा"],
    kok:["कोंकणी","फोटो बूथ भाड्यान आनी कार्यक्रम सेवा","मोफत दरपत्रक मागात"],
    gu:["ગુજરાતી","ફોટો બૂથ ભાડે અને ઇવેન્ટ સેવાઓ","મફત ભાવપત્રક મેળવો"],
    bn:["বাংলা","ফটো বুথ ভাড়া ও ইভেন্ট পরিষেবা","বিনামূল্যে কোটেশন নিন"],
    or:["ଓଡ଼ିଆ","ଫଟୋ ବୁଥ୍ ଭଡ଼ା ଓ ଇଭେଣ୍ଟ ସେବା","ମାଗଣା ମୂଲ୍ୟ ପ୍ରସ୍ତାବ ପାଆନ୍ତୁ"],
    pa:["ਪੰਜਾਬੀ","ਫੋਟੋ ਬੂਥ ਕਿਰਾਏ ਅਤੇ ਸਮਾਗਮ ਸੇਵਾਵਾਂ","ਮੁਫ਼ਤ ਕੋਟੇਸ਼ਨ ਲਵੋ"],
    as:["অসমীয়া","ফটো বুথ ভাড়া আৰু অনুষ্ঠানৰ সেৱা","বিনামূলীয়া মূল্যৰ প্ৰস্তাৱ লওক"],
    ne:["नेपाली","फोटो बुथ भाडा र कार्यक्रम सेवाहरू","नि:शुल्क मूल्य विवरण लिनुहोस्"],
    ur:["اردو","فوٹو بوتھ کرایہ اور تقریبات کی خدمات","مفت قیمت معلوم کریں"],
    mni:["ꯃꯤꯇꯩ ꯂꯣꯟ","Photo booth rental & event services (English assistance)","Get Free Quote"],
    kha:["Khasi","Photo booth rental & event services (English assistance)","Get Free Quote"],
    lus:["Mizo","Photo booth rental & event services (English assistance)","Get Free Quote"]
  };
  // The 36 region polygons are hosted on the same website, not sent to a geocoder.
  let boundariesPromise;
  function insideRing(x,y,ring){
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
    }
    return inside;
  }
  function stateAt(regions,latitude,longitude){
    const found=regions.filter(([name,polygons])=>polygons.some(rings=>insideRing(longitude,latitude,rings[0])&&!rings.slice(1).some(r=>insideRing(longitude,latitude,r))));
    return found.length===1?found[0][0]:null;
  }
  async function resolveState(coords,slug){
    if(!Number.isFinite(coords.latitude)||!Number.isFinite(coords.longitude)||!Number.isFinite(coords.accuracy)||coords.accuracy>35000)return null;
    if(!boundariesPromise)boundariesPromise=fetch(new URL("ee-india-regions-v1.json",root),typeof AbortSignal!=="undefined"&&AbortSignal.timeout?{signal:AbortSignal.timeout(7000)}:{}).then(r=>{if(!r.ok)throw Error("region data");return r.json();}).catch(()=>{boundariesPromise=null;return null;});
    const data=await boundariesPromise;
    return data?stateAt(data.regions,coords.latitude,coords.longitude):(cities[slug]?.[1]||null);
  }

  const init=()=>{
    const status=document.getElementById("ee-current-area"),btn=document.getElementById("ee-use-location"),link=document.getElementById("ee-area-page");
    if(!status||!btn||!link)return;
    // No footer interaction is required; leave the existing state navigation available.
    btn.hidden=true; btn.style.display="none";
    const areaPanel=status.closest(".ee-state-links");
    if(areaPanel){areaPanel.hidden=true;areaPanel.style.display="none";}
    const regional=document.getElementById("ee-regional-option");
    const langs={hyderabad:["te","తెలుగు"],vijayawada:["te","తెలుగు"],visakhapatnam:["te","తెలుగు"],bengaluru:["kn","ಕನ್ನಡ"],chennai:["ta","தமிழ்"],goa:["kok","कोंकणी"],mumbai:["mr","मराठी"],pune:["mr","मराठी"],thane:["mr","मराठी"],"navi-mumbai":["mr","मराठी"],kerala:["ml","മലയാളം"]};
    function apply(slug){
      if(!cities[slug])return;
      const [name,state]=cities[slug];status.textContent="Your service area: "+name+(name===state?"":" · "+state);
      if(regional&&langs[slug]){const [lang,label]=langs[slug];regional.lang=lang;regional.textContent=label;const u=new URL(hub(slug),root);u.hash="ee-regional-language";regional.href=u.href;regional.hidden=false;}
      link.href=new URL(hub(slug),root).href;link.hidden=false;
      document.querySelectorAll('a[href]').forEach(a=>{if(a.closest("#ee-home-landing"))return;const original=a.dataset.eeOriginalHref||a.getAttribute("href");for(const kind of Object.keys(slugs)){if(original===("services/"+slugs[kind]+".html")||original===("services/"+slugs[kind]+".html#city-hyderabad")){a.dataset.eeOriginalHref=original;a.href=new URL(page(slug,kind),root).href;break;}}});
    }
    function clearArea(){link.hidden=true;if(regional)regional.hidden=true;document.querySelectorAll("[data-ee-original-href]").forEach(a=>{a.setAttribute("href",a.dataset.eeOriginalHref);delete a.dataset.eeOriginalHref;});}
    const HOUR=3600000, cacheKey="ee-service-area-hour-v1", stateKey="ee-india-language-hour-v1";
    let lastLocationCheck=0, inFlight=false;
    function cacheRead(){try{const value=JSON.parse(localStorage.getItem(cacheKey)||"null");return value&&Number.isFinite(value.at)&&value.at<=Date.now()&&Date.now()-value.at<HOUR?value:null;}catch{return null;}}
    function cacheWrite(slug,state){try{localStorage.setItem(cacheKey,JSON.stringify({at:lastLocationCheck,slug:slug||null}));localStorage.setItem(stateKey,JSON.stringify({at:lastLocationCheck,state:state||null}));}catch{}}
    function fallback(){if(adArea)apply(adArea);else clearArea();}
    function renderStateLanguage(state,slug){
      if(!regional)return;
      const code=stateLangs[state]||"en";
      if(code==="te"){regional.hidden=true;return;} // Telugu catalogue is already in the main language navigation.
      if(slug&&cities[slug]&&langs[slug]&&cities[slug][1]===state)return; // existing fully localized city introduction
      if(code==="en"){regional.hidden=true;return;}
      if(code==="hi"){regional.lang="hi";regional.textContent="हिंदी";regional.href=new URL("hindi/",root).href;regional.hidden=false;return;}
      const copy=languageCopy[code]||languageCopy.en;
      regional.lang=code;regional.textContent=copy[0];regional.href="#ee-regional-language";regional.hidden=false;
      regional.onclick=(e)=>{
        e.preventDefault();
        let panel=document.getElementById("ee-regional-language");
        if(!panel){
          panel=document.createElement("section");panel.id="ee-regional-language";
          panel.style.cssText="background:#19160e;color:#f7d987;border:1px solid #564831;border-radius:8px;padding:14px;margin:8px auto;max-width:900px;text-align:center";
          document.querySelector(".ee-lang")?.after(panel);
        }
        panel.lang=["mni","kha","lus"].includes(code)?"en":code;panel.dir=code==="ur"?"rtl":"ltr";
        const title=document.createElement("strong");title.textContent=copy[1];
        const detail=document.createElement("p");detail.lang="en";detail.dir="ltr";detail.textContent="Instant • Magnet • Strip • 360° | Service catalogue in English";
        const quote=document.createElement("a");quote.href="https://wa.me/919666744397?text="+encodeURIComponent("Hello Eternity Events, I would like a quote for my event.");quote.textContent=copy[2];quote.style.cssText="display:inline-block;color:#f7d987;padding:10px;text-decoration:underline";
        const close=document.createElement("button");close.type="button";close.textContent="×";close.setAttribute("aria-label","Close regional introduction");close.style.cssText="margin-inline-start:12px;padding:8px";close.onclick=()=>{panel.remove();};
        panel.replaceChildren(title,detail,quote,close);panel.scrollIntoView({block:"nearest"});
      };
    }
    function showResult(slug,state){
      if(regional)regional.onclick=null;
      if(slug&&cities[slug])apply(slug);else fallback();
      if(state)renderStateLanguage(state,slug);
    }
    function locate(){
      if(inFlight)return;
      lastLocationCheck=Date.now();
      if(!navigator.geolocation){cacheWrite(null);fallback();return;}
      inFlight=true;
      status.textContent="Checking your current location…";
      try {
        navigator.geolocation.getCurrentPosition(async p=>{
          const slug=match(p.coords.latitude,p.coords.longitude,p.coords.accuracy);
          let state=null;
          try{state=await resolveState(p.coords,slug);}catch{}
          inFlight=false;cacheWrite(slug,state);showResult(slug,state);
        },()=>{
          inFlight=false;cacheWrite(null);fallback();
        },{enableHighAccuracy:false,maximumAge:0,timeout:10000});
      }catch{inFlight=false;cacheWrite(null);fallback();}
    }
    function checkDue(){
      if(document.visibilityState==="hidden"||inFlight)return;
      const cached=cacheRead();
      if(cached){try{const state=JSON.parse(localStorage.getItem(stateKey)||"null");if(state&&state.at===cached.at){lastLocationCheck=cached.at;showResult(cached.slug,state.state);return;}}catch{}}
      if(Date.now()-lastLocationCheck>=HOUR)locate();
    }
    // The homepage landing component owns all GPS requests. Keep existing catalogue routing and language cache in sync.
    if(document.getElementById("ee-home-landing")){
      const syncHome=event=>{
        const {slug,state}=event.detail||{};
        lastLocationCheck=Date.now();
        cacheWrite(slug,state);
        if(regional)regional.onclick=null;
        if(slug&&cities[slug])apply(slug);else clearArea();
        if(state)renderStateLanguage(state,slug);
      };
      window.addEventListener("ee:home-location",syncHome);
      return;
    }
    if(adArea)apply(adArea);
    checkDue();
    window.addEventListener("pageshow",checkDue);
    document.addEventListener("visibilitychange",checkDue);
    window.setInterval(checkDue,60000);
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();