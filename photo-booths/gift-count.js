// Quantities stay on this page until the visitor opens the draft.
(() => {
  const groups = document.getElementById('groups');
  const copies = document.getElementById('copies');
  const output = document.getElementById('gift-total');
  const link = document.querySelector('#gift-enquiry a');
  if (!groups || !copies || !link || !output) return;
  const original = new URL(link.href);
  const message = original.searchParams.get('text');
  function compute() {
    const n = groups.valueAsNumber, m = copies.valueAsNumber;
    const valid = groups.validity.valid && copies.validity.valid && Number.isInteger(n) && Number.isInteger(m);
    link.parentElement.hidden = !valid;
    if (!valid) {
      link.href = original.href;
      output.textContent = 'Enter 1 to 9,999 groups and 1 to 999 copies, in whole numbers.';
      return;
    }
    const label = n.toLocaleString('en-IN') + (n === 1 ? ' group' : ' groups') + ' × ' +
      m + (m === 1 ? ' copy' : ' copies') + ' = ' + (n*m).toLocaleString('en-IN') +
      (n*m === 1 ? ' gift' : ' gifts');
    output.textContent = label;
    const draft = new URL(original);
    draft.searchParams.set('text', message + '\nRequested quantity — ' + label);
    link.href = draft.href;
  }
  [groups, copies].forEach(el => el.addEventListener('input', compute));
  window.addEventListener('pageshow', compute);
  compute();
})();
