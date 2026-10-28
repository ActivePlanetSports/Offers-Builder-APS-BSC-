// data-check-origin.js — оригинальность данных оффера: какие страницы изменены, а какие остались дефолтными

// Описание поля страницы по ключу (включая подпись фото cap)
function findFieldDef(pageNum, key) {
  const list = FIELDS[pageNum] || [];
  for (const f of list) {
    if (f.key === key) return f;
    if (f.cap && f.cap.key === key) return f.cap;
  }
  return null;
}

// Значение изменено, если оно не пустое и не равно дефолту поля
// Дефолт может быть функцией от оффера (спорт, бренд), например заголовок стр. 5
function isChangedValue(def, value, offer) {
  const v = String(value == null ? '' : value).trim();
  if (!v) return false;
  if (!def || def.def == null) return true;
  const base = typeof def.def === 'function' ? def.def(offer || {}) : def.def;
  return v !== String(base).trim();
}

function isPageChanged(pageNum, pageData, offer) {
  return Object.keys(pageData || {}).some(key => isChangedValue(findFieldDef(pageNum, key), pageData[key], offer));
}

// Страницы, которые не учитываем: 9, 10, 11, 12 и 13
const SKIP_PAGES = [9, 10, 11, 12, 13];

// Страницы версии оффера без "только для чтения" (About Us) и без исключённых
function offerPageNumbers(o) {
  const ids = versionPageIds(o.version) || PAGES.map(p => p.id);
  return ids.filter(id => !SKIP_PAGES.includes(id) && !(PAGES.find(p => p.id === id) || {}).readOnly);
}

// { changed: [номера страниц], defaults: [номера страниц] }
function offerOrigin(o) {
  const data = offerPagesData(o);
  const result = { changed: [], defaults: [] };
  offerPageNumbers(o).forEach(n => {
    (isPageChanged(n, data[n], o) ? result.changed : result.defaults).push(n);
  });
  return result;
}

// Текст для таблицы
function originText(origin) {
  if (!origin.changed.length) return 'Данные дефолтные. Стр.: ' + origin.defaults.join(', ');
  if (!origin.defaults.length) return 'Изменены все стр.: ' + origin.changed.join(', ');
  return 'Изменены стр.: ' + origin.changed.join(', ') + '. Дефолтные стр.: ' + origin.defaults.join(', ');
}

// Страницы, которые заполняет менеджер (выделяем отдельным цветом)
const MANAGER_PAGES = [1, 2, 3];

// Номера страниц списком: страницы менеджера (отдельным классом) и остальные — каждые с новой строки
function pagesHtml(list) {
  const mgr = list.filter(n => MANAGER_PAGES.includes(n)).map(n => '<span class="pg-mgr">' + n + '</span>');
  const rest = list.filter(n => !MANAGER_PAGES.includes(n));
  return [mgr.join(', '), rest.join(', ')].filter(Boolean).join('<br>');
}

// Текст для таблицы с цветом: изменённые и дефолтные — разными классами
function originHtml(origin) {
  const parts = [];
  if (origin.changed.length) {
    const label = origin.defaults.length ? 'Изменены стр.:<br>' : 'Изменены все стр.:<br>';
    parts.push('<div class="origin-changed">' + label + pagesHtml(origin.changed) + '</div>');
  }
  if (origin.defaults.length) {
    const label = origin.changed.length ? 'Дефолтные стр.:<br>' : 'Данные дефолтные.<br>Стр.: ';
    parts.push('<div class="origin-default">' + label + pagesHtml(origin.defaults) + '</div>');
  }
  return parts.join('');
}
