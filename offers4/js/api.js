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

// ── Шаблоны отель/объект (переиспользуемый контент по секциям страниц) ──

async function apiTemplatesList(section, type, country, city) {
  const qs = '?section=' + encodeURIComponent(section)
    + '&type=' + encodeURIComponent(type || '')
    + '&country=' + encodeURIComponent(country || '')
    + '&city=' + encodeURIComponent(city || '');
  const res = await fetch(API + '/api/templates-list' + qs);
  return res.json();
}

async function apiTemplatesGet(section, type, country, city, facility, version) {
  const qs = '?section=' + encodeURIComponent(section)
    + '&type=' + encodeURIComponent(type || '')
    + '&country=' + encodeURIComponent(country || '')
    + '&city=' + encodeURIComponent(city || '')
    + '&facility=' + encodeURIComponent(facility || '')
    + (version ? '&version=' + encodeURIComponent(version) : '');
  const res = await fetch(API + '/api/templates-get' + qs);
  return res.json();
}

async function apiTemplatesSave(payload) {
  const res = await fetch(API + '/api/templates-save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}
