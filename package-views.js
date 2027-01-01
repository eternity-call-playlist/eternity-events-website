
;(()=>{
 if(window.__eePackages)return;
 window.__eePackages=true;
 const campaign='24683225493',stream='G-VNYZL2VEH7',enabled=()=>typeof window.gtag==='function'&&!window['ga-disable-'+stream];
 const one=s=>document.querySelector(s);
 const place=()=>cityName(one(".quick[open] input[name=town][data-edited]")?.value)||cityName(one('#area')?.value)||cityName(one('#ee-location-city')?.value)||cityName(one('#ee-location-district')?.value)||cityName(one('#ee-location-current')?.textContent.replace(/^Near /,'').split(',')[0]);
 function analyticsLanding(){
 const url=new URL(location.origin+location.pathname);
 if(attributed && paid){
  url.searchParams.set('utm_source','google');
  url.searchParams.set('utm_medium','cpc');
  url.searchParams.set('utm_campaign',attributed);
  if(params.get('utm_id')===attributed)url.searchParams.set('utm_id',attributed);
 }
 for(const k of ['gclid','gbraid','wbraid']){
  const value=params.get(k);
  if(value&&/^[A-Za-z0-9_.~-]{8,512}$/.test(value))url.searchParams.set(k,value);
 }
 return url.href;
}
 const emit=(event,data)=>{if(enabled())window.gtag('event',event,{...data,send_to:stream,page_location:analyticsLanding(),...(params.get('analytics_debug')==='1'?{debug_mode:true}:{})})};
// Only public, allowlisted attribution is copied. Never include query strings or message drafts.
const params=new URLSearchParams(location.search);
const paid=['gclid','gbraid','wbraid'].some(k=>params.get(k)) ||
 /^(google|googleads)$/i.test(params.get('utm_source')) && /^(cpc|ppc|paid_?search)$/i.test(params.get('utm_medium'));
const campaignKeys=['utm_campaign','campaignid','campaign_id','utm_id'];
const attributed=campaignKeys.map(k=>params.get(k)).find(v=>v===campaign||v==='24529935969');
const attribution={landing_page:location.pathname,campaign_id:attributed||'unattributed',
 traffic_source:paid||attributed?'google_ads':params.has('utm_source')?'tagged':'unattributed'};
const amount=t=>Number(t?.replace(/[^0-9]/g,''))||0;
const money=n=>'₹'+n.toLocaleString('en-IN');
const cityName=v=>['Hyderabad','Bengaluru','Chennai','Goa','Pune','Mumbai','Thane','Navi Mumbai','Kerala','Vijayawada','Visakhapatnam'].find(c=>c.toLowerCase()===String(v||'').toLowerCase().replace(/-.*/g,x=>x.replace('-',' ')).split(/ [(/]/)[0].trim().replace(/^bangalore$/,'bengaluru').replace(/^vizag$/,'visakhapatnam'));
const packages=new Map();
function register(node,name,regular,offer,hours){
 if(!node||!name||!regular)return;
 packages.set(node,{service_name:name.slice(0,90),regular_price:regular,...(offer&&offer!==regular?{offer_price:offer}:{}),
 ...(hours?{package_duration:hours+' hours'}:{}),currency:'INR'});
}
function trackPrices(){
 if(!('IntersectionObserver' in window))return;
 const seen=new WeakSet(),pending=new Map();
 const stop=el=>{cancelAnimationFrame(pending.get(el)?.frame);pending.delete(el)};
 function check(el,state){
  if(document.hidden||!enabled()||!el.isConnected){stop(el);return}
  const b=el.getBoundingClientRect(),x=Math.max(0,b.left),y=Math.max(0,b.top);
  const w=Math.min(innerWidth,b.right)-x,h=Math.min(innerHeight,b.bottom)-y;
  let ok=w>0&&h>0&&w*h>=.5*b.width*b.height&&(!el.checkVisibility||el.checkVisibility({opacityProperty:true,visibilityProperty:true}));
  // Exclude prices obscured by floating menus, privacy prompts or cart panels.
  if(ok){
   let exposed=0;
   for(const dx of [.25,.75])for(const dy of [.125,.375,.625,.875])
    if(el.contains(document.elementFromPoint(x+w*dx,y+h*dy)))exposed++;
   ok=exposed*w*h>=4*b.width*b.height;
  }
  const now=performance.now();
  if(el.matches('[data-ee-price] b')&&!el.textContent.includes('₹'))ok=false;
  if(!ok)state.start=null;
  else if(state.start==null)state.start=now;
  else if(now-state.start>=1000){
   seen.add(el);io.unobserve(el);stop(el);
   emit('price_view',{...packages.get(el),...attribution,service_location:place()||'unselected'});
   return;
  }
  state.frame=requestAnimationFrame(()=>check(el,state));
 }
 const io=new IntersectionObserver(entries=>{
  for(const {target:el,intersectionRatio:r,isIntersecting} of entries){
   stop(el);
   if(isIntersecting&&r>=.5&&!seen.has(el)&&enabled()&&!document.hidden){
    const state={};pending.set(el,state);check(el,state);
   }
  }
 },{threshold:[0,.5]});
 function refresh(){
  io.disconnect();pending.forEach((_,el)=>stop(el));
  if(enabled()&&!document.hidden)packages.forEach((_,el)=>{if(!seen.has(el))io.observe(el)});
 }
 document.addEventListener('visibilitychange',refresh);
 document.addEventListener('analytics-preference',refresh);
 window.addEventListener('pagehide',()=>pending.forEach((_,el)=>stop(el)));
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 refresh();
}
 const path=location.pathname;
 const code=path.match(/-ee-(\d+)\.html$/)?.[1];
 const codes={'142':0,'274':1,'211':2,'001':3,'005':4,'325':5};
 const names=['Instant Photo Booth','Strip Photo Booth','Magnet Photo Booth','360 Video Booth','AI Photo Booth','Polaroid Photos'];
 const filenames=['instant-photo-booth','strip-photo-booth','magnet-photo-booth','360-video-booth','ai-photo-booth','polaroid-photos'];
 const detail=path.endsWith('/services/360-video-booth/')||path.endsWith('/services/360-video-booth/index.html')?3:codes[code]??filenames.findIndex(f=>path.endsWith('/'+f+'.html'));
 const listing=/\/eternity-events-website\/(?:index\.html|hyderabad\.html|mumbai\.html|photo-booths\/[a-z-]+\/(?:index\.html)?)?$/.test(path);
 const hydPage=path.endsWith('/hyderabad.html');
 const instantPage=code==='142';
 const home=/\/eternity-events-website\/(?:index\.html)?$/.test(path);
 const hydLabel='Hyderabad Sankranti offer';
 const hydQuote='Hyderabad Sankranti offer: Instant Photo Booth ₹10,000 for 3 hours. Transport and setup extra.';
 const hydCity=v=>/^hyderabad(?:,|$)/i.test(v.trim());
 function hydActive(){
  if(hydPage){const typed=one('.ee-mobile-rate input[name=town][data-edited]')?.value.trim();return !typed||hydCity(typed)}
  if(!instantPage&&!home)return false;
  const city=one('.ee-mobile-rate input[name=town][data-edited]')?.value.trim()||one('#area')?.value||params.get('city')||(instantPage?'':place());
  return city?hydCity(city):instantPage;
 }
 const rateNodes=[];
 if(instantPage||home){
  const roots=instantPage?[document.body]:[...document.querySelectorAll('a[href*="instant-photo-booth-ee-142.html"]')].map(a=>a.closest('.card-body')||a);
  for(const root of new Set(roots)){
   const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   for(let node;node=walk.nextNode();){
    if(!(node.data.includes('₹13,350')||(instantPage&&node.data.includes('₹10,000')&&node.parentElement.closest('[data-hyd-instant]')))||node.parentElement.closest('script,style,noscript'))continue;
    rateNodes.push([node,node.data.replace('₹10,000','₹13,350')]);
   }
  }
 }
 function refreshRates(){
  const hyd=hydActive();
  for(const [node,base] of rateNodes)node.data=hyd?base.replace('₹13,350','₹10,000'):base;
  const note=one('.service-price .price-note');
  if(instantPage&&note){
   let badge=one('#ee-hyd-offer');
   if(!badge){badge=document.createElement('b');badge.id='ee-hyd-offer';note.before(badge)}
   badge.textContent=hyd?hydLabel+' · 3 hours':'';
  }
  if(home){
   const rate=one('[data-ee-service="instant-photo-booth"]');
   if(rate){rate.dataset.eePrice=hyd?'₹10,000':'₹13,350';const b=rate.querySelector('b');if(b&&b.textContent.includes('₹'))b.textContent=rate.dataset.eePrice}
  }
 }
 refreshRates();
 const title=one('h1')?.textContent.trim();
 function values(el){return (el?.textContent.match(/₹[\d,]+/g)||[]).map(amount)}
 const regular=new Map([['Instant Photo Booth',15000],['Strip Photo Booth',18000],['Magnet Photo Booth',25000],['360 Video Booth',10000],['AI Photo Booth',20000]]);
 const canonical=t=>names.find(n=>n.toLowerCase()===t.replace('°','').replace(' ↗','').trim().toLowerCase())||t;
 for(const box of document.querySelectorAll('.service-price,.booth-price,.package a strong,.cardbody .kicker,[data-ee-price] b,.product .price')){
  const parent=box.closest('article,.package,.cardbody,.booth-copy,[data-ee-price]');
  const label=parent?.querySelector('h3,.rate-name')?.textContent||names[detail]||title;
  if(!label||box.matches('.cardbody .kicker')&&!box.textContent.includes('hours'))continue;
  const name=canonical(label),nums=values(box),base=amount(box.querySelector('del')?.textContent)||regular.get(name)||nums[0];
  const target=box.querySelector('.booth-rate strong,strong')||box;
  const shown=values(target)[0]||nums[0];
  const current=box.querySelector('del')&&!box.querySelector('strong')?nums[1]:shown;
  if(current)register(target,name,base,current,names.includes(name)?3:null);
 }
 if((detail>=0||listing)&&!window.gtag){
  window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
  window.gtag('js',new Date());window.gtag('config',stream,{page_location:analyticsLanding()});
  const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+stream;document.head.append(tag);
 }
 // Include the existing click handlers in explicit diagnostic sessions only.
 if(enabled()&&params.get('analytics_debug')==='1')window.gtag('set','debug_mode',true);
 const index=detail>=0?detail:0,name=names[index];
 const image=detail>=0?one('img.photo,img.visual,.gallery img'):one('[data-ee-service="instant-photo-booth"] img,.booth-copy img,.package img,img[src*="Instant_Photo_booth"]');
 const standard=Array.from(packages).find(([el,data])=>data.service_name===name);
 const data=standard?.[1];
 if((detail>=0||listing)&&image&&data){
  const css=document.createElement('style');
  css.textContent=`.ee-mobile-rate{display:none}
  @media(max-width:760px){
   body .ee-mobile-rate{display:grid;box-sizing:border-box;grid-template-columns:39% 1fr;align-items:center;gap:12px 15px;margin:12px auto;padding:14px;width:calc(100% - 24px);max-width:500px;background:#141310;color:#fff9e9;border:1px solid #8a7241;border-radius:14px;text-align:left;font:15px/1.4 system-ui,sans-serif}
   .ee-mobile-rate img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain;border-radius:8px;background:#090909}
   .ee-mobile-rate b{display:block;font-size:clamp(16px,4.7vw,21px);line-height:1.2;color:#fff9e9}
   .ee-mobile-rate strong{display:block;margin:4px 0 0;font-size:clamp(23px,6.5vw,30px);color:#f2cf78}
   .ee-mobile-rate del{font-size:14px;color:#d6c9ae;margin-right:6px}
   .ee-mobile-rate small,.ee-mobile-rate nav{grid-column:1/-1;font:13px/1.45 system-ui;color:#eee7d8}
   .ee-mobile-rate nav{display:flex;gap:9px;position:static;padding:0;margin:0;background:none}
   .ee-mobile-rate nav a{flex:1;text-decoration:none;text-align:center;border:1px solid #e2c473;border-radius:8px;padding:12px 3px;color:#f4d589;font:bold 16px/1.3 system-ui}
   .ee-mobile-rate nav a:first-child{background:#e2c473;color:#171410}
  }`;
  document.head.append(css);
  const panel=document.createElement('section');panel.className='ee-mobile-rate';
  panel.innerHTML='<img alt=""><div><b></b><strong></strong><span></span></div><small></small><nav aria-label="Package enquiries"><a>WhatsApp</a><a href="tel:+919666744397">Call now</a></nav>';
  const pic=panel.querySelector('img');pic.fetchPriority='high';pic.src=image.src;pic.alt=name;
  panel.querySelector('b').textContent=name;
  const price=panel.querySelector('strong');price.textContent=money(data.offer_price||data.regular_price);
  const caption=panel.querySelector('span');caption.textContent='3 hours';
  if(data.offer_price){const old=document.createElement('del');old.textContent=money(data.regular_price);caption.prepend(old)}
  panel.querySelector('small').textContent='Transport and setup extra.';
  const wa=panel.querySelector('a');
  wa.href='https://wa.me/919666744397?text='+encodeURIComponent('Hello Eternity Events, please confirm availability and pricing for '+name+'.');
  if(one('#wa'))wa.addEventListener('click',event=>{
   if(panel.querySelector('.quick[open]'))return;
   const invalid=one('.booth-fields :invalid');
   if(invalid){event.preventDefault();event.stopPropagation();invalid.closest('details').open=true;invalid.reportValidity();return}
   wa.href=one('#wa').href;
  });
  const head=one('header');
  if(head)head.after(panel);else document.body.prepend(panel);

  packages.set(price,data);
  {
  const quick=document.createElement('details');
  quick.className='quick';quick.open=true;
  quick.innerHTML=`<summary>Check availability</summary><form aria-label="Quick booking enquiry">
    <label>Event city<input name="town" type="text" maxlength="70" placeholder="Enter city" autocomplete="address-level2"></label>
    <label>Event date<input name="day" type="date"></label>
    <button type="submit">Enquire on WhatsApp</button></form>`;
  const sheet=document.createElement('style');
  sheet.textContent=`
  
  .ee-mobile-rate:has(.quick){box-sizing:border-box;display:grid;grid-template-columns:112px minmax(0,1fr);align-items:center;gap:8px 16px;width:min(94%,570px);margin:0 auto;padding:12px;color:#fff;text-align:left}
  
  .ee-mobile-rate>img{display:block;width:100%;height:110px;object-fit:contain}
  
  .ee-mobile-rate>div>strong{display:block;color:#f2cf78;font:bold 24px/1.25 system-ui}
  .ee-mobile-rate del{font:14px system-ui;color:#fff;margin:0 5px}
  .ee-mobile-rate>small{grid-column:1/-1;font:13px/1.35 system-ui}
  .ee-mobile-rate>nav{display:flex;gap:10px;grid-column:1/-1}
  .ee-mobile-rate>nav a{flex:1;display:grid;place-items:center;min-height:44px;text-align:center;border:1px solid #f2cf78;color:#fff;border-radius:9px;font:700 16px/1.25 system-ui;padding:4px}
  .ee-mobile-rate>nav a:first-child{background:#f2cf78;color:#171a35}
  .ee-mobile-rate details.quick{grid-column:1/-1;margin:0;padding:0;border:0;background:transparent;color:#fff;font:15px/1.3 system-ui}
  details.quick>summary{display:flex;justify-content:space-between;align-items:center;min-height:40px;cursor:pointer;font-weight:700;color:#fff;list-style:none;padding:0}
  details.quick>summary::-webkit-details-marker{display:none}
  details.quick>summary:after{content:'+ Open';font-size:14px;color:#f2cf78}
  details.quick[open]>summary:after{content:'Close ×'}
  details.quick form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;padding:0;margin:0;background:none}
  details.quick form label{color:white;font:14px/1.4 system-ui;min-width:0;text-align:left}
  details.quick form input{display:block;box-sizing:border-box;min-width:0;width:100%;height:43px;padding:6px;margin-top:4px;border:none;background:white;color:#171a35;font:16px system-ui;border-radius:7px}
  details.quick form button{grid-column:1/-1;cursor:pointer;color:white;background:#126044;border:1px solid #77cbad;border-radius:9px;min-height:44px;font:bold 16px system-ui}
  @media(max-width:760px){.ee-mobile-rate:has(.quick){width:100%;grid-template-columns:35% minmax(0,1fr);gap:7px 12px;padding:10px 14px}}
  @media(min-width:761px){body .ee-mobile-rate:has(.quick){background:#141310;border-radius:12px;margin:16px auto}.ee-mobile-rate b{display:block}}
  `;
  document.head.append(sheet);
  panel.append(quick);
  const booking=quick.querySelector('form'),town=booking.elements.town,day=booking.elements.day;
  day.min=new Date(Date.now()+19800000).toISOString().slice(0,10);
  const syncTown=()=>{if(!town.dataset.edited)town.value=place()||''};
  syncTown();document.addEventListener('change',syncTown);
  const current=one('#ee-location-current');if(current)new MutationObserver(syncTown).observe(current,{subtree:true,childList:true,characterData:true});
  town.oninput=()=>town.dataset.edited='yes';
  const draft=()=> 'https://wa.me/919666744397?text='+encodeURIComponent(['Hello Eternity Events, please check availability for '+name+' (3 hours).',name===names[0]&&hydActive()&&(!town.value.trim()||hydCity(town.value))&&hydQuote,town.value.trim()&&'Event city: '+town.value.trim(),day.value&&'Event date: '+day.value].filter(Boolean).join('\n'));
  let quickStarted=false;
  const startQuick=e=>{
   if(quickStarted||!e.isTrusted)return;
   quickStarted=true;
   emit('form_start',{form_id:'quick_booking'});
   emit('quote_form_start',{form_id:'quick_booking'});
  };
  booking.addEventListener('input',startQuick);
  booking.addEventListener('change',startQuick);
  booking.onsubmit=e=>{e.preventDefault();emit('form_submit',{form_id:'quick_booking',method:'whatsapp_draft'});emit('whatsapp_click',{form_id:'quick_booking'});location.href=draft()};
  if(name===names[0]&&(instantPage||home||hydPage)){
   const updateOffer=()=>{
    refreshRates();
    const active=hydActive();
    const value=active?10000:13350;
    price.textContent=money(value);
    panel.querySelector('small').textContent=(active?hydLabel+' · ':'')+'Transport and setup extra.';
    for(const info of packages.values())if(info.service_name===names[0])info.offer_price=value;
   };
   updateOffer();
   town.addEventListener('input',updateOffer);
   one('#area')?.addEventListener('change',()=>{delete town.dataset.edited;syncTown();updateOffer()});
   document.addEventListener('change',updateOffer);
   window.addEventListener('hashchange',updateOffer);
   if(current)new MutationObserver(updateOffer).observe(current,{childList:true,subtree:true,characterData:true});
   document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="https://wa.me/919666744397"]');
    if(!a||(!a.closest('.ee-mobile-rate')&&!(instantPage&&(a.id==='wa'||a.matches('.btn')))))return;
    const u=new URL(a.href),msg=(u.searchParams.get('text')||'').replace('\n'+hydQuote,'');
    u.searchParams.set('text',msg+(hydActive()?'\n'+hydQuote:''));
    a.href=u.href;
   });
  }
  const originalContact=wa.href;wa.addEventListener('click',()=>{if(quick.open||!one('#wa'))wa.href=originalContact});
  const contact=panel.querySelector('a[href^="https://wa.me/"]');
  contact?.addEventListener('click',e=>{if(!e.defaultPrevented&&quick.open&&(town.value.trim()||day.value)){if(!booking.reportValidity())e.preventDefault();else {const clean=contact.href;contact.href=draft();setTimeout(()=>contact.href=clean,0)}}});

 }
 }
 let started=false;
 function start(e){
  if(started||!e.isTrusted||!e.target.closest('.booth-fields,#quote-form'))return;
  started=true;emit('form_start',{form_id:'quote'});emit('quote_form_start',{form_id:'quote'});
 }
 document.addEventListener('input',start);document.addEventListener('change',start);
 document.addEventListener('submit',e=>{if(e.target.id==='quote-form'&&e.target.checkValidity())emit('form_submit',{form_id:'quote'})});
 document.addEventListener('click',e=>{
  if(e.defaultPrevented)return;
  if(e.target.closest('a[href^="tel:"]'))emit('call_click',{contact_method:'phone'});
  if(started&&!e.target.closest('.ee-mobile-rate:has(.quick[open])')&&e.target.closest('a#wa,.ee-mobile-rate a[href^="https://wa.me/"],a.btn[href^="https://wa.me/"]')&&one('.booth-fields')&&!one('.booth-fields :invalid'))
    emit('form_submit',{form_id:'quote',method:'whatsapp_draft'});
 });
 trackPrices();
})();

