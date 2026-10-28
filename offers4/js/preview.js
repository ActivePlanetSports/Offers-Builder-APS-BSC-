// preview.js — фильтры и навигация по слайдам

const state = {
  brand:   'activeplanetsports',
  sport:   'football',
  manager: 'oleg',
  prices:  'standard',
  version: 'full',
  country: 'slovenia',
  slide:   0,
};

const VERSION_LABELS = (typeof OFFER_VERSIONS !== 'undefined')
  ? Object.keys(OFFER_VERSIONS).reduce(function(acc, k) { acc[k] = OFFER_VERSIONS[k].label; return acc; }, {})
  : { full: 'Full13', short: 'Short4' }; // OFFER_VERSIONS приходит из editor/js/fields.js

// Слайды по бренду (BSC не имеет swimming/athletics/basketball и некоторых менеджеров)
const BRAND_META = {
  activeplanetsports: {
    sports:       ['football', 'swimming', 'athletics', 'basketball', 'tennis'],
    managers:     ['oleg', 'diana', 'violetta', 'ruslana'],
    has13:        ['oleg', 'diana', 'violetta', 'ruslana'],
    readyManagers: ['oleg', 'diana', 'violetta', 'ruslana'], // менеджеры с готовыми слайдами
  },
  bestcampsports: {
    sports:        ['football', 'swimming', 'athletics', 'basketball', 'tennis'],
    managers:      ['oleg', 'diana', 'violetta', 'ruslana'],
    has13:         ['oleg', 'diana', 'violetta', 'ruslana'],
    readyManagers: ['oleg', 'diana', 'violetta', 'ruslana'],
  },
};

const PLACEHOLDER = 'common/placeholder.html';

const PRICE_FILES = {
  standard:   '02.html',
  '4prices':  '02-4prices.html',
  '5prices':  '02-5prices.html',
  triple:     '02triple-room.html',
};

const SPORT_LABELS   = { football: '⚽ Football Soccer', swimming: '🏊 Swimming', athletics: '🏃 Athletics', basketball: '🏀 Basketball', tennis: '🎾 Tennis' };
const MANAGER_LABELS = { oleg: 'Oleg', diana: 'Diana', violetta: 'Violetta', ruslana: 'Ruslana' };
const PRICES_LABELS  = { standard: '2 цены', triple: '3 цены', '4prices': '4 цены', '5prices': '5 цен' };
const BRAND_LABELS   = { activeplanetsports: 'ActivePlanet Sports', bestcampsports: 'BestSportCamps' };

// Количество шаблонов на каждую страницу (APS)
const SLIDE_COUNTS = {
  '01': 5, // football, swimming, athletics, basketball
  '02': 4, // standard, 4prices, 5prices, triple
  '03': 1,
  '04': 1,
  '05': 1,
  '06': 1,
  '07': 1,
  '08': 1,
  '09': 4, // oleg, diana, violetta, ruslana
  '10': 4, // football, swimming, athletics, basketball
  '11': 4, // football, swimming, athletics, basketball
  '12': 1,
  '13': 4, // oleg, diana, violetta, ruslana
};

const BSC_SLIDE_COUNTS = {
  '01': 5, // football готов, остальные заглушки
  '02': 4,
  '03': 1,
  '04': 1,
  '05': 1,
  '06': 1,
  '07': 1,
  '08': 1,
  '09': 4, // oleg, diana, violetta, ruslana — все готовы
  '10': 4, // football готов, остальные заглушки
  '11': 4, // football готов, остальные заглушки
  '12': 1,
  '13': 4, // oleg, diana, violetta, ruslana — diana/violetta заглушки
};

function slideLabel(displayNum, srcNum, name) {
  const counts = state.brand === 'bestcampsports' ? BSC_SLIDE_COUNTS : SLIDE_COUNTS;
  const n = counts[srcNum] || 1;
  return `${displayNum} · ${name}` + (n > 1 ? ` (${n})` : '');
}

