// data-check-filters.js — левая панель фильтров таблицы офферов: поиск, значения полей, заполнено / не заполнено

const SELECT_FILTERS = [
  { key: 'manager', label: 'Менеджер' },
  { key: 'brand',   label: 'Бренд' },
  { key: 'sport',   label: 'Спорт' },
  { key: 'lang',    label: 'Язык' },
  { key: 'country', label: 'Страна' },
];

function isFilled(v) { return String(v == null ? '' : v).trim() !== ''; }

// Фильтры по заполненности колонок: has(o) — заполнено ли
const FILL_FILTERS = [
  { id: 'camp',     label: 'Ссылка на кемп',          has: o => isFilled(o.campLink) },
  { id: 'legacy',   label: 'Ссылка на старый оффер',  has: o => isFilled(o.legacyLink) },
  { id: 'base',     label: 'Base name',               has: o => isFilled(o.base) },
  { id: 'resort',   label: 'Resort',                  has: o => isFilled(o.resortName) },
  { id: 'hotel',    label: 'Hotel',                   has: o => isFilled(o.hotelName) },
  { id: 'facility', label: 'Sports Facility',         has: o => isFilled(o.facilityName) },
  { id: 'tplAccom', label: 'Шаблон проживания',       has: o => o._tpl.accom.filled.length > 0 },
  { id: 'tplFac',   label: 'Шаблон спортсооружения',  has: o => o._tpl.facility.filled.length > 0 },
  { id: 'changed',  label: 'Данные изменены',         has: o => o._origin.changed.length > 0 },
];

const filterState = { search: '', select: {}, fill: {} };

// skip — не учитывать один фильтр ('select:key' или 'fill:id'), нужно для цифр в списках
function offerMatches(o, skip) {
  const q = filterState.search.trim().toLowerCase();
  if (q && !((o.id || '') + ' ' + (o.name || '')).toLowerCase().includes(q)) return false;
  for (const f of SELECT_FILTERS) {
    const want = filterState.select[f.key];
    if (skip !== 'select:' + f.key && want && String(o[f.key] || '') !== want) return false;
  }
  for (const f of FILL_FILTERS) {
    const want = filterState.fill[f.id];
    if (skip !== 'fill:' + f.id && want && f.has(o) !== (want === 'yes')) return false;
  }
  return true;
}

function makeField(label, control) {
  const box = document.createElement('label');
  box.className = 'f-field';
  const cap = document.createElement('span');
  cap.className = 'f-label';
  cap.textContent = label;
  box.appendChild(cap);
  box.appendChild(control);
  return box;
}

function makeSelect(options, onChange) {
  const sel = document.createElement('select');
  options.forEach(([value, text]) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = text;
    opt.dataset.text = text;
    sel.appendChild(opt);
  });
  sel.addEventListener('change', () => onChange(sel.value));
  return sel;
}

function uniqueValues(list, key) {
  return Array.from(new Set(list.map(o => String(o[key] || '')).filter(Boolean))).sort();
}

function sectionTitle(text) {
  const h = document.createElement('div');
  h.className = 'f-title';
  h.textContent = text;
  return h;
}

function buildFilterPanel(list, onChange) {
  const box = document.getElementById('filters');
  box.innerHTML = '';

  const search = document.createElement('input');
  search.type = 'search';
  search.className = 'f-search';
  search.placeholder = 'Поиск по id и названию';
  search.addEventListener('input', () => { filterState.search = search.value; onChange(); });
  box.appendChild(sectionTitle('Фильтры'));
  box.appendChild(search);

  SELECT_FILTERS.forEach(f => {
    const opts = [['', 'Все']].concat(uniqueValues(list, f.key).map(v => [v, v]));
    const sel = makeSelect(opts, v => { filterState.select[f.key] = v; onChange(); });
    sel.dataset.kind = 'select';
    sel.dataset.key = f.key;
    box.appendChild(makeField(f.label, sel));
  });

  box.appendChild(sectionTitle('Заполнено'));
  FILL_FILTERS.forEach(f => {
    const sel = makeSelect([['', 'Любой'], ['yes', 'Заполнено'], ['no', 'Не заполнено']],
      v => { filterState.fill[f.id] = v; onChange(); });
    sel.dataset.kind = 'fill';
    sel.dataset.key = f.id;
    box.appendChild(makeField(f.label, sel));
  });

  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'f-reset';
  reset.textContent = 'Сбросить фильтры';
  reset.addEventListener('click', () => {
    filterState.search = '';
    filterState.select = {};
    filterState.fill = {};
    document.getElementById('only-camp').checked = false;
    document.getElementById('only-legacy').checked = false;
    document.getElementById('only-other').checked = false;
    buildFilterPanel(list, onChange);
    onChange();
  });
  box.appendChild(reset);

  const found = document.createElement('div');
  found.className = 'f-found';
  found.id = 'found-count';
  box.appendChild(found);
}

function setFoundCount(n) {
  const el = document.getElementById('found-count');
  if (el) el.textContent = 'Показано: ' + n;
}
