// r2-sort.js — сортировка карточек каталога R2 (по умолчанию: последние загруженные)

const SORTS = [
  { id: 'new',    label: 'Последние загруженные', cmp: (a, b) => time(b) - time(a) },
  { id: 'old',    label: 'Сначала старые',        cmp: (a, b) => time(a) - time(b) },
  { id: 'name',   label: 'По имени А–Я',          cmp: (a, b) => a.fileName.localeCompare(b.fileName) },
  { id: 'weight', label: 'По весу (тяжёлые выше)', cmp: (a, b) => (b.size || 0) - (a.size || 0) },
];

function time(item) {
  const t = Date.parse(item.uploaded);
  return isNaN(t) ? 0 : t;
}

// Переставляет карточки в сетке в выбранном порядке
function applySort(items, grid, id) {
  const sort = SORTS.find(s => s.id === id) || SORTS[0];
  items.slice().sort(sort.cmp).forEach(item => grid.appendChild(item.el));
}

function buildSortBar(items, grid) {
  const bar = document.createElement('div');
  bar.className = 'sort-bar';

  const label = document.createElement('label');
  label.className = 'sort-label';
  label.textContent = 'Сортировка';

  const select = document.createElement('select');
  select.className = 'sort-select';
  SORTS.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.label;
    select.appendChild(opt);
  });
  select.addEventListener('change', () => applySort(items, grid, select.value));

  label.appendChild(select);
  bar.appendChild(label);
  applySort(items, grid, SORTS[0].id);
  return bar;
}
