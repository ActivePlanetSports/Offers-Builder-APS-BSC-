// catalog2.js — каталог офферов v2 (с сортировкой и расширенными карточками)

const SPORT_LABELS   = { football: '⚽ Football Soccer', swimming: '🏊 Swimming', athletics: '🏃 Athletics', basketball: '🏀 Basketball', tennis: '🎾 Tennis' };
const COUNTRY_LABELS = {
  // Europe
  cyprus: 'Cyprus', denmark: 'Denmark', estonia: 'Estonia', finland: 'Finland',
  germany: 'Germany', hungary: 'Hungary', ireland: 'Ireland', italy: 'Italy',
  poland: 'Poland', portugal: 'Portugal', slovakia: 'Slovakia', slovenia: 'Slovenia',
  spain: 'Spain', ukraine: 'Ukraine', albania: 'Albania',
  austria: 'Austria', belgium: 'Belgium', croatia: 'Croatia', france: 'France',
  greece: 'Greece', malta: 'Malta', montenegro: 'Montenegro', netherlands: 'Netherlands',
  romania: 'Romania', sanmarino: 'San Marino', serbia: 'Serbia', switzerland: 'Switzerland',
  czechrepublic: 'Czech Republic', bulgaria: 'Bulgaria',
  majorca: 'Majorca', tenerife: 'Tenerife',
  // Africa
  egypt: 'Egypt', ethiopia: 'Ethiopia', mauritius: 'Mauritius', southafrica: 'South Africa',
  morocco: 'Morocco', tunisia: 'Tunisia',
  // Asia
  turkey: 'Turkey', singapore: 'Singapore', thailand: 'Thailand',
  // Middle East
  qatar: 'Qatar', uae: 'UAE', armenia: 'Armenia', azerbaijan: 'Azerbaijan',
  // Americas
  usa: 'USA',
};
const COUNTRY_FLAGS  = {
  // Europe
  cyprus: 'cy', denmark: 'dk', estonia: 'ee', finland: 'fi', germany: 'de',
  hungary: 'hu', ireland: 'ie', italy: 'it', poland: 'pl', portugal: 'pt',
  slovakia: 'sk', slovenia: 'si', spain: 'es', ukraine: 'ua', albania: 'al',
  austria: 'at', belgium: 'be', croatia: 'hr', france: 'fr',
  greece: 'gr', malta: 'mt', montenegro: 'me', netherlands: 'nl',
  romania: 'ro', sanmarino: 'sm', serbia: 'rs', switzerland: 'ch',
  czechrepublic: 'cz', bulgaria: 'bg',
  majorca: 'majorca', tenerife: 'tenerife',
  // Africa
  egypt: 'eg', ethiopia: 'et', mauritius: 'mu', southafrica: 'za', morocco: 'ma', tunisia: 'tn',
  // Asia
  turkey: 'tr', singapore: 'sg', thailand: 'th',
  // Middle East
  qatar: 'qa', uae: 'ae', armenia: 'am', azerbaijan: 'az',
  // Americas
  usa: 'us',
};
const BRAND_LABELS   = { aps: 'Active Planet Sports', bsc: 'Best Sport Camps' };
const BRAND_PREVIEW  = { aps: 'activeplanetsports', bsc: 'bestcampsports' };

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function enc(s) { return encodeURIComponent(s || ''); }

