// editor-templates.js — переиспользуемые шаблоны отеля (стр. 6,7,8). Спортобъект (стр. 4,5) — следующим шагом.

var ACCOM_PAGES  = [6, 7, 8];
var accomFound   = null; // { facility, version, created } — последний найденный шаблон по текущему ключу

function templateFacilityKey() {
  return {
    type:     (typeof mediaTypeFolder === 'function')   ? mediaTypeFolder()   : null,
    country:  meta.country,
    city:     meta.city,
    facility: (typeof mediaFacilityName === 'function') ? mediaFacilityName() : null,
  };
}

function buildAccomTemplateBox() {
  var findBtn = document.getElementById('btn-accom-find');
  var loadBtn = document.getElementById('btn-accom-load');
  var saveBtn = document.getElementById('btn-accom-save');
  if (!findBtn || !loadBtn || !saveBtn) return;

  findBtn.addEventListener('click', findAccomTemplate);
  loadBtn.addEventListener('click', loadAccomTemplate);
  saveBtn.addEventListener('click', saveAccomTemplate);

  renderAccomStatus();
}

function renderAccomStatus() {
  var status  = document.getElementById('status-accom-template');
  var loadBtn = document.getElementById('btn-accom-load');
  if (!status) return;

  if (meta.accomTemplateId) {
    status.textContent = 'Подключён шаблон v' + meta.accomTemplateVersion;
  } else {
    status.textContent = 'Шаблон не подключён';
  }
  if (loadBtn) loadBtn.disabled = !accomFound;
}

async function findAccomTemplate() {
  var status = document.getElementById('status-accom-template');
  var loadBtn = document.getElementById('btn-accom-load');
  var key = templateFacilityKey();
  accomFound = null;
  if (loadBtn) loadBtn.disabled = true;

  if (!key.type || !key.country || !key.city || !key.facility) {
    status.textContent = 'Заполни Type / Country / City / название объекта, чтобы искать шаблон';
    return;
  }

  status.textContent = 'Ищу...';
  try {
    var res = await apiTemplatesList('accommodation', key.type, key.country, key.city);
    var match = (res.templates || []).find(function(t) { return t.facility === key.facility; });
    if (match) {
      accomFound = match;
      status.textContent = 'Найден шаблон «' + key.facility + '» v' + match.version;
      if (loadBtn) loadBtn.disabled = false;
    } else {
      status.textContent = 'Шаблона для этого объекта пока нет — можно сохранить новый';
    }
  } catch (e) {
    status.textContent = 'Ошибка поиска: ' + e.message;
  }
}

async function loadAccomTemplate() {
  var status = document.getElementById('status-accom-template');
  var key = templateFacilityKey();
  if (!accomFound) return;

  status.textContent = 'Загружаю...';
  try {
    var row = await apiTemplatesGet('accommodation', key.type, key.country, key.city, key.facility, accomFound.version);
    if (!row) { status.textContent = 'Шаблон не найден'; return; }
    var data = typeof row.data === 'string' ? JSON.parse(row.data) : (row.data || {});
    ACCOM_PAGES.forEach(function(p) { fieldData[p] = data[p] || {}; });

    meta.accomTemplateId      = row.id;
    meta.accomTemplateVersion = row.version;

    if (ACCOM_PAGES.indexOf(currentPage) !== -1) {
      buildFields(currentPage);
      applyToIframe(document.getElementById('slide-frame'), currentPage, fieldData[currentPage] || {}, meta, FIELDS[currentPage]);
    }

    renderAccomStatus();
    scheduleSave();
  } catch (e) {
    status.textContent = 'Ошибка загрузки: ' + e.message;
  }
}

async function saveAccomTemplate() {
  var status = document.getElementById('status-accom-template');
  var key = templateFacilityKey();

  if (!key.type || !key.country || !key.city || !key.facility) {
    status.textContent = 'Заполни Type / Country / City / название объекта, чтобы сохранить шаблон';
    return;
  }

  status.textContent = 'Сохраняю...';
  try {
    var data = {};
    ACCOM_PAGES.forEach(function(p) { data[p] = fieldData[p] || {}; });

    var result = await apiTemplatesSave({
      section:  'accommodation',
      type:     key.type,
      country:  key.country,
      city:     key.city,
      facility: key.facility,
      data:     data,
    });

    meta.accomTemplateId      = result.id;
    meta.accomTemplateVersion = result.version;
    accomFound = { facility: key.facility, version: result.version };

    renderAccomStatus();
    scheduleSave();
  } catch (e) {
    status.textContent = 'Ошибка сохранения: ' + e.message;
  }
}
