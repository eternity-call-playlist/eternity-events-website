// Supplement site search with direct, public links. Never put the query in a URL.
(() => {
 'use strict';
 const box = document.getElementById('ee-destinations');
 if (!box) return;
 const field = document.getElementById('searchInput') || document.getElementById('search');
 const base = box.dataset.root;
 const cities = [
  [
    "navi-mumbai",
    "Navi Mumbai",
    "navi mumbai|navimumbai|నవీ ముంబై|నవి ముంబై|నవీముంబై|నవిముంబై"
  ],
  [
    "hyderabad",
    "Hyderabad",
    "hyderabad|hyd|secunderabad|హైదరాబాద్|హైదరాబాదు|హైదరాబాద|సికింద్రాబాద్|భాగ్యనగరం"
  ],
  [
    "bengaluru",
    "Bengaluru",
    "bengaluru|bangalore|blr|బెంగళూరు|బెంగుళూరు|బెంగళూర్|బెంగుళూర్|బెంగలూరు|బెంగలూర్|బ్యాంగ్లోర్"
  ],
  [
    "chennai",
    "Chennai",
    "chennai|చెన్నై"
  ],
  [
    "goa",
    "Goa",
    "goa|గోవా"
  ],
  [
    "pune",
    "Pune",
    "pune|పూణే|పుణే|పూణె|పుణె"
  ],
  [
    "mumbai",
    "Mumbai",
    "mumbai|bombay|ముంబై"
  ],
  [
    "thane",
    "Thane",
    "thane|థానే|ఠాణే|థాణే|తానే"
  ],
  [
    "vijayawada",
    "Vijayawada",
    "vijayawada|విజయవాడ"
  ],
  [
    "visakhapatnam",
    "Visakhapatnam",
    "vizag|visakhapatnam|వైజాగ్|విశాఖ|విశాఖపట్నం"
  ],
  [
    "kerala",
    "Kerala",
    "kerala|kochi|కేరళ|కేరళా|కొచ్చి"
  ]
];
 const service = {
  "142": [
    "Instant Photo Booth",
    "instant-photo-booth",
    "services/instant-photo-booth-ee-142.html"
  ],
  "211": [
    "Magnet Photo Booth",
    "magnet-photo-booth",
    "services/photo-magnet-stall-ee-211.html"
  ],
  "274": [
    "Strip Photo Booth",
    "strip-photo-booth",
    "services/strip-photo-booth-ee-274.html"
  ],
  "001": [
    "360° Video Booth",
    "360-video-booth",
    "services/360-video-booth-ee-001.html"
  ]
};
 const events = {
  "rental-prices": [
    "photo-booths/rental-prices-hyderabad.html",
    "Prices & extra charges"
  ],
  "weddings": [
    "photo-booths/weddings-hyderabad.html",
    "Weddings"
  ],
  "birthdays": [
    "photo-booths/birthdays-hyderabad.html",
    "Birthdays"
  ],
  "corporate-events": [
    "photo-booths/corporate-events-hyderabad.html",
    "Corporate events"
  ]
};
 function add(url, label) {
   const link = document.createElement('a');
   link.textContent = label + ' →';
   link.href = base + url;
   box.append(link);
 }
 function update() {
   box.replaceChildren();
   box.hidden = true;
   const q = field.value.normalize('NFC').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g,'')
     .replace(/[౦-౯]/g,t=>String(t.charCodeAt(0)-0xc66)).replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim();
   if (!q) return;
   const spaced = ' ' + q.replace(/(లోని|లో|కు|కి)(?= |$)/gu,'') + ' ';
   const city = cities.find(c => c[2].split('|').some(w => spaced.includes(' '+w+' ')));
   const id = /\b360\b|\bee ?001\b/.test(q) ? '001'
     : /\b(?:magnet|magnets|magnetic|fridge|ee ?211)\b|గ్నె|ఫ్రి(?:డ్జ్|జ్)/.test(q) ? '211'
     : /\b(?:strip|strips|photostrips?|ee ?274)\b|స్ట్రిప్/.test(q) ? '274'
     : /\b(?:instant|ee ?142)\b|ఇ(?:న్\s*|ం)స్ట/.test(q) ? '142' : '';
   const intent = /wedding|marriage|reception|పెళ్లి|వివాహ/.test(q)?'weddings':
     /birthday|బర్త్|పుట్టినరోజు/.test(q)?'birthdays':
     /corporate|office|company|కార్పొరేట్/.test(q)?'corporate-events':
     /cost|price|rates?|ధర|అద్దె|రేటు/.test(q)?'rental-prices':'';
   if (!id && !/booth|బూ[త్]|బుత్/.test(q) && !(city && city[2].split('|').includes(q))) return;
   if (city && id) {
     const [title,slug,hyd] = service[id];
     add(city[0]==='hyderabad' ? hyd+'#city-hyderabad' : 'photo-booths/'+city[0]+'/'+slug+'.html',title+' in '+city[1]);
   } else if (city) {
     add('photo-booth-locations.html#'+city[0], 'Photo booth rentals in '+city[1]);
   } else add('photo-booth-locations.html','Find a booth near your venue');
   if (intent && (!city || city[0]==='hyderabad')) add(events[intent][0], 'Hyderabad · '+events[intent][1]);
   box.hidden=false;
 }
 document.getElementById('photoBoothFilter')?.addEventListener('click',()=>queueMicrotask(update));
 field.addEventListener('input',update);
 field.addEventListener('change',update);
 window.addEventListener('pageshow',update);
 update();
})();