function updateCounts() {
  const countEl = (id) => document.getElementById(id);
  // "All" и категорийные счётчики считаются без тестовых офферов, если фильтр включён
  const base  = catalogBase();
  const count = (fn) => base.filter(fn).length;

  const set = (el, n) => { if (el) el.textContent = n ? '(' + n + ')' : ''; };

  set(countEl('n-brand-all'),  base.length);
  set(countEl('n-brand-aps'),  count(o => o.brand === 'aps'));
  set(countEl('n-brand-bsc'),  count(o => o.brand === 'bsc'));

  set(countEl('n-sport-all'),       base.length);
  set(countEl('n-sport-football'),  count(o => o.sport === 'football'));
  set(countEl('n-sport-swimming'),  count(o => o.sport === 'swimming'));
  set(countEl('n-sport-athletics'), count(o => o.sport === 'athletics'));
  set(countEl('n-sport-basketball'),count(o => o.sport === 'basketball'));
  set(countEl('n-sport-tennis'),    count(o => o.sport === 'tennis'));

  set(countEl('n-manager-all'),      base.length);
  set(countEl('n-manager-oleg'),     count(o => o.manager === 'oleg'));
  set(countEl('n-manager-diana'),    count(o => o.manager === 'diana'));
  set(countEl('n-manager-violetta'), count(o => o.manager === 'violetta'));
  set(countEl('n-manager-ruslana'),  count(o => o.manager === 'ruslana'));

  set(countEl('n-lang-all'), base.length);
  set(countEl('n-lang-en'),  count(o => o.lang === 'EN'));
  set(countEl('n-lang-de'),  count(o => o.lang === 'DE'));

  set(countEl('n-season-all'),    base.length);
  set(countEl('n-season-spring'), count(o => offerSeasons(o).includes('spring')));
  set(countEl('n-season-summer'), count(o => offerSeasons(o).includes('summer')));
  set(countEl('n-season-autumn'), count(o => offerSeasons(o).includes('autumn')));
  set(countEl('n-season-winter'), count(o => offerSeasons(o).includes('winter')));

  // Счётчик тестовых считается от полного списка, независимо от фильтра
  set(countEl('n-test-total'), offers.filter(o => !!o.isTest).length);
  set(countEl('n-test-only'), offers.filter(o => !!o.isTest).length);
}

function flagImg(country) {
  const code = COUNTRY_FLAGS[country];
  if (!code) return '';
  return `<img class="flag" src="img/svg-icons/flags/flag-${code}.svg" alt="${country}">`;
}

let offers  = [];
let sortMode = 'modified-desc';
const filters = { brand: '', sport: '', season: '', country: '', city: '', base: '', manager: '', lang: '', excludeTest: true, onlyTest: false };

// ── Парсинг даты формата ru-RU 'dd.mm.yyyy, hh:mm' в timestamp (для сортировки) ──

function parseRuDate(str) {
  if (!str) return 0;
  const m = String(str).match(/(\d{2})\.(\d{2})\.(\d{4}),?\s*(\d{2}):(\d{2})/);
  if (!m) return 0;
  const [, d, mo, y, h, mi] = m;
  return new Date(+y, +mo - 1, +d, +h, +mi).getTime();
}

function sortOffers(list) {
  const sorted = list.slice();
  sorted.sort((a, b) => {
    const av = parseRuDate(sortMode.startsWith('modified') ? a.modified : a.created);
    const bv = parseRuDate(sortMode.startsWith('modified') ? b.modified : b.created);
    return sortMode.endsWith('asc') ? av - bv : bv - av;
  });
  return sorted;
}

function campLinkRow(url) {
  return '<div class="card-meta-row"><a class="card-camp-link" href="' + url + '" target="_blank" rel="noopener">🔗 Camp page</a></div>';
}

function legacyLinkRow(url) {
  return '<div class="card-meta-row"><a class="card-legacy-link" href="' + url + '" target="_blank" rel="noopener">📄 Old format</a></div>';
}


// ── Извлечь JSON data оффера ──
function parsedOfferData(o) {
  const d = safeParseJSON(o.data);
  if (d['1']) return d;
  if (d.data) return safeParseJSON(d.data);
  return {};
}

