/* India-wide event-location selector. GPS is processed on this device only. */
(() => {
  "use strict";
  const areas = [
    ["hyderabad","Hyderabad","Telangana",17.385,78.487,60,["hyd","secunderabad","patancheru","kukatpally","ameenpur","beeramguda"]],
    ["bengaluru","Bengaluru","Karnataka",12.972,77.595,60,["bangalore","blr"]],
    ["chennai","Chennai","Tamil Nadu",13.083,80.271,60,[]],
    ["pune","Pune","Maharashtra",18.520,73.856,50,[]],
    ["mumbai","Mumbai","Maharashtra",19.076,72.878,32,["bombay"]],
    ["thane","Thane","Maharashtra",19.218,72.978,22,[]],
    ["navi-mumbai","Navi Mumbai","Maharashtra",19.033,73.029,26,["navimumbai"]],
    ["vijayawada","Vijayawada","Andhra Pradesh",16.506,80.648,55,[]],
    ["visakhapatnam","Visakhapatnam","Andhra Pradesh",17.687,83.218,55,["vizag","vishakhapatnam"]],
    ["goa","Goa","Goa",15.49,73.83,35,["panaji","panjim","margao","vasco da gama"]],
    ["kerala","Kerala","Kerala",10.85,76.27,45,["kochi","cochin","ernakulam","wayanad","kozhikode","thrissur","thiruvananthapuram","trivandrum","kollam","kottayam","alappuzha","palakkad","kannur"]]
  ];
  const extraPoints = [["goa",15.28,73.96,34],["kerala",12.50,74.99,24],["kerala",11.87,75.37,35],["kerala",11.26,75.78,35],["kerala",11.60,76.08,32],["kerala",10.53,76.21,35],["kerala",9.97,76.28,35],["kerala",9.59,76.52,32],["kerala",9.49,76.33,28],["kerala",8.89,76.61,32],["kerala",8.52,76.94,35],["kerala",10.78,76.65,25]];
  const bySlug = Object.fromEntries(areas.map(a => [a[0],a]));
  const points = areas.map(a=>[a[0],a[3],a[4],a[5]]).concat(extraPoints);
  const names = {
    "instant-photo-booth":"Instant Photo Booth",
    "magnet-photo-booth":"Magnet Photo Booth",
    "strip-photo-booth":"Strip Photo Booth",
    "360-video-booth":"360 Video Booth",
    "ai-photo-booth":"AI Photo Booth"
  };
  const normalize = v => String(v || "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g,"");
  function areaFor(city,state) {
    const q=normalize(city);
    if (!q) return null;
    return areas.find(a => a[2]===state && [a[1],...a[6]].some(n=>normalize(n)===q)) || null;
  }
  function dist(a,b,x,y) {
    const r=Math.PI/180;
    const h=Math.sin((x-a)*r/2)**2+Math.cos(a*r)*Math.cos(x*r)*Math.sin((y-b)*r/2)**2;
    return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
  }
  function nearest(lat,lon,state) {
    let best=null;
    for (const [slug,x,y,r] of points) {
      const a=bySlug[slug];
      if (state && a[2]!==state) continue;
      const km=dist(lat,lon,x,y);
      if (km<=r && (!best||km<best.km)) best={a,km};
    }
    return best?.a || null;
  }
  function insideRing(x,y,ring) {
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a) inside=!inside;
    }
    return inside;
  }
  function stateAt(regions,latitude,longitude) {
    const found=regions.filter(([name,polygons])=>polygons.some(rings=>insideRing(longitude,latitude,rings[0])&&!rings.slice(1).some(ring=>insideRing(longitude,latitude,ring))));
    return found.length===1?found[0][0]:null;
  }
  function resolve(coords,regions) {
    const {latitude,longitude,accuracy}=coords || {};
    if (![latitude,longitude,accuracy].every(Number.isFinite) || accuracy>35000 || accuracy<0 || Math.abs(latitude)>90 || Math.abs(longitude)>180) return null;
    const state=stateAt(regions,latitude,longitude);
    const area=nearest(latitude,longitude,state);
    return state || area ? { state:state||area[2], city:area && area[1]!==area[2]?area[1]:"", slug:area?.[0]||null } : null;
  }
  function locationLabel(state,city) { return city && city!==state ? city+", "+state : state; }
  function districtLink(state,city,kind) {
    const params=new URLSearchParams();
    if(state)params.set("state",state);
    if(city)params.set("city",city);
    if(names[kind])params.set("service",names[kind]);
    const q=params.toString();
    return "india-district-event-services.html"+(q?"?"+q:"")+"#district-quote";
  }
  function serviceLink(kind,base,area,selection) {
    if(!selection.state)return base;
    if(kind!=="ai-photo-booth" && area)
      return area[0]==="hyderabad"?base+"#city-hyderabad":"photo-booths/"+area[0]+"/"+kind+".html";
    if(kind==="ai-photo-booth" && area && area[0]==="hyderabad")return base;
    return districtLink(selection.state,selection.city,kind);
  }
  // Expose pure helpers only for automated Node validation.
  if(typeof module!=="undefined" && module.exports){
    module.exports={areaFor,resolve,stateAt,serviceLink,districtLink,locationLabel};
    if(typeof document==="undefined")return;
  }
  const root=new URL("./",document.currentScript.src);
  const $=id=>document.getElementById(id);
  const current=$("ee-location-current"),status=$("ee-location-status"),detect=$("ee-detect-location"),manual=$("ee-location-manual"),form=$("ee-location-form"),state=$("ee-location-state"),city=$("ee-location-city"),wa=$("ee-landing-wa"),quote=$("ee-landing-quote"),district=$("ee-district-quote"),ratesHeading=$("ee-rates-heading"),ratesNote=$("ee-rates-note");
  if(![current,status,detect,manual,form,state,city,wa,quote,district,ratesHeading,ratesNote].every(Boolean))return;
  const cards=[...document.querySelectorAll("[data-ee-service]")];
  const allowed=new Set([...state.options].map(x=>x.value).filter(Boolean));
  let version=0, selected={state:"",city:"",slug:null}, regionPromise=null, manualDirty=false;
  function syncHome(){
    if($("ee-home-landing"))window.dispatchEvent(new CustomEvent("ee:home-location",{detail:{state:selected.state,slug:selected.slug}}));
  }
  function setStatus(text){status.textContent=text}
  function setBusy(busy){detect.disabled=busy;detect.textContent=busy?"Detecting…":"Use current location";}
  function validState(s){return allowed.has(s)?s:""}
  function apply(selection,source) {
    const st=validState(selection.state);
    if(!st)return;
    const name=String(selection.city||"").trim().slice(0,90);
    // A manually entered town is respected, even in a state with a dedicated hub.
    const area=source==="gps"?bySlug[selection.slug]||null:areaFor(name,st)||(name==="" && ["Goa","Kerala"].includes(st)?areas.find(a=>a[1]===st):null);
    selected={state:st,city:name,slug:area?.[0]||null};
    state.value=st;city.value=name;
    current.textContent=(source==="gps" && name?"Near ":"")+locationLabel(st,name);
    const label=locationLabel(st,name);
    const exactHyderabad=area?.[0]==="hyderabad";
    ratesHeading.textContent=exactHyderabad?"Hyderabad reference prices":"Packages for "+label;
    ratesNote.textContent=exactHyderabad?"Indicative 3-hour Hyderabad prices. Transport and setup cost extra.":"Confirm availability, event duration, transport and setup for your venue. Prices depend on location.";
    for(const card of cards) {
      const kind=card.dataset.eeService, b=card.querySelector("b");
      card.href=new URL(serviceLink(kind,card.dataset.eeBase,area,selected),root).href;
      if(b)b.textContent=exactHyderabad?card.dataset.eePrice:"Get quote";
    }
    wa.href="https://wa.me/919666744397?text="+encodeURIComponent("Hello Eternity Events, please check Photo Booth availability and share a quote for my event.\nEvent location: "+label+"\nEvent date: \nService: \nGuest count: ");
    const q=new URL("https://42o6y3.share-na2.hsforms.com/2jJB0g597RLKKkX1z7vOSjA");
    q.searchParams.set("event_city",label);
    quote.href=q.href;
    district.href=new URL(districtLink(st,name),root).href;
    if(source==="gps"){
      if(name){setStatus("Nearby area detected. Change it if your event is elsewhere.");manual.open=false;}
      else {setStatus("State detected. Enter your event city or district for an accurate quote.");manual.open=true;}
    }else{setStatus("Event location selected.");manual.open=false;}
    syncHome();
  }
  function locationsData(){
    if(!regionPromise)regionPromise=fetch(new URL("ee-india-regions-v1.json",root),typeof AbortSignal!=="undefined" && AbortSignal.timeout?{signal:AbortSignal.timeout(7000)}:{}).then(r=>{
      if(!r.ok)throw Error("Region data unavailable");
      return r.json();
    }).then(data=>Array.isArray(data.regions)?data.regions:[]).catch(()=>{regionPromise=null;return [];});
    return regionPromise;
  }
  function fail(message,token){
    if(token!==version)return;
    setBusy(false);setStatus(message);manual.open=true;syncHome();
  }
  function locate(){
    const token=++version;manualDirty=false;
    if(!navigator.geolocation){fail("Location detection is unavailable. Select your event location.",token);return;}
    setBusy(true);setStatus("Checking your current location…");
    try{
      navigator.geolocation.getCurrentPosition(async ({coords})=>{
        // Fetch public boundary data, never latitude/longitude in any request.
        const regions=await locationsData();
        if(token!==version||manualDirty)return;
        const result=resolve(coords,regions);
        if(!result||!validState(result.state)){fail("Couldn't identify your area accurately. Enter your event location.",token);return;}
        setBusy(false);apply(result,"gps");
      },err=>fail(err.code===1?"Location permission not granted. Enter your city or district manually.":err.code===3?"Location timed out. Try again or enter your city.":"Location unavailable. Enter your event location manually.",token),
      {enableHighAccuracy:false,maximumAge:300000,timeout:12000});
    }catch{fail("Location unavailable. Enter your event location manually.",token);}
  }
  detect.addEventListener("click",locate);
  form.addEventListener("input",()=>{
    if(detect.disabled){++version;setBusy(false);}
    manualDirty=true;
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    ++version;setBusy(false);manualDirty=true;
    apply({state:state.value,city:city.value},"manual");
  });
  // Explicit manual location in an enquiry URL takes priority over device location.
  const query=new URLSearchParams(location.search);
  const supplied=validState(query.get("state"));
  if(supplied)apply({state:supplied,city:query.get("city")},"manual");
  else {
    async function auto(){
      if(document.visibilityState==="hidden"||manualDirty)return;
      document.removeEventListener("visibilitychange",auto);
      const token=version;
      try{
        if(navigator.permissions?.query){
          const permission=await navigator.permissions.query({name:"geolocation"});
          if(token!==version||manualDirty)return;
          if(permission.state==="denied"){fail("Location permission is off. Choose your city or district manually.",token);return;}
        }
      }catch{}
      if(token===version&&!manualDirty)locate();
    }
    if(document.visibilityState==="hidden")document.addEventListener("visibilitychange",auto);else auto();
  }
})();
