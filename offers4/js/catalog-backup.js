// catalog-backup.js — кнопка «Скачать бэкап» в каталоге: все не тестовые офферы одним ZIP (по папке на оффер)

let backupRunning = false;

function realOffers(list) {
  return list.filter(o => !o.isTest);
}

// Вызывается из catalog2.js после загрузки списка офферов
function updateBackupButton(list) {
  const el = document.getElementById('backup-count');
  if (el) el.textContent = '(' + realOffers(list).length + ')';
}

function backupStatus(text) {
  const el = document.getElementById('backup-status');
  el.textContent = text;
  el.classList.toggle('hidden', !text);
}

function backupDateStamp() {
  const d = new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

async function downloadAllBackup() {
  if (backupRunning) return;
  backupRunning = true;
  const btn = document.getElementById('btn-backup');
  btn.disabled = true;

  try {
    backupStatus('Загружаю список офферов...');
    const list = realOffers(await apiList());
    const root = 'offers-backup-' + backupDateStamp();
    const zip  = new ZipWriter();
    const index = [];
    let photos = 0;
    let failed = 0;

    for (let i = 0; i < list.length; i++) {
      const o    = list[i];
      const base = 'Оффер ' + (i + 1) + ' из ' + list.length + ' · ';
      backupStatus(base + (o.name || o.id));
      const res = await addOfferToZip(zip, root + '/' + safeName(o.id), o, safeParseJSON(o.data), (done, total) => {
        backupStatus(base + 'фото ' + done + ' из ' + total);
      });
      photos += res.total;
      failed += res.failed;
      index.push({ id: o.id, name: o.name, brand: o.brand, sport: o.sport, country: o.country,
        modified: o.modified, images: res.total, failed: res.failed });
    }

    zip.add(root + '/index.json', new TextEncoder().encode(JSON.stringify({
      exported: new Date().toISOString(), offers: index.length, images: photos, failed, list: index,
    }, null, 2)));

    backupStatus('Собираю архив...');
    saveBlob(zip.build(), root + '.zip');
    backupStatus('Готово: офферов ' + list.length + ', фото ' + (photos - failed) + ' из ' + photos
      + (failed ? '. Не скачано: ' + failed + ' (списки в папках офферов)' : ''));
  } catch (e) {
    backupStatus('Ошибка бэкапа: ' + e.message);
  }

  btn.disabled  = false;
  backupRunning = false;
}

document.getElementById('btn-backup').addEventListener('click', downloadAllBackup);
