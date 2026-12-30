// A service search filters the catalogue. City names do not imply availability.
(function () {
  'use strict';
  const aliases = {
    '001': '360 degree video videos clips rotating camera',
    '005': 'ai artificial intelligence themed portraits',
    '142': 'instant print prints printing on site keepsake',
    '211': 'magnet magnetic fridge refrigerator stall keepsake',
    '274': 'strip photostrip print prints printing keepsake',
    '325': 'polaroid poloride photo booth print prints instant keepsake'
  };

  // Share Hindi spelling variants between catalogue matching and place links.
  // Keep non-matching words so an unrelated query cannot match every service.
  const hindiWords = new Map();
  for (const [term, spellings] of Object.entries({
    hyderabad: 'हैदराबाद हैद्राबाद हैदराबाद् हेदराबाद हैदराबादु हैदराबादमें हैद्राबादमें',
    secunderabad: 'सिकंदराबाद सिकन्दराबाद सिकंदरबाद',
    gachibowli: 'गच्चीबौली गच्चीबाउली गाचीबौली गाचीबाउली',
    kukatpally: 'कुकटपल्ली कूकटपल्ली कुकटपलि',
    madhapur: 'माधापुर मादापुर', kondapur: 'कोंडापुर कोंडापूर',
    bengaluru: 'बेंगलुरु बेंगळुरु बैंगलोर बंगलौर बैंगलौर बंगलोर बेंगलोर बेंगलौर बेंगलूरु बंगलुरु बेंगलुरू बेंगलूरू बैंग्लोर',
    chennai: 'चेन्नई चेन्नइ चेन्नयी मद्रास',
    goa: 'गोवा', pune: 'पुणे पुने पूना पुना',
    mumbai: 'मुंबई मुम्बई बंबई बम्बई',
    thane: 'ठाणे थाने ठाने ठाणा',
    vijayawada: 'विजयवाडा विजयवादा विजयवाड',
    visakhapatnam: 'विशाखापट्टनम विशाखापत्तनम विशाखापटनम विशाखपट्टनम विशाखपट्नम विशाखापट्नम विशाखापटणम विशाखापटनम् विशाखापट्टणम विशाखापत्तनम् वाइजैग विजाग विजैग वाईजाग वाइज़ाग विशाखा वाइजाग वाइजेग',
    kerala: 'केरल केरला', kochi: 'कोच्चि कोचीन कोची',
    instant: 'इंस्टेंट इंस्टेन्ट इन्स्टेन्ट इंस्टन्ट इन्स्टैंट इंस्टैंट इंसटेंट इन्स्टेंट इंस्टंट इन्स्टंट इंस्टेंटली इंस्टैन्ट तत्काल तुरंत तुरन्त झटपट',
    photo: 'फोटो फोटू फोटोज तस्वीर तस्वीरें तस्वीरों',
    strip: 'स्ट्रिप स्ट्रिप्स स्ट्रिप् स्ट्रीप स्ट्रीप्स सट्रिप पट्टी',
    magnet: 'मैग्नेट मैगनेट मैग्नेट्स मेग्नेट मैगनेट्स चुंबक चुम्बक चुंबकीय चुम्बकीय',
    magnetic: 'मैग्नेटिक मैगनेटिक', fridge: 'फ्रिज फ्रिजर रेफ्रिजरेटर',
    print: 'प्रिंट प्रिंट्स प्रिन्ट', printing: 'प्रिंटिंग',
    booth: 'बूथ बुथ बूथ्स बुथ्स', video: 'वीडियो विडियो वीडिओ विडिओ',
    degree: 'डिग्री डिगरी', selfie: 'सेल्फी सेलफी', ai: 'एआई', ee: 'ईई', stall: 'स्टॉल स्टाल',
    wedding: 'शादी शादियों विवाह वेडिंग ब्याह', reception: 'रिसेप्शन',
    birthday: 'जन्मदिन बर्थडे', corporate: 'कॉर्पोरेट कॉर्पोरेट्स कारपोरेट कॉरपोरेट',
    office: 'ऑफिस दफ्तर', event: 'इवेंट ईवेंट कार्यक्रम', party: 'पार्टी पार्टियों',
    booking: 'बुकिंग बुक', price: 'दाम कीमत कीमतें मूल्य रेट दर प्राइस खर्च खर्चा लागत चार्ज चार्जेस',
    cost: 'किराया किराये किराए कितना कितनी कितने', rental: 'रेंट रेन्ट रेंटल रेन्टल',
    or: 'या बनाम', compare: 'तुलना अंतर फर्क', and: 'और', game: 'खेल गेम'
  })) {
    for (const word of spellings.split(' ')) hindiWords.set(word, term);
  }
  function hindiTerms(value) {
    let text = value.normalize('NFC').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g, '');
    if (!/[\u0900-\u097f]/.test(text)) return text;
    text = text
      .replace(/[०-९]/g, d => String(d.charCodeAt(0) - 0x0966))
      .replace(/\u093c/g, '') // फ़ोटो and फोटो, विज़ाग and विजाग
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
      .replace(/(?:नव[ीि]|नई|navi)\s*(?:(?:मुं|मुम्)बई|mumbai)/g, ' navi mumbai ')
      .replace(/हा[ईइ]\s*टेक\s*सिटी/g, ' hitec city ')
      .replace(/बंजारा\s*हिल्स/g, ' banjara hills ')
      .replace(/जुबली\s*हिल्स/g, ' jubilee hills ')
      .replace(/रिटर्न\s*गिफ्ट(?:्स)?/g, ' return gift ')
      .replace(/बर्थ\s*डे/g, ' birthday ')
      .replace(/(?:फोटो|photo)(?=ब[ूु]थ|स्ट्रिप|मैग्नेट|प्रिंट|booth)/g, ' photo ')
      .replace(/(?:स्ट्रिप|इंस्टेंट|मैग्नेट|वीडियो)(?=फोटो|बूथ)/g, '$& ')
      .replace(/360(?=डिग्री|वीडियो|फोटो|बूथ)/g, '360 ')
      .replace(/ईई(?=[0-9])/g, 'ee');
    return text.trim().split(/\s+/).map(word => hindiWords.get(word) || word).join(' ');
  }

  // Telugu keyboards insert optional joiners. Split service words even in
  // compounds such as ఫొటోబూత్ and keep unmatched words as search terms.
  function normalize(value) {
    return hindiTerms(value)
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
    'के', 'लिए', 'का', 'की', 'को', 'में', 'मे', 'पर', 'पे', 'से', 'पास', 'आसपास', 'नजदीक',
    'मेरे', 'हमारे', 'यहाँ', 'यहां', 'मुझे', 'हमें', 'एक', 'चाहिए', 'क्या', 'है', 'हैं', 'होगा',
    'होगी', 'होंगे', 'लगेगा', 'लगेगी', 'लगेंगे', 'पडेगा', 'पडेगी', 'लगता', 'लगती', 'आएगा',
    'होता', 'होती', 'करना', 'करें', 'मिलेगा', 'मिलता', 'कहां', 'कहाँ', 'बताओ', 'बताएं', 'बताइए',
    'जानकारी', 'विवरण', 'रुपये', 'रुपए', 'वाला', 'वाली', 'वाले',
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
    const hindi = window.EternityHindiNames?.[id] || '';
    const terms = normalize([name, 'ee' + id, booth ? 'photo booth' : '', aliases[id] || ''].join(' '));
    return { id, title: name.toLowerCase(), hindi, description, booth, terms: new Set(terms.split(' ')),
      hindiKeywords: new Set(normalize(hindi).split(' ')) };
  }

  function query(value) {
    const raw = value.trim().toLowerCase();
    const normalized = normalize(raw);
    const useHindi = /[\u0900-\u097f]/.test(raw);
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
        .replace(/\b(?:ki|ka|ke|liye|mein|mai|kitna|kitne|kitni|kya|hai|kiraya|chahiye)\b/g, ' ')
        .replace(/(?:^| )3 (?:घंटे|घंटों)(?= |$)/g, ' ')
        .replace(/\b(?:weddings?|marriage|reception|sangeet|birthdays?|corporate|office|company|events?|party|parties|book|booking|vendor|supplier|provider|services?)\b/g, ' ')
        .replace(/పెళ్లి|పెళ్ళి|వివాహం?|రిసెప్షన్|బర్త్\s*డే|పుట్టిన\s*రోజు|కార్పొరేట్|కార్పోరేట్|ఆఫీసు?|పార్టీ|ఈవెంట్(?:స్|లు)?/g, ' ');
    }
    const terms = phrase.split(/\s+/).filter(isSearchTerm);
    if (compare && terms.every(t => /^(?:360|degree|video|photo|booth|instant|print|printing|magnet|strip|vs|versus|or|compare|comparison|difference|between|and|లేదా|తేడా|పోల్చండి)$/.test(t))) {
      return item => ['001', '142', '211', '274'].includes(item.id);
    }
    const boothOnly = terms.length === 2 && terms.includes('photo') && terms.includes('booth');
    return item => {
      if (boothOnly) return item.booth || Object.prototype.hasOwnProperty.call(aliases, item.id);
      if (normalized === 'ai') return item.terms.has('ai');
      if (!raw || item.title.includes(raw) || item.description.includes(raw) || (useHindi && item.hindi?.toLowerCase().includes(raw))) return true;
      return terms.length > 0 && terms.every(word => item.terms.has(word) ||
        (useHindi && item.hindiKeywords.has(word)));
    };
  }

  window.EternitySearch = { entry, query, hindiTerms };
}());
