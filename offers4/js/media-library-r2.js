// media-library-r2.js — картинки «Каталога Изображений R2» (другой аккаунт) в медиатеке: список приходит от воркера r2-list

const ML_R2_LIST_URL = 'https://r2-list.vladimir-bcd.workers.dev/';

let mlEmptyFolders = []; // пустые папки R2 (ключи, оканчивающиеся на «/») — только для фильтра папок

// Файл каталога R2 в том же виде, что файл медиатеки; страна, город и объект у него не заданы
function mlParseR2(d) {
  const parts = String(d.key || '').split('/');
  const name  = parts.pop();
  return {
    key: d.key, url: d.url, size: d.size || 0, uploaded: d.uploaded, source: 'r2', folder: parts.join('/'),
    type: '', country: '', city: '', facility: '', category: '', name,
  };
}

async function mlFetchR2List() {
  const res = await fetch(ML_R2_LIST_URL);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const list = await res.json();
  // ключи на «/» — это папки, а не картинки: в карточки не попадают
  mlEmptyFolders = list.filter(d => d.key.endsWith('/')).map(d => d.key.replace(/\/+$/, ''));
  return list.filter(d => !d.key.endsWith('/')).map(mlParseR2).sort((x, y) => x.key.localeCompare(y.key));
}
