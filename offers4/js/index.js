// index.js — навигация главной страницы

document.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelectorAll('.menu-btn[data-href]');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const href = btn.dataset.href;
      if (href) window.location.href = href;
    });
  });

  loadCatalogCount();
  loadR2Count();
});

// ── Число офферов в каталоге ──

async function loadCatalogCount() {
  const countEl  = document.getElementById('catalog-count');
  const count2El = document.getElementById('catalog2-count');
  try {
    const offers = await apiList();
    const real   = offers.filter(o => !o.isTest).length;
    if (countEl)  countEl.textContent  = '(' + offers.length + ')';
    // Каталог v2: без тестовых / всего
    if (count2El) count2El.textContent = '(' + real + '/' + offers.length + ')';
    showTemplateCounts(offers);
    showImageCounts(offers);
  } catch (e) {
    if (countEl)  countEl.textContent  = '';
    if (count2El) count2El.textContent = '';
  }
}

// ── Число готовых связок (сооружения и места проживания) ──

function showTemplateCounts(offers) {
  const facilityEl = document.getElementById('tpl-facility-count');
  const accomEl    = document.getElementById('tpl-accom-count');
  if (facilityEl) facilityEl.textContent = '(' + groupOffers(offers, SECTIONS.sportfacility).length + ')';
  if (accomEl)    accomEl.textContent    = '(' + groupOffers(offers, SECTIONS.accommodation).length + ')';
}
