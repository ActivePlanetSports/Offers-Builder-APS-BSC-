// backup-import.js — импорт офферов из ZIP-бэкапа (страница PDF): запись в базу + недостающие фото в R2

const IMPORT_MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' };

function importStatus(statusEl, text) { statusEl.textContent = text; }

// Офферы внутри архива: [{ dir, backup }] — по одному на каждый data.json
function findBackupOffers(files) {
  const decoder = new TextDecoder('utf-8');
  const list = [];
  files.forEach((bytes, path) => {
    if (path.split('/').pop() !== 'data.json') return;
    let backup;
    try { backup = JSON.parse(decoder.decode(bytes)); } catch (e) { return; }
    if (!backup || backup.format !== BACKUP_FORMAT || !backup.offer || !backup.offer.id) return;
    list.push({ dir: path.slice(0, path.length - 'data.json'.length), backup });
  });
  return list;
}

// Ключ файла в R2 из ссылки (так же, как был при загрузке); внешние ссылки не восстанавливаем
function r2KeyOf(url) {
  return String(url).indexOf(BACKUP_R2_BASE) === 0 ? decodeURIComponent(url.slice(BACKUP_R2_BASE.length).split('?')[0]) : '';
}

async function photoExists(url) {
  try {
    const res = await fetch(backupPhotoUrl(url), { method: 'HEAD', cache: 'no-store' });
    return res.ok;
  } catch (e) { return false; }
}

// Фото из архива, которых уже нет в R2: [{ img, bytes, key }]
async function findMissingPhotos(files, item) {
  const missing = [];
  for (const img of item.backup.images || []) {
    const key   = r2KeyOf(img.url);
    const bytes = files.get(item.dir + img.file);
    if (!key || !bytes) continue;
    if (!(await photoExists(img.url))) missing.push({ img, bytes, key });
  }
  return missing;
}

async function restorePhotos(missing, statusEl, label) {
  let failed = 0;
  for (let i = 0; i < missing.length; i++) {
    const m = missing[i];
    importStatus(statusEl, label + ': фото ' + (i + 1) + ' из ' + missing.length);
    try {
      const ext  = photoExt(m.key);
      const file = new File([m.bytes], m.key.split('/').pop(), { type: IMPORT_MIME[ext] || 'application/octet-stream' });
      await apiUpload(m.key, file);
    } catch (e) { failed++; }
  }
  return failed;
}

function backupToPayload(backup) {
  const now = new Date().toISOString();
  const o = backup.offer;
  return Object.assign({}, o, {
    data: backup.pages || {},
    created: o.created || now,
    modified: now,
  });
}

// Импорт одного оффера с вопросами пользователю; возвращает текст результата
async function importOneOffer(files, item, existingIds, statusEl) {
  const id = item.backup.offer.id;
  const exists = existingIds.has(id);
  const question = exists
    ? 'Оффер «' + id + '» уже есть в базе. Перезаписать его данными из бэкапа?'
    : 'Оффера «' + id + '» нет в базе. Создать его из бэкапа?';
  if (!window.confirm(question)) return id + ': пропущен';

  importStatus(statusEl, id + ': проверяю фото...');
  const missing = await findMissingPhotos(files, item);
  let restore = false;
  if (missing.length) {
    restore = window.confirm('В R2 нет ' + missing.length + ' фото оффера «' + id + '». Загрузить их из бэкапа?');
  }

  importStatus(statusEl, id + ': сохраняю данные...');
  await apiSave(backupToPayload(item.backup));

  let failed = 0;
  if (restore) failed = await restorePhotos(missing, statusEl, id);
  const photos = missing.length && !restore ? ', без ' + missing.length + ' фото' : '';
  return id + ': готово' + photos + (failed ? ', не загружено фото: ' + failed : '');
}

// За раз импортируем один оффер: если в архиве их несколько, просим ввести id нужного
function pickOneOffer(items) {
  if (items.length === 1) return items[0];
  const ids = items.map(i => i.backup.offer.id);
  const typed = (window.prompt('В архиве офферов: ' + items.length + '. Импортируется один за раз.\n'
    + 'Введи id оффера:\n' + ids.join('\n')) || '').trim();
  const found = items.find(i => i.backup.offer.id === typed);
  if (!found) throw new Error('Оффер с таким id не выбран');
  return found;
}

async function importBackupFile(file, statusEl) {
  const files = readZip(await file.arrayBuffer());
  const items = findBackupOffers(files);
  if (!items.length) throw new Error('В архиве нет бэкапа офферов (data.json)');

  const existingIds = new Set((await apiList()).map(o => o.id));
  return [await importOneOffer(files, pickOneOffer(items), existingIds, statusEl)];
}

function setupBackupImport(btn, input, statusEl) {
  btn.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    btn.disabled = true;
    try {
      const results = await importBackupFile(file, statusEl);
      importStatus(statusEl, results.join('. ') + '. Обнови страницу.');
    } catch (e) {
      importStatus(statusEl, 'Ошибка импорта: ' + e.message);
    }
    btn.disabled = false;
  });
}
