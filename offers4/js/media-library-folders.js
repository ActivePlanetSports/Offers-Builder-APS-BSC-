// media-library-folders.js — фильтр папок (блоки Shared / APS / BSC) и сортировка списка медиатеки
// Блоки папок строятся функциями из images-folders.js (splitSection, folderTop, FOLDER_TOPS)

const ML_SORTS = [
  { id: 'new',    label: 'Последние загруженные',   cmp: (a, b) => mlTime(b) - mlTime(a) },
  { id: 'old',    label: 'Сначала старые',          cmp: (a, b) => mlTime(a) - mlTime(b) },
  { id: 'name',   label: 'По имени А–Я',            cmp: (a, b) => String(a.name).localeCompare(String(b.name)) },
  { id: 'weight', label: 'По весу (тяжёлые выше)',  cmp: (a, b) => (b.size || 0) - (a.size || 0) },
];

function mlTime(f) {
  const t = Date.parse(f.uploaded);
  return isNaN(t) ? 0 : t;
}

// Сортирует список на месте по выбранному варианту
function mlSortList(list) {
  const sort = ML_SORTS.find(s => s.id === mlState.sort) || ML_SORTS[0];
  return list.sort(sort.cmp);
}

function mlInitSort() {
  const select = document.getElementById('ml-sort');
  ML_SORTS.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.label;
    select.appendChild(opt);
  });
  select.addEventListener('change', () => { mlState.sort = select.value; mlApplyFilter(); });
}

function mlFolderChip(folder) {
  const chip = document.createElement('button');
  chip.className = 'ml-chip' + (mlState.folder === folder ? ' on' : '');
  chip.dataset.folder = folder;
  chip.innerHTML = mlEsc(folder) + ' <span class="ml-chip-count"></span>';
  return chip;
}

function mlFolderSection(title, folders) {
  const sec = document.createElement('div');
  sec.className = 'ml-fsec' + (title ? '' : ' ml-fsec--bare');
  const head = document.createElement('div');
  head.className = 'ml-fsec-title';
  head.textContent = title;
  head.addEventListener('click', () => sec.classList.toggle('collapsed'));
  const chips = document.createElement('div');
  chips.className = 'ml-chips';
  folders.forEach(f => chips.appendChild(mlFolderChip(f)));
  sec.appendChild(head);
  sec.appendChild(chips);
  return sec;
}

// Группа Shared / APS / BSC / Другие: заголовок сворачивает всё внутри
function mlFolderGroup(g, r2) {
  const group = document.createElement('div');
  group.className = 'ml-fgroup';
  const total = r2.filter(f => folderTop(f.folder || '(корень)') === g.top).length;
  const head = document.createElement('div');
  head.className = 'ml-fgroup-title';
  head.innerHTML = mlEsc(g.title) + ' <span class="ml-fgroup-count">' + total + '</span>';
  head.addEventListener('click', () => group.classList.toggle('collapsed'));
  const body = document.createElement('div');
  body.className = 'ml-fgroup-body';
  g.sections.forEach(s => body.appendChild(mlFolderSection(s.title, s.folders)));
  group.appendChild(head);
  group.appendChild(body);
  return group;
}

// Группы папок строятся по картинкам R2 и пустым папкам
function mlBuildFolders() {
  const box = document.getElementById('ml-folders');
  box.innerHTML = '';
  const r2 = mlAll.filter(f => f.source === 'r2');
  const folders = [...new Set(r2.map(f => f.folder || '(корень)').concat(mlEmptyFolders))].sort();
  folderGroups(folders).forEach(g => box.appendChild(mlFolderGroup(g, r2)));
  mlUpdateFolderCounts();
}

// Цифры справа от папок; пустые (0) — серые
function mlUpdateFolderCounts() {
  const r2 = mlAll.filter(f => f.source === 'r2');
  document.querySelectorAll('#ml-folders .ml-chip').forEach(chip => {
    const n = r2.filter(f => (f.folder || '(корень)') === chip.dataset.folder).length;
    chip.querySelector('.ml-chip-count').textContent = n;
    chip.classList.toggle('ml-chip--zero', n === 0);
    chip.classList.toggle('on', mlState.folder === chip.dataset.folder);
  });
}

// Блок папок виден только для источника «R2 catalog»; при смене источника выбор папки сбрасывается
function mlShowFolderBlock() {
  const isR2 = mlState.source === 'r2';
  if (!isR2) mlState.folder = '';
  document.getElementById('ml-folder-field').hidden = !isR2;
  if (isR2) mlUpdateFolderCounts();
}

// Клик по папке выбирает её, повторный клик снимает
function mlInitFolderClicks() {
  document.getElementById('ml-folders').addEventListener('click', e => {
    const chip = e.target.closest('.ml-chip');
    if (!chip) return;
    mlState.folder = mlState.folder === chip.dataset.folder ? '' : chip.dataset.folder;
    mlUpdateFolderCounts();
    mlApplyFilter();
  });
}
