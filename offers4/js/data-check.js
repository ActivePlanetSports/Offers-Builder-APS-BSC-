// data-check.js — проверка данных: таблица офферов: сортировка по клику на колонку, кнопки PDF и редактировать

// Ссылки относительные: страница лежит в корне сайта
const SITE = '.';

// Папка превью по бренду записи
const BRAND_FOLDER = { aps: 'activeplanetsports', bsc: 'bestcampsports' };

let offers = [];
let sortKey = 'modified';
let sortDir = -1;

function enc(v) { return encodeURIComponent(v == null ? '' : v); }

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"]/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
  ));
}

// Дата вида "14.10.2026, 19:40" -> число для сортировки (пустая — самая старая)
function dateValue(s) {
  const m = String(s || '').match(/(\d{2})\.(\d{2})\.(\d{4}),?\s*(\d{2}):(\d{2})/);
  if (!m) return 0;
  return Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]);
}

function sortValue(o, key) {
  if (key === 'created' || key === 'modified') return dateValue(o[key]);
  if (key === 'origin') return o._origin.changed.length;
  if (key === 'isTest') return o.isTest ? 1 : 0;
  if (key === 'tplAccom') return templateSortValue(o, 'accom');
  if (key === 'tplFacility') return templateSortValue(o, 'facility');
  return String(o[key] || '').toLowerCase();
}

function compare(a, b) {
  const x = sortValue(a, sortKey);
  const y = sortValue(b, sortKey);
  if (typeof x === 'number') return (x - y) * sortDir;
  return x.localeCompare(y, undefined, { numeric: true }) * sortDir;
}

function editUrl(o) {
  return SITE + '/editor/editor.html'
    + '?offer='   + enc(o.id)
    + '&manager=' + enc(o.manager || '')
    + '&country=' + enc(o.country || '')
    + '&lang='    + enc(o.lang || '')
    + '&created=' + enc(o.created || '');
}

function pdfUrl(o) {
  return SITE + '/pdf.html'
    + '?offer='   + enc(o.id)
    + '&brand='   + enc(BRAND_FOLDER[o.brand] || BRAND_FOLDER.aps)
    + '&sport='   + enc(o.sport || 'football')
    + '&manager=' + enc(o.manager || 'oleg')
    + '&prices=standard';
}

