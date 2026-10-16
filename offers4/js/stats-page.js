// stats-page.js — страница «Информация и Статистика»: общие данные для статистики и загрузка офферов

const BRAND_LABELS = { aps: 'Active Planet Sports', bsc: 'Best Sport Camps' };

let offers = [];

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function enc(s) { return encodeURIComponent(s || ''); }

// Дата формата ru-RU 'dd.mm.yyyy, hh:mm' в timestamp
function parseRuDate(str) {
  if (!str) return 0;
  const m = String(str).match(/(\d{2})\.(\d{2})\.(\d{4}),?\s*(\d{2}):(\d{2})/);
  if (!m) return 0;
  const [, d, mo, y, h, mi] = m;
  return new Date(+y, +mo - 1, +d, +h, +mi).getTime();
}

async function initStatsPage() {
  try {
    offers = await apiList();
  } catch (e) {
    offers = [];
    document.getElementById('stats-summary').textContent = 'Ошибка загрузки: ' + e.message;
    return;
  }
  renderStats();
}

document.addEventListener('DOMContentLoaded', initStatsPage);
