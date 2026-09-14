// editor-facility.js — тип базы (Resort / Hotel / Sports Facility), их названия и ссылка на кемп

var FACILITY_NAME_FIELDS = { resort: 'resortName', hotel: 'hotelName', facility: 'facilityName' };

function buildFacilityFields() {
  buildTypeChips();
  buildNameInputs();
  buildCampLink();
  buildLegacyLink();
  buildCityInput();
}

// ── Город (нужен для медиатеки: Тип/Страна/Город/Объект/Категория) ──

function buildCityInput() {
  var input = document.getElementById('input-city');
  if (!input) return;
  input.value = meta.city || '';
  input.addEventListener('input', function() {
    meta.city = input.value;
    scheduleSave();
  });
}

// ── Мульти-select чипсы Type ──

function buildTypeChips() {
  var chips = document.querySelectorAll('#chips-type [data-type]');
  chips.forEach(function(btn) {
    var type = btn.dataset.type;
    btn.classList.toggle('active', meta.types.indexOf(type) !== -1);
    btn.addEventListener('click', function() {
      var idx = meta.types.indexOf(type);
      if (idx === -1) meta.types.push(type); else meta.types.splice(idx, 1);
      btn.classList.toggle('active', meta.types.indexOf(type) !== -1);
      updateNameFieldsVisibility();
      scheduleSave();
    });
  });
  updateNameFieldsVisibility();
}

function updateNameFieldsVisibility() {
  Object.keys(FACILITY_NAME_FIELDS).forEach(function(type) {
    var visible = meta.types.indexOf(type) !== -1;
    var label = document.getElementById('label-' + type + '-name');
    var input = document.getElementById('input-' + type + '-name');
    if (label) label.classList.toggle('hidden', !visible);
    if (input) input.classList.toggle('hidden', !visible);
  });
}

// ── Текстовые поля названий ──

function buildNameInputs() {
  Object.keys(FACILITY_NAME_FIELDS).forEach(function(type) {
    var metaKey = FACILITY_NAME_FIELDS[type];
    var input   = document.getElementById('input-' + type + '-name');
    if (!input) return;
    input.value = meta[metaKey] || '';
    input.addEventListener('input', function() {
      meta[metaKey] = input.value;
      scheduleSave();
    });
  });
}

// ── Camp link + иконка перехода ──

function looksLikeUrl(val) {
  return /^https?:\/\/.+/i.test((val || '').trim());
}

function buildCampLink() {
  var input = document.getElementById('input-camp-link');
  var icon  = document.getElementById('camp-link-icon');
  if (!input || !icon) return;

  input.value = meta.campLink || '';
  updateCampLinkIcon(input.value, icon);

  input.addEventListener('input', function() {
    meta.campLink = input.value;
    updateCampLinkIcon(input.value, icon);
    scheduleSave();
  });
}

function updateCampLinkIcon(val, icon) {
  if (looksLikeUrl(val)) {
    icon.href = val.trim();
    icon.classList.remove('hidden');
  } else {
    icon.classList.add('hidden');
  }
}

// ── Old format link + иконка перехода ──

function buildLegacyLink() {
  var input = document.getElementById('input-legacy-link');
  var icon  = document.getElementById('legacy-link-icon');
  if (!input || !icon) return;

  input.value = meta.legacyLink || '';
  updateCampLinkIcon(input.value, icon);

  input.addEventListener('input', function() {
    meta.legacyLink = input.value;
    updateCampLinkIcon(input.value, icon);
    scheduleSave();
  });
}
