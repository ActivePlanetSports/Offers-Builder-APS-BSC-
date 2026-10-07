// catalog2-summary.js — сводка над каталогом: всего офферов, с учётом менеджера, с учётом менеджера и бренда

function summaryBase() {
  return catalogBase();
}

// Сколько менеджеров / брендов учитываем: выбранный в фильтре — 1, иначе все из списка фильтра
function summaryOptionCount(chipsId) {
  return document.querySelectorAll('#' + chipsId + ' .chip[data-value]:not([data-value=""])').length;
}

function summaryMultiplier(filterValue, chipsId) {
  return filterValue ? 1 : Math.max(1, summaryOptionCount(chipsId));
}

function setSummaryCell(id, value, caption) {
  document.getElementById(id + '-value').textContent   = value;
  document.getElementById(id + '-caption').textContent = caption;
}

// 1) всего офферов; 2) всего × число менеджеров; 3) предыдущее × число брендов
function updateCatalogSummary() {
  if (!document.getElementById('summary-total-value')) return;
  const total    = summaryBase().length;
  const managers = summaryMultiplier(filters.manager, 'chips-manager');
  const brands   = summaryMultiplier(filters.brand, 'chips-brand');
  const withManagers = total * managers;
  const withBrands   = withManagers * brands;

  setSummaryCell('summary-total',   total, filters.excludeTest ? 'without test' : (filters.onlyTest ? 'only test' : 'with test'));
  setSummaryCell('summary-manager', withManagers, total + ' × ' + managers + (managers === 1 ? ' manager' : ' managers'));
  setSummaryCell('summary-both',    withBrands, withManagers + ' × ' + brands + (brands === 1 ? ' brand' : ' brands'));

  setTemplateCount('summary-facility-value', SECTIONS.sportfacility);
  setTemplateCount('summary-accom-value', SECTIONS.accommodation);
}

// Число готовых наборов страниц (как на главной), по всем офферам без учёта фильтров
function setTemplateCount(id, cfg) {
  const el = document.getElementById(id);
  if (el) el.textContent = groupOffers(offers, cfg).length;
}
