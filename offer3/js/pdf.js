// pdf.js — генератор PDF-превью оффера

const BRAND_META = {
  activeplanetsports: {
    sports:        ['football', 'swimming', 'athletics', 'basketball'],
    managers:      ['oleg', 'diana', 'violetta'],
    has13:         ['oleg', 'diana', 'violetta'],
    readyManagers: ['oleg', 'diana', 'violetta'],
  },
  bestcampsports: {
    sports:        ['football'],
    managers:      ['oleg', 'diana', 'violetta'],
    has13:         ['oleg'],
    readyManagers: ['oleg'],
  },
};

const PRICE_FILES = {
  standard:  '02.html',
  '4prices': '02-4prices.html',
  '5prices': '02-5prices.html',
  triple:    '02triple-room.html',
};

const BRAND_LABELS   = { activeplanetsports: 'ActivePlanet Sports', bestcampsports: 'BestSportCamps' };
const SPORT_LABELS   = { football: '⚽ Football Soccer', swimming: '🏊 Swimming', athletics: '🏃 Athletics', basketball: '🏀 Basketball' };
const MANAGER_LABELS = { oleg: 'Oleg', diana: 'Diana', violetta: 'Violetta' };
const PRICES_LABELS  = { standard: '2 цены', triple: '3 цены', '4prices': '4 цены', '5prices': '5 цен' };

const PLACEHOLDER = 'common/placeholder.html';

function getParams() {
  const p = new URLSearchParams(window.location.search);
  return {
    offer:   p.get('offer')   || '',
    brand:   p.get('brand')   || 'activeplanetsports',
    sport:   p.get('sport')   || 'football',
    manager: p.get('manager') || 'oleg',
    prices:  p.get('prices')  || 'standard',
  };
}

function getSlides(state) {
  const { brand: b, sport: s, manager: m, prices } = state;
  const meta  = BRAND_META[b];
  const pf    = PRICE_FILES[prices] || '02.html';
  const ready = meta.readyManagers.includes(m);
  const slide09   = ready ? `${b}/09${m}.html` : PLACEHOLDER;
  const slide13   = ready ? `${b}/13${m}.html` : PLACEHOLDER;
  const show13    = meta.has13.includes(m) || !ready;
  const sport1011 = meta.sports.includes(s) ? s : meta.sports[0];

  return [
    `${b}/01-${s}.html`,
    `${b}/${pf}`,
    `${b}/03.html`,
    `${b}/04.html`,
    `${b}/05.html`,
    `${b}/06.html`,
    `${b}/07.html`,
    `${b}/08.html`,
    slide09,
    `${b}/10-${sport1011}.html`,
    `${b}/11-${sport1011}.html`,
    `${b}/12.html`,
    ...(show13 ? [slide13] : []),
  ];
}

function buildMeta(state) {
  const info = document.getElementById('ctrl-info');
  const rows = [
    ['Бренд / Digital Product', BRAND_LABELS[state.brand] || state.brand],
    ['Спорт',     SPORT_LABELS[state.sport]   || state.sport],
    ['Менеджер',  MANAGER_LABELS[state.manager] || state.manager],
    ['Цены',      PRICES_LABELS[state.prices]  || state.prices],
  ];

  rows.forEach(([label, value]) => {
    const row = document.createElement('div');
    row.className = 'ctrl-row';
    row.innerHTML = `<span class="ctrl-label">${label}</span><span class="ctrl-value">${value}</span>`;
    info.appendChild(row);
  });
}

const IFRAME_RESET = [
  'body{',
  '  padding:0!important;',
  '  margin:0!important;',
  '  background:#fff!important;',
  '  display:block!important;',
  '  align-items:unset!important;',
  '  min-height:unset!important;',
  '}',
  '.frame{box-shadow:none!important;}',
].join('');

function buildSlides(slides, fieldData, meta) {
  const container = document.getElementById('slides');
  slides.forEach((src, i) => {
    const pageNum = i + 1;
    const wrap = document.createElement('div');
    wrap.className = 'page-wrap';
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = '';
    iframe.setAttribute('scrolling', 'no');
    iframe.style.width  = '595px';
    iframe.style.height = '842px';
    iframe.addEventListener('load', () => {
      try {
        const doc = iframe.contentDocument;
        if (!doc) return;
        const style = doc.createElement('style');
        style.textContent = IFRAME_RESET;
        doc.head.appendChild(style);
      } catch (e) { /* cross-origin — пропускаем */ }
      if (fieldData && meta && typeof applyToIframe === 'function') {
        applyToIframe(iframe, pageNum, fieldData[pageNum] || {}, meta, FIELDS[pageNum]);
      }
    });
    wrap.appendChild(iframe);
    container.appendChild(wrap);
  });

  document.getElementById('slide-count').textContent = slides.length + ' страниц';
}

document.addEventListener('DOMContentLoaded', async () => {
  const state  = getParams();
  const slides = getSlides(state);

  let fieldData = {};
  let meta = {
    sport:   state.sport,
    country: '',
    manager: state.manager,
    brand:   state.brand,
    lang:    '',
  };

  if (state.offer) {
    try {
      const record = await apiGet(state.offer);
      if (record && record.data) {
        fieldData = JSON.parse(record.data);
      }
      if (record) {
        meta = {
          sport:   record.sport   || state.sport,
          country: record.country || '',
          manager: record.manager || state.manager,
          brand:   record.brand   || state.brand,
          lang:    record.lang    || '',
        };
      }
    } catch (e) { /* продолжаем без данных */ }
  }

  buildMeta(state);
  buildSlides(slides, fieldData, meta);

  document.getElementById('btn-print').addEventListener('click', () => window.print());
  document.getElementById('btn-back').addEventListener('click', () => window.history.back());
});
