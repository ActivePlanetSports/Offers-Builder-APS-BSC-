// photo-page.js — карточка одной картинки из R2: ?key=Type/Country/City/Facility/Category/file.jpg

const photoParams = new URLSearchParams(location.search);
const photoKey   = photoParams.get('key') || '';
const photoSrc   = photoParams.get('src') || '';

// Файл из списка R2 по точному ключу; ключи не по схеме медиатеки тоже показываем (без страны, города и объекта)
async function photoLoadFile() {
  if (photoSrc === 'r2') return (await mlFetchR2List()).find(f => f.key === photoKey) || null;
  const res  = await fetch(API + '/api/photos-list?prefix=' + encodeURIComponent(photoKey));
  const data = await res.json();
  const file = (data.files || []).find(f => f.key === photoKey);
  if (!file) return null;
  return mlParseFile(file) || {
    key: file.key, url: file.url, size: file.size || 0, uploaded: file.uploaded,
    type: '', country: '', city: '', facility: '', category: '', name: file.key.split('/').pop(),
  };
}

function photoRender(f) {
  const format = (f.name.split('.').pop() || '').toUpperCase();
  const main = document.getElementById('photo-main');
  main.innerHTML =
    '<div class="photo-view"><img id="photo-img" src="' + mlEsc(f.url) + '" alt=""></div>' +
    '<div class="photo-info">' +
      '<div class="photo-name">' + mlEsc(f.name) + '</div>' +
      '<div class="photo-path">' + mlEsc(f.key) + '</div>' +
      mlCardInfoHtml(f) +
      '<div class="ml-photo-info"><span id="photo-dims">… px</span> · ' + format + ' · '
        + Math.round(f.size / 1024) + ' KB</div>' +
      mlDatesHtml(f) +
      mlUsageHtml(f.key) +
      '<div class="photo-actions"><a class="photo-btn" href="' + mlEsc(f.url) + '" target="_blank" rel="noopener">'
        + 'Open full size</a><button class="photo-btn" id="photo-download">Download original</button></div>' +
      '<div class="photo-actions"><button class="photo-btn ml-copy-link ml-tip" id="photo-copy" data-tip="'
        + ML_COPY_TIP + '">Copy link</button></div>' +
    '</div>';

  const img = document.getElementById('photo-img');
  img.addEventListener('load', () => {
    document.getElementById('photo-dims').textContent = img.naturalWidth + ' × ' + img.naturalHeight + ' px';
  });
  img.addEventListener('error', () => { document.getElementById('photo-dims').textContent = 'no preview'; });
  const dl = document.getElementById('photo-download');
  dl.addEventListener('click', () => mlDownloadOriginal(f, dl));
  const copy = document.getElementById('photo-copy');
  copy.addEventListener('click', () => mlCopyLink(f, copy));
}

async function photoInit() {
  const main = document.getElementById('photo-main');
  if (!photoKey) { main.innerHTML = '<div class="photo-empty">Не указана картинка.</div>'; return; }
  try {
    let offers = [];
    try { offers = await apiList(); } catch (e) { offers = []; }
    mlBuildUsage(offers);
    const file = await photoLoadFile();
    if (!file) { main.innerHTML = '<div class="photo-empty">Картинка не найдена в R2.</div>'; return; }
    document.title = file.name + ' · ActivePlanet';
    photoRender(file);
  } catch (e) {
    main.innerHTML = '<div class="photo-empty">Ошибка загрузки: ' + mlEsc(e.message) + '</div>';
  }
}

photoInit();
