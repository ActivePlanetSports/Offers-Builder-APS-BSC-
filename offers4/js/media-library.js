// media-library.js — реальная медиатека: просмотр и загрузка фото в R2 по схеме Тип/Страна/Город/Объект/Категория

const ML_COUNTRIES = [
  'Cyprus', 'Denmark', 'Estonia', 'Finland', 'Germany', 'Hungary', 'Ireland', 'Italy',
  'Poland', 'Portugal', 'Slovakia', 'Slovenia', 'Spain', 'Ukraine', 'Albania',
  'Austria', 'Belgium', 'Croatia', 'France', 'Greece', 'Malta', 'Montenegro',
  'Netherlands', 'Romania', 'San Marino', 'Serbia', 'Switzerland', 'Czech Republic', 'Bulgaria',
  'Majorca', 'Tenerife',
  'Turkey', 'Singapore', 'Thailand',
  'Qatar', 'UAE', 'Armenia', 'Azerbaijan',
  'Egypt', 'Ethiopia', 'Mauritius', 'South Africa', 'Morocco', 'Tunisia',
  'USA',
];

const mlState = { type: '', category: '', source: '', folder: '', sort: 'new' };

let mlOffers = []; // все офферы — источник городов для повторного использования

// ── Picker-режим: страница открыта из редактора для выбора фото ──

const mlParams = new URLSearchParams(location.search);
const mlPickerMode = mlParams.get('picker') === '1';

function mlSanitize(s) { return (s || '').trim().replace(/[\\/]+/g, '-'); }

function mlBuildFolder() {
  const country  = document.getElementById('ml-country').value;
  const city     = document.getElementById('ml-city').value;
  const facility = document.getElementById('ml-facility').value;
  if (!country || !city || !facility || !mlState.type || !mlState.category) return null;
  return [mlState.type, mlSanitize(country), mlSanitize(city), mlSanitize(facility), mlState.category]
    .map(mlSanitize).join('/');
}

// ── Чипсы Type / Category ──

function initChips(containerId, dataAttr, stateKey) {
  document.querySelectorAll('#' + containerId + ' .ml-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const same = mlState[stateKey] === btn.dataset[dataAttr];
      mlState[stateKey] = same ? '' : btn.dataset[dataAttr];
      document.querySelectorAll('#' + containerId + ' .ml-chip').forEach(b => {
        b.classList.toggle('on', !same && b === btn);
      });
      mlApplyFilter();
    });
  });
}

function initCountryDatalist() {
  const list = document.getElementById('ml-country-list');
  ML_COUNTRIES.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    list.appendChild(opt);
  });
}

// ── Города для повторного использования: собираем из офферов по выбранной стране ──

function mlOfferCity(o) {
  if (o.city) return o.city;
  try {
    const d = safeParseJSON(o.data);
    return (d['1'] || {}).city || '';
  } catch (e) { return ''; }
}

async function loadMlOffers() {
  try { mlOffers = await apiList(); } catch (e) { mlOffers = []; }
}

function updateCityDatalist() {
  const list    = document.getElementById('ml-city-list');
  const country = document.getElementById('ml-country').value;
  list.innerHTML = '';
  if (!country) return;
  const cities = [...new Set(
    mlOffers.filter(o => (o.country || '').toLowerCase() === country.toLowerCase())
            .map(mlOfferCity)
            .filter(Boolean)
  )].sort();
  cities.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    list.appendChild(opt);
  });
}

// ── Предзаполнение из query-параметров (когда открыто из редактора) ──

function prefillFromParams() {
  const type     = mlParams.get('type');
  const country  = mlParams.get('country');
  const city     = mlParams.get('city');
  const facility = mlParams.get('facility');
  const category = mlParams.get('category');

  if (type) {
    mlState.type = type;
    document.querySelectorAll('#ml-type-chips .ml-chip').forEach(b => b.classList.toggle('on', b.dataset.type === type));
  }
  if (category) {
    mlState.category = category;
    document.querySelectorAll('#ml-category-chips .ml-chip').forEach(b => b.classList.toggle('on', b.dataset.category === category));
  }
  const source = mlParams.get('source');
  if (source) {
    mlState.source = source;
    document.querySelectorAll('#ml-source-chips .ml-chip').forEach(b => b.classList.toggle('on', b.dataset.source === source));
  }
  if (country)  document.getElementById('ml-country').value  = country;
  if (city)     document.getElementById('ml-city').value     = city;
  if (facility) document.getElementById('ml-facility').value = facility;
}

