// A service search filters the catalogue. City names do not imply availability.
(function () {
  'use strict';
  const aliases = {
    '001': '360 degree video videos clips rotating camera',
    '005': 'ai artificial intelligence themed portraits',
    '142': 'instant print prints printing on site keepsake',
    '211': 'magnet magnetic fridge refrigerator stall keepsake',
    '274': 'strip photostrip print prints printing keepsake'
  };

  // Telugu keyboards insert optional joiners. Split service words even in
  // compounds such as ఫొటోబూత్ and keep unmatched words as search terms.
  function normalize(value) {
    return value.normalize('NFC').toLowerCase()
      .replace(/[\u200b-\u200d\ufeff]/g, '')
      .replace(/[౦-౯]/g, digit => String(digit.charCodeAt(0) - 0x0c66))
      .replace(/మ(?:్యా|ా|ె|ే)గ్నె(?:ట్స్|ట్|టిక్)/g, ' magnet ')
      .replace(/ఫ్రి(?:డ్జ్|జ్)/g, ' fridge ')
      .replace(/ఇ(?:న్\s*|ం)స్ట[ాెే]?ంట్/g, ' instant ')
      .replace(/ప్రింట్(?:స్|లు)?/g, ' print ')
      .replace(/సెల్ఫీ/g, ' selfie ')
      .replace(/రిటర్న్\s*గిఫ్ట్(?:స్|లు)?|జ్ఞాపిక(?:లు)?/g, ' return gift ')
      .replace(/స్ట్రిప్(?:స్)?/g, ' strip ')
      .replace(/వ[ీి]డియో/g, ' video ')
      .replace(/డిగ్రీ(?:లు|ల)?/g, ' degree ')
      .replace(/బ[ూు]త్(?:స్|లు|ల(?!ో))?/g, ' booth ')
      .replace(/ఫ[ొో]ట[ొో](?:లు|ల)?/g, ' photo ')
      .replace(/ఏ\s*ఐ/g, ' ai ')
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
      .replace(/\bphotos?\s*booths?\b/g, 'photo booth')
      .replace(/\b(?:photo )?(?:return ?gifts?|keepsakes?)\b/g, 'keepsake')
      .replace(/\bprints\b/g, 'print')
      .replace(/\b(photo)strips?\b/g, 'photo strip')
      .replace(/\b(magnet|strip|booth|degree|portrait|video|photo)s\b/g, '$1')
      .replace(/\bee\s*(\d{3})\b/g, 'ee$1')
      .trim();
  }

  // Telugu words do not have JavaScript \b boundaries. Check whole tokens
  // and strip a locative ending only when the remaining word is a known city.
  const cities = new Set([
    'హైదరాబాద్', 'హైదరాబాదు', 'హైదరాబాద', 'సికింద్రాబాద్', 'భాగ్యనగరం',
    'బెంగళూరు', 'బెంగుళూరు', 'బెంగళూర్', 'బెంగుళూర్', 'బెంగలూరు', 'బెంగలూర్',
    'బ్యాంగ్లోర్', 'చెన్నై', 'గోవా', 'పూణే', 'పుణే', 'పూణె', 'పుణె', 'ముంబై', 'నవీముంబై',
    'నవిముంబై', 'థానే', 'ఠాణే', 'థాణే', 'తానే', 'విజయవాడ', 'వైజాగ్',
    'విశాఖ', 'విశాఖపట్నం', 'కేరళ', 'కేరళా', 'కొచ్చి', 'గచ్చిబౌలి', 'గచ్చిబౌలీ',
    'కూకట్పల్లి', 'హైటెక్సిటీ', 'హైటెక్సిటి', 'మాదాపూర్', 'కొండాపూర్'
  ]);
  const context = new Set([
    'లో', 'లోని', 'కి', 'కు', 'కోసం', 'దగ్గర', 'నా', 'నాకు', 'దగ్గర్లో',
    'ధర', 'ధరలు', 'ధరెంత', 'అద్దె', 'అద్దెకు', 'అద్దెకి', 'అద్దెపై',
    'ఎంత', 'ఎంతకి', 'ఎంతకు', 'ఎంతవుతుంది', 'అవుతుంది', 'చార్జీలు',
    'రేటు', 'రేట్', 'రెంటల్', 'రెంట్', 'ఖర్చు', 'ప్రైస్', 'కాస్ట్',
    'వివరాలు', 'లభిస్తుంది', 'కావాలి', 'ఉందా', 'ఉంటుంది', 'పడుతుంది', 'బుకింగ్', 'చెప్పండి', 'ఎక్కడ', 'దొరుకుతుంది'
  ]);
  function isSearchTerm(word) {
    return word && !context.has(word) && !cities.has(word.replace(/లోని$|లో$|కు$|కి$/, ''));
  }

  // Keep the original substring search. Match common booking phrases and service
  // codes as well, without using partial matches for short terms such as "AI".
  function entry(name, url, booth, description = '') {
    const id = (url.match(/-ee-(\d+)\.html/) || [])[1] || '';
    const terms = normalize([name, 'ee' + id, booth ? 'photo booth' : '', aliases[id] || ''].join(' '));
    return { id, title: name.toLowerCase(), description, booth, terms: new Set(terms.split(' ')) };
  }

  function query(value) {
    const raw = value.trim().toLowerCase();
    const normalized = normalize(raw);
    // Only strip occasion words for booth requests. Queries for other event
    // services (for example, wedding decor) still use the original terms.
    const boothQuery = /\b(?:booth|360|instant|magnet|fridge|strip|keepsake|ee(?:001|142|211|274))\b/.test(normalized);
    const compare = /\b360\b/.test(normalized) && /\b(?:vs|versus|or|compare|comparison|difference)\b|లేదా|తేడా|పోల్చ/.test(normalized);
    let phrase = normalized
      .replace(/నవ[ీి] ముంబై/g, 'ముంబై')
      .replace(/కూకట్ పల్లి/g, 'కూకట్పల్లి').replace(/హైటెక్ సిట/g, 'హైటెక్సిట')
      .replace(/\b(?:how much(?: does| is| for)?|what is the (?:price|cost|rent) of|eternity events|near me|nearby|near|in|for|at|an?|on|the|rent|rentals?|hire|prices?|costs?|rates?|pricing|charges?|india)\b/g, ' ')
      .replace(/\b(?:hyd|hyderabad|secunderabad|blr|bangalore|bengaluru|navi ?mumbai|mumbai|bombay|thane|chennai|pune|goa|kerala|kochi|cochin|vijayawada|vizag|vish?akhapatnam)\b/g, ' ')
      .replace(/\b(?:gachibowli|gachibouli|hi ?tech? city|kukatpall[yi]|madhapur|kondapur|jubilee hills|banjara hills)\b/g, ' ');
    if (boothQuery) {
      phrase = phrase
        .replace(/\b(?:weddings?|marriage|reception|sangeet|birthdays?|corporate|office|company|events?|party|parties|book|booking|vendor|supplier|provider|services?)\b/g, ' ')
        .replace(/పెళ్లి|పెళ్ళి|వివాహం?|రిసెప్షన్|బర్త్\s*డే|పుట్టిన\s*రోజు|కార్పొరేట్|కార్పోరేట్|ఆఫీసు?|పార్టీ|ఈవెంట్(?:స్|లు)?/g, ' ');
    }
    const terms = phrase.split(/\s+/).filter(isSearchTerm);
    if (compare && terms.every(t => /^(?:360|degree|video|photo|booth|instant|print|printing|magnet|strip|vs|versus|or|compare|comparison|difference|between|and|లేదా|తేడా|పోల్చండి)$/.test(t))) {
      return item => ['001', '142', '211', '274'].includes(item.id);
    }
    const boothOnly = terms.length === 2 && terms.includes('photo') && terms.includes('booth');
    return item => {
      if (boothOnly) return item.booth;
      if (normalized === 'ai') return item.terms.has('ai');
      if (!raw || item.title.includes(raw) || item.description.includes(raw)) return true;
      return terms.length > 0 && terms.every(word => item.terms.has(word));
    };
  }

  window.EternitySearch = { entry, query };
}());
