// catalog.js — каталог офферов

const SPORT_LABELS   = { football: '⚽ Football Soccer', swimming: '🏊 Swimming', athletics: '🏃 Athletics', basketball: '🏀 Basketball' };
const COUNTRY_LABELS = {
  // Europe
  cyprus: 'Cyprus', denmark: 'Denmark', estonia: 'Estonia', finland: 'Finland',
  germany: 'Germany', hungary: 'Hungary', ireland: 'Ireland', italy: 'Italy',
  poland: 'Poland', portugal: 'Portugal', slovakia: 'Slovakia', slovenia: 'Slovenia',
  spain: 'Spain', ukraine: 'Ukraine',
  // Africa
  egypt: 'Egypt', ethiopia: 'Ethiopia', mauritius: 'Mauritius', southafrica: 'South Africa',
};
const COUNTRY_FLAGS  = {
  // Europe
  cyprus: 'cy', denmark: 'dk', estonia: 'ee', finland: 'fi', germany: 'de',
  hungary: 'hu', ireland: 'ie', italy: 'it', poland: 'pl', portugal: 'pt',
  slovakia: 'sk', slovenia: 'si', spain: 'es', ukraine: 'ua',
  // Africa
  egypt: 'eg', ethiopia: 'et', mauritius: 'mu', southafrica: 'za',
};
const BRAND_LABELS   = { aps: 'ActivePlanet Sports', bsc: 'BestSportCamps' };
const BRAND_PREVIEW  = { aps: 'activeplanetsports', bsc: 'bestcampsports' };

function flagImg(country) {
  const code = COUNTRY_FLAGS[country];
  if (!code) return '';
  return `<img class="flag" src="img/svg-icons/flags/flag-${code}.svg" alt="${country}">`;
}

let offers  = [];
const filters = { brand: '', sport: '', season: '', country: '', city: '', base: '', manager: '', lang: '' };

// ── Извлечь город из JSON data оффера ──
function offerCity(o) {
  try {
    const d = JSON.parse(o.data || '{}');
    // Новый формат: data = { "1": { city: "..." }, ... }
    if (d['1']) return (d['1']['city'] || '');
    // Старый формат: data = { ..., data: "{\"1\":{...}}" }
    if (d.data) return (JSON.parse(d.data)['1'] || {})['city'] || '';
    return '';
  } catch (e) { return ''; }
}

// ── Загрузка офферов ──

async function loadOffers() {
  try {
    offers = await apiList();
  } catch (e) {
    offers = [];
  }
  buildCountryFilter();
  updateCounts();
  render();
}

// ── Фильтрация ──

function matchesFilters(o) {
  return (!filters.brand   || o.brand   === filters.brand)
      && (!filters.sport   || o.sport   === filters.sport)
      && (!filters.season  || (function(s){ return Array.isArray(s) ? s : JSON.parse(s||'[]'); })(o.seasons).includes(filters.season))
      && (!filters.country || o.country === filters.country)
      && (!filters.city    || offerCity(o) === filters.city)
      && (!filters.base    || offerBase(o) === filters.base)
      && (!filters.manager || o.manager === filters.manager)
      && (!filters.lang    || o.lang    === filters.lang);
}

// ── Извлечь название базы из оффера ──
function offerBase(o) {
  if (o.base) return o.base;
  try {
    const d = JSON.parse(o.data || '{}');
    return d.base || '';
  } catch (e) { return ''; }
}

// ── Динамические фильтры Country / City ──

function buildCountryFilter() {
  const countries = [...new Set(offers.map(o => o.country).filter(Boolean))].sort();
  const wrap = document.getElementById('chips-country');
  wrap.innerHTML = '';

  const allBtn = makeChip('country', '', 'All');
  allBtn.classList.add('on');
  wrap.appendChild(allBtn);

  countries.forEach(c => {
    const label = (COUNTRY_LABELS[c] || cap(c));
    const flag  = flagImg(c);
    wrap.appendChild(makeChip('country', c, flag + label));
  });
}