// ── Баннер picker-режима ──

function initPickerBanner() {
  if (!mlPickerMode) return;
  const note = document.getElementById('ml-note');
  note.textContent = 'Выбор фото для оффера — нажми «Выбрать это фото» на нужной карточке, окно закроется автоматически.';
  note.classList.add('ml-note--picker');
}

// ── Все фото грузим сразу, дальше фильтруем полями выше ──

let mlAll = [];

function mlContains(value, query) {
  return !query || String(value).toLowerCase().indexOf(query.trim().toLowerCase()) !== -1;
}

function mlApplyFilter() {
  mlShowFolderBlock();
  const country  = document.getElementById('ml-country').value;
  const city     = document.getElementById('ml-city').value;
  const facility = document.getElementById('ml-facility').value;
  const list = mlAll.filter(f =>
    (!mlState.source || (f.source === 'r2') === (mlState.source === 'r2')) &&
    (!mlState.type || f.type === mlState.type) &&
    (!mlState.category || f.category === mlState.category) &&
    (!mlState.folder || (f.source === 'r2' && f.folder === mlState.folder)) &&
    mlContains(f.country, country) && mlContains(f.city, city) && mlContains(f.facility, facility));
  document.getElementById('ml-path').textContent = 'Показано ' + list.length + ' из ' + mlAll.length;
  renderGrid(mlSortList(list));
}

async function mlLoadAll() {
  const grid = document.getElementById('ml-grid');
  grid.innerHTML = '<div class="ml-empty">Загрузка...</div>';
  try {
    const res  = await fetch(API + '/api/photos-list?prefix=');
    const data = await res.json();
    mlBuildUsage(mlOffers);
    const library = (data.files || []).map(mlParseFile).filter(Boolean)
      .sort((x, y) => x.key.localeCompare(y.key));
    let r2 = [];
    try { r2 = await mlFetchR2List(); } catch (e) { r2 = []; }
    mlAll = library.concat(r2);
    mlBuildFolders();
    mlApplyFilter();
  } catch (e) {
    grid.innerHTML = '<div class="ml-empty">Ошибка загрузки списка: ' + e.message + '</div>';
  }
}

// ── Загрузка нового фото в текущую папку ──

function initUpload() {
  const input  = document.getElementById('ml-upload-input');
  const status = document.getElementById('ml-upload-status');

  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;

    const folder = mlBuildFolder();
    if (!folder) {
      status.textContent = 'Сначала заполни Type / Country / City / Facility / Category';
      input.value = '';
      return;
    }

    const ext = file.name.split('.').pop();
    const key = folder + '/' + Date.now() + '.' + ext;

    status.textContent = 'Загрузка...';
    try {
      await apiUpload(key, file);
      status.textContent = 'Загружено ✓';
      mlLoadAll();
    } catch (e) {
      status.textContent = 'Ошибка: ' + e.message;
    }
    input.value = '';
  });
}

function mlResetFilters() {
  mlState.type = '';
  mlState.category = '';
  mlState.source = '';
  mlState.folder = '';
  document.querySelectorAll('.ml-chip').forEach(b => b.classList.remove('on'));
  ['ml-country', 'ml-city', 'ml-facility'].forEach(id => { document.getElementById(id).value = ''; });
  updateCityDatalist();
  mlApplyFilter();
}

document.addEventListener('DOMContentLoaded', async () => {
  initChips('ml-type-chips', 'type', 'type');
  initChips('ml-category-chips', 'category', 'category');
  initChips('ml-source-chips', 'source', 'source');
  initCountryDatalist();
  initUpload();
  mlInitSort();
  mlInitFolderClicks();
  initPickerBanner();
  await loadMlOffers();
  prefillFromParams();
  updateCityDatalist();
  document.getElementById('ml-country').addEventListener('input', () => { updateCityDatalist(); mlApplyFilter(); });
  document.getElementById('ml-city').addEventListener('input', mlApplyFilter);
  document.getElementById('ml-facility').addEventListener('input', mlApplyFilter);
  document.getElementById('ml-reset-btn').addEventListener('click', mlResetFilters);
  document.getElementById('ml-browse-btn').addEventListener('click', mlLoadAll);
  mlLoadAll();
});
