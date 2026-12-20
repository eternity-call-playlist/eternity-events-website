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


/* Homepage language strip: English, Hindi and the detected area's language only.
   ee-location.js owns GPS and city routing; do not redirect or request GPS again here. */
(() => {
  'use strict';
  const nav = document.querySelector('nav.ee-lang');
  if (!nav || document.body.id !== 'home' || nav.dataset.eeLanguageReady) return;
  nav.dataset.eeLanguageReady = '1';
  const root = new URL('./', location.href);
  const originalRegional = document.getElementById('ee-regional-option');
  const cityData = {
    hyderabad:['Hyderabad','Telangana','te'],vijayawada:['Vijayawada','Andhra Pradesh','te'],
    visakhapatnam:['Visakhapatnam','Andhra Pradesh','te'],bengaluru:['Bengaluru','Karnataka','kn'],
    chennai:['Chennai','Tamil Nadu','ta'],kerala:['Kerala','Kerala','ml'],goa:['Goa','Goa','kok'],
    mumbai:['Mumbai','Maharashtra','mr'],thane:['Thane','Maharashtra','mr'],
    'navi-mumbai':['Navi Mumbai','Maharashtra','mr'],pune:['Pune','Maharashtra','mr']
  };
  const states = {'Telangana':'te','Andhra Pradesh':'te','Karnataka':'kn','Tamil Nadu':'ta','Kerala':'ml','Goa':'kok','Maharashtra':'mr'};
  const languages = {
    te:['తెలుగు','telugu/'],kn:['ಕನ್ನಡ','kannada/'],ta:['தமிழ்','tamil/'],
    ml:['മലയാളം','malayalam/'],mr:['मराठी','marathi/'],kok:['कोंकणी','photo-booths/goa/#ee-regional-language']
  };
  function read(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      return v && Number.isFinite(v.at) && v.at <= Date.now() && Date.now()-v.at < 3600000 ? v : null;
    } catch { return null; }
  }
  const areaLabel = document.createElement('span');
  areaLabel.setAttribute('role','status');
  const english = document.createElement('span');
  english.textContent = 'English'; english.lang = 'en'; english.setAttribute('aria-current','page');
  function link(label,lang,path) {
    const a=document.createElement('a'); a.textContent=label; a.lang=lang; a.href=new URL(path,root).href; return a;
  }
  const hindi = link('हिंदी','hi','hindi/');
  const local = document.createElement('a'); local.hidden = true;
  nav.replaceChildren(areaLabel,english,hindi,local);
  function refresh() {
    const area=read('ee-service-area-hour-v1');
    const stateCache=read('ee-india-language-hour-v1');
    const city=area && Object.hasOwn(cityData,area.slug) ? cityData[area.slug] : null;
    const state=stateCache && area && stateCache.at===area.at ? stateCache.state : null;
    const code=(state && states[state]) || city?.[2];
    const name=city?.[0] || state;
    areaLabel.textContent=name ? 'Location: '+name : (area ? 'Location unavailable' : 'Detecting location…');
    local.hidden=true; local.onclick=null;
    if (code && languages[code]) {
      const [label,path]=languages[code]; local.textContent=label; local.lang=code;
      local.href=new URL(path,root).href; local.hidden=false;
    } else if (state && originalRegional && !originalRegional.hidden &&
               originalRegional.lang && !['en','hi'].includes(originalRegional.lang)) {
      local.textContent=originalRegional.textContent; local.lang=originalRegional.lang;
      local.href=originalRegional.href; local.hidden=false;
      if (typeof originalRegional.onclick==='function') local.onclick=e=>originalRegional.onclick(e);
    }
  }
  refresh();
  // The existing GPS script updates its cache asynchronously. Refresh after that update.
  const early=setInterval(refresh,500);
  setTimeout(()=>{clearInterval(early);refresh();},20000);
  setInterval(refresh,60000);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',refresh);
  window.addEventListener('ee:home-location',refresh);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh();});
})();
