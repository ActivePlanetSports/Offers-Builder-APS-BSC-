// templates-catalog.js — каталог сооружений / отелей: миниатюры страниц и офферы с такими же страницами (фильтры — templates-filters.js)
// Секция задаётся в <body data-section="sportfacility|accommodation">

const SECTIONS = {
  sportfacility: { pages: [4, 5],    nameKeys: ['facilityName'] },
  accommodation: { pages: [6, 7, 8], nameKeys: ['hotelName', 'resortName'] },
};
const BRAND_FOLDER = { aps: 'activeplanetsports', bsc: 'bestcampsports' };

const PW = 595;
const PH = 842;
const TW = 150;
const TH = Math.round(TW * PH / PW);
const SCALE = TW / PW;

function enc(s) { return encodeURIComponent(s || ''); }

function objectName(o, cfg) {
  for (const k of cfg.nameKeys) {
    if (o[k] && String(o[k]).trim()) return String(o[k]).trim();
  }
  return '';
}

// Офферы с заполненными страницами: один набор на название объекта, без названия — по офферу
function groupOffers(offers, cfg) {
  const groups = {};
  offers.filter(o => offerHasPages(o, cfg.pages)).forEach(o => {
    const name = objectName(o, cfg);
    const key  = name ? 'n:' + name.toLowerCase() : 'o:' + o.id;
    if (!groups[key]) groups[key] = { title: name || (o.name || o.id), offers: [] };
    groups[key].offers.push(o);
  });
  return Object.values(groups).sort((a, b) => a.title.localeCompare(b.title));
}

function renderThumb(num, folder, data, o) {
  const thumb = document.createElement('div');
  thumb.className    = 'tpl-thumb';
  thumb.style.width  = TW + 'px';
  thumb.style.height = TH + 'px';

  const scale = document.createElement('div');
  scale.className       = 'tpl-thumb-scale';
  scale.style.transform = 'scale(' + SCALE + ')';

  const iframe = document.createElement('iframe');
  iframe.src          = folder + '/' + String(num).padStart(2, '0') + '.html';
  iframe.scrolling    = 'no';
  iframe.tabIndex     = -1;
  iframe.style.width  = PW + 'px';
  iframe.style.height = PH + 'px';

  iframe.addEventListener('load', () => {
    try {
      const doc = iframe.contentDocument;
      if (!doc) return;
      const s = doc.createElement('style');
      s.textContent = 'body{padding:0!important;margin:0!important;display:block!important;min-height:unset!important;}';
      doc.head.appendChild(s);
      const pageMeta = { sport: o.sport, country: o.country, version: 'full' };
      applyToIframe(iframe, num, data[num] || {}, pageMeta, FIELDS[num] || null);
    } catch (e) {}
  });

  const label = document.createElement('div');
  label.className   = 'tpl-thumb-num';
  label.textContent = 'p. ' + num;

  scale.appendChild(iframe);
  thumb.appendChild(scale);
  thumb.appendChild(label);
  return thumb;
}

function editUrl(o) {
  return 'editor/editor.html'
    + '?offer='   + enc(o.id)
    + '&manager=' + enc(o.manager || '')
    + '&country=' + enc(o.country || '')
    + '&lang='    + enc(o.lang    || '')
    + '&created=' + enc(o.created || '');
}

function renderOffers(offers) {
  const box = document.createElement('div');
  box.className = 'tpl-offers';
  const title = document.createElement('div');
  title.className   = 'tpl-offers-title';
  title.textContent = 'Офферы с этими страницами (' + offers.length + ')';
  box.appendChild(title);

  offers.forEach(o => {
    const a = document.createElement('a');
    a.className   = 'tpl-offer-link';
    a.href        = editUrl(o);
    a.textContent = (o.name || o.id) + (o.isTest ? ' · test' : '');
    box.appendChild(a);
  });
  return box;
}

function renderCard(group, cfg) {
  const o    = group.offers[0];
  const card = document.createElement('div');
  card.className = 'tpl-card';

  const data   = offerPagesData(o);
  const folder = BRAND_FOLDER[o.brand] || 'activeplanetsports';
  const thumbs = document.createElement('div');
  thumbs.className = 'tpl-thumbs';
  cfg.pages.forEach(n => thumbs.appendChild(renderThumb(n, folder, data, o)));
  card.appendChild(thumbs);

  const info = document.createElement('div');
  info.className = 'tpl-info';
  const name = document.createElement('div');
  name.className   = 'tpl-name';
  name.textContent = group.title;
  const sub = document.createElement('div');
  sub.className   = 'tpl-sub';
  sub.textContent = 'Миниатюры из оффера «' + (o.name || o.id) + '»';
  info.appendChild(name);
  info.appendChild(sub);
  card.appendChild(info);
  card.appendChild(renderOffers(group.offers));
  group.el = card;
  return card;
}

function renderEmpty(main) {
  main.innerHTML =
    '<div class="empty">' +
    '<img src="img/svg-icons/folder.svg" alt="" class="empty-icon">' +
    '<div class="empty-title">Нет офферов с заполненными страницами</div>' +
    '<div class="empty-desc">Заполни эти страницы в любом оффере, и он появится здесь.</div>' +
    '</div>';
}

async function init() {
  const cfg     = SECTIONS[document.body.dataset.section];
  const main    = document.getElementById('tpl-main');
  const counter = document.getElementById('count-total');

  let offers = [];
  try { offers = await apiList(); } catch (e) { offers = []; }

  const groups = groupOffers(offers, cfg);
  counter.textContent = groups.length ? '(' + groups.length + ')' : '';
  if (!groups.length) { renderEmpty(main); return; }

  main.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'tpl-grid';
  main.appendChild(grid);
  groups.forEach(g => grid.appendChild(renderCard(g, cfg)));

  const none = document.createElement('div');
  none.id        = 'tpl-none';
  none.className = 'tpl-none hidden';
  none.textContent = 'Ничего не найдено';
  main.appendChild(none);
  buildTplFilters(groups);
}

init();
