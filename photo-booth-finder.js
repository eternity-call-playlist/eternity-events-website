// Only link to curated pages. The customer's search text stays on this device.
(() => {
  'use strict';
  const box = document.getElementById('ee-destinations');
  const field = document.getElementById('searchInput') || document.getElementById('search');
  if (!box || !field) return;
  const base = box.dataset.root || '';
  // Check Navi Mumbai before Mumbai. Named cities take precedence over area hints.
  const cities = [
    ['navi-mumbai', 'Navi Mumbai', 'navi mumbai|navimumbai|నవీ ముంబై|నవి ముంబై|నవీముంబై|నవిముంబై'],
    ['hyderabad', 'Hyderabad', 'hyderabad|hyd|secunderabad|హైదరాబాద్|హైదరాబాదు|హైదరాబాద|సికింద్రాబాద్|భాగ్యనగరం'],
    ['bengaluru', 'Bengaluru', 'bengaluru|bangalore|blr|బెంగళూరు|బెంగుళూరు|బెంగళూర్|బెంగుళూర్|బెంగలూరు|బెంగలూర్|బ్యాంగ్లోర్'],
    ['chennai', 'Chennai', 'chennai|చెన్నై'],
    ['goa', 'Goa', 'goa|గోవా'],
    ['pune', 'Pune', 'pune|పూణే|పుణే|పూణె|పుణె'],
    ['mumbai', 'Mumbai', 'mumbai|bombay|ముంబై'],
    ['thane', 'Thane', 'thane|థానే|ఠాణే|థాణే|తానే'],
    ['vijayawada', 'Vijayawada', 'vijayawada|విజయవాడ'],
    ['visakhapatnam', 'Visakhapatnam', 'vizag|visakhapatnam|vishakhapatnam|వైజాగ్|విశాఖ|విశాఖపట్నం'],
    ['kerala', 'Kerala', 'kerala|kochi|cochin|కేరళ|కేరళా|కొచ్చి'],
    ['hyderabad', 'Hyderabad', 'gachibowli|gachibouli|hitec city|hitech city|hi tech city|kukatpally|kukatpalli|madhapur|kondapur|jubilee hills|banjara hills|గచ్చిబౌలి|గచ్చిబౌలీ|హైటెక్ సిటీ|హైటెక్ సిటి|కూకట్ పల్లి|కూకట్పల్లి|మాదాపూర్|కొండాపూర్']
  ].map(([slug, name, aliases]) => ({slug, name, terms: aliases.split('|')}));
  const service = {
    '142': ['Instant Photo Booth', 'instant-photo-booth', 'services/instant-photo-booth-ee-142.html'],
    '211': ['Magnet Photo Booth', 'magnet-photo-booth', 'services/photo-magnet-stall-ee-211.html'],
    '274': ['Strip Photo Booth', 'strip-photo-booth', 'services/strip-photo-booth-ee-274.html'],
    '001': ['360° Video Booth', '360-video-booth', 'services/360-video-booth-ee-001.html']
  };
  const guides = {
    wedding: ['weddings', 'Weddings'],
    birthday: ['birthdays', 'Birthdays'],
    corporate: ['corporate-events', 'Corporate events'],
    'photo-booths': ['rental-prices', 'Prices & extra charges']
  };
  const hindiCities = {
    hyderabad: 'हैदराबाद', bengaluru: 'बेंगलुरु', chennai: 'चेन्नई', goa: 'गोवा',
    pune: 'पुणे', mumbai: 'मुंबई', thane: 'ठाणे', 'navi-mumbai': 'नवी मुंबई',
    vijayawada: 'विजयवाड़ा', visakhapatnam: 'विशाखापत्तनम', kerala: 'केरल'
  };
  const hindiBooths = {
    '142': 'इंस्टेंट फोटो बूथ', '211': 'मैग्नेट फोटो बूथ',
    '274': 'स्ट्रिप फोटो बूथ', '001': '360° वीडियो बूथ'
  };
  const hindiGuides = {
    wedding: 'शादी', birthday: 'जन्मदिन', corporate: 'ऑफिस पार्टी', 'photo-booths': 'किराया और अतिरिक्त खर्च'
  };
  const displayed = new Set();
  function add(url, label) {
    if (displayed.has(url)) return;
    displayed.add(url);
    const link = document.createElement('a');
    link.textContent = label + ' →';
    link.href = base + url;
    box.append(link);
  }
  function update() {
    box.replaceChildren();
    displayed.clear();
    box.hidden = true;
    const hindi = /[\u0900-\u097f]/.test(field.value) || /^hi(?:-|$)/i.test(document.documentElement?.lang || '');
    const input = window.EternitySearch?.hindiTerms?.(field.value) ?? field.value;
    const q = input.normalize('NFC').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g, '')
      .replace(/[౦-౯]/g, t => String(t.charCodeAt(0)-0xc66))
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
    if (!q) return;
    const place = q.replace(/(?:లోని|లో|కు|కి)(?= |$)/gu, '').replace(/ +/g, ' ').trim();
    const city = cities.find(c => c.terms.some(w => (' ' + place + ' ').includes(' ' + w + ' ')));
    const hyd = city?.slug === 'hyderabad';
    const comparison = /\b360\b/.test(q) && /\b(?:vs|versus|or|compare|comparison|difference)\b|లేదా|తేడా|పోల్చ/.test(q);
    const gifts = /\b(?:return ?gifts?|photo keepsakes?)\b|రిటర్న్\s*గిఫ్ట్|జ్ఞాపిక/.test(q);
    const id = /\bee ?001\b/.test(q) || (/\b360\b/.test(q) && !/selfie|సెల్ఫీ/.test(q)) ? '001'
      : /\b(?:magnet|magnets|magnetic|fridge|refrigerator|ee ?211)\b|గ్నె|ఫ్రి(?:డ్జ్|జ్)/.test(q) ? '211'
      : /\b(?:strip|strips|photostrips?|ee ?274)\b|స్ట్రిప్/.test(q) ? '274'
      : /\b(?:instant|ee ?142)\b|ఇ(?:న్\s*|ం)స్ట[ాెే]?ంట్/.test(q) ? '142' : '';
    const intent = /\b(?:weddings?|marriage|reception|sangeet)\b|పెళ్లి|పెళ్ళి|వివాహ|రిసెప్షన్/.test(q) ? 'wedding'
      : /\bbirthdays?\b|బర్త్|పుట్టిన\s*రోజు/.test(q) ? 'birthday'
      : /\b(?:corporate|office|company)\b|కార్పొరేట్|కార్పోరేట్|ఆఫీసు?/.test(q) ? 'corporate'
      : /\b(?:costs?|prices?|pricing|rates?|charges?|how much)\b|ధర|అద్దె|రేటు|ఖర్చు|ప్రైస్|ఎంత/.test(q) ? 'photo-booths' : '';
    const booth = /\b(?:photos?\s*)?booths?\b|బ[ూు]త్/.test(q);
    if (!id && !booth && !gifts && !city?.terms.includes(place)) return;
    // A photo magnet is different from a magnetic fishing game.
    if (id === '211' && /\b(?:fish|fishing|game)\b/.test(q) && !booth) return;

    const hub = hyd ? 'hyderabad.html' : city?.slug === 'mumbai' ? 'mumbai.html'
      : city ? 'photo-booths/' + city.slug + '/' : '';
    if (hindi) {
      const guide = 'photo-booths/hyderabad-hindi.html';
      const placeName = city && hindiCities[city.slug];
      if (city && id && !comparison) {
        const [, slug, detail] = service[id];
        add((hyd ? detail : 'photo-booths/' + city.slug + '/' + slug + '.html') + '#hindi',
            placeName + ' में ' + hindiBooths[id]);
      }
      if (!city) add('photo-booth-locations.html', 'अपने शहर में फोटो बूथ खोजें');
      if (hyd || !city) {
        add(guide + (intent ? '#' + intent : ''), 'हैदराबाद · ' + (hindiGuides[intent] || 'फोटो बूथ के दाम और बुकिंग'));
        if (comparison) add('photo-booths/360-vs-photo-booth-hyderabad.html', '360° वीडियो और प्रिंट की तुलना (अंग्रेज़ी में)');
        if (gifts) add('photo-booths/photo-return-gifts-hyderabad.html', 'रिटर्न गिफ्ट की गिनती (अंग्रेज़ी में)');
      } else {
        add(hub + '#hindi', placeName + ' में चारों फोटो बूथ की तुलना करें');
      }
      box.hidden = false;
      return;
    }
    if (city && id && !comparison) {
      const [title, slug, detail] = service[id];
      add(hyd ? detail + '#city-hyderabad' : 'photo-booths/' + city.slug + '/' + slug + '.html', title + ' in ' + city.name);
    } else if (city) {
      add(hub + (hyd || city.slug === 'mumbai' ? '#photo-booths' : ''), 'Photo booth rentals in ' + city.name);
    } else {
      add('photo-booth-locations.html', 'Find a booth near your venue');
    }
    if (hyd || !city) {
      if (comparison) add('photo-booths/360-vs-photo-booth-hyderabad.html', 'Hyderabad · 360° video or photo prints?');
      if (gifts) add('photo-booths/photo-return-gifts-hyderabad.html', 'Hyderabad · Photo return gifts');
      if (intent) add('photo-booths/' + guides[intent][0] + '-hyderabad.html', 'Hyderabad · ' + guides[intent][1]);
      if (/[\u0C00-\u0C7F]/.test(q)) add('photo-booths/hyderabad-telugu.html', 'హైదరాబాద్ ఫోటో బూత్ వివరాలు తెలుగులో');
    } else if (intent) {
      add(hub + '#' + intent, city.name + ' · ' + (intent === 'photo-booths' ? 'Compare booths' : guides[intent][1]));
    } else if (gifts && id && !comparison) {
      add(hub + '#photo-booths', 'Compare booths in ' + city.name);
    }
    box.hidden = false;
  }
  document.getElementById('photoBoothFilter')?.addEventListener('click', () => queueMicrotask(update));
  field.addEventListener('input', update);
  field.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
})();


