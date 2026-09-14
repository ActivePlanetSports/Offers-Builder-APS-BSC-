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
  const countEl = document.getElementById('catalog-count');
  if (!countEl) return;
  try {
    const offers = await apiList();
    countEl.textContent = '(' + offers.length + ')';
  } catch (e) {
    countEl.textContent = '';
  }
}
