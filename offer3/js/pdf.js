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
    has13:         ['oleg', 'diana', 'violetta'],
    readyManagers: ['oleg', 'diana', 'violetta'],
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

const PLACEHOLDER = 'common/placeholder.html'; // SHORT_PAGE_IDS приходит из editor/js/fields.js

function getParams() {
  const p = new URLSearchParams(window.location.search);
  return {
    offer:   p.get('offer')   || '',
    brand:   p.get('brand')   || 'activeplanetsports',
    sport:   p.get('sport')   || 'football',
    manager: p.get('manager') || 'oleg',
    prices:  p.get('prices')  || 'standard',
    version: p.get('version') || 'full',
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

  const all = [
    { pageNum: 1,  src: `${b}/01-${s}.html` },
    { pageNum: 2,  src: `${b}/${pf}` },
    { pageNum: 3,  src: `${b}/03.html` },
    { pageNum: 4,  src: `${b}/04.html` },
    { pageNum: 5,  src: `${b}/05.html` },
    { pageNum: 6,  src: `${b}/06.html` },
    { pageNum: 7,  src: `${b}/07.html` },
    { pageNum: 8,  src: `${b}/08.html` },
    { pageNum: 9,  src: slide09 },
    { pageNum: 10, src: `${b}/10-${sport1011}.html` },
    { pageNum: 11, src: `${b}/11-${sport1011}.html` },
    { pageNum: 12, src: `${b}/12.html` },
    ...(show13 ? [{ pageNum: 13, src: slide13 }] : []),
  ];

  const ids = (typeof versionPageIds === 'function') ? versionPageIds(state.version) : null;
  return ids ? all.filter(sl => ids.includes(sl.pageNum)) : all;
}

function buildMeta(state) {
  const info = document.getElementById('ctrl-info');
  const rows = [
    ['Бренд / Digital Product', BRAND_LABELS[state.brand] || state.brand],
    ['Спорт',     SPORT_LABELS[state.sport]   || state.sport],
    ['Менеджер',  MANAGER_LABELS[state.manager] || state.manager],
    ['Цены',      PRICES_LABELS[state.prices]  || state.prices],
    ['Версия',    (typeof OFFER_VERSIONS !== 'undefined' && OFFER_VERSIONS[state.version]) ? OFFER_VERSIONS[state.version].label : 'Full13'],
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
  slides.forEach(({ pageNum, src }) => {
    const wrap = document.createElement('div');
    wrap.className = 'page-wrap';
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = '';
    iframe.setAttribute('scrolling', 'no');
    iframe.style.width  = '595px';
    iframe.style.height = '842px';
    iframe.addEventListener('load', async () => {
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
      // Merge photo + gradient for iOS (page 1, all sports and brands)
      if (pageNum === 1) {
        await mergePhotoCover(iframe);
      }
    });
    wrap.appendChild(iframe);
    container.appendChild(wrap);
  });

  document.getElementById('slide-count').textContent = slides.length + ' страниц';
}

// ── TEST: merge photo + gradient for iOS (slide 1 / football only) ──

async function mergePhotoCover(iframe) {
  try {
    const doc = iframe.contentDocument;
    if (!doc) return;

    const photoEl = doc.querySelector('.photo');
    if (!photoEl) return;

    // Get background image URL
    const bgImg = doc.defaultView.getComputedStyle(photoEl).backgroundImage;
    const match = bgImg.match(/url\(["']?([^"')]+)["']?\)/);
    if (!match) return;

    let imgUrl = match[1];
    if (!imgUrl.startsWith('http')) {
      imgUrl = new URL(imgUrl, iframe.src).href;
    }

    // Load image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = imgUrl; });

    // Draw photo + gradients on canvas
    const W = 595, H = 842;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(img, 0, 0, W, H);

    // gradient 1: to top (bottom dark)
    const g1 = ctx.createLinearGradient(0, H, 0, 0);
    g1.addColorStop(0,    'rgba(6,14,22,1)');
    g1.addColorStop(0.20, 'rgba(6,14,22,0.99)');
    g1.addColorStop(0.38, 'rgba(6,14,22,0.88)');
    g1.addColorStop(0.54, 'rgba(6,14,22,0.55)');
    g1.addColorStop(0.68, 'rgba(6,14,22,0.15)');
    g1.addColorStop(0.82, 'rgba(6,14,22,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    // gradient 2: to bottom (top dark)
    const g2 = ctx.createLinearGradient(0, 0, 0, H);
    g2.addColorStop(0,    'rgba(6,14,22,0.82)');
    g2.addColorStop(0.18, 'rgba(6,14,22,0.4)');
    g2.addColorStop(0.36, 'rgba(6,14,22,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Replace background and hide overlay
    photoEl.style.backgroundImage = `url('${canvas.toDataURL('image/jpeg', 0.92)}')`;
    const overlayEl = doc.querySelector('.overlay');
    if (overlayEl) overlayEl.style.display = 'none';

  } catch (e) {
    console.warn('[mergePhotoCover] failed, keeping original layers:', e);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const state  = getParams();

  let fieldData = {};
  let meta = {
    sport:   state.sport,
    country: '',
    manager: state.manager,
    brand:   state.brand,
    lang:    '',
    version: state.version,
  };

  if (state.offer) {
    try {
      const record = await apiGet(state.offer);
      if (record && record.data) {
        fieldData = safeParseJSON(record.data);
      }
      if (record) {
        meta = {
          sport:   record.sport   || state.sport,
          country: record.country || '',
          manager: record.manager || state.manager,
          brand:   record.brand   || state.brand,
          lang:    record.lang    || '',
        };
        if (record.version) state.version = record.version;
        meta.version = state.version;
      }
    } catch (e) { /* продолжаем без данных */ }
  }

  if (state.offer) document.title = state.offer;

  const slides = getSlides(state);

  buildMeta(state);
  buildSlides(slides, fieldData, meta);

  document.getElementById('btn-print').addEventListener('click', () => window.print());
  const editorUrl = state.offer
    ? 'editor/editor.html?offer=' + encodeURIComponent(state.offer)
    : 'editor/editor.html';
  document.getElementById('btn-back').href = editorUrl;
});