function getSlides() {
  const b    = state.brand;
  const s    = state.sport;
  const m    = state.manager;
  const pf   = PRICE_FILES[state.prices] || '02.html';
  const meta = BRAND_META[b];

  // Слайды менеджера: если менеджер не входит в readyManagers — заглушка
  const managerReady = meta.readyManagers.includes(m);
  const slide09 = managerReady ? `${b}/09${m}.html` : PLACEHOLDER;
  const slide13 = managerReady ? `${b}/13${m}.html` : PLACEHOLDER;

  // Слайд 13 показываем если менеджер в has13 ИЛИ если он не ready (показать заглушку)
  const show13 = meta.has13.includes(m) || !managerReady;

  // Спорт для слайдов 10/11 — если выбранного спорта нет у бренда, берём первый
  const sport1011 = meta.sports.includes(s) ? s : meta.sports[0];

  const all = [
    { pageNum: 1,  srcNum: '01', name: 'Cover',     src: `${b}/01-${s}.html` },
    { pageNum: 2,  srcNum: '02', name: 'Prices',    src: `${b}/${pf}` },
    { pageNum: 3,  srcNum: '03', name: 'Services',  src: `${b}/03.html` },
    { pageNum: 4,  srcNum: '04', name: 'Facility',  src: `${b}/04.html` },
    { pageNum: 5,  srcNum: '05', name: 'Fields',    src: `${b}/05.html` },
    { pageNum: 6,  srcNum: '06', name: 'Hotel',     src: `${b}/06.html` },
    { pageNum: 7,  srcNum: '07', name: 'Gallery',   src: `${b}/07.html` },
    { pageNum: 8,  srcNum: '08', name: 'Wellness',  src: `${b}/08.html` },
    { pageNum: 9,  srcNum: '09', name: 'Manager',   src: slide09 },
    { pageNum: 10, srcNum: '10', name: 'Schedule',  src: `${b}/10-${sport1011}.html` },
    { pageNum: 11, srcNum: '11', name: 'Nutrition', src: `${b}/11-${sport1011}.html` },
    { pageNum: 12, srcNum: '12', name: 'About Us',  src: `${b}/12.html` },
    ...(show13 ? [{ pageNum: 13, srcNum: '13', name: 'Contact', src: slide13 }] : []),
  ];

  const verIds  = (typeof versionPageIds === 'function') ? versionPageIds(state.version) : null;
  const filtered = verIds ? all.filter(sl => verIds.includes(sl.pageNum)) : all;

  return filtered.map((sl, i) => {
    const displayNum = String(i + 1).padStart(2, '0');
    return { ...sl, label: slideLabel(displayNum, sl.srcNum, sl.name) };
  });
}

// ── Рендер табов слайдов ──

function renderSlideNav() {
  const nav    = document.getElementById('slide-nav');
  const slides = getSlides();
  nav.innerHTML = '<div class="nav-label">Pages</div>';

  if (state.slide >= slides.length) state.slide = 0;

  slides.forEach((slide, i) => {
    const btn = document.createElement('button');
    btn.className = 'snb' + (i === state.slide ? ' on' : '');
    btn.textContent = slide.label;
    btn.addEventListener('click', () => {
      state.slide = i;
      renderSlideNav();
      loadSlide();
    });
    nav.appendChild(btn);
  });

  // Кнопка зума — всегда в конце nav
  const btnZoom = document.createElement('button');
  btnZoom.id = 'btn-zoom';
  btnZoom.className = 'btn-zoom' + (zoomMode === 'full' ? ' active' : '');
  btnZoom.textContent = zoomMode === 'full' ? '⤡ Fit' : '⤢ 100%';
  btnZoom.addEventListener('click', () => {
    zoomMode = zoomMode === 'fit' ? 'full' : 'fit';
    scalePhone();
    renderSlideNav();
  });
  nav.appendChild(btnZoom);
}

const IFRAME_RESET = 'body{padding:0!important;margin:0!important;display:block!important;align-items:unset!important;min-height:unset!important;}';

function loadSlide() {
  const slides = getSlides();
  const slide  = slides[state.slide];
  const frame  = document.getElementById('slide-frame');
  frame.onload = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      const s = doc.createElement('style');
      s.textContent = IFRAME_RESET;
      doc.head.appendChild(s);
      if (slide && typeof applyPageNumber === 'function') applyPageNumber(doc, slide.pageNum, { version: state.version });
      if (slide && slide.pageNum === 1 && typeof applyPage1 === 'function') applyDemoCountry(doc);
      if (slide && slide.pageNum !== 1 && typeof withDynamicDefaults === 'function') {
        applyPageN(doc, slide.pageNum, withDynamicDefaults(FIELDS[slide.pageNum], {}, { sport: state.sport }));
      }
    } catch (e) {}
  };
  frame.src = slide?.src || '';
}

// ── Рендер фильтров ──

