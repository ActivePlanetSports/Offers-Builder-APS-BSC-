// templates-filters.js — фильтры каталога сооружений / мест проживания: поиск, бренд, страна, спорт

const FILTER_ROWS = [
  { key: 'brand',   title: 'Бренд',  labels: { aps: 'Active Planet Sports', bsc: 'Best Sport Camps' } },
  { key: 'country', title: 'Страна', labels: {} },
  { key: 'sport',   title: 'Спорт',  labels: {} },
];

const tplFilters = { search: '', brand: '', country: '', sport: '' };
let tplGroups = [];

function capWords(s) {
  return String(s || '').replace(/-/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase());
}

function groupValues(group, key) {
  return new Set(group.offers.map(o => o[key]).filter(Boolean));
}

function groupText(group) {
  const parts = [group.title];
  group.offers.forEach(o => parts.push(o.name, o.id, o.country, o.sport));
  return parts.filter(Boolean).join(' ').toLowerCase();
}

function groupPasses(group) {
  const q = tplFilters.search.trim().toLowerCase();
  if (q && !group.text.includes(q)) return false;
  return FILTER_ROWS.every(row => {
    const wanted = tplFilters[row.key];
    return !wanted || group.values[row.key].has(wanted);
  });
}

function chipCount(key, value) {
  if (!value) return tplGroups.length;
  return tplGroups.filter(g => g.values[key].has(value)).length;
}

function applyTplFilters() {
  let shown = 0;
  tplGroups.forEach(g => {
    const ok = groupPasses(g);
    g.el.classList.toggle('hidden', !ok);
    if (ok) shown++;
  });

  document.querySelectorAll('#filters-sidebar .chip').forEach(chip => {
    chip.querySelector('.chip-count').textContent = chipCount(chip.dataset.filter, chip.dataset.value);
  });

  const total = tplGroups.length;
  document.getElementById('count-total').textContent = shown === total ? '(' + total + ')' : '(' + shown + ' / ' + total + ')';
  document.getElementById('tpl-none').classList.toggle('hidden', shown > 0);
}

function makeTplChip(key, value, label) {
  const chip = document.createElement('button');
  chip.className      = 'chip' + (value === '' ? ' on' : '');
  chip.dataset.filter = key;
  chip.dataset.value  = value;
  chip.innerHTML      = label + ' <span class="chip-count"></span>';
  return chip;
}

function makeTplRow(row) {
  const values = [...new Set(tplGroups.flatMap(g => [...g.values[row.key]]))].sort();
  if (!values.length) return null;

  const wrap = document.createElement('div');
  wrap.className = 'filter-row';
  const label = document.createElement('span');
  label.className   = 'filter-label';
  label.textContent = row.title;
  wrap.appendChild(label);

  const chips = document.createElement('div');
  chips.className = 'chips';
  chips.appendChild(makeTplChip(row.key, '', 'Все'));
  values.forEach(v => chips.appendChild(makeTplChip(row.key, v, row.labels[v] || capWords(v))));

  chips.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    tplFilters[row.key] = chip.dataset.value;
    chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === chip));
    applyTplFilters();
  });
  wrap.appendChild(chips);
  return wrap;
}

// groups: [{ title, offers, el }]
function buildTplFilters(groups) {
  tplGroups = groups;
  tplGroups.forEach(g => {
    g.text   = groupText(g);
    g.values = {};
    FILTER_ROWS.forEach(row => { g.values[row.key] = groupValues(g, row.key); });
  });

  const side = document.getElementById('filters-sidebar');
  side.innerHTML = '';

  const search = document.createElement('input');
  search.className   = 'tpl-search';
  search.type        = 'search';
  search.placeholder = 'Поиск: название, оффер, страна...';
  search.addEventListener('input', () => { tplFilters.search = search.value; applyTplFilters(); });
  side.appendChild(search);

  FILTER_ROWS.forEach(row => {
    const el = makeTplRow(row);
    if (el) side.appendChild(el);
  });

  applyTplFilters();
}
