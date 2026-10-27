// data-check-templates.js — шаблоны офферов: заполнены ли страницы, совпадают ли данные с шаблоном и где ещё те же данные

const TEMPLATE_PAGES = { accom: [6, 7, 8], facility: [4, 5] };
const TEMPLATE_ID_KEY = { accom: 'accomTemplateId', facility: 'sportFacTemplateId' };
const MAX_LINKS = 6;

// Значение с вложенными ключами в стабильную строку (для сравнения содержимого)
function stableString(v) {
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stableString(v[k])).join(',') + '}';
  }
  return JSON.stringify(v);
}

// Содержимое страницы без пустых значений
function pageContent(pageData) {
  const out = {};
  Object.keys(pageData || {}).forEach(k => {
    const val = pageData[k];
    if (val != null && String(val).trim() !== '') out[k] = val;
  });
  return out;
}

// Страницы с данными, ключ содержимого каждой страницы и всех вместе
function pagesInfo(o, pages) {
  const data = offerPagesData(o);
  const filled = pages.filter(p => data[p] && Object.keys(data[p]).length > 0);
  const pageKeys = {};
  pages.forEach(p => { pageKeys[p] = stableString(pageContent(data[p])); });
  const key = filled.length ? filled.map(p => p + '=' + pageKeys[p]).join('|') : '';
  return { filled, key, pageKeys, same: [], source: null, sourceId: '', diffPages: [], users: [] };
}

// Страницы, где содержимое двух офферов различается
function diffPages(a, b, pages) {
  return pages.filter(p => a.pageKeys[p] !== b.pageKeys[p]);
}

// Записывает в каждый оффер o._tpl[раздел]: заполненность, шаблон-источник, кто его использует, те же данные
function buildTemplateIndex(list) {
  const byId = {};
  list.forEach(o => { if (o.id) byId[o.id] = o; });
  Object.keys(TEMPLATE_PAGES).forEach(section => {
    const pages = TEMPLATE_PAGES[section];
    const groups = {};
    list.forEach(o => {
      o._tpl = o._tpl || {};
      o._tpl[section] = pagesInfo(o, pages);
      const key = o._tpl[section].key;
      if (key) (groups[key] = groups[key] || []).push(o);
    });
    list.forEach(o => {
      const info = o._tpl[section];
      info.sourceId = String(o[TEMPLATE_ID_KEY[section]] || '').trim();
      const src = byId[info.sourceId];
      if (!info.sourceId || !src || src === o) return;
      info.source = src;
      info.diffPages = diffPages(info, src._tpl[section], pages);
      src._tpl[section].users.push({ offer: o, diff: info.diffPages });
    });
    list.forEach(o => {
      const info = o._tpl[section];
      const related = [info.source].concat(info.users.map(u => u.offer));
      info.same = info.key ? groups[info.key].filter(x => x !== o && !related.includes(x)) : [];
    });
  });
}

function templateLink(o, cls) {
  const label = o.id || o.name || '(без id)';
  return '<a class="' + cls + '" target="_blank" rel="noopener" href="' + esc(editUrl(o)) + '">' + esc(label) + '</a>';
}

function linkList(items, cls) {
  const shown = items.slice(0, MAX_LINKS).map(o => templateLink(o, cls)).join('<br>');
  return shown + (items.length > MAX_LINKS ? '<br>и ещё ' + (items.length - MAX_LINKS) : '');
}

// Сравнение с шаблоном-источником: совпадает или отличается
function sourceHtml(info) {
  if (!info.sourceId) return '';
  if (!info.source) return '<div class="tpl-warn">Шаблон «' + esc(info.sourceId) + '» не найден</div>';
  const link = templateLink(info.source, 'lnk-eq');
  if (!info.diffPages.length) return '<div class="tpl-eq">Совпадает с шаблоном:<br>' + link + '</div>';
  return '<div class="tpl-diff">Отличается от шаблона (стр. ' + info.diffPages.join(', ') + '):<br>' + link + '</div>';
}

// Офферы, взявшие этот оффер как шаблон: сколько совпадает, сколько отличается
function usersHtml(info) {
  if (!info.users.length) return '';
  const same = info.users.filter(u => !u.diff.length).map(u => u.offer);
  const diff = info.users.filter(u => u.diff.length).map(u => u.offer);
  let html = '<div class="tpl-head">Используют (' + info.users.length + '): совпадают ' + same.length
    + ', отличаются ' + diff.length + '</div>';
  if (same.length) html += '<div class="tpl-links">' + linkList(same, 'lnk-eq') + '</div>';
  if (diff.length) html += '<div class="tpl-links">' + linkList(diff, 'lnk-diff') + '</div>';
  return html;
}

// Те же данные в офферах, не связанных шаблоном
function sameHtml(info) {
  if (!info.same.length) return '';
  return '<div class="tpl-head">Те же данные ещё в ' + info.same.length + ':</div>'
    + '<div class="tpl-links">' + linkList(info.same, 'lnk-plain') + '</div>';
}

function templateCell(o, section) {
  const info = o._tpl[section];
  if (!info.filled.length && !info.sourceId && !info.users.length) return '<td class="cell-tpl col-tpl empty miss">—</td>';
  const fill = info.filled.length
    ? '<div class="tpl-yes">Заполнено:<br>стр. ' + info.filled.join(', ') + '</div>'
      + '<div class="tpl-self">Шаблон:<br>' + templateLink(o, 'lnk-plain') + '</div>'
    : '<div class="tpl-none">Страницы не заполнены</div>';
  return '<td class="cell-tpl col-tpl' + (info.filled.length ? '' : ' miss') + '">' + fill + sourceHtml(info) + usersHtml(info) + sameHtml(info) + '</td>';
}

// Для сортировки: 0 — не заполнено, иначе 1 + сколько связанных офферов
function templateSortValue(o, section) {
  const info = o._tpl[section];
  return info.filled.length ? 1 + info.same.length + info.users.length : 0;
}
