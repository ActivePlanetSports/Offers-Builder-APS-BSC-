// editor-templates.js — переиспользуемые шаблоны отеля (стр. 6,7,8) и спортобъекта (стр. 4,5)

var ACCOM_PAGES    = [6, 7, 8];
var FACILITY_PAGES = [4, 5];

var accomFound    = null; // { facility, version, created } — последний найденный шаблон отеля
var facilityFound = null; // то же для спортобъекта

function templateFacilityKey() {
  return {
    type:     (typeof mediaTypeFolder === 'function')   ? mediaTypeFolder()   : null,
    country:  meta.country,
    city:     meta.city,
    facility: (typeof mediaFacilityName === 'function') ? mediaFacilityName() : null,
  };
}

// ── Общая логика поиска/загрузки/сохранения шаблона секции ──

function buildTemplateBox(cfg) {
  var findBtn = document.getElementById(cfg.findId);
  var loadBtn = document.getElementById(cfg.loadId);
  var saveBtn = document.getElementById(cfg.saveId);
  if (!findBtn || !loadBtn || !saveBtn) return;

  findBtn.addEventListener('click', function() { findTemplate(cfg); });
  loadBtn.addEventListener('click', function() { loadTemplate(cfg); });
  saveBtn.addEventListener('click', function() { saveTemplate(cfg); });

  renderTemplateStatus(cfg);
}

function renderTemplateStatus(cfg) {
  var status  = document.getElementById(cfg.statusId);
  var loadBtn = document.getElementById(cfg.loadId);
  if (!status) return;

  if (meta[cfg.idKey]) {
    status.textContent = 'Подключён шаблон v' + meta[cfg.versionKey];
  } else {
    status.textContent = 'Шаблон не подключён';
  }
  if (loadBtn) loadBtn.disabled = !cfg.found();
}

async function findTemplate(cfg) {
  var status  = document.getElementById(cfg.statusId);
  var loadBtn = document.getElementById(cfg.loadId);
  var key     = templateFacilityKey();
  cfg.setFound(null);
  if (loadBtn) loadBtn.disabled = true;

  if (!key.type || !key.country || !key.city || !key.facility) {
    status.textContent = 'Заполни Type / Country / City / название объекта, чтобы искать шаблон';
    return;
  }

  status.textContent = 'Ищу...';
  try {
    var res   = await apiTemplatesList(cfg.section, key.type, key.country, key.city);
    var match = (res.templates || []).find(function(t) { return t.facility === key.facility; });
    if (match) {
      cfg.setFound(match);
      status.textContent = 'Найден шаблон «' + key.facility + '» v' + match.version;
      if (loadBtn) loadBtn.disabled = false;
    } else {
      status.textContent = 'Шаблона для этого объекта пока нет — можно сохранить новый';
    }
  } catch (e) {
    status.textContent = 'Ошибка поиска: ' + e.message;
  }
}

async function loadTemplate(cfg) {
  var status = document.getElementById(cfg.statusId);
  var key    = templateFacilityKey();
  var found  = cfg.found();
  if (!found) return;

  status.textContent = 'Загружаю...';
  try {
    var row = await apiTemplatesGet(cfg.section, key.type, key.country, key.city, key.facility, found.version);
    if (!row) { status.textContent = 'Шаблон не найден'; return; }
    var data = typeof row.data === 'string' ? JSON.parse(row.data) : (row.data || {});
    cfg.pages.forEach(function(p) { fieldData[p] = data[p] || {}; });

    meta[cfg.idKey]      = row.id;
    meta[cfg.versionKey] = row.version;

    if (cfg.pages.indexOf(currentPage) !== -1) {
      buildFields(currentPage);
      applyToIframe(document.getElementById('slide-frame'), currentPage, fieldData[currentPage] || {}, meta, FIELDS[currentPage]);
    }

    renderTemplateStatus(cfg);
    scheduleSave();
  } catch (e) {
    status.textContent = 'Ошибка загрузки: ' + e.message;
  }
}

async function saveTemplate(cfg) {
  var status = document.getElementById(cfg.statusId);
  var key    = templateFacilityKey();

  if (!key.type || !key.country || !key.city || !key.facility) {
    status.textContent = 'Заполни Type / Country / City / название объекта, чтобы сохранить шаблон';
    return;
  }

  status.textContent = 'Сохраняю...';
  try {
    var data = {};
    cfg.pages.forEach(function(p) { data[p] = fieldData[p] || {}; });

    var result = await apiTemplatesSave({
      section:  cfg.section,
      type:     key.type,
      country:  key.country,
      city:     key.city,
      facility: key.facility,
      data:     data,
    });

    meta[cfg.idKey]      = result.id;
    meta[cfg.versionKey] = result.version;
    cfg.setFound({ facility: key.facility, version: result.version });

    renderTemplateStatus(cfg);
    scheduleSave();
  } catch (e) {
    status.textContent = 'Ошибка сохранения: ' + e.message;
  }
}

// ── Отель (стр. 6-7-8) ──

var accomCfg = {
  section:    'accommodation',
  pages:      ACCOM_PAGES,
  idKey:      'accomTemplateId',
  versionKey: 'accomTemplateVersion',
  statusId:   'status-accom-template',
  findId:     'btn-accom-find',
  loadId:     'btn-accom-load',
  saveId:     'btn-accom-save',
  found:      function()  { return accomFound; },
  setFound:   function(v) { accomFound = v; },
};

function buildAccomTemplateBox() { buildTemplateBox(accomCfg); }

// ── Спортобъект (стр. 4-5) ──

var facilityCfg = {
  section:    'sportfacility',
  pages:      FACILITY_PAGES,
  idKey:      'sportFacTemplateId',
  versionKey: 'sportFacTemplateVersion',
  statusId:   'status-facility-template',
  findId:     'btn-facility-find',
  loadId:     'btn-facility-load',
  saveId:     'btn-facility-save',
  found:      function()  { return facilityFound; },
  setFound:   function(v) { facilityFound = v; },
};

function buildFacilityTemplateBox() { buildTemplateBox(facilityCfg); }
