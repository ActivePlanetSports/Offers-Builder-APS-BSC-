// editor.js — core editor logic

// ── URL params ──

var params   = new URLSearchParams(location.search);
var OFFER_ID = params.get('offer')   || '';
var MANAGER  = params.get('manager') || 'oleg';
var COUNTRY  = params.get('country') || 'slovenia';
var LANG     = params.get('lang')    || 'EN';
var CREATED  = params.get('created') || '';

var meta = { sport: 'football', manager: MANAGER, country: COUNTRY, lang: LANG, brand: 'aps', base: '', city: '', seasons: [], version: 'full', types: [], resortName: '', hotelName: '', facilityName: '', campLink: '', legacyLink: '', isTest: false, accomTemplateId: '', accomTemplateVersion: null, sportFacTemplateId: '', sportFacTemplateVersion: null };
var fieldData        = {};   // { pageNum: { key: value, ... } }
var confirmedFields  = {};   // { pageNum: { key: true } } — badge confirmed state
var currentPage  = 1;
var offerRecord  = null;
var lastSavePayload = null;
var saveInFlight   = false;
var knownModified  = null;
var remoteChanged  = false;
var roomType     = 'double'; // page 2 variant
var pendingApply = null;
var pendingSave  = null;

// ── Country display names ──

var COUNTRY_NAMES = {
  cyprus: 'Cyprus', denmark: 'Denmark', estonia: 'Estonia', finland: 'Finland',
  germany: 'Germany', hungary: 'Hungary', ireland: 'Ireland', italy: 'Italy',
  poland: 'Poland', portugal: 'Portugal', slovakia: 'Slovakia', slovenia: 'Slovenia',
  spain: 'Spain', ukraine: 'Ukraine', albania: 'Albania',
  austria: 'Austria', belgium: 'Belgium', croatia: 'Croatia', france: 'France',
  greece: 'Greece', malta: 'Malta', montenegro: 'Montenegro', netherlands: 'Netherlands',
  romania: 'Romania', sanmarino: 'San Marino', serbia: 'Serbia', switzerland: 'Switzerland',
  czechrepublic: 'Czech Republic', bulgaria: 'Bulgaria',
  majorca: 'Majorca', tenerife: 'Tenerife',
  egypt: 'Egypt', ethiopia: 'Ethiopia', mauritius: 'Mauritius', southafrica: 'South Africa',
  morocco: 'Morocco', tunisia: 'Tunisia',
  turkey: 'Turkey', singapore: 'Singapore', thailand: 'Thailand',
  qatar: 'Qatar', uae: 'UAE', armenia: 'Armenia', azerbaijan: 'Azerbaijan',
  usa: 'USA',
};

function autoFillCountry(countryKey) {
  var name = COUNTRY_NAMES[countryKey] || (countryKey.charAt(0).toUpperCase() + countryKey.slice(1));

  // Auto-fill country-name in fieldData (apply happens via loadSlide onload)
  if (!fieldData[1]) fieldData[1] = {};
  fieldData[1]['country-name'] = name;
  var countryInput = document.getElementById('field-1-country-name');
  if (countryInput) countryInput.value = name;

  // Подсветить поле City как подсказку, только если оно пустое
  var cityInput = document.getElementById('field-1-city');
  if (cityInput && !cityInput.value.trim()) {
    cityInput.classList.add('field-input--hint');
    cityInput.addEventListener('focus', function onFocus() {
      cityInput.classList.remove('field-input--hint');
      cityInput.removeEventListener('focus', onFocus);
    }, { once: true });
  }
}

// ── Continent country counts ──

function updateContinentCounts() {
  document.querySelectorAll('[data-continent-label]').forEach(function(label) {
    var continent = label.dataset.continentLabel;
    var chips = document.querySelector('[data-continent="' + continent + '"]');
    if (!chips) return;
    var count = chips.querySelectorAll('[data-country]').length;
    var name = label.dataset.continentName || label.textContent.replace(/\s*\(\d+\)$/, '').trim();
    label.dataset.continentName = name;
    label.textContent = count > 0 ? name + ' (' + count + ')' : name;
  });
}

// ── Sport detection from offer ID ──