function renderFilters() {
  const meta = BRAND_META[state.brand];

  renderChips('filter-version', Object.keys(VERSION_LABELS), VERSION_LABELS, 'version');
  renderChips('filter-brand',   Object.keys(BRAND_LABELS),   BRAND_LABELS,   'brand');
  renderSelect('select-sport',  meta.sports,                  SPORT_LABELS,   'sport');
  renderChips('filter-manager', meta.managers,                MANAGER_LABELS, 'manager');
  renderChips('filter-prices',  Object.keys(PRICES_LABELS),  PRICES_LABELS,  'prices');
}

function renderSelect(selectId, values, labels, key) {
  const select = document.getElementById(selectId);
  select.innerHTML = '';
  values.forEach(val => {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = labels[val] || val;
    select.appendChild(opt);
  });
  select.value = state[key];
  select.onchange = () => {
    state[key] = select.value;
    renderFilters();
    renderSlideNav();
    loadSlide();
  };
}

function renderChips(containerId, values, labels, key) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  values.forEach(val => {
    const chip = document.createElement('button');
    chip.className = 'chip' + (state[key] === val ? ' on' : '');
    chip.textContent = labels[val] || val;
    chip.addEventListener('click', () => {
      state[key] = val;

      // Сбрасываем зависимые фильтры если они недоступны в новом бренде
      if (key === 'brand') {
        const newMeta = BRAND_META[val];
        if (!newMeta.sports.includes(state.sport))     state.sport   = newMeta.sports[0];
        if (!newMeta.managers.includes(state.manager)) state.manager = newMeta.managers[0];
        state.prices = 'standard';
      }

      renderFilters();
      renderSlideNav();
      loadSlide();
    });
    container.appendChild(chip);
  });
}

// ── Масштабирование телефона под высоту экрана ──

let zoomMode = 'fit'; // 'fit' | 'full'

function scalePhone() {
  const header  = document.querySelector('.header');
  const footer  = document.querySelector('.footer');
  const wrap    = document.querySelector('.slide-wrap');
  const scale_  = document.querySelector('.slide-scale');
  const main    = document.querySelector('.main');

  const phoneW = 601; // 595 + 6 border
  const phoneH = 848; // 842 + 6 border

  // Доступная высота: viewport минус хедер, футер, паддинги main (24px×2)
  const usedH  = (header ? header.offsetHeight : 0) + (footer ? footer.offsetHeight : 0) + 48;
  const availH = window.innerHeight - usedH;

  // Ширина wrap — всегда фиксирована на 100%-размере, чтобы боковые панели не двигались
  wrap.style.width = phoneW + 'px';

  if (zoomMode === 'full') {
    // Скролл всей страницы — скроллбар у края вьюпорта, не перекрывает слайд
    document.documentElement.style.height    = 'auto';
    document.documentElement.style.overflowY = 'auto';
    document.body.style.height    = 'auto';
    document.body.style.minHeight = '100vh';
    if (main) main.style.minHeight = (phoneH + 48) + 'px';
    wrap.style.height      = '';
    wrap.style.overflowY   = '';
    wrap.style.overflowX   = '';
    wrap.style.paddingRight = '';
    if (scale_) {
      scale_.style.transform       = 'scale(1)';
      scale_.style.transformOrigin = 'top left';
    }
  } else {
    // Восстанавливаем фиксированный вьюпорт
    document.documentElement.style.height    = '';
    document.documentElement.style.overflowY = '';
    document.body.style.height    = '';
    document.body.style.minHeight = '';
    if (main) main.style.minHeight = '';
    wrap.style.overflowY    = '';
    wrap.style.overflowX    = '';
    wrap.style.paddingRight = '';
    const s = Math.min(1, availH / phoneH);
    wrap.style.height = `${Math.round(phoneH * s)}px`;
    if (scale_) {
      scale_.style.transform       = `scale(${s})`;
      scale_.style.transformOrigin = 'top center';
    }
  }
}

// ── Init ──

document.addEventListener('DOMContentLoaded', () => {
  renderFilters();
  renderSlideNav();
  loadSlide();
  scalePhone();

  window.addEventListener('resize', scalePhone);

document.querySelectorAll('[data-href]').forEach(btn => {
    btn.addEventListener('click', () => {
      window.location.href = btn.dataset.href;
    });
  });

  document.getElementById('btn-pdf').addEventListener('click', () => {
    const pricesMap = { standard: 'standard', triple: 'triple', '4prices': '4prices', '5prices': '5prices' };
    const p = new URLSearchParams({
      brand:   state.brand,
      sport:   state.sport,
      manager: state.manager,
      prices:  pricesMap[state.prices] || 'standard',
      version: state.version,
    });
    window.open('pdf.html?' + p.toString(), '_blank');
  });
});