// Ссылка из записи: настоящая ссылка — кликабельная и укороченная, другой текст — как есть, пусто — прочерк
function linkCell(value) {
  const v = String(value || '').trim();
  if (!v) return '<td class="cell-link empty miss">—</td>';
  const short = v.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const label = short;
  if (!/^https?:\/\//i.test(v)) return '<td class="cell-link" title="' + esc(v) + '">' + esc(label) + '</td>';
  return '<td class="cell-link"><a target="_blank" rel="noopener" title="' + esc(v) + '" href="' + esc(v) + '">'
    + esc(label) + '</a></td>';
}

// Типы оффера (в базе список бывает завёрнут в JSON несколько раз)
function offerTypes(o) {
  let v = o.types;
  for (let i = 0; i < 10 && typeof v === 'string'; i++) {
    try { v = JSON.parse(v); } catch (e) { return []; }
  }
  return Array.isArray(v) ? v : [];
}

// Колонка типа: название, если заполнено; тип выбран без названия — серая пометка; иначе пусто
function typeCell(o, type, nameKey) {
  const name = String(o[nameKey] || '').trim();
  if (name) return '<td class="cell-type">' + esc(name) + '</td>';
  if (offerTypes(o).includes(type)) return '<td class="cell-type unnamed miss">тип выбран, название пусто</td>';
  return '<td class="cell-type miss"></td>';
}

function rowHtml(o) {
  const idCell = o.id
    ? '<td class="cell-id col-id">' + esc(o.id) + '</td>'
    : '<td class="cell-id empty col-id">(пусто)</td>';
  return '<tr>'
    + idCell
    + '<td>' + esc(o.name) + '</td>'
    + '<td class="cell-test col-test">' + (o.isTest ? '<span class="tag-test">Тест</span>' : '') + '</td>'
    + '<td class="cell-date col-date">' + esc(o.created || '—') + '</td>'
    + '<td class="cell-date col-date">' + esc(o.modified || '—') + '</td>'
    + linkCell(o.campLink)
    + linkCell(o.legacyLink)
    + '<td class="cell-type col-base' + (isFilled(o.base) ? '' : ' miss') + '">' + esc(o.base || '') + '</td>'
    + typeCell(o, 'resort', 'resortName')
    + typeCell(o, 'hotel', 'hotelName')
    + typeCell(o, 'facility', 'facilityName')
    + templateCell(o, 'facility')
    + templateCell(o, 'accom')
    + '<td class="cell-origin col-tpl">' + originHtml(o._origin) + '</td>'
    + '<td class="cell-actions">'
    + '<a class="btn primary" target="_blank" rel="noopener" href="' + esc(pdfUrl(o)) + '">PDF</a>'
    + '<a class="btn" target="_blank" rel="noopener" href="' + esc(editUrl(o)) + '">Редактировать</a>'
    + '</td></tr>';
}

function markHeaders() {
  document.querySelectorAll('th[data-sort]').forEach(th => {
    const on = th.dataset.sort === sortKey;
    th.classList.toggle('active', on);
    th.classList.toggle('asc', on && sortDir === 1);
    th.classList.toggle('desc', on && sortDir === -1);
  });
}

// Число без тестовых (выделено) из всего офферов с тестовыми
function renderCount() {
  const real = offers.filter(o => !o.isTest).length;
  document.getElementById('count').innerHTML =
    '<span class="count-main">' + real + '</span> без тестовых из ' + offers.length + ' с тестовыми';
}

function render() {
  const excludeTest = document.getElementById('exclude-test').checked;
  const base = offers.filter(o => !(excludeTest && o.isTest) && offerMatches(o));
  renderLinkCounts(base);
  updateFilterCounts(offers.filter(o => !(excludeTest && o.isTest)));
  const rows = applyLinkOnly(base).sort(compare);
  setFoundCount(rows.length);
  document.getElementById('rows').innerHTML = rows.map(rowHtml).join('');
  document.getElementById('tbl').classList.toggle('hide-test', excludeTest);
  document.getElementById('tbl').classList.toggle('hide-id', document.getElementById('dev-mode').checked);
  document.getElementById('tbl').classList.toggle('hide-dates', document.getElementById('exclude-dates').checked);
  document.getElementById('tbl').classList.toggle('hide-base', document.getElementById('exclude-base').checked);
  document.getElementById('tbl').classList.toggle('hide-tpl', document.getElementById('exclude-tpl').checked);
  renderCount();
  markHeaders();
}

function onHeaderClick(e) {
  const th = e.target.closest('th[data-sort]');
  if (!th) return;
  const key = th.dataset.sort;
  sortDir = (key === sortKey) ? -sortDir : 1;
  sortKey = key;
  render();
}

async function init() {
  const status = document.getElementById('status');
  try {
    offers = await apiList();
    offers.forEach(o => { o._origin = offerOrigin(o); });
    buildTemplateIndex(offers);
    buildFilterPanel(offers, render);
  } catch (e) {
    status.textContent = 'Ошибка загрузки: ' + e.message;
    status.classList.add('err');
    return;
  }
  status.hidden = true;
  document.getElementById('tbl').hidden = false;
  document.querySelector('#tbl thead').addEventListener('click', onHeaderClick);
  document.getElementById('exclude-test').addEventListener('change', render);
  document.getElementById('dev-mode').addEventListener('change', render);
  document.getElementById('exclude-dates').addEventListener('change', render);
  document.getElementById('exclude-base').addEventListener('change', render);
  document.getElementById('exclude-tpl').addEventListener('change', render);
  document.getElementById('only-camp').addEventListener('change', render);
  document.getElementById('only-legacy').addEventListener('change', render);
  document.getElementById('only-other').addEventListener('change', render);
  render();
}

init();
