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

const mlState = { type: 'Sport Resorts', category: 'General' };

let mlOffers = []; // все офферы — источник городов для повторного использования

// ── Picker-режим: страница открыта из редактора для выбора фото ──

const mlParams = new URLSearchParams(location.search);
const mlPickerMode = mlParams.get('picker') === '1';

function mlSanitize(s) { return (s || '').trim().replace(/[\\/]+/g, '-'); }

function mlBuildFolder() {
  const country  = document.getElementById('ml-country').value;
  const city     = document.getElementById('ml-city').value;
  const facility = document.getElementById('ml-facility').value;
  if (!country || !city || !facility) return null;
  return [mlState.type, mlSanitize(country), mlSanitize(city), mlSanitize(facility), mlState.category]
    .map(mlSanitize).join('/');
}

// ── Чипсы Type / Category ──

function initChips(containerId, dataAttr, stateKey) {
  document.querySelectorAll('#' + containerId + ' .ml-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#' + containerId + ' .ml-chip').forEach(b => b.classList.toggle('on', b === btn));
      mlState[stateKey] = btn.dataset[dataAttr];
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

// ── Просмотр фото по текущему пути ──

async function mlBrowse() {
  const folder = mlBuildFolder();
  const pathEl = document.getElementById('ml-path');
  const grid   = document.getElementById('ml-grid');

  if (!folder) {
    pathEl.textContent = '';
    grid.innerHTML = '<div class="ml-empty">Заполни Country / City / Facility, чтобы посмотреть фото.</div>';
    return;
  }

  pathEl.textContent = folder + '/';
  grid.innerHTML = '<div class="ml-empty">Загрузка...</div>';

  try {
    const res   = await fetch(API + '/api/photos-list?prefix=' + encodeURIComponent(folder + '/'));
    const data  = await res.json();
    renderGrid(data.files || []);
  } catch (e) {
    grid.innerHTML = '<div class="ml-empty">Ошибка загрузки списка: ' + e.message + '</div>';
  }
}

function renderGrid(files) {
  const grid = document.getElementById('ml-grid');
  grid.innerHTML = '';

  if (files.length === 0) {
    grid.innerHTML = '<div class="ml-empty">Фото здесь пока нет — загрузи первое кнопкой выше.</div>';
    return;
  }

  files.forEach(file => {
    const name   = file.key.split('/').pop();
    const format = (name.split('.').pop() || '').toUpperCase();
    const sizeKb = Math.round((file.size || 0) / 1024);

    const card = document.createElement('div');
    card.className = 'ml-photo-card';
    card.innerHTML =
      '<div class="ml-photo-thumb"><img src="' + file.url + '" alt="" loading="lazy"></div>' +
      '<div class="ml-photo-name">' + name + '</div>' +
      '<div class="ml-photo-info">' + format + ' · ' + sizeKb + ' KB</div>' +
      '<button class="ml-photo-select">' + (mlPickerMode ? 'Выбрать это фото' : 'Скопировать ссылку') + '</button>';

    card.querySelector('.ml-photo-select').addEventListener('click', async (e) => {
      if (mlPickerMode) {
        if (window.opener) window.opener.postMessage({ source: 'media-library', url: file.url }, '*');
        window.close();
        return;
      }
      await navigator.clipboard.writeText(file.url);
      e.target.textContent = 'Скопировано ✓';
      setTimeout(() => { e.target.textContent = 'Скопировать ссылку'; }, 1500);
    });

    grid.appendChild(card);
  });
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
      status.textContent = 'Сначала заполни Country / City / Facility';
      input.value = '';
      return;
    }

    const ext = file.name.split('.').pop();
    const key = folder + '/' + Date.now() + '.' + ext;

    status.textContent = 'Загрузка...';
    try {
      await apiUpload(key, file);
      status.textContent = 'Загружено ✓';
      mlBrowse();
    } catch (e) {
      status.textContent = 'Ошибка: ' + e.message;
    }
    input.value = '';
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  initChips('ml-type-chips', 'type', 'type');
  initChips('ml-category-chips', 'category', 'category');
  initCountryDatalist();
  initUpload();
  initPickerBanner();
  await loadMlOffers();
  prefillFromParams();
  updateCityDatalist();
  document.getElementById('ml-country').addEventListener('input', updateCityDatalist);
  document.getElementById('ml-browse-btn').addEventListener('click', mlBrowse);
  if (mlPickerMode && mlBuildFolder()) mlBrowse();
});