function detectSport(id) {
  var s = (id || '').toLowerCase();
  if (s.indexOf('swimming')  >= 0) return 'swimming';
  if (s.indexOf('athletics') >= 0) return 'athletics';
  if (s.indexOf('basketball')>= 0) return 'basketball';
  return 'football';
}

// ── Auto PDF title ──

function autoTitleValue() {
  var brand   = (offerRecord && offerRecord.brand) || 'aps';
  var sport   = meta.sport   || 'football';
  var country = meta.country || 'slovenia';
  var lang    = meta.lang    || 'EN';
  var CAP = function(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };
  return (sport + '-' + country + '-' + new Date().getFullYear() + '-' + lang).toLowerCase();
}

function autoTitle() {
  var titleEl = document.getElementById('offer-title');
  if (titleEl && !titleEl._edited) titleEl.value = autoTitleValue();
}

// ── Init ──

// Списки в базе бывают завёрнуты в JSON несколько раз — разворачиваем до массива
function parseDeepList(v) {
  var val = v;
  for (var i = 0; i < 10 && typeof val === 'string'; i++) {
    try { val = JSON.parse(val); } catch (e) { return []; }
  }
  return Array.isArray(val) ? val : [];
}

async function init() {
  var titleEl = document.getElementById('offer-title');
  if (titleEl) {
    titleEl.value = OFFER_ID || '';
    titleEl.addEventListener('input', function() {
      this._edited = this.value.trim() !== '';
    });
  }

  meta.sport = detectSport(OFFER_ID);

  try {
    offerRecord = await apiGet(OFFER_ID);
    if (offerRecord) {
      if (offerRecord.sport)   meta.sport   = offerRecord.sport;
      if (offerRecord.manager) meta.manager = offerRecord.manager;
      if (offerRecord.country) meta.country = offerRecord.country;
      if (offerRecord.lang)    meta.lang    = offerRecord.lang;
      if (offerRecord.brand)    meta.brand   = offerRecord.brand;
      if (offerRecord.base)     meta.base    = offerRecord.base;
      if (offerRecord.seasons)  meta.seasons = parseDeepList(offerRecord.seasons);
      if (offerRecord.roomType) roomType     = offerRecord.roomType;
      if (offerRecord.version) meta.version  = offerRecord.version;
      if (offerRecord.types)        meta.types        = parseDeepList(offerRecord.types);
      if (offerRecord.resortName)   meta.resortName   = offerRecord.resortName;
      if (offerRecord.hotelName)    meta.hotelName    = offerRecord.hotelName;
      if (offerRecord.facilityName) meta.facilityName = offerRecord.facilityName;
      if (offerRecord.campLink)     meta.campLink     = offerRecord.campLink;
      if (offerRecord.legacyLink)   meta.legacyLink   = offerRecord.legacyLink;
      if (offerRecord.isTest)       meta.isTest       = !!offerRecord.isTest;
      if (offerRecord.city)         meta.city         = offerRecord.city;
      if (offerRecord.accomTemplateId)      meta.accomTemplateId      = offerRecord.accomTemplateId;
      if (offerRecord.accomTemplateVersion) meta.accomTemplateVersion = offerRecord.accomTemplateVersion;
      if (offerRecord.sportFacTemplateId)      meta.sportFacTemplateId      = offerRecord.sportFacTemplateId;
      if (offerRecord.sportFacTemplateVersion) meta.sportFacTemplateVersion = offerRecord.sportFacTemplateVersion;
      if (offerRecord.data) {
        fieldData = safeParseJSON(offerRecord.data);
      }
      if (offerRecord.confirmed) {
        confirmedFields = safeParseJSON(offerRecord.confirmed);
      }
      // Восстановить сохранённое имя файла
      if (offerRecord.name && titleEl) {
        titleEl.value = offerRecord.name;
      }
    }
  } catch (e) {
    console.warn('Could not load offer:', e);
  }

  buildPageNav();
  selectPage(1);
  scaleSlide();
  buildRightPanel();
  buildVersionChips();
  buildFacilityFields();
  if (typeof citySyncFromData === 'function') citySyncFromData();
  buildAccomTemplateBox();
  buildFacilityTemplateBox();
  // Always sync country-name from meta.country on load
  autoFillCountry(meta.country);

  // Проверяем, нет ли в браузере более свежего несохранённого черновика
  if (typeof checkForDraftAndShowBanner === 'function') checkForDraftAndShowBanner();
}

