// Run from the repository root with node scripts/test-catalogue-search.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const context = {window: {}};
vm.runInNewContext(read('catalogue-search.js'), context);
const {entry, query} = context.window.EternitySearch;
const data = read('explore.html').match(/const services\s*=\s*(\[.*?\]);/s);
assert.ok(data, 'Missing Explore catalogue');
const services = JSON.parse(data[1]).map(({name, url, booth}) => ({
  id: url.match(/-ee-(\d+)\.html/)[1], search: entry(name, url, booth)
}));
function find(text) {
  const match = query(text);
  return services.filter(s => match(s.search)).map(s => s.id);
}
const cities = [
  ['Hyderabad','హైదరాబాద్‌లో'], ['Bengaluru','బెంగళూరులో'], ['Chennai','చెన్నైలో'],
  ['Goa','గోవాలో'], ['Pune','పుణెలో'], ['Mumbai','ముంబైలో'], ['Thane','థానేలో'],
  ['Navi Mumbai','నవీ ముంబైలో'], ['Vijayawada','విజయవాడలో'],
  ['Visakhapatnam','విశాఖపట్నంలో'], ['Kerala','కేరళలో']
];
const booths = [
  ['142','Instant Photo Booth','ఇన్‌స్టంట్ ఫోటో బూత్'],
  ['211','Magnet Photo Booth','మ్యాగ్నెట్ ఫోటోబూత్'],
  ['274','Strip Photo Booth','స్ట్రిప్ ఫొటో బూత్'],
  ['001','360 Video Booth','360 వీడియో బూత్']
];
for (const [id, name, local] of booths) {
  for (const [city, place] of cities) {
    for (const phrase of [name+' rental '+city, place+' '+local+' ధర ఎంత?']) {
      assert.deepEqual(find(phrase), [id], phrase);
    }
  }
}
for (const [text, id] of [
  ['హైదరాబాద్‌లో ఇన్‌స్టంట్ ఫోటో బూత్', '142'],
  ['హైదరాబాదులో ఇన్స్టంట్ ఫొటోబూత్ ధరెంత?', '142'],
  ['How much does an instant photo booth cost in Hyderabad?', '142'],
  ['360 వీడియో బూత్ ధర', '001'], ['౩౬౦° వీడియో బూత్ అద్దె ఎంత?', '001'],
  ['మాగ్నెట్ ఫోటో బూత్ అద్దెకు కావాలి', '211'],
  ['వైజాగ్ లో స్ట్రిప్ ఫోటోబూత్ ధర ఎంత పడుతుంది?', '274'],
  ['EE-142','142'], ['AI photo booth','005'], ['popcorn','218']
]) assert.deepEqual(find(text), [id], text);
assert.deepEqual(find('ఫోటోబూత్‌లు'), services.filter(s => s.search.booth).map(s => s.id));
assert.equal(find('').length, services.length);
for (const term of ['ధర ఎంత?', 'హైదరాబాద్‌లో', 'మ్యాగ్నెట్ ఫోటో బూత్ unknownthing']) {
  assert.deepEqual(find(term), [], term);
}
console.log('Catalogue search passed for', cities.length * booths.length, 'booth and location pairs in both languages.');
