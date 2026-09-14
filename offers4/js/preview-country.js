// preview-country.js — Country (select с optgroup по континентам) + кнопка "Создать оффер"

const COUNTRY_META_DEMO = {
  Europe: [
    ['cyprus', 'Cyprus'], ['denmark', 'Denmark'], ['estonia', 'Estonia'],
    ['finland', 'Finland'], ['germany', 'Germany'], ['hungary', 'Hungary'],
    ['ireland', 'Ireland'], ['italy', 'Italy'], ['poland', 'Poland'],
    ['portugal', 'Portugal'], ['slovakia', 'Slovakia'], ['slovenia', 'Slovenia'],
    ['spain', 'Spain'], ['ukraine', 'Ukraine'], ['albania', 'Albania'],
    ['austria', 'Austria'], ['belgium', 'Belgium'], ['croatia', 'Croatia'], ['france', 'France'],
    ['greece', 'Greece'], ['malta', 'Malta'], ['montenegro', 'Montenegro'], ['netherlands', 'Netherlands'],
    ['romania', 'Romania'], ['sanmarino', 'San Marino'], ['serbia', 'Serbia'], ['switzerland', 'Switzerland'],
    ['czechrepublic', 'Czech Republic'], ['bulgaria', 'Bulgaria'],
    ['majorca', 'Majorca'], ['tenerife', 'Tenerife'],
  ],
  Asia:   [['turkey', 'Turkey'], ['singapore', 'Singapore'], ['thailand', 'Thailand']],
  MiddleEast: [['qatar', 'Qatar'], ['uae', 'UAE'], ['armenia', 'Armenia'], ['azerbaijan', 'Azerbaijan']],
  Africa: [['egypt', 'Egypt'], ['ethiopia', 'Ethiopia'], ['mauritius', 'Mauritius'], ['southafrica', 'South Africa'], ['morocco', 'Morocco'], ['tunisia', 'Tunisia']],
  Americas: [['usa', 'USA']],
};

// ── Применить страну к превью обложки (без перезагрузки iframe) ──

function applyDemoCountry(doc) {
  const all   = Object.values(COUNTRY_META_DEMO).flat();
  const found = all.find(c => c[0] === state.country);
  const label = found ? found[1] : cap(state.country);
  applyPage1(doc, { 'country-name': label }, { sport: state.sport, country: state.country });
}

// ── Рендер select со странами ──

function renderCountrySelect() {
  const select = document.getElementById('select-country');
  select.innerHTML = '';

  Object.keys(COUNTRY_META_DEMO).forEach(continent => {
    const group = document.createElement('optgroup');
    group.label = continent;
    COUNTRY_META_DEMO[continent].forEach(([key, name]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = name;
      group.appendChild(opt);
    });
    select.appendChild(group);
  });

  select.value = state.country;
  select.onchange = () => {
    state.country = select.value;
    const frame = document.getElementById('slide-frame');
    const slide = getSlides()[state.slide];
    if (slide && slide.pageNum === 1) {
      try { applyDemoCountry(frame.contentDocument); } catch (e) {}
    }
  };
}

// ── Кнопка "Создать оффер" — переносит текущие параметры демо в create.html ──

function initCreateOfferButton() {
  const btn = document.getElementById('btn-create-offer');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const brandKey = state.brand === 'bestcampsports' ? 'bsc' : 'aps';
    const p = new URLSearchParams({
      brand:   brandKey,
      sport:   state.sport,
      country: state.country,
      manager: state.manager,
    });
    window.location.href = 'editor/create.html?' + p.toString();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderCountrySelect();
  initCreateOfferButton();
});
