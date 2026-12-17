// The full Hindi list and service links are server-rendered. Filtering is local.
(() => {
  'use strict';
  const search = document.getElementById('search');
  const select = document.getElementById('category');
  const count = document.getElementById('count');
  const reset = document.getElementById('clear');
  const empty = document.getElementById('empty');
  const controls = document.querySelector('.hi-controls');
  const data = Array.from(document.querySelectorAll('#list li'), el => {
    const id = el.dataset.key;
    const link = el.querySelector('.hi-service');
    const title = el.querySelector('[lang="en"]').textContent;
    const group = el.querySelector('.hi-group').textContent;
    const name = el.querySelector('strong').textContent.replace(/ ↗$/, '');
    const item = window.EternitySearch?.entry(title, link.href, el.dataset.booth === '1');
    const button = document.createElement('a');
    button.className = 'hi-request';
    button.setAttribute('aria-label', name + ' की कीमत WhatsApp पर पूछें');
    button.textContent = 'कीमत पूछें ↗';
    button.target = '_blank';
    button.rel = 'noopener noreferrer';
    const msg = 'नमस्ते Eternity Events, मुझे ' + name + ' (EE-' + id + ') की जानकारी चाहिए। कृपया उपलब्धता और कुल कीमत बताएं।\nशहर और जगह — \nतारीख और समय — \nमेहमानों की संख्या — ';
    button.href = 'https://wa.me/919666744397?text=' + encodeURIComponent(msg);
    el.append(button);
    return {el, item, group, terms: [title, name, 'EE-' + id].join(' ').toLowerCase()};
  });
  function render() {
    const text = search.value.trim().toLowerCase();
    const matches = window.EternitySearch?.query(text);
    let shown = 0;
    for (const {el, item, group, terms} of data) {
      const found = !text || (item && matches && matches(item)) || terms.includes(text) || group === text;
      el.hidden = !found || (!!select.value && el.dataset.category !== select.value);
      if (!el.hidden) shown++;
    }
    reset.hidden = !text && !select.value;
    count.textContent = reset.hidden ? 'सभी ' + data.length + ' सेवाएँ' :
      shown ? (shown === 1 ? '1 सेवा मिली' : shown + ' सेवाएँ मिलीं') : 'सेवा या शहर चुनें';
    empty.hidden = shown > 0;
    document.getElementById('locations').hidden = !!text || !!select.value;
    queueMicrotask(() => {
      const shortcuts = document.getElementById('ee-destinations');
      if (!shown && !shortcuts.hidden && shortcuts.childElementCount) {
        count.textContent = 'ऊपर दिए गए विकल्पों में से चुनें।';
        empty.hidden = true;
      }
    });
  }
  search.addEventListener('input', render);
  search.addEventListener('change', render);
  select.addEventListener('change', render);
  function clearFilters() {
    search.value = '';
    select.value = '';
    search.dispatchEvent(new Event('input', {bubbles:true}));
  }
  document.querySelector('a[href="#locations"]').addEventListener('click', clearFilters);
  reset.addEventListener('click', () => {
    clearFilters();
    search.focus();
  });
  window.addEventListener('pageshow', render);
  controls.hidden = false;
  render();
})();
