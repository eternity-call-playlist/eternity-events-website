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
  if (service && Object.hasOwn(slugs, service)) {
    const explicit = params.get("ee_city") || location.hash.match(/^#city-([a-z-]+)$/)?.[1];
    const known = slug => Object.prototype.hasOwnProperty.call(cities, slug);
    let stopped = false;
    function route(slug) {
      if (!known(slug) || stopped) return;
      const target = new URL(page(slug,service), root);
      if (target.pathname === location.pathname) return;
      target.search = location.search;
      target.hash = location.hash;
      location.replace(target.href);
    }
    if (known(explicit)) { route(explicit); return; }
    if (location.hash) return;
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
      document.querySelectorAll('a[href]').forEach(a=>{const original=a.dataset.eeOriginalHref||a.getAttribute("href");for(const kind of Object.keys(slugs)){if(original===("services/"+slugs[kind]+".html")||original===("services/"+slugs[kind]+".html#city-hyderabad")){a.dataset.eeOriginalHref=original;a.href=new URL(page(slug,kind),root).href;break;}}});
    }
    function clearArea(){link.hidden=true;if(regional)regional.hidden=true;document.querySelectorAll("[data-ee-original-href]").forEach(a=>{a.setAttribute("href",a.dataset.eeOriginalHref);delete a.dataset.eeOriginalHref;});}
    const HOUR=3600000, cacheKey="ee-service-area-hour-v1";
    let lastLocationCheck=0, inFlight=false;
    function cacheRead(){try{const value=JSON.parse(localStorage.getItem(cacheKey)||"null");return value&&Number.isFinite(value.at)&&value.at<=Date.now()&&Date.now()-value.at<HOUR?value:null;}catch{return null;}}
    function cacheWrite(slug){try{localStorage.setItem(cacheKey,JSON.stringify({at:lastLocationCheck,slug:slug||null}));}catch{}}
    function fallback(){if(adArea)apply(adArea);else clearArea();}
    function showResult(slug){if(slug&&cities[slug])apply(slug);else fallback();}
    function locate(){
      if(inFlight)return;
      lastLocationCheck=Date.now();
      if(!navigator.geolocation){cacheWrite(null);fallback();return;}
      inFlight=true;
      status.textContent="Checking your current location…";
      try {
        navigator.geolocation.getCurrentPosition(p=>{
          inFlight=false;
          const slug=match(p.coords.latitude,p.coords.longitude,p.coords.accuracy);
          cacheWrite(slug);showResult(slug);
        },()=>{
          inFlight=false;cacheWrite(null);fallback();
        },{enableHighAccuracy:false,maximumAge:0,timeout:10000});
      }catch{inFlight=false;cacheWrite(null);fallback();}
    }
    function checkDue(){
      if(document.visibilityState==="hidden"||inFlight)return;
      const cached=cacheRead();
      if(cached){lastLocationCheck=cached.at;showResult(cached.slug);return;}
      if(Date.now()-lastLocationCheck>=HOUR)locate();
    }
    if(adArea)apply(adArea);
    checkDue();
    window.addEventListener("pageshow",checkDue);
    document.addEventListener("visibilitychange",checkDue);
    window.setInterval(checkDue,60000);
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();