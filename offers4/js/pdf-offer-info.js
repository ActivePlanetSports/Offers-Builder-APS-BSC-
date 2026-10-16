// pdf-offer-info.js — данные оффера в правой панели PDF-превью: base name, id, название, типы, ссылки, даты

const INFO_TYPES = [
  { type: 'resort',   label: 'Resort',          key: 'resortName' },
  { type: 'hotel',    label: 'Hotel',           key: 'hotelName' },
  { type: 'facility', label: 'Sports Facility', key: 'facilityName' },
];

function infoEsc(v) {
  return String(v == null ? '' : v).replace(/[&<>"]/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
  ));
}

// Типы в базе бывают завёрнуты в JSON несколько раз
function infoTypeList(v) {
  let val = v;
  for (let i = 0; i < 10 && typeof val === 'string'; i++) {
    try { val = JSON.parse(val); } catch (e) { return []; }
  }
  return Array.isArray(val) ? val : [];
}

function infoText(v) {
  const s = String(v == null ? '' : v).trim();
  return s ? infoEsc(s) : '<span class="info-empty">—</span>';
}

// Настоящая ссылка — кликабельная, другой текст — как есть
function infoLink(v) {
  const s = String(v == null ? '' : v).trim();
  if (!s) return '<span class="info-empty">—</span>';
  if (!/^https?:\/\//i.test(s)) return infoEsc(s);
  return '<a href="' + infoEsc(s) + '" target="_blank" rel="noopener">' + infoEsc(s) + '</a>';
}

// Типы и их названия: показываем выбранные типы и любые заполненные названия
function infoTypes(record) {
  const chosen = infoTypeList(record.types);
  const lines = INFO_TYPES.filter(t => chosen.includes(t.type) || String(record[t.key] || '').trim())
    .map(t => '<div class="info-line"><b>' + t.label + ':</b> ' + infoText(record[t.key]) + '</div>');
  return lines.length ? lines.join('') : '<span class="info-empty">—</span>';
}

function infoRow(label, html, wide) {
  const row = document.createElement('div');
  row.className = 'ctrl-row' + (wide ? ' ctrl-row--wide' : '');
  row.innerHTML = '<span class="ctrl-label">' + label + '</span><span class="ctrl-value info-value">' + html + '</span>';
  return row;
}

function renderOfferInfo(record) {
  const box = document.getElementById('ctrl-offer');
  if (!box || !record) return;

  const title = document.createElement('div');
  title.className = 'info-title';
  title.textContent = 'Данные оффера';
  box.appendChild(title);

  box.appendChild(infoRow('Base name', infoText(record.base)));
  box.appendChild(infoRow('ID', infoText(record.id), true));
  box.appendChild(infoRow('Название', infoText(record.name), true));
  box.appendChild(infoRow('Типы и названия', infoTypes(record), true));
  box.appendChild(infoRow('Кемп линк', infoLink(record.campLink), true));
  box.appendChild(infoRow('Старый оффер (линк)', infoLink(record.legacyLink), true));
  box.appendChild(infoRow('Создан', infoText(record.created)));
  box.appendChild(infoRow('Изменён', infoText(record.modified)));
}
