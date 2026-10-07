// editor-export.js — кнопка «Export current data» в плашке ошибки сохранения: ZIP с тем, что сейчас в редакторе

async function exportCurrentData(btnId) {
  var btn = document.getElementById(btnId);
  btn.disabled = true;
  try {
    var record = buildSavePayload(new Date().toLocaleString('ru-RU'));
    var root   = safeName(OFFER_ID) + '-unsaved-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    var zip    = new ZipWriter();
    var res    = await addOfferToZip(zip, root, record, record.data, function(done, total) {
      btn.textContent = 'Photos ' + done + ' of ' + total;
    });
    saveBlob(zip.build(), root + '.zip');
    btn.textContent = 'Exported' + (res.failed ? ' (photos not downloaded: ' + res.failed + ')' : ' ✓');
  } catch (e) {
    btn.textContent = 'Export failed: ' + e.message;
  }
  btn.disabled = false;
  setTimeout(function() { btn.textContent = 'Export current data'; }, 4000);
}

var exportBtn = document.getElementById('save-error-export');
if (exportBtn) exportBtn.addEventListener('click', function() { exportCurrentData('save-error-export'); });

var remoteExportBtn = document.getElementById('remote-export');
if (remoteExportBtn) remoteExportBtn.addEventListener('click', function() { exportCurrentData('remote-export'); });
