// media-library-grid.js — карточки медиатеки: путь Тип/Страна/Город/Объект/Категория разбирается из ключа файла

const ML_PROXY_BASE = 'https://offer-photos-proxy.design-b52.workers.dev/';
const ML_PATH_PARTS = 6; // Type / Country / City / Facility / Category / файл

function mlEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

// Файл из общей медиатеки: { key, url, size, type, country, city, facility, category, name }; чужие ключи — null
function mlParseFile(file) {
  const parts = String(file.key || '').split('/');
  if (parts.length !== ML_PATH_PARTS) return null;
  return {
    key: file.key, url: file.url, size: file.size || 0, uploaded: file.uploaded,
    type: parts[0], country: parts[1], city: parts[2], facility: parts[3], category: parts[4], name: parts[5],
  };
}

function mlFormatDate(iso) {
  const d = new Date(iso);
  if (!iso || isNaN(d)) return '—';
  return d.toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

// В R2 хранится одна дата записи файла: она и «создан», и «обновлён» (новая загрузка = новый файл)
function mlDatesHtml(f) {
  const d = mlFormatDate(f.uploaded);
  return '<div class="ml-photo-meta"><span class="ml-meta-label">Created:</span> ' + d + '</div>'
    + '<div class="ml-photo-meta"><span class="ml-meta-label">Updated:</span> ' + d + '</div>';
}

function mlPhotoPageUrl(f) { return 'photo.html?key=' + encodeURIComponent(f.key); }

function mlHas(v) { return v ? mlEsc(v) : '<span class="ml-missing">—</span>'; }

function mlCardInfoHtml(f) {
  const objLabel = f.type === 'Accommodation' ? 'Accommodation' : 'Facility';
  return '<div class="ml-photo-tags"><span class="ml-photo-tag">' + mlEsc(f.type) + '</span>'
    + '<span class="ml-photo-tag">' + mlEsc(f.category) + '</span></div>'
    + '<div class="ml-photo-meta"><span class="ml-meta-label">Country:</span> ' + mlHas(f.country) + '</div>'
    + '<div class="ml-photo-meta"><span class="ml-meta-label">City:</span> ' + mlHas(f.city) + '</div>'
    + '<div class="ml-photo-meta"><span class="ml-meta-label">' + objLabel + ':</span> ' + mlHas(f.facility) + '</div>';
}

// Скачать оригинал через прокси (у него настроен CORS); no-store — см. pdf-download.js
async function mlDownloadOriginal(f, btn) {
  const label = btn.textContent;
  btn.disabled    = true;
  btn.textContent = '...';
  try {
    const res = await fetch(ML_PROXY_BASE + encodeURI(f.key), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const blobUrl = URL.createObjectURL(await res.blob());
    const a = document.createElement('a');
    a.href     = blobUrl;
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  } catch (e) {
    window.open(f.url, '_blank', 'noopener');
  }
  btn.disabled    = false;
  btn.textContent = label;
}

const ML_COPY_TIP = 'Copies the public file link: paste it into MODX, an email or a chat /\n'
  + 'Копирует публичную ссылку на файл: вставьте её в MODX, письмо или чат';

function mlCopyButtonHtml() {
  return '<div class="ml-photo-actions"><button class="ml-photo-btn ml-copy-link ml-tip" data-tip="'
    + ML_COPY_TIP + '">Copy link</button></div>';
}

async function mlCopyLink(f, btn) {
  try {
    await navigator.clipboard.writeText(f.url);
    btn.textContent = 'Copied ✓';
  } catch (e) {
    btn.textContent = 'Copy failed';
  }
  setTimeout(() => { btn.textContent = 'Copy link'; }, 1500);
}

function mlRenderCard(f) {
  const format = (f.name.split('.').pop() || '').toUpperCase();
  const sizeKb = Math.round(f.size / 1024);

  const card = document.createElement('div');
  card.className = 'ml-photo-card';
  card.innerHTML =
    '<a class="ml-photo-thumb" href="' + mlEsc(mlPhotoPageUrl(f)) + '"' + (mlPickerMode ? ' target="_blank"' : '')
    + ' title="Open photo page"><img src="' + mlEsc(f.url) + '" alt="" loading="lazy"></a>' +
    '<div class="ml-photo-name">' + mlEsc(f.name) + '</div>' +
    mlCardInfoHtml(f) +
    mlDatesHtml(f) +
    mlUsageHtml(f.key) +
    '<div class="ml-photo-info"><span class="ml-photo-dims">… px</span> · ' + format + ' · ' + sizeKb + ' KB</div>' +
    '<div class="ml-photo-actions"><a class="ml-photo-btn" href="' + mlEsc(f.url)
    + '" target="_blank" rel="noopener">Open full size</a>'
    + '<button class="ml-photo-btn ml-photo-download">Download original</button></div>' +
    (mlPickerMode ? '<button class="ml-photo-select">Выбрать это фото</button>' : mlCopyButtonHtml());

  const img = card.querySelector('img');
  img.addEventListener('load', () => {
    card.querySelector('.ml-photo-dims').textContent = img.naturalWidth + ' × ' + img.naturalHeight + ' px';
  });
  img.addEventListener('error', () => { card.querySelector('.ml-photo-dims').textContent = 'no preview'; });

  const dl = card.querySelector('.ml-photo-download');
  dl.addEventListener('click', () => mlDownloadOriginal(f, dl));

  const copy = card.querySelector('.ml-copy-link');
  if (copy) copy.addEventListener('click', () => mlCopyLink(f, copy));

  const select = card.querySelector('.ml-photo-select');
  if (select) select.addEventListener('click', () => {
    if (window.opener) window.opener.postMessage({ source: 'media-library', url: f.url }, '*');
    window.close();
  });
  return card;
}

function renderGrid(files) {
  const grid = document.getElementById('ml-grid');
  grid.innerHTML = '';
  if (!files.length) {
    grid.innerHTML = '<div class="ml-empty">Фото по этим фильтрам нет.</div>';
    return;
  }
  files.forEach(f => grid.appendChild(mlRenderCard(f)));
}