/* EE regional-language switch — local browser preference, optional device location.
   Only the homepage may redirect and only on a fresh visit. No coordinates leave this script. */
(() => {
  'use strict';
  const nav = document.querySelector('nav.ee-lang');
  if (!nav || nav.dataset.eeLanguageReady) return;
  nav.dataset.eeLanguageReady = '1';
  const langs = {en:['English',''],hi:['हिंदी','hindi/'],te:['తెలుగు','telugu/'],kn:['ಕನ್ನಡ','kannada/'],ta:['தமிழ்','tamil/'],ml:['മലയാളം','malayalam/'],mr:['मराठी','marathi/']};
  const root = new URL('./', location.href);
  const get = (store,key) => {try{return window[store].getItem(key)}catch{return null}};
  const set = (store,key,value) => {try{window[store].setItem(key,value)}catch{}};
  const sessionKey = 'ee.language.visit.v1', preferenceKey = 'ee.language.preference.v1';
  const valid = lang => Object.prototype.hasOwnProperty.call(langs,lang);
  const langFromBrowser = () => {
    const list = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
    for (const locale of list) {
      const code = locale.toLowerCase().split('-')[0];
      if(valid(code)) return code;
    }
    return 'en';
  };
  // Approximate service-city coverage, not a claim to identify every state boundary.
  const cities = [
    [17.385,78.487,85,'te'],[17.968,79.594,60,'te'],[16.506,80.648,85,'te'],[17.687,83.218,75,'te'],[13.628,79.419,48,'te'],[14.442,79.986,55,'te'],[14.681,77.6,60,'te'],[14.474,78.835,70,'te'],[16.165,81.13,55,'te'],[16.99,81.78,70,'te'],
    [12.972,77.595,70,'kn'],[12.296,76.639,70,'kn'],[15.364,75.124,65,'kn'],[12.914,74.856,48,'kn'],[15.85,74.5,45,'kn'],
    [13.083,80.271,60,'ta'],[11.017,76.956,55,'ta'],[9.925,78.12,80,'ta'],[10.79,78.7,70,'ta'],[11.65,78.16,65,'ta'],[8.713,77.756,50,'ta'],
    [9.932,76.267,65,'ml'],[8.524,76.936,50,'ml'],[11.259,75.78,65,'ml'],[10.527,76.214,55,'ml'],[11.875,75.373,45,'ml'],
    [19.076,72.878,80,'mr'],[18.52,73.857,85,'mr'],[19.997,73.789,65,'mr'],[21.146,79.088,85,'mr'],[19.876,75.343,70,'mr'],[16.705,74.243,45,'mr'],
    [28.614,77.209,75,'hi'],[26.912,75.787,90,'hi'],[26.847,80.947,90,'hi'],[23.259,77.413,90,'hi'],[22.72,75.86,80,'hi'],[25.594,85.138,90,'hi'],[25.318,82.974,70,'hi']
  ];
  function langFromPosition(pos){
    const {latitude,longitude,accuracy}=pos.coords;
    if (!Number.isFinite(latitude)|| !Number.isFinite(longitude)||accuracy>30000) return null;
    const rad=Math.PI/180;
    const near=cities.map(([lat,lon,radius,lang])=>{
      const a=Math.sin((latitude-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(latitude*rad)*Math.sin((longitude-lon)*rad/2)**2;
      return {km:6371*2*Math.asin(Math.min(1,Math.sqrt(a))),radius,lang};
    }).filter(c=>c.km<=c.radius).sort((a,b)=>a.km-b.km);
    return near[0]?.lang || null;
  }
  function go(lang,manual=false){
    if(!valid(lang))return;
    set('sessionStorage',sessionKey,'1');
    if(manual)set('localStorage',preferenceKey,lang);
    if(lang==='en')return;
    location.assign(new URL(langs[lang][1],root).href);
  }
  const menu=document.createElement('details');
  menu.style.cssText='display:inline-block;margin:8px 0;color:#f3d98e;max-width:100%';
  const summary=document.createElement('summary');
  summary.textContent='Language: English';
  summary.style.cssText='cursor:pointer;padding:8px 14px;border:1px solid #d8b15d;border-radius:9px;font-weight:700';
  menu.append(summary);
  const options=document.createElement('div');
  options.style.cssText='display:flex;flex-wrap:wrap;gap:8px;padding:10px 0';
  Object.entries(langs).forEach(([code,[label,path]])=>{
    const a=document.createElement('a');
    a.href=new URL(path,root).href;
    a.lang=code;a.hreflang=code+'-IN';a.textContent=label;
    a.style.cssText='padding:8px 10px;border:1px solid #665538;border-radius:7px';
    if(code==='en')a.setAttribute('aria-current','page');
    a.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();menu.open=false;go(code,true)});
    options.append(a);
  });
  const locate=document.createElement('button');
  locate.type='button';locate.textContent='Use my location';
  locate.style.cssText='padding:9px 12px;border:1px solid #d8b15d;background:#211c13;color:#f3d98e;border-radius:8px;cursor:pointer;font:inherit';
  const status=document.createElement('span');status.setAttribute('role','status');status.style.cssText='display:block;font-size:.85rem;padding:4px';
  function locateLanguage(manual){
    if(!navigator.geolocation){if(manual)status.textContent='Location unavailable. Please choose a language.';else go(langFromBrowser());return}
    if(manual){locate.disabled=true;status.textContent='Finding your nearest supported service city…'}
    navigator.geolocation.getCurrentPosition(pos=>{
      locate.disabled=false;
      const code=langFromPosition(pos);
      if(manual&&!code){status.textContent='No supported city detected. Please choose a language.';return}
      go(code||langFromBrowser(),manual);
      if(manual&&code==='en')status.textContent='English selected.';
    },()=>{locate.disabled=false;if(manual)status.textContent='Location unavailable. Please choose a language.';else go(langFromBrowser())},{enableHighAccuracy:false,timeout:4500,maximumAge:600000});
  }
  locate.addEventListener('click',()=>locateLanguage(true));
  options.append(locate,status);menu.append(options);
  nav.replaceChildren(menu);
  const params=new URLSearchParams(location.search);
  // Explicit English link and internal return navigation never trigger a redirect.
  if(params.get('lang')==='en'){go('en',true);return}
  if(location.hash||location.search||get('sessionStorage',sessionKey))return;
  if(document.referrer){try{if(new URL(document.referrer).origin===location.origin)return}catch{}}
  const preferred=get('localStorage',preferenceKey);
  if(valid(preferred)){go(preferred);return}
  // Respect the browser's permission setting: no unsolicited location prompt.
  if(navigator.permissions?.query){
    navigator.permissions.query({name:'geolocation'}).then(result=>{
      if(result.state==='granted')locateLanguage(false);else go(langFromBrowser());
    }).catch(()=>go(langFromBrowser()));
  }else go(langFromBrowser());
})();
