// images-filters.js — фильтры страниц изображений: папка (если есть у картинок), размер в оригинале, формат, вес

const KB = 1024;

const SIZE_BUCKETS = [
  { id: 's1', label: 'до 1000 px',       test: v => v < 1000 },
  { id: 's2', label: '1000–1999 px',     test: v => v >= 1000 && v < 2000 },
  { id: 's3', label: '2000–2999 px',     test: v => v >= 2000 && v < 3000 },
  { id: 's4', label: '3000 px и больше', test: v => v >= 3000 },
];

const WEIGHT_BUCKETS = [
  { id: 'w1', label: 'до 200 KB',     test: v => v < 200 * KB },
  { id: 'w2', label: '200–500 KB',    test: v => v >= 200 * KB && v < 500 * KB },
  { id: 'w3', label: '0,5–1 MB',      test: v => v >= 500 * KB && v < 1024 * KB },
  { id: 'w4', label: '1–3 MB',        test: v => v >= 1024 * KB && v < 3072 * KB },
  { id: 'w5', label: '3 MB и больше', test: v => v >= 3072 * KB },
];

const activeFilters = { folder: '', size: '', format: '', weight: '' };
const ROOT_FOLDER = '(корень)';
let filterItems  = [];
let refreshQueued = false;

// Размер в оригинале = длинная сторона картинки в пикселях (null, пока не загрузилась)
function sizeValue(item) {
  return item.w ? Math.max(item.w, item.h) : null;
}

function bucketId(buckets, value) {
  if (value == null) return '';
  const b = buckets.find(x => x.test(value));
  return b ? b.id : '';
}

function itemValue(item, key) {
  if (key === 'size')   return bucketId(SIZE_BUCKETS, sizeValue(item));
  if (key === 'weight') return bucketId(WEIGHT_BUCKETS, item.size);
  if (key === 'folder') return item.folder || ROOT_FOLDER;
  return item.format;
}

function passes(item) {
  return Object.keys(activeFilters).every(key => {
    return !activeFilters[key] || itemValue(item, key) === activeFilters[key];
  });
}

function countFor(key, value) {
  if (!value) return filterItems.length;
  return filterItems.filter(item => itemValue(item, key) === value).length;
}

function applyFilters() {
  let shown = 0;
  filterItems.forEach(item => {
    const ok = passes(item);
    item.el.classList.toggle('hidden', !ok);
    if (ok) shown++;
  });

  document.querySelectorAll('#filters-sidebar .chip').forEach(chip => {
    const n = chip.querySelector('.chip-count');
    const count = countFor(chip.dataset.filter, chip.dataset.value);
    n.textContent = count;
    chip.classList.toggle('chip--zero', count === 0);
  });

  const counter = document.getElementById('count-total');
  const total   = filterItems.length;
  counter.textContent = shown === total ? `(${total})` : `(${shown} / ${total})`;
}

// Размеры подгружаются по мере загрузки картинок — обновляем фильтры одним проходом за кадр
function scheduleFilterRefresh() {
  if (refreshQueued) return;
  refreshQueued = true;
  requestAnimationFrame(() => {
    refreshQueued = false;
    applyFilters();
  });
}

function makeChip(key, value, label) {
  const chip = document.createElement('button');
  chip.className = 'chip' + (value === '' ? ' on' : '');
  chip.dataset.filter = key;
  chip.dataset.value  = value;
  chip.innerHTML = label + ' <span class="chip-count"></span>';
  return chip;
}

// noAll — не добавлять чип «Все» (нужно, когда значения одного фильтра разложены по нескольким блокам)
function makeFilterRow(title, key, options, noAll) {
  const row = document.createElement('div');
  row.className = 'filter-row';

  const label = document.createElement('span');
  label.className = 'filter-label';
  label.textContent = title;
  label.addEventListener('click', () => row.classList.toggle('collapsed'));
  row.appendChild(label);

  const chips = document.createElement('div');
  chips.className = 'chips';
  if (!noAll) chips.appendChild(makeChip(key, '', 'Все'));
  options.forEach(o => chips.appendChild(makeChip(key, o.value, o.label)));

  chips.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    // повторный клик по выбранному значению снимает фильтр (возврат к «Все»)
    const value = activeFilters[key] === chip.dataset.value ? '' : chip.dataset.value;
    activeFilters[key] = value;
    document.querySelectorAll('#filters-sidebar .chip[data-filter="' + key + '"]')
      .forEach(c => c.classList.toggle('on', c.dataset.value === value));
    applyFilters();
  });

  row.appendChild(chips);
  return row;
}

function buildFilters(items) {
  filterItems = items;
  const side = document.getElementById('filters-sidebar');
  side.innerHTML = '';

  const formats = [...new Set(items.map(i => i.format))].sort();
  side.appendChild(makeFilterRow('Размер в оригинале', 'size',
    SIZE_BUCKETS.map(b => ({ value: b.id, label: b.label }))));
  side.appendChild(makeFilterRow('Формат', 'format',
    formats.map(f => ({ value: f, label: f }))));
  side.appendChild(makeFilterRow('Вес файла', 'weight',
    WEIGHT_BUCKETS.map(b => ({ value: b.id, label: b.label }))));
  // папки — только там, где у картинок есть поле folder (каталог R2)
  if (items.some(i => i.folder !== undefined)) addFolderRows(side, items);

  applyFilters();
}
