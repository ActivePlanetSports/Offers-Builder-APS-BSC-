// pdf-download.js — «Download data & images»: ZIP с data.json и всеми фото одного оффера (общая часть — backup-core.js)

async function downloadOfferBackup(offerId, record, fieldData, btn, statusEl) {
  btn.disabled = true;
  statusEl.textContent = 'Preparing data...';

  const root = safeName(offerId || 'offer');
  const zip  = new ZipWriter();
  const res  = await addOfferToZip(zip, root, record, fieldData, (done, total) => {
    statusEl.textContent = 'Downloading images: ' + done + ' of ' + total;
  });

  saveBlob(zip.build(), root + '-backup.zip');
  statusEl.textContent = 'Done: data and ' + (res.total - res.failed) + ' of ' + res.total + ' images'
    + (res.failed ? '. Failed: ' + res.failed + ' (list in the archive)' : '');
  btn.disabled = false;
}
