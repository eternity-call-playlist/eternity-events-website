// A direct link opens the Hindi summary. The disclosure also works without JS.
(() => {
  const box = document.querySelector('details.ee-hi');
  if (!box) return;
  function reveal() {
    if (location.hash !== '#hindi') return;
    box.open = true;
    const area = document.getElementById('area');
    if (area && !area.value && box.dataset.city === 'hyderabad') {
      area.value = 'Hyderabad';
      area.dispatchEvent(new Event('change', {bubbles:true}));
    }
  }
  window.addEventListener('hashchange', reveal);
  reveal();
})();
