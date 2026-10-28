// images-folders.js — блоки фильтра «Папка»: APS / BSC / Shared, большие блоки делятся глубже по подпапкам

const FOLDER_TOPS = ['shared', 'aps', 'bsc']; // порядок блоков в фильтре
const FOLDER_SECTION_MAX = 8; // в блоке больше папок — делим по следующей подпапке
const FOLDER_SECTION_MIN = 3; // группа меньше — объединяется с соседними мелкими в один блок

let emptyFolders = []; // пустые папки из R2 (заполняет r2-catalog.js)

function pathParts(folder) { return folder.split('/'); }

// Общая часть пути у списка папок (без учёта регистра), для заголовка блока
function commonPrefix(list) {
  let parts = pathParts(list[0]);
  list.forEach(f => {
    const p = pathParts(f);
    let i = 0;
    while (i < parts.length && i < p.length && parts[i].toLowerCase() === p[i].toLowerCase()) i++;
    parts = parts.slice(0, i);
  });
  return parts.join(' / ');
}

// Делит список папок на блоки по подпапкам начиная с уровня depth
function splitSection(list, depth) {
  const leaf = () => [{ title: commonPrefix(list), folders: list }];
  if (list.length <= FOLDER_SECTION_MAX) return leaf();

  const groups = {};
  list.forEach(f => {
    const key = (pathParts(f)[depth] || '').toLowerCase();
    (groups[key] = groups[key] || []).push(f);
  });
  const keys = Object.keys(groups);
  if (keys.length === 1) return depth < 12 ? splitSection(list, depth + 1) : leaf();

  const big = keys.filter(k => groups[k].length >= FOLDER_SECTION_MIN);
  const small = [].concat(...keys.filter(k => !big.includes(k)).map(k => groups[k]));
  const out = small.length ? [{ title: commonPrefix(small), folders: small }] : [];
  big.forEach(k => out.push(...splitSection(groups[k], depth + 1)));
  return out;
}

function folderTop(folder) {
  const top = pathParts(folder)[0].toLowerCase();
  return FOLDER_TOPS.includes(top) ? top : 'other';
}

const FOLDER_TOP_TITLES = { shared: 'Shared', aps: 'APS', bsc: 'BSC', other: 'Другие' };

// Заголовок блока без первой части пути (она уже в названии группы)
function relTitle(title) {
  return title.split(' / ').slice(1).join(' / ');
}

// Группы верхнего уровня (Shared / APS / BSC / Другие), внутри — блоки по подпапкам
function folderGroups(folders) {
  return FOLDER_TOPS.concat('other').map(top => {
    const list = folders.filter(f => folderTop(f) === top);
    if (!list.length) return null;
    const sections = top === 'other' ? [{ title: '', folders: list }]
      : splitSection(list, 1).map(sec => ({ title: relTitle(sec.title), folders: sec.folders }));
    return { top, title: FOLDER_TOP_TITLES[top], folders: list, sections };
  }).filter(Boolean);
}

// Группа в левой панели: заголовок сворачивает всё внутри, внутри блоки тоже сворачиваются
function makeFolderGroup(g, items) {
  const group = document.createElement('div');
  group.className = 'filter-group';

  const total = items.filter(i => folderTop(itemValue(i, 'folder')) === g.top).length;
  const head = document.createElement('div');
  head.className = 'filter-group-title';
  head.innerHTML = g.title + ' <span class="filter-group-count">' + total + '</span>';
  head.addEventListener('click', () => group.classList.toggle('collapsed'));
  group.appendChild(head);

  const body = document.createElement('div');
  body.className = 'filter-group-body';
  g.sections.forEach(sec => {
    const options = sec.folders.map(f => ({ value: f, label: f }));
    const row = makeFilterRow(sec.title, 'folder', options, true);
    if (!sec.title) row.classList.add('filter-row--bare');
    body.appendChild(row);
  });
  group.appendChild(body);
  return group;
}

// Один чип «Все» на весь фильтр, дальше группы с папками
function addFolderRows(side, items) {
  const used = items.map(i => itemValue(i, 'folder'));
  const folders = [...new Set(used.concat(emptyFolders))].sort();
  side.appendChild(makeFilterRow('Папка', 'folder', []));
  folderGroups(folders).forEach(g => side.appendChild(makeFolderGroup(g, items)));
}
