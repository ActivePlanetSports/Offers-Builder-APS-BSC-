// r2-catalog.js — каталог изображений R2: те же фильтры и карточки, что в «Все изображения»
// Источник данных: воркер r2-list (аккаунт с R2), отдаёт список картинок: key, size, uploaded, url

const R2_LIST_URL = 'https://r2-list.vladimir-bcd.workers.dev/';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(iso) {
  const d = new Date(iso);
  if (!iso || isNaN(d)) return '';
  return d.toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function fileFormat(path) {
  const m = (path || '').split('?')[0].match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toUpperCase() : '—';
}

// ── Список файлов из R2 через воркер ──
async function loadR2Items() {
  const res = await fetch(R2_LIST_URL);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const list = await res.json();
  // ключи, оканчивающиеся на «/», — пустые папки (маркеры): только в фильтр, карточек нет
  emptyFolders = list.filter(d => d.key.endsWith('/')).map(d => d.key.replace(/\/+$/, ''));
  return list.filter(d => !d.key.endsWith('/')).map(d => {
    const parts = d.key.split('/');
    return {
      url:      d.url,
      fileName: parts.pop(),
      folder:   parts.join('/'),
      format:   fileFormat(d.key),
      size:     d.size,
      uploaded: d.uploaded,
    };
  });
}

// ── Скачать оригинал: файл целиком через fetch, при ошибке — открыть в новой вкладке ──
async function downloadOriginal(item, btn) {
  const label = btn.textContent;
  btn.disabled    = true;
  btn.textContent = '...';
  try {
    const res = await fetch(item.url);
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
  open.className   = 'image-btn';
  open.href        = item.url;
  open.target      = '_blank';
  open.rel         = 'noopener';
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
  img.loading = 'lazy';
  img.src = item.url;
  img.alt = item.fileName;
  thumb.appendChild(img);

  const meta = document.createElement('div');
  meta.className   = 'image-meta-badge';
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
    '<div class="image-caption">' + esc(item.fileName) + '</div>' +
    '<div class="image-page">' + esc(item.folder).replace(/\//g, '/<wbr>') + '</div>' +
    (sizeKb ? '<div class="image-file">' + sizeKb + '</div>' : '') +
    (date ? '<div class="image-date">Загружено: ' + date + '</div>' : '');
  body.appendChild(renderActions(item));
  card.appendChild(body);

  return card;
}

function render(items) {
  const main    = document.getElementById('images-main');
  const counter = document.getElementById('count-total');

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
  main.appendChild(buildSortBar(items, grid));
  main.appendChild(grid);
  buildFilters(items);
}

function renderError() {
  const main = document.getElementById('images-main');
  main.innerHTML =
    '<div class="empty">' +
    '<img src="img/svg-icons/folder.svg" alt="" class="empty-icon">' +
    '<div class="empty-title">Could not load the R2 list</div>' +
    '</div>';
}

async function init() {
  try {
    render(await loadR2Items());
  } catch (e) {
    renderError();
  }
}

init();