function buildCityFilter() {
  const cityRow = document.getElementById('filter-row-city');
  const wrap    = document.getElementById('chips-city');

  const filtered = filters.country ? offers.filter(o => o.country === filters.country) : offers;
  const cities   = [...new Set(filtered.map(offerCity).filter(Boolean))].sort();

  if (!filters.country || cities.length === 0) {
    filters.city = '';
    cityRow.style.display = 'none';
    buildBaseFilter();
    return;
  }

  wrap.innerHTML = '';
  const allBtn = makeChip('city', '', 'All');
  allBtn.classList.add('on');
  wrap.appendChild(allBtn);
  cities.forEach(city => wrap.appendChild(makeChip('city', city, city)));
  cityRow.style.display = '';

  buildBaseFilter();
}

function buildBaseFilter() {
  const baseRow = document.getElementById('filter-row-base');
  const wrap    = document.getElementById('chips-base');

  if (!filters.country || !filters.city) {
    filters.base = '';
    baseRow.style.display = 'none';
    return;
  }

  const filtered = offers.filter(o => o.country === filters.country && offerCity(o) === filters.city);
  const bases    = [...new Set(filtered.map(offerBase).filter(Boolean))].sort();

  if (bases.length === 0) {
    filters.base = '';
    baseRow.style.display = 'none';
    return;
  }

  wrap.innerHTML = '';
  const allBtn = makeChip('base', '', 'All');
  allBtn.classList.add('on');
  wrap.appendChild(allBtn);
  bases.forEach(b => wrap.appendChild(makeChip('base', b, b)));
  baseRow.style.display = '';
}

function makeChip(filterKey, value, html) {
  const btn = document.createElement('button');
  btn.className        = 'chip';
  btn.dataset.filter   = filterKey;
  btn.dataset.value    = value;
  btn.innerHTML        = html;
  btn.addEventListener('click', () => {
    filters[filterKey] = (filters[filterKey] === value && value !== '') ? '' : value;
    if (filterKey === 'country') { filters.city = ''; filters.base = ''; buildCityFilter(); }
    if (filterKey === 'city')    { filters.base = ''; buildBaseFilter(); }
    // подсветить активный чип
    document.querySelectorAll(`[data-filter="${filterKey}"]`).forEach(c => {
      c.classList.toggle('on', c.dataset.value === filters[filterKey]
        || (filters[filterKey] === '' && c.dataset.value === ''));
    });
    render();
  });
  return btn;
}

// ── Рендер карточек ──

