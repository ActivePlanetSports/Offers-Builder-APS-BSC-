// editor-draft.js — локальный черновик несохранённых изменений (localStorage)
// Резервная защита на случай, если сохранение на сервер не сработало (например,
// сеть недоступна или сервер вернул ошибку). Черновик пишется в браузер при
// каждом изменении поля и не зависит от успеха запроса apiSave().

var DRAFT_KEY = 'offerDraft:' + OFFER_ID;

// Сохраняет текущее состояние редактора локально в браузер.
// Вызывается из scheduleSave() при каждом изменении поля — не ждёт сервера.
function saveDraftLocal() {
  if (!OFFER_ID) return;
  try {
    var nameInput = document.getElementById('offer-title');
    var draft = {
      savedAt:   Date.now(),
      offerId:   OFFER_ID,
      name:      (nameInput && nameInput.value.trim()) || OFFER_ID,
      meta:      meta,
      roomType:  roomType,
      fieldData: fieldData,
      confirmed: confirmedFields,
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch (e) {
    // localStorage может быть недоступен (приватный режим, переполнение) — не критично
    console.warn('Draft save failed:', e);
  }
}

// Удаляет локальный черновик — вызывается после успешного сохранения на сервер.
function clearDraftLocal() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch (e) {
    console.warn('Draft clear failed:', e);
  }
}

function readDraftLocal() {
  try {
    var raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

// Разбирает формат "DD.MM.YYYY, HH:MM", в котором хранится offerRecord.modified.
function serverModifiedMs() {
  if (!offerRecord || !offerRecord.modified) return 0;
  var m = /^(\d{2})\.(\d{2})\.(\d{4}),\s*(\d{2}):(\d{2})$/.exec(offerRecord.modified);
  if (!m) return 0;
  var d = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]);
  return d.getTime();
}

// Показывает баннер «Восстановить», если локальный черновик новее, чем
// последнее успешное сохранение на сервере. Вызывается из init() в editor.js
// после того, как offerRecord уже загружен.
function checkForDraftAndShowBanner() {
  var draft = readDraftLocal();
  if (!draft) return;

  var serverMs = serverModifiedMs();
  if (draft.savedAt <= serverMs) {
    // Сервер уже содержит более свежие данные — черновик устарел, он не нужен
    clearDraftLocal();
    return;
  }

  var banner = document.getElementById('draft-restore-banner');
  var text   = document.getElementById('draft-restore-text');
  if (!banner || !text) return;

  var when = new Date(draft.savedAt).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  text.textContent = '⚠ Найден несохранённый черновик от ' + when + ' — новее последнего сохранения на сервере.';
  banner.classList.remove('hidden');

  var restoreBtn = document.getElementById('draft-restore-btn');
  var discardBtn = document.getElementById('draft-discard-btn');
  if (restoreBtn) restoreBtn.onclick = function() { restoreDraftAsNewOffer(draft); };
  if (discardBtn) discardBtn.onclick = function() {
    clearDraftLocal();
    banner.classList.add('hidden');
  };
}

// Восстанавливает черновик как НОВЫЙ оффер (новый ID), не трогая оригинальную
// запись — так мы точно ничего не затираем, даже если черновик неполный.
async function restoreDraftAsNewOffer(draft) {
  var btn  = document.getElementById('draft-restore-btn');
  var text = document.getElementById('draft-restore-text');
  if (btn) { btn.disabled = true; btn.textContent = 'Восстановление...'; }

  var newId = draft.offerId + '-restored-' + Date.now();
  var now = new Date().toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  var m = draft.meta || {};

  var payload = {
    id:       newId,
    name:     (draft.name || draft.offerId) + ' (restored)',
    manager:  m.manager,
    country:  m.country,
    lang:     m.lang,
    sport:    m.sport,
    brand:    m.brand,
    base:     m.base,
    seasons:  m.seasons,
    roomType: draft.roomType,
    version:  m.version,
    types:        m.types,
    resortName:   m.resortName,
    hotelName:    m.hotelName,
    facilityName: m.facilityName,
    campLink:     m.campLink,
    legacyLink:   m.legacyLink,
    isTest:       m.isTest,
    city:         m.city,
    accomTemplateId:         m.accomTemplateId,
    accomTemplateVersion:    m.accomTemplateVersion,
    sportFacTemplateId:      m.sportFacTemplateId,
    sportFacTemplateVersion: m.sportFacTemplateVersion,
    data:      draft.fieldData,
    confirmed: draft.confirmed,
    created:   now,
    modified:  now,
  };

  try {
    await apiSave(payload);
    clearDraftLocal();
    if (text) text.textContent = '✓ Восстановлено как новый оффер: ' + newId + '. Открой его из каталога.';
    if (btn)  btn.textContent = 'Готово ✓';
  } catch (e) {
    if (btn)  { btn.disabled = false; btn.textContent = 'Восстановить'; }
    if (text) text.textContent = '⚠ Не удалось восстановить: ' + e.message;
  }
}

var draftBannerCloseBtn = document.getElementById('draft-discard-btn');
if (draftBannerCloseBtn) {
  // на случай если баннер уже виден — обработчик перезапишется в checkForDraftAndShowBanner
  draftBannerCloseBtn.addEventListener('click', function() {
    var banner = document.getElementById('draft-restore-banner');
    if (banner) banner.classList.add('hidden');
  });
}
