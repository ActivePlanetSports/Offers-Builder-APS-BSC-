// media-library-usage.js — где используется каждое фото медиатеки: ссылки на офферы и счётчик повторных использований

let mlUsage = {}; // путь файла в R2 -> { count, offers: [{ offer, times }] }

// Путь файла в R2 из ссылки (без домена и параметров) — так сравниваем ссылки из офферов с ключами медиатеки
function mlPathOfUrl(url) {
  const m = String(url).match(/^https?:\/\/[^/]+\/(.+?)(?:\?.*)?$/);
  if (!m) return '';
  try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
}

function mlCollectStrings(node, out) {
  if (typeof node === 'string') { out.push(node); return; }
  if (node && typeof node === 'object') Object.values(node).forEach(v => mlCollectStrings(v, out));
}

// Данные страниц оффера (data бывает завёрнут ещё раз в data)
function mlOfferPages(o) {
  const d = safeParseJSON(o.data);
  return d['1'] ? d : (d.data ? safeParseJSON(d.data) : d);
}

function mlBuildUsage(offers) {
  mlUsage = {};
  offers.forEach(o => {
    const strings = [];
    mlCollectStrings(mlOfferPages(o), strings);
    const times = {};
    strings.forEach(s => {
      if (s.indexOf('http') !== 0) return;
      const path = mlPathOfUrl(s);
      if (path) times[path] = (times[path] || 0) + 1;
    });
    Object.keys(times).forEach(path => {
      const u = mlUsage[path] || (mlUsage[path] = { count: 0, offers: [] });
      u.count += times[path];
      u.offers.push({ offer: o, times: times[path] });
    });
  });
}

function mlEditorUrl(o) {
  const enc = encodeURIComponent;
  return 'editor/editor.html?offer=' + enc(o.id) + '&manager=' + enc(o.manager || '')
    + '&country=' + enc(o.country || '') + '&lang=' + enc(o.lang || '') + '&created=' + enc(o.created || '');
}

// Блок «Используется»: счётчик (если больше одного раза) и ссылки на офферы
function mlUsageHtml(key) {
  const u = mlUsage[key];
  if (!u) return '<div class="ml-usage ml-usage--none">Не используется</div>';
  const links = u.offers.map(x => '<a class="ml-usage-link" href="' + mlEsc(mlEditorUrl(x.offer)) + '">'
    + mlEsc(x.offer.name || x.offer.id) + (x.times > 1 ? ' ×' + x.times : '') + '</a>').join('');
  const counter = u.count > 1 ? '<span class="ml-usage-count">' + u.count + '</span> ' : '';
  return '<div class="ml-usage"><div class="ml-usage-title">' + counter + 'Используется в офферах: '
    + u.offers.length + '</div>' + links + '</div>';
}