// ── Page nav ──

function visiblePages() {
  var ids = versionPageIds(meta.version);
  return ids ? PAGES.filter(function(p) { return ids.indexOf(p.id) !== -1; }) : PAGES;
}

// Страница активна в навигации, только если есть поля не под замочком (заголовок под замочком не считается)
function hasLiveFields(id) {
  return (FIELDS[id] || []).some(function(f) { return f.type !== 'section' && !f.locked; });
}

function buildPageNav() {
  var nav = document.getElementById('page-nav');
  nav.innerHTML = '';
  visiblePages().forEach(function(p, i) {
    var btn = document.createElement('button');
    btn.className   = 'nav-page' + ((p.readOnly || !hasLiveFields(p.id)) ? ' nav-page--empty' : '');
    btn.id          = 'nav-p' + p.id;
    var numEl = document.createElement('span');
    numEl.className   = 'nav-num';
    numEl.textContent = meta.version !== 'full' ? (i + 1) : p.id; // в укороченной версии — позиция в списке, а не реальный номер страницы
    var lblEl = document.createElement('span');
    lblEl.className   = 'nav-lbl';
    lblEl.textContent = p.label + (p.count > 1 ? ' (' + p.count + ')' : '');
    btn.appendChild(numEl);
    btn.appendChild(lblEl);
    btn.addEventListener('click', function() { selectPage(p.id); });
    nav.appendChild(btn);
  });
}

function selectPage(num) {
  currentPage = num;

  document.querySelectorAll('.nav-page').forEach(function(b) {
    b.classList.toggle('active', b.id === 'nav-p' + num);
  });

  loadSlide(num);
  buildFields(num);
}

// ── Slide loading ──

function loadSlide(num) {
  var page   = PAGES.find(function(p) { return p.id === num; });
  var folder = meta.brand === 'bsc' ? '../bestcampsports/' : '../activeplanetsports/';
  var file   = page.file(meta);
  if (num === 2) {
    var p2map = { double: '02.html', triple: '02triple-room.html', '4prices': '02-4prices.html', '5prices': '02-5prices.html' };
    file = p2map[roomType] || '02.html';
  }
  var iframe = document.getElementById('slide-frame');

  iframe.onload = function() {
    var doc = null;
    try { doc = iframe.contentDocument; } catch(e) {}
    if (!doc || !doc.body) return;
    try {
      var s = doc.createElement('style');
      s.textContent = 'body{padding:0!important;margin:0!important;display:block!important;min-height:unset!important;overflow:hidden!important;}' +
        '.frame--dark,.frame--light{box-shadow:none!important;}';
      doc.head.appendChild(s);
    } catch (e) {}
    applyToIframe(iframe, num, fieldData[num] || {}, meta, FIELDS[num]);
  };

  iframe.src = folder + file;
}

// ── Slide scale ──

var zoomMode = 'fit'; // 'fit' | 'full'

function scaleSlide() {
  var wrap  = document.getElementById('slide-wrap');
  var scale = document.getElementById('slide-scale');
  if (!wrap || !scale) return;

  var PW = 595, PH = 842;

  if (zoomMode === 'full') {
    scale.style.transform       = 'scale(1)';
    scale.style.transformOrigin = 'top center';
    scale.style.margin          = '24px auto';
    wrap.classList.add('slide-wrap--full');
  } else {
    wrap.classList.remove('slide-wrap--full');
    var wW = wrap.clientWidth  - 48;
    var wH = wrap.clientHeight - 48;
    var s  = Math.min(wW / PW, wH / PH, 1);
    scale.style.transform       = 'scale(' + s + ')';
    scale.style.transformOrigin = 'center center';
    var negV = Math.round((PH * s - PH) / 2);
    var negH = Math.round((PW * s - PW) / 2);
    scale.style.margin = negV + 'px ' + negH + 'px';
  }
}

document.getElementById('btn-zoom').addEventListener('click', function() {
  zoomMode = (zoomMode === 'fit') ? 'full' : 'fit';
  this.textContent = zoomMode === 'full' ? '⤡ Fit' : '⤢ 100%';
  this.classList.toggle('active', zoomMode === 'full');
  scaleSlide();
});

window.addEventListener('resize', scaleSlide);

// ── Save ──

