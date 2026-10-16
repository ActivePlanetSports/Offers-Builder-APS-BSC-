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

  const testNote = filters.excludeTest ? ' · without test' : (filters.onlyTest ? ' · only test' : ' · with test');
  setTemplateCount('summary-facility', SECTIONS.sportfacility, 'Pages 4-5' + testNote);
  setTemplateCount('summary-accom', SECTIONS.accommodation, 'Pages 6-7-8' + testNote);
}

// Число готовых наборов страниц: по тем же офферам, что и первая цифра (учёт Exclude test / Only test)
function setTemplateCount(id, cfg, caption) {
  const el = document.getElementById(id + '-value');
  if (el) el.textContent = groupOffers(summaryBase(), cfg).length;
  const cap = document.getElementById(id + '-caption');
  if (cap) cap.textContent = caption + ' · open section →';
}
