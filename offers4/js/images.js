// images.js — все загруженные картинки офферов: превью, оффер, подпись, размер, формат, дата загрузки

const R2_BASE       = 'https://pub-7817a8b908464dac92fff779e004895c.r2.dev/';
const R2_PROXY_BASE = 'https://offer-photos-proxy.design-b52.workers.dev/';

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function enc(s) { return encodeURIComponent(s || ''); }

// ── Список файлов из R2 (через Worker — без проблем с CORS) — вес и дата загрузки ──
async function loadPhotoMeta() {
  const map = {};
  try {
    const res  = await fetch(API + '/api/photos-list?prefix=');
    const data = await res.json();
    (data.files || []).forEach(f => { map[f.key] = { size: f.size, uploaded: f.uploaded }; });
  } catch (e) {}
  return map;
}

function urlToKey(url) {
  return (url || '').startsWith(R2_BASE) ? url.slice(R2_BASE.length) : null;
}

function editUrl(o) {
  return 'editor/editor.html'
    + '?offer='   + enc(o.id)
    + '&manager=' + enc(o.manager || '')
    + '&country=' + enc(o.country || '')
    + '&lang='    + enc(o.lang    || '')
    + '&created=' + enc(o.created || '');
}

function offerData(o) {
  try { return JSON.parse(o.data || '{}'); } catch (e) { return {}; }
}

function fileFormat(url) {
  const m = (url || '').split('?')[0].match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toUpperCase() : '—';
}

function formatDate(iso) {
  const d = new Date(iso);
  if (!iso || isNaN(d)) return '';
  return d.toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// ── Собрать все фото-поля из всех офферов ──
function collectImages(offers, photoMeta) {
  const items = [];
  offers.forEach(o => {
    const data = offerData(o);
    PAGES.forEach(page => {
      const pageData = data[page.id];
      if (!pageData) return;
      (FIELDS[page.id] || []).forEach(f => {
        if (f.type !== 'photo') return;
        const url = pageData[f.key];
        if (!url) return;
        const caption = f.cap ? (pageData[f.cap.key] || f.cap.def || '') : '';
        const key     = urlToKey(url);
        const meta    = key ? photoMeta[key] : null;
        items.push({
          url, caption, offer: o, pageLabel: page.label, key,
          format:   fileFormat(url),
          fileName: (key || url || '').split('/').pop(),
          size:     meta ? meta.size : null,
          uploaded: meta ? meta.uploaded : '',
        });
      });
    });
  });
  return items;
}

// ── Скачать оригинал: через прокси (R2 отдаёт CORS только ему), при ошибке — открыть в новой вкладке ──
async function downloadOriginal(item, btn) {
  if (!item.key) { window.open(item.url, '_blank', 'noopener'); return; }
  const label = btn.textContent;
  btn.disabled    = true;
  btn.textContent = '...';
  try {
    const res = await fetch(R2_PROXY_BASE + encodeURI(item.key), { cache: 'no-store' }); // см. pdf-download.js
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const blobUrl = URL.createObjectURL(await res.blob());
    const a = document.createElement('a');
    a.href     = blobUrl;
    a.download = item.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  } catch (e) {
    window.open(item.url, '_blank', 'noopener');
  }
  btn.disabled    = false;
  btn.textContent = label;
}

function renderActions(item) {
  const box = document.createElement('div');
  box.className = 'image-actions';

  const open = document.createElement('a');
  open.className = 'image-btn';
  open.href      = item.url;
  open.target    = '_blank';
  open.rel       = 'noopener';
  open.textContent = 'Open full size';

  const download = document.createElement('button');
  download.className   = 'image-btn';
  download.textContent = 'Download original';
  download.addEventListener('click', () => downloadOriginal(item, download));

  box.appendChild(open);
  box.appendChild(download);
  return box;
}

function renderCard(item) {
  const card = document.createElement('div');
  card.className = 'image-card';
  item.el = card;

  const thumb = document.createElement('div');
  thumb.className = 'image-thumb';
  const img = document.createElement('img');
  img.src = item.url;
  img.alt = item.caption || '';
  thumb.appendChild(img);

  const meta = document.createElement('div');
  meta.className = 'image-meta-badge';
  meta.textContent = item.format;
  thumb.appendChild(meta);

  img.addEventListener('load', () => {
    item.w = img.naturalWidth;
    item.h = img.naturalHeight;
    meta.textContent = item.w + ' × ' + item.h + ' · ' + item.format;
    scheduleFilterRefresh();
  });

  card.appendChild(thumb);

  const sizeKb = item.size != null ? Math.round(item.size / 1024) + ' KB' : '';
  const date   = formatDate(item.uploaded);

  const body = document.createElement('div');
  body.className = 'image-body';
  body.innerHTML =
    (item.caption ? '<div class="image-caption">' + item.caption + '</div>' : '<div class="image-caption image-caption--empty">Без подписи</div>') +
    '<div class="image-page">' + item.pageLabel + '</div>' +
    '<div class="image-file" title="' + item.fileName + '">' + item.fileName + (sizeKb ? ' · ' + sizeKb : '') + '</div>' +
    (date ? '<div class="image-date">Загружено: ' + date + '</div>' : '');
  body.appendChild(renderActions(item));
  body.insertAdjacentHTML('beforeend',
    '<a class="image-offer-link" href="' + editUrl(item.offer) + '">' + (item.offer.name || item.offer.id) + '</a>');
  card.appendChild(body);

  return card;
}

function render(offers, photoMeta) {
  const main    = document.getElementById('images-main');
  const counter = document.getElementById('count-total');
  const items   = collectImages(offers, photoMeta);

  counter.textContent = items.length ? `(${items.length})` : '';
  main.innerHTML = '';

  if (items.length === 0) {
    main.innerHTML =
      '<div class="empty">' +
      '<img src="img/svg-icons/folder.svg" alt="" class="empty-icon">' +
      '<div class="empty-title">No images yet</div>' +
      '</div>';
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'images-grid';
  items.forEach(item => grid.appendChild(renderCard(item)));
  main.appendChild(grid);
  buildFilters(items);
}

async function init() {
  let offers = [];
  try { offers = await apiList(); } catch (e) { offers = []; }
  const photoMeta = await loadPhotoMeta();
  render(offers, photoMeta);
}

init();
