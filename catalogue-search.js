// A service search filters the catalogue. City names do not imply availability.
(function () {
  'use strict';
  const aliases = {
    '001': '360 degree video videos clips rotating camera',
    '005': 'ai artificial intelligence themed portraits',
    '142': 'instant print prints printing on site',
    '211': 'magnet magnetic fridge refrigerator',
    '274': 'strip photostrip prints printing'
  };

  function normalize(value) {
    return value.toLowerCase()
      .replace(/ఫోటో\s*బూత్/g, ' photo booth ')
      .replace(/మాగ్నెట్స్|మాగ్నెట్/g, ' magnet ')
      .replace(/ఇన్‌?స్టంట్/g, ' instant ')
      .replace(/స్ట్రిప్/g, ' strip ')
      .replace(/వీడియో/g, ' video ')
      .replace(/బూత్/g, ' booth ')
      .replace(/ఫోటో/g, ' photo ')
      .replace(/ఏఐ/g, ' ai ')
      .replace(/హైదరాబాద్/g, ' hyderabad ')
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
      .replace(/\bphoto\s*booths?\b/g, 'photo booth')
      .replace(/\b(photo)strips?\b/g, 'photo strip')
      .replace(/\b(magnet|strip|booth|degree|portrait|video|photo)s\b/g, '$1')
      .replace(/\bee\s*(\d{3})\b/g, 'ee$1')
      .trim();
  }

  // Keep the original substring search. Match common booking phrases and service
  // codes as well, without using partial matches for short terms such as "AI".
  function entry(name, url, booth, description = '') {
    const id = (url.match(/-ee-(\d+)\.html/) || [])[1] || '';
    const terms = normalize([name, 'ee' + id, booth ? 'photo booth' : '', aliases[id] || ''].join(' '));
    return { title: name.toLowerCase(), description, booth, terms: new Set(terms.split(' ')) };
  }

  function query(value) {
    const raw = value.trim().toLowerCase();
    const normalized = normalize(raw);
    const terms = normalized
      .replace(/\b(eternity events|near me|in|for|at|a|on|the|rent|rentals?|hire|price|cost|india|hyderabad|secunderabad|bangalore|bengaluru|mumbai|navi mumbai|thane|chennai|pune|goa|kerala|kochi|vijayawada|vizag|visakhapatnam)\b/g, ' ')
      .trim().split(/\s+/).filter(Boolean);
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
