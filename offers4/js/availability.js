// availability.js — заготовка страницы "Доступный период" (без связей с реальными данными)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// ── Шапка с месяцами (сверху над блоками стран) ──

function renderMonthsHeader() {
  const wrap = document.getElementById('months-header');
  wrap.innerHTML = '<div class="months-header-spacer"></div>';
  const grid = document.createElement('div');
  grid.className = 'months-grid months-grid--header';
  MONTHS.forEach(m => {
    const cell = document.createElement('div');
    cell.className = 'month-cell month-cell--label';
    cell.textContent = m;
    grid.appendChild(cell);
  });
  wrap.appendChild(grid);
}

// ── Пустые ячейки-заготовки под каждую строку города ──

function renderMonthGrids() {
  document.querySelectorAll('.months-grid:not(.months-grid--header)').forEach(grid => {
    grid.innerHTML = '';
    MONTHS.forEach(() => {
      const cell = document.createElement('div');
      cell.className = 'month-cell';
      grid.appendChild(cell);
    });
  });
}

// ── Переключение вкладок спорта ──

function initSportTabs() {
  document.querySelectorAll('.sport-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.sport-tab').forEach(t => t.classList.toggle('on', t === tab));
      const sport = tab.dataset.sport;
      document.querySelectorAll('.sport-panel').forEach(panel => {
        panel.classList.toggle('hidden', panel.dataset.panel !== sport);
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderMonthsHeader();
  renderMonthGrids();
  initSportTabs();
});