function render() {
  const visible   = offers.filter(matchesFilters);
  const container = document.getElementById('cards');
  const counter   = document.getElementById('count-total');

  counter.textContent = offers.length ? `(${visible.length} / ${offers.length})` : '';
  container.innerHTML = '';

  if (visible.length === 0) {
    container.innerHTML =
      '<div class="empty">' +
      '<img src="img/svg-icons/folder.svg" alt="" class="empty-icon">' +
      '<div class="empty-title">No offers</div>' +
      '<div class="empty-desc">No matches for the selected filters.</div>' +
      '</div>';
    return;
  }

  const PW    = 595;
  const PH    = 842;
  const TW    = 224;
  const TH    = Math.round(TW * PH / PW); // 283px — А4
  const SCALE = TW / PW;                  // ≈ 0.336

  visible.forEach(o => {
    const sportLabel   = SPORT_LABELS[o.sport]     || cap(o.sport);
    const countryLabel = COUNTRY_LABELS[o.country] || cap(o.country);
    const brandLabel   = BRAND_LABELS[o.brand]     || cap(o.brand);
    const brandPreview = BRAND_PREVIEW[o.brand]    || 'activeplanetsports';
    const brandClass   = 'offer-card card--' + (o.brand || 'aps');

    const editUrl = 'editor/editor.html'
      + '?offer='   + enc(o.id)
      + '&manager=' + enc(o.manager || '')
      + '&country=' + enc(o.country || '')
      + '&lang='    + enc(o.lang    || '')
      + '&created=' + enc(o.created || '');

    const pdfUrl = 'pdf.html'
      + '?offer='   + enc(o.id)
      + '&brand='   + enc(brandPreview)
      + '&sport='   + enc(o.sport   || 'football')
      + '&manager=' + enc(o.manager || 'oleg')
      + '&prices=standard';

    const coverSrc = brandPreview + '/01-' + (o.sport || 'football') + '.html';

    const card = document.createElement('div');
    card.className = brandClass;
    card.innerHTML =
      '<div class="card-thumb">' +
        '<div class="card-thumb-scale">' +
          '<iframe src="' + coverSrc + '" scrolling="no" tabindex="-1"></iframe>' +
        '</div>' +
      '</div>' +
      '<div class="card-accent"></div>' +
      '<div class="card-body">' +
        '<div class="card-brand">' + brandLabel + '</div>' +
        '<div class="card-name">' + o.name + '</div>' +
        '<div class="card-pills">' +
          '<span class="pill">' + sportLabel + '</span>' +
          '<span class="pill">' + flagImg(o.country) + countryLabel + '</span>' +
          (offerCity(o) ? '<span class="pill">' + offerCity(o) + '</span>' : '') +
          '<span class="pill">' + cap(o.manager) + '</span>' +
          (o.lang ? '<span class="pill">' + o.lang + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<button class="card-btn-edit">✏ Edit</button>' +
      '<a class="card-btn-pdf" href="' + pdfUrl + '">↓ PDF</a>';

    // Масштаб iframe под А4-пропорцию
    const thumb  = card.querySelector('.card-thumb');
    const tscale = card.querySelector('.card-thumb-scale');
    const iframe = card.querySelector('iframe');
    thumb.style.width    = TW + 'px';
    thumb.style.height   = TH + 'px';
    tscale.style.transform = 'scale(' + SCALE + ')';
    iframe.style.width   = PW + 'px';
    iframe.style.height  = PH + 'px';

    // Переход в редактор
    card.querySelector('.card-btn-edit').addEventListener('click', () => {
      window.location.href = editUrl;
    });

    // Сброс body-паддингов внутри iframe
    iframe.addEventListener('load', () => {
      try {
        const doc = iframe.contentDocument;
        if (!doc) return;
        const s = doc.createElement('style');
        s.textContent = 'body{padding:0!important;margin:0!important;display:block!important;min-height:unset!important;}';
        doc.head.appendChild(s);
      } catch (e) {}
    });

    container.appendChild(card);
  });
}

// ── Фильтры — клики по чипам ──

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const f   = chip.dataset.filter;
    const val = chip.dataset.value;
    filters[f] = (filters[f] === val && val !== '') ? '' : val;

    document.querySelectorAll(`[data-filter="${f}"]`).forEach(c => {
      c.classList.toggle('on', c.dataset.value === filters[f] || (filters[f] === '' && c.dataset.value === ''));
    });

    render();
  });
});

// ── Создание нового оффера ──

async function createOffer() {
  const btn     = document.getElementById('btn-create');
  const sport   = document.getElementById('m-sport').value;
  const country = document.getElementById('m-country').value;
  const manager = document.getElementById('m-manager').value;
  const lang    = document.getElementById('m-lang').value;
  const brand   = document.getElementById('m-brand').value;
  const version = document.getElementById('m-version').value;
  const name    = document.getElementById('m-name').value.trim() || autoNameValue();

  const now = new Date().toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  btn.disabled   = true;
  btn.textContent = 'Сохранение...';

  try {
    const result = await apiSave({ id: name, name, sport, country, manager, lang, brand, version, created: now, modified: now });
    if (!result.ok) throw new Error('Save failed');
  } catch (e) {
    alert('Ошибка: ' + e.message);
    btn.disabled    = false;
    btn.textContent = 'Создать →';
    return;
  }

  await loadOffers();
  autoName();
  btn.disabled    = false;
  btn.textContent = 'Создать →';

  window.location.href = 'editor/editor.html'
    + '?offer='   + enc(name)
    + '&manager=' + enc(manager)
    + '&country=' + enc(country)
    + '&lang='    + enc(lang)
    + '&created=' + enc(now);
}