function offerCity(o) {
  try {
    return (parsedOfferData(o)['1'] || {})['city'] || '';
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
  if (typeof updateBackupButton === 'function') updateBackupButton(offers);
}

// ── Фильтрация ──

function offerSeasons(o) {
  try { return Array.isArray(o.seasons) ? o.seasons : JSON.parse(o.seasons || '[]'); } catch (e) { return []; }
}

// Офферы для счётчиков: без тестовых, только тестовые или все (по кнопкам Exclude test / Only test)
function catalogBase() {
  if (filters.excludeTest) return offers.filter(o => !o.isTest);
  if (filters.onlyTest)    return offers.filter(o => o.isTest);
  return offers;
}

function matchesFilters(o) {
  return (!filters.brand   || o.brand   === filters.brand)
      && (!filters.sport   || o.sport   === filters.sport)
      && (!filters.season  || offerSeasons(o).includes(filters.season))
      && (!filters.country || o.country === filters.country)
      && (!filters.city    || offerCity(o) === filters.city)
      && (!filters.base    || offerBase(o) === filters.base)
      && (!filters.manager || o.manager === filters.manager)
      && (!filters.lang    || o.lang    === filters.lang)
      && (!filters.excludeTest || !o.isTest)
      && (!filters.onlyTest || o.isTest);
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
  // Счётчики без тестовых офферов, если фильтр включён
  const base      = catalogBase();
  const countries = [...new Set(base.map(o => o.country).filter(Boolean))].sort();
  const wrap = document.getElementById('chips-country');
  wrap.innerHTML = '';

  const allBtn = makeChip('country', '', 'All <span class="chip-count">(' + base.length + ')</span>');
  allBtn.classList.add('on');
  wrap.appendChild(allBtn);

  countries.forEach(c => {
    const label = (COUNTRY_LABELS[c] || cap(c));
    const flag  = flagImg(c);
    const count = base.filter(o => o.country === c).length;
    wrap.appendChild(makeChip('country', c, flag + label + ' <span class="chip-count">(' + count + ')</span>'));
  });
}

function buildCityFilter() {
  const cityRow = document.getElementById('filter-row-city');
  const wrap    = document.getElementById('chips-city');

  const filtered = filters.country ? offers.filter(o => o.country === filters.country) : offers;
  const cities   = [...new Set(filtered.map(offerCity).filter(Boolean))].sort();

  if (!filters.country || cities.length === 0) {
    filters.city = '';
    cityRow.classList.add('hidden');
    buildBaseFilter();
    return;
  }

  wrap.innerHTML = '';
  const allBtn = makeChip('city', '', 'All');
  allBtn.classList.add('on');
  wrap.appendChild(allBtn);
  cities.forEach(city => wrap.appendChild(makeChip('city', city, city)));
  cityRow.classList.remove('hidden');

  buildBaseFilter();
}

function buildBaseFilter() {
  const baseRow = document.getElementById('filter-row-base');
  const wrap    = document.getElementById('chips-base');

  if (!filters.country || !filters.city) {
    filters.base = '';
    baseRow.classList.add('hidden');
    return;
  }

  const filtered = offers.filter(o => o.country === filters.country && offerCity(o) === filters.city);
  const bases    = [...new Set(filtered.map(offerBase).filter(Boolean))].sort();

  if (bases.length === 0) {
    filters.base = '';
    baseRow.classList.add('hidden');
    return;
  }

  wrap.innerHTML = '';
  const allBtn = makeChip('base', '', 'All');
  allBtn.classList.add('on');
  wrap.appendChild(allBtn);
  bases.forEach(b => wrap.appendChild(makeChip('base', b, b)));
  baseRow.classList.remove('hidden');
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
  if (typeof updateCatalogSummary === 'function') updateCatalogSummary();
  const visible   = sortOffers(offers.filter(matchesFilters));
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
  const TW    = 260;
  const TH    = Math.round(TW * PH / PW); // 283px — А4
  const SCALE = TW / PW;                  // ≈ 0.336

  visible.forEach(o => {
    const sportLabel   = SPORT_LABELS[o.sport]     || cap(o.sport);
    const countryLabel = COUNTRY_LABELS[o.country] || cap(o.country);
    const brandLabel   = BRAND_LABELS[o.brand]     || cap(o.brand);
    const brandPreview = BRAND_PREVIEW[o.brand]    || 'activeplanetsports';
    const brandClass   = 'offer-card card--' + (o.brand || 'aps') + (o.isTest ? ' card--test' : '');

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

    const testLabel = o.isTest ? '<div class="card-test-label">Test</div>' : '';

    const card = document.createElement('div');
    card.className = brandClass;
    card.innerHTML =
      testLabel +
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
        '<div class="card-meta">' +
          '<div class="card-meta-row"><span class="card-meta-label">Created:</span> ' + (o.created || '—') + '</div>' +
          '<div class="card-meta-row"><span class="card-meta-label">Updated:</span> ' + (o.modified || '—') + '</div>' +
          (o.campLink   ? campLinkRow(o.campLink)     : '') +
          (o.legacyLink ? legacyLinkRow(o.legacyLink) : '') +
        '</div>' +
      '</div>' +
      '<button class="card-btn-edit">✏ Edit</button>' +
      '<div class="card-btns-row">' +
        '<button class="card-btn-copy">⎘ Copy</button>' +
        '<a class="card-btn-pdf" href="' + pdfUrl + '">↓ PDF</a>' +
      '</div>';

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

    // Копирование оффера
    card.querySelector('.card-btn-copy').addEventListener('click', async () => {
      const btn = card.querySelector('.card-btn-copy');
      btn.disabled = true;
      btn.textContent = '...';
      try {
        const original = await apiGet(o.id);
        const now = new Date().toLocaleString('ru-RU', {
          day: '2-digit', month: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        });
        // Свободный ID: -copy, -copy-2, -copy-3 (не затираем прошлые копии)
        let newId = o.id + '-copy';
        for (let n = 2; await apiGet(newId); n++) newId = o.id + '-copy-' + n;
        const newOffer = Object.assign({}, original, {
          id:       newId,
          name:     (original.name || o.id) + ' copy',
          created:  now,
          modified: now,
          createOnly: true,
        });
        await apiSave(newOffer);
        await loadOffers();
        const newEditUrl = 'editor/editor.html'
          + '?offer='   + enc(newId)
          + '&manager=' + enc(newOffer.manager || '')
          + '&country=' + enc(newOffer.country || '')
          + '&lang='    + enc(newOffer.lang    || '')
          + '&created=' + enc(now);
        window.open(newEditUrl, '_blank');
      } catch (e) {
        alert('Ошибка копирования: ' + e.message);
      } finally {
        btn.disabled = false;
        btn.textContent = '⎘ Copy';
      }
    });

    // Сброс паддингов + применение данных оффера к превью
    iframe.addEventListener('load', () => {
      try {
        const doc = iframe.contentDocument;
        if (!doc) return;
        const s = doc.createElement('style');
        s.textContent = 'body{padding:0!important;margin:0!important;display:block!important;min-height:unset!important;}';
        doc.head.appendChild(s);
        // Применить кастомные тексты страницы 1
        const page1  = parsedOfferData(o)['1'] || {};
        const meta   = { sport: o.sport, country: o.country };
        const fields = (typeof FIELDS !== 'undefined' && FIELDS[1]) || null; // дефолты заголовка (иначе пустые части, если не сохранены явно)
        if (typeof applyPage1 === 'function') applyPage1(doc, page1, meta, fields);
      } catch (e) {}
    });


    container.appendChild(card);
  });
}

// ── Сортировка ──

document.querySelectorAll('.sort-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    sortMode = btn.dataset.sort;
    document.querySelectorAll('.sort-tab').forEach(b => b.classList.toggle('on', b === btn));
    render();
  });
});

// ── Фильтр "Исключить тестовые" ──

const chipExcludeTest = document.getElementById('chip-exclude-test');
const chipOnlyTest    = document.getElementById('chip-only-test');

function refreshTestFilter() {
  if (chipExcludeTest) chipExcludeTest.classList.toggle('on', filters.excludeTest);
  if (chipOnlyTest)    chipOnlyTest.classList.toggle('on', filters.onlyTest);
  updateCounts();
  buildCountryFilter();
  render();
}

// Exclude test и Only test исключают друг друга; обе выключены — показаны все офферы
if (chipExcludeTest) {
  chipExcludeTest.addEventListener('click', () => {
    filters.excludeTest = !filters.excludeTest;
    if (filters.excludeTest) filters.onlyTest = false;
    refreshTestFilter();
  });
}

if (chipOnlyTest) {
  chipOnlyTest.addEventListener('click', () => {
    filters.onlyTest = !filters.onlyTest;
    if (filters.onlyTest) filters.excludeTest = false;
    refreshTestFilter();
  });
}

// ── Фильтры — клики по чипам ──

document.querySelectorAll('.chip').forEach(chip => {
  if (!chip.dataset.filter) return;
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

// ── Запуск ──

loadOffers();
