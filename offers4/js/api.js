// api.js — Cloudflare Worker API

const API = 'https://offers-api.design-b52.workers.dev';

// ── Защита от "задвоенного" JSON (когда data случайно сохранена как JSON-строка внутри JSON-строки) ──

function safeParseJSON(raw) {
  var val = raw;
  var guard = 0;
  while (typeof val === 'string' && guard < 3) {
    try { val = JSON.parse(val); } catch (e) { break; }
    guard++;
  }
  return (val && typeof val === 'object') ? val : {};
}

async function apiList() {
  const res = await fetch(API + '/api/list');
  return res.json();
}

async function apiGet(id) {
  const res = await fetch(API + '/api/get?id=' + encodeURIComponent(id));
  return res.json();
}

async function apiSave(payload) {
  const res = await fetch(API + '/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    // Показываем реальный текст ошибки сервера, а не общее "не сохранилось"
    const bodyText = await res.text().catch(() => '');
    throw new Error('Server ' + res.status + ': ' + (bodyText || res.statusText));
  }
  return res.json();
}

async function apiUpload(filename, file) {
  const res = await fetch(API + '/api/upload?filename=' + encodeURIComponent(filename), {
    method: 'POST',
    headers: { 'content-type': file.type },
    body: file,
  });
  return res.json();
}

// ── Страницы оффера (для копирования страниц 4-5 и 6-7-8 из другого оффера) ──

// Данные страниц из записи списка (data бывает завёрнут ещё раз в data)
function offerPagesData(o) {
  const d = safeParseJSON(o.data);
  if (d['1']) return d;
  if (d.data) return safeParseJSON(d.data);
  return d;
}

// Есть ли у оффера заполненные страницы из списка
function offerHasPages(o, pages) {
  const d = offerPagesData(o);
  return pages.some(p => d[p] && Object.keys(d[p]).length > 0);
}
