// preview.js — фильтры и навигация по слайдам

const state = {
  brand:   'activeplanetsports',
  sport:   'football',
  manager: 'oleg',
  prices:  'standard',
  slide:   0,
};

// Слайды по бренду (BSC не имеет swimming/athletics/basketball и некоторых менеджеров)
const BRAND_META = {
  activeplanetsports: {
    sports:       ['football', 'swimming', 'athletics', 'basketball', 'tennis'],
    managers:     ['oleg', 'diana', 'violetta'],
    has13:        ['oleg', 'diana', 'violetta'],
    readyManagers: ['oleg', 'diana', 'violetta'], // менеджеры с готовыми слайдами
  },
  bestcampsports: {
    sports:        ['football', 'swimming', 'athletics', 'basketball', 'tennis'],
    managers:      ['oleg', 'diana', 'violetta'],
    has13:         ['oleg', 'diana', 'violetta'],
    readyManagers: ['oleg', 'diana', 'violetta'],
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
const MANAGER_LABELS = { oleg: 'Oleg', diana: 'Diana', violetta: 'Violetta' };
const PRICES_LABELS  = { standard: '2 цены', triple: '3 цены', '4prices': '4 цены', '5prices': '5 цен' };
const BRAND_LABELS   = { activeplanetsports: 'ActivePlanet Sports', bestcampsports: 'BestSportCamps' };

// Количество шаблонов на каждую страницу (APS)
const SLIDE_COUNTS = {
  '01': 4, // football, swimming, athletics, basketball
  '02': 4, // standard, 4prices, 5prices, triple
  '03': 1,
  '04': 1,
  '05': 1,
  '06': 1,
  '07': 1,
  '08': 1,
  '09': 3, // oleg, diana, violetta
  '10': 4, // football, swimming, athletics, basketball
  '11': 4, // football, swimming, athletics, basketball
  '12': 1,
  '13': 3, // oleg, diana, violetta
};

const BSC_SLIDE_COUNTS = {
  '01': 4, // football готов, остальные заглушки
  '02': 4,
  '03': 1,
  '04': 1,
  '05': 1,
  '06': 1,
  '07': 1,
  '08': 1,
  '09': 3, // oleg, diana, violetta — все готовы
  '10': 4, // football готов, остальные заглушки
  '11': 4, // football готов, остальные заглушки
  '12': 1,
  '13': 3, // oleg, diana, violetta — diana/violetta заглушки
};

function slideLabel(num, name) {
  const counts = state.brand === 'bestcampsports' ? BSC_SLIDE_COUNTS : SLIDE_COUNTS;
  const n = counts[num] || 1;
  return `${num} · ${name}` + (n > 1 ? ` (${n})` : '');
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

  return [
    { label: slideLabel('01', 'Cover'),     src: `${b}/01-${s}.html` },
    { label: slideLabel('02', 'Prices'),    src: `${b}/${pf}` },
    { label: slideLabel('03', 'Services'),  src: `${b}/03.html` },
    { label: slideLabel('04', 'Facility'),  src: `${b}/04.html` },
    { label: slideLabel('05', 'Fields'),    src: `${b}/05.html` },
    { label: slideLabel('06', 'Hotel'),     src: `${b}/06.html` },
    { label: slideLabel('07', 'Gallery'),   src: `${b}/07.html` },
    { label: slideLabel('08', 'Wellness'),  src: `${b}/08.html` },
    { label: slideLabel('09', 'Manager'),   src: slide09 },
    { label: slideLabel('10', 'Schedule'),  src: `${b}/10-${sport1011}.html` },
    { label: slideLabel('11', 'Nutrition'), src: `${b}/11-${sport1011}.html` },
    { label: slideLabel('12', 'About Us'),  src: `${b}/12.html` },
    ...(show13 ? [{ label: slideLabel('13', 'Contact'), src: slide13 }] : []),
  ];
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
}

const IFRAME_RESET = 'body{padding:0!important;margin:0!important;display:block!important;align-items:unset!important;min-height:unset!important;}';

function loadSlide() {
  const slides = getSlides();
  const frame  = document.getElementById('slide-frame');
  frame.onload = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      const s = doc.createElement('style');
      s.textContent = IFRAME_RESET;
      doc.head.appendChild(s);
    } catch (e) {}
  };
  frame.src = slides[state.slide]?.src || '';
}

// ── Рендер фильтров ──

function renderFilters() {
  const meta = BRAND_META[state.brand];

  renderChips('filter-brand',   Object.keys(BRAND_LABELS),   BRAND_LABELS,   'brand');
  renderChips('filter-sport',   meta.sports,                  SPORT_LABELS,   'sport');
  renderChips('filter-manager', meta.managers,                MANAGER_LABELS, 'manager');
  renderChips('filter-prices',  Object.keys(PRICES_LABELS),  PRICES_LABELS,  'prices');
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

function scalePhone() {
  const header  = document.querySelector('.header');
  const footer  = document.querySelector('.footer');
  const nav     = document.querySelector('.slide-nav');
  const filters = document.querySelector('.filters');
  const wrap    = document.querySelector('.phone-wrap');
  const scale_  = document.querySelector('.phone-scale');

  const phoneW = 601; // 595 + 6 border
  const phoneH = 848; // 842 + 6 border

  // Доступная высота: viewport минус хедер, футер, паддинги main (24px×2)
  const usedH  = (header ? header.offsetHeight : 0) + (footer ? footer.offsetHeight : 0) + 48;
  const availH = window.innerHeight - usedH;

  // Доступная ширина: viewport минус боковые колонки, их gap и паддинги main (32px×2)
  const navW     = nav     ? nav.offsetWidth     : 0;
  const filtersW = filters ? filters.offsetWidth : 0;
  const availW   = window.innerWidth - 64 - navW - filtersW - 64; // 64=mainPad, 64=gaps×2

  const s = Math.min(1, availH / phoneH, availW / phoneW);

  // phone-wrap держит scaled layout-размер (без transform)
  wrap.style.width  = `${Math.round(phoneW * s)}px`;
  wrap.style.height = `${Math.round(phoneH * s)}px`;

  // phone-scale получает transform для визуального масштаба
  if (scale_) {
    scale_.style.transform = `scale(${s})`;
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
    const p = new URLSearchParams({
      brand:   state.brand,
      sport:   state.sport,
      manager: state.manager,
      prices:  state.prices,
    });
    window.location.href = 'pdf.html?' + p.toString();
  });
});