// Запись оффера из текущего состояния редактора (для сохранения и экспорта)
function buildSavePayload(now) {
  var nameInput = document.getElementById('offer-title');
  var offerName = (nameInput && nameInput.value.trim()) || OFFER_ID;
  return Object.assign({}, offerRecord || {}, {
    id:       OFFER_ID,
    name:     offerName,
    manager:  meta.manager,
    country:  meta.country,
    lang:     meta.lang,
    sport:    meta.sport,
    brand:    meta.brand,
    base:     meta.base,
    seasons:  meta.seasons,
    roomType: roomType,
    version:  meta.version,
    types:        meta.types,
    resortName:   meta.resortName,
    hotelName:    meta.hotelName,
    facilityName: meta.facilityName,
    campLink:     meta.campLink,
    legacyLink:   meta.legacyLink,
    isTest:       meta.isTest,
    city:         meta.city,
    accomTemplateId:      meta.accomTemplateId,
    accomTemplateVersion: meta.accomTemplateVersion,
    sportFacTemplateId:      meta.sportFacTemplateId,
    sportFacTemplateVersion: meta.sportFacTemplateVersion,
    data:     fieldData,
    confirmed: confirmedFields,
    created:  CREATED || now,
    modified: now,
  });
}

async function doSave(silent) {
  if (silent && remoteChanged) return;
  if (!silent && remoteChanged && !window.confirm('Оффер изменён кем-то другим. Ваше сохранение перезапишет его изменения. Продолжить?')) return;
  var btn = document.getElementById('btn-save');
  if (!silent) { btn.disabled = true; btn.textContent = 'Saving...'; }

  var now = new Date().toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  try {
    var payload = buildSavePayload(now);
    lastSavePayload = payload;
    saveInFlight = true;
    await apiSave(payload);
    saveInFlight = false;
    knownModified = now;
    remoteChanged = false;
    hideRemoteBanner();
    var modEl = document.getElementById('meta-modified');
    if (modEl) modEl.textContent = now;
    hideSaveErrorBanner();
    if (typeof clearDraftLocal === 'function') clearDraftLocal();
    if (!silent) {
      btn.textContent = 'Saved ✓';
      setTimeout(function() { btn.disabled = false; btn.textContent = 'Save'; }, 2000);
    }
  } catch (e) {
    saveInFlight = false;
    showSaveErrorBanner(e.message);
    if (!silent) {
      btn.disabled    = false;
      btn.textContent = 'Save';
    }
  }
}

// Плашка ошибки сохранения — не исчезает сама, показывает реальный текст
// ошибки сервера (не общую фразу), чтобы можно было переслать/сфотографировать.
function showSaveErrorBanner(message) {
  var banner = document.getElementById('save-error-banner');
  var text   = document.getElementById('save-error-text');
  if (!banner || !text) return;
  text.textContent = '⚠ Не сохранено: ' + message;
  banner.classList.remove('hidden');
}

function hideSaveErrorBanner() {
  var banner = document.getElementById('save-error-banner');
  if (banner) banner.classList.add('hidden');
}

var saveErrorCloseBtn = document.getElementById('save-error-close');
if (saveErrorCloseBtn) saveErrorCloseBtn.addEventListener('click', hideSaveErrorBanner);

function saveOffer() { doSave(false); }

document.getElementById('btn-save').addEventListener('click', saveOffer);

// ── PDF ──

document.getElementById('btn-pdf').addEventListener('click', function() {
  var brand       = (offerRecord && offerRecord.brand) || 'aps';
  var brandFolder = { aps: 'activeplanetsports', bsc: 'bestcampsports' }[brand] || 'activeplanetsports';
  var pricesMap   = { double: 'standard', triple: 'triple', '4prices': '4prices', '5prices': '5prices' };
  var prices      = pricesMap[roomType] || 'standard';
  var url = '../pdf.html'
    + '?offer='   + encodeURIComponent(OFFER_ID)
    + '&brand='   + encodeURIComponent(brandFolder)
    + '&sport='   + encodeURIComponent(meta.sport)
    + '&manager=' + encodeURIComponent(meta.manager)
    + '&prices='  + encodeURIComponent(prices)
    + '&version=' + encodeURIComponent(meta.version);
  window.open(url, '_blank');
});

init();
