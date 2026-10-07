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
  } catch (e) {
    if (countEl)  countEl.textContent  = '';
    if (count2El) count2El.textContent = '';
  }
}
