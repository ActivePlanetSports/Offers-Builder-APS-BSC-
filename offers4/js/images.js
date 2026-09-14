// images.js — все загруженные картинки офферов: превью, оффер, подпись, размер, формат, имя файла

const R2_BASE = 'https://pub-7817a8b908464dac92fff779e004895c.r2.dev/';

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function enc(s) { return encodeURIComponent(s || ''); }

// ── Список файлов из R2 (через Worker — без проблем с CORS) — имя файла + вес ──
async function loadPhotoMeta() {
  const map = {};
  try {
    const res  = await fetch(API + '/api/photos-list?prefix=');
    const data = await res.json();
    (data.files || []).forEach(f => { map[f.key] = f.size; });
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

// ── Собрать все фото-поля из всех офферов ──
function collectImages(offers) {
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
        items.push({ url, caption, offer: o, pageLabel: page.label });
      });
    });
  });
  return items;
}

function renderCard(item, photoMeta) {
  const card = document.createElement('div');
  card.className = 'image-card';

  const thumb = document.createElement('div');
  thumb.className = 'image-thumb';
  const img = document.createElement('img');
  img.src = item.url;
  img.alt = item.caption || '';
  thumb.appendChild(img);

  const meta = document.createElement('div');
  meta.className = 'image-meta-badge';
  meta.textContent = fileFormat(item.url);
  thumb.appendChild(meta);

  img.addEventListener('load', () => {
    meta.textContent = img.naturalWidth + ' × ' + img.naturalHeight + ' · ' + fileFormat(item.url);
  });

  card.appendChild(thumb);

  const key      = urlToKey(item.url);
  const fileName = key ? key.split('/').pop() : (item.url || '').split('/').pop();
  const size     = key ? photoMeta[key] : undefined;
  const sizeKb   = size != null ? Math.round(size / 1024) + ' KB' : '';

  const body = document.createElement('div');
  body.className = 'image-body';
  body.innerHTML =
    (item.caption ? '<div class="image-caption">' + item.caption + '</div>' : '<div class="image-caption image-caption--empty">Без подписи</div>') +
    '<div class="image-page">' + item.pageLabel + '</div>' +
    '<div class="image-file" title="' + fileName + '">' + fileName + (sizeKb ? ' · ' + sizeKb : '') + '</div>' +
    '<a class="image-offer-link" href="' + editUrl(item.offer) + '">' + (item.offer.name || item.offer.id) + '</a>';
  card.appendChild(body);

  return card;
}

function render(offers, photoMeta) {
  const main    = document.getElementById('images-main');
  const counter = document.getElementById('count-total');
  const items   = collectImages(offers);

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
  items.forEach(item => grid.appendChild(renderCard(item, photoMeta)));
  main.appendChild(grid);
}

async function init() {
  let offers = [];
  try { offers = await apiList(); } catch (e) { offers = []; }
  const photoMeta = await loadPhotoMeta();
  render(offers, photoMeta);
}

init();