if (document.getElementById('btn-create')) {
  document.getElementById('btn-create').addEventListener('click', createOffer);
}

// ── Автогенерация названия ──

function autoNameValue() {
  const brand   = (document.getElementById('m-brand')   || {}).value || 'aps';
  const sport   = (document.getElementById('m-sport')   || {}).value || 'football';
  const country = (document.getElementById('m-country') || {}).value || '';
  const lang    = (document.getElementById('m-lang')    || {}).value || 'EN';
  const sLabel  = { football: 'Football-Soccer', swimming: 'Swimming', athletics: 'Athletics', basketball: 'Basketball' }[sport] || cap(sport);
  const cLabel  = { slovenia: 'Slovenia' }[country] || cap(country);
  return (brand + '-offer-' + sLabel + '-' + cLabel + '-' + new Date().getFullYear() + '-' + lang).toLowerCase();
}

function autoName() {
  const field = document.getElementById('m-name');
  if (field && !field._edited) field.value = autoNameValue();
}

if (document.getElementById('m-name')) {
  document.getElementById('m-name').addEventListener('input', function () {
    this._edited = this.value.trim() !== '';
  });
}

['m-sport', 'm-country', 'm-lang', 'm-brand'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('change', () => { autoName(); handleAdd(id); updateFlagPreview(); });
});

function updateFlagPreview() {
  const country = document.getElementById('m-country').value;
  const code    = COUNTRY_FLAGS[country];
  const img     = document.getElementById('flag-preview');
  if (!img) return;
  if (code) {
    img.src   = `img/svg-icons/flags/flag-${code}.svg`;
    img.style.display = '';
  } else {
    img.style.display = 'none';
  }
}

// ── Поле "+ Добавить..." ──

function handleAdd(selectId) {
  const sel   = document.getElementById(selectId);
  const type  = selectId.replace('m-', '');
  const input = document.getElementById('m-' + type + '-new');
  if (!input) return;

  if (sel.value === '__add__') {
    input.classList.add('visible');
    input.focus();
    input.onchange = () => {
      const val = input.value.trim();
      if (!val) return;
      const opt = document.createElement('option');
      opt.value       = val.toLowerCase().replace(/\s+/g, '-');
      opt.textContent = val;
      sel.insertBefore(opt, sel.querySelector('option[value="__add__"]'));
      sel.value = opt.value;
      input.classList.remove('visible');
      input.value = '';
      autoName();
    };
  } else {
    input.classList.remove('visible');
  }
}

// ── Утилиты ──

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function enc(s) { return encodeURIComponent(s); }

// ── Счётчики фильтров ──

function updateCounts() {
  function cnt(field, val) {
    return offers.filter(o => !val || o[field] === val).length;
  }
  function set(id, n) {
    const el = document.getElementById(id);
    if (el) el.textContent = n ? `(${n})` : '';
  }

  set('n-brand-all',       offers.length);
  set('n-brand-aps',       cnt('brand', 'aps'));
  set('n-brand-bsc',       cnt('brand', 'bsc'));

  set('n-sport-all',       offers.length);
  set('n-sport-football',  cnt('sport', 'football'));
  set('n-sport-swimming',  cnt('sport', 'swimming'));
  set('n-sport-athletics', cnt('sport', 'athletics'));
  set('n-sport-basketball',cnt('sport', 'basketball'));

  set('n-manager-all',      offers.length);
  set('n-manager-oleg',     cnt('manager', 'oleg'));
  set('n-manager-diana',    cnt('manager', 'diana'));
  set('n-manager-violetta', cnt('manager', 'violetta'));

  set('n-lang-all',  offers.length);
  set('n-lang-en',   cnt('lang', 'EN'));
  set('n-lang-de',   cnt('lang', 'DE'));
}

// ── Запуск ──

loadOffers();
