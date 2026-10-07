// backup-core.js — общая часть бэкапа: фото оффера по папкам страниц + data.json в ZIP (страница PDF и каталог)

const DOWNLOAD_PARALLEL = 4;
const BACKUP_R2_BASE    = 'https://pub-7817a8b908464dac92fff779e004895c.r2.dev/';
const BACKUP_PROXY_BASE = 'https://offer-photos-proxy.design-b52.workers.dev/';

function pad2(n) { return String(n).padStart(2, '0'); }
function safeName(s) { return String(s || '').replace(/[\\/:*?"<>|]+/g, '-').trim(); }

function photoExt(url) {
  const m = String(url).split('?')[0].match(/\.([a-z0-9]{2,5})$/i);
  return m ? m[1].toLowerCase() : 'jpg';
}

// Фото из R2 качаем через прокси (у него настроен CORS)
function backupPhotoUrl(url) {
  return url.indexOf(BACKUP_R2_BASE) === 0 ? BACKUP_PROXY_BASE + url.slice(BACKUP_R2_BASE.length) : url;
}

// Фото оффера в порядке страниц и полей: [{ page, field, folder, name, url }]
function collectOfferImages(fieldData) {
  const items = [];
  PAGES.forEach(page => {
    const pageData = fieldData[page.id];
    if (!pageData) return;
    let order = 0;
    (FIELDS[page.id] || []).forEach(f => {
      const url = pageData[f.key];
      if (f.type !== 'photo' || !url) return;
      order++;
      items.push({
        page:   page.id,
        field:  f.key,
        folder: pad2(page.id) + '-' + safeName(page.label),
        name:   pad2(order) + '-' + safeName(f.key) + '.' + photoExt(url),
        url,
      });
    });
  });
  return items;
}

async function fetchPhotoBytes(url) {
  // no-store: прокси не шлёт Vary: Origin, и браузер мог закешировать ответ с чужим разрешением (CORS)
  const res = await fetch(backupPhotoUrl(url), { cache: 'no-store' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return new Uint8Array(await res.arrayBuffer());
}

// Скачать все фото по несколько штук сразу; onProgress(готово, всего); возвращает не скачанные
async function fetchAllPhotos(items, onProgress) {
  let next = 0;
  let done = 0;
  const failed = [];
  async function worker() {
    while (next < items.length) {
      const item = items[next++];
      try { item.bytes = await fetchPhotoBytes(item.url); } catch (e) { failed.push(item); }
      onProgress(++done, items.length);
    }
  }
  await Promise.all(Array.from({ length: DOWNLOAD_PARALLEL }, worker));
  return failed;
}

function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href     = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Добавить оффер в архив: root/data.json, root/<папка страницы>/<фото>, root/не-скачано.txt
async function addOfferToZip(zip, root, record, fieldData, onProgress) {
  const items  = collectOfferImages(fieldData);
  const failed = await fetchAllPhotos(items, onProgress);
  const enc    = new TextEncoder();

  zip.add(root + '/data.json', enc.encode(JSON.stringify(buildOfferBackup(record, fieldData, items), null, 2)));
  items.filter(i => i.bytes).forEach(i => zip.add(root + '/' + i.folder + '/' + i.name, i.bytes));
  if (failed.length) {
    const list = failed.map(i => i.folder + '/' + i.name + '  ' + i.url).join('\n');
    zip.add(root + '/не-скачано.txt', enc.encode(list));
  }
  return { total: items.length, failed: failed.length };
}
