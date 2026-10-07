// editor-templates.js — копирование страниц из другого оффера: спортсооружение (стр. 4-5) и место проживания (стр. 6-7-8)
// Выбираешь оффер из списка, жмёшь «Применить» — его страницы копируются в текущий оффер

var ACCOM_PAGES    = [6, 7, 8];
var FACILITY_PAGES = [4, 5];

// ── Общая логика выбора и копирования страниц ──

function buildCopyBox(cfg) {
  var selectEl = document.getElementById(cfg.selectId);
  var applyBtn = document.getElementById(cfg.applyId);
  if (!selectEl || !applyBtn) return;

  selectEl.addEventListener('change', function() { applyBtn.disabled = !selectEl.value; });
  applyBtn.addEventListener('click', function() { applyFromOffer(cfg); });
  refreshOfferList(cfg);
}

// Название объекта оффера: сооружение или отель (курорт) — то, что заполнено в панели
function objectNameOf(o, cfg) {
  var name = cfg.section === 'sportfacility' ? o.facilityName : (o.hotelName || o.resortName);
  return (name || '').trim();
}

// Офферы, у которых заполнены нужные страницы (кроме текущего)
async function refreshOfferList(cfg) {
  var selectEl = document.getElementById(cfg.selectId);
  var applyBtn = document.getElementById(cfg.applyId);
  var status   = document.getElementById(cfg.statusId);
  try {
    var all = await apiList();
    cfg.offers = all.filter(function(o) { return o.id !== OFFER_ID && offerHasPages(o, cfg.pages); });
  } catch (e) {
    cfg.offers = [];
    if (status) status.textContent = 'Ошибка списка офферов: ' + e.message;
  }

  var labels = cfg.offers.map(function(o) {
    var obj = objectNameOf(o, cfg);
    return { id: o.id, text: (obj ? obj + ' · ' : '') + (o.name || o.id) };
  }).sort(function(a, b) { return a.text.localeCompare(b.text); });

  selectEl.innerHTML = '';
  var first = document.createElement('option');
  first.value       = '';
  first.textContent = labels.length ? 'Выбрать оффер...' : 'Нет офферов с заполненными страницами';
  selectEl.appendChild(first);
  labels.forEach(function(l) {
    var opt = document.createElement('option');
    opt.value       = l.id;
    opt.textContent = l.text;
    selectEl.appendChild(opt);
  });
  applyBtn.disabled = true;
}

// Копия страниц выбранного оффера в текущий; сам источник не меняется
function applyFromOffer(cfg) {
  var selectEl = document.getElementById(cfg.selectId);
  var applyBtn = document.getElementById(cfg.applyId);
  var status   = document.getElementById(cfg.statusId);
  var source   = (cfg.offers || []).find(function(o) { return o.id === selectEl.value; });
  if (!source) return;

  var sourceName = source.name || source.id;
  var ok = window.confirm('Внимание! Это действие перепишет ' + cfg.pagesLabel + ' в этом оффере'
    + ' данными из «' + sourceName + '». Вы уверены?');
  if (!ok) return;

  var data = offerPagesData(source);
  cfg.pages.forEach(function(p) { fieldData[p] = JSON.parse(JSON.stringify(data[p] || {})); });

  if (cfg.pages.indexOf(currentPage) !== -1) {
    buildFields(currentPage);
    applyToIframe(document.getElementById('slide-frame'), currentPage, fieldData[currentPage] || {}, meta, FIELDS[currentPage]);
  }

  status.textContent = 'Страницы скопированы из «' + sourceName + '»';
  selectEl.value    = '';
  applyBtn.disabled = true;
  scheduleSave();
}

// Ссылка на каталог секции: полный адрес в поле и кнопка «открыть»
function fillTemplatesLink(inputId, iconId, page) {
  var input = document.getElementById(inputId);
  var icon  = document.getElementById(iconId);
  if (!input || !icon) return;
  var href = new URL('../' + page, window.location.href).href;
  input.value = href;
  icon.href   = href;
}

// ── Отель (стр. 6-7-8) ──

var accomCfg = {
  section:    'accommodation',
  pages:      ACCOM_PAGES,
  pagesLabel: 'страницы 6, 7 и 8 (место проживания)',
  statusId:   'status-accom-template',
  selectId:   'select-accom-template',
  applyId:    'btn-accom-apply',
  offers:     [],
};

function buildAccomTemplateBox() {
  buildCopyBox(accomCfg);
  fillTemplatesLink('input-accom-templates-link', 'accom-templates-icon', 'templates-hotel.html');
}

// ── Спортсооружение (стр. 4-5) ──

var facilityCfg = {
  section:    'sportfacility',
  pages:      FACILITY_PAGES,
  pagesLabel: 'страницы 4 и 5 (спортивное сооружение)',
  statusId:   'status-facility-template',
  selectId:   'select-facility-template',
  applyId:    'btn-facility-apply',
  offers:     [],
};

function buildFacilityTemplateBox() {
  buildCopyBox(facilityCfg);
  fillTemplatesLink('input-facility-templates-link', 'facility-templates-icon', 'templates-facility.html');
}
