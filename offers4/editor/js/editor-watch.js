// editor-watch.js — следит, не изменил ли кто-то оффер, пока он открыт; показывает плашку «Оффер изменён кем-то другим»

var WATCH_INTERVAL = 25000;

function hideRemoteBanner() {
  var banner = document.getElementById('remote-banner');
  if (banner) banner.classList.add('hidden');
}

function showRemoteBanner(modified) {
  var banner = document.getElementById('remote-banner');
  var text   = document.getElementById('remote-text');
  if (!banner || !text) return;
  text.textContent = 'Оффер изменён кем-то другим (' + modified + '). Загрузить изменения?'
    + ' Пока вы не решите, автосохранение отключено.';
  banner.classList.remove('hidden');
}

async function checkRemoteChange() {
  if (saveInFlight || remoteChanged || !OFFER_ID) return;
  if (knownModified === null) {
    if (!offerRecord) return;
    knownModified = offerRecord.modified || '';
  }
  try {
    var rec = await apiGet(OFFER_ID);
    if (saveInFlight || !rec || !rec.modified) return;
    if (rec.modified !== knownModified) {
      remoteChanged = true;
      clearTimeout(pendingSave);
      showRemoteBanner(rec.modified);
    }
  } catch (e) {
    // сеть недоступна — проверим в следующий раз
  }
}

function loadRemoteChanges() {
  if (typeof clearDraftLocal === 'function') clearDraftLocal();
  window.location.reload();
}

function setupRemoteWatch() {
  var loadBtn = document.getElementById('remote-load');
  var laterBtn = document.getElementById('remote-later');
  if (loadBtn) loadBtn.addEventListener('click', function() {
    if (window.confirm('Загрузка заменит ваши несохранённые правки. Продолжить?')) loadRemoteChanges();
  });
  if (laterBtn) laterBtn.addEventListener('click', hideRemoteBanner);
  setInterval(checkRemoteChange, WATCH_INTERVAL);
}

setupRemoteWatch();
