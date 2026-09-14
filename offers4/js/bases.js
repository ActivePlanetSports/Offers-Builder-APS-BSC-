// bases.js — список всех баз (отелей) и офферов, привязанных к каждой

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function enc(s) { return encodeURIComponent(s || ''); }

// ── Извлечь название базы из оффера ──
function offerBase(o) {
  if (o.base) return o.base;
  try { return JSON.parse(o.data || '{}').base || ''; } catch (e) { return ''; }
}

// ── Сгруппировать офферы по базе (тестовые и офферы без базы пропускаем) ──
function groupByBase(offers) {
  const groups = {};
  offers.forEach(o => {
    if (o.isTest) return;
    const base = offerBase(o);
    if (!base) return;
    if (!groups[base]) groups[base] = [];
    groups[base].push(o);
  });
  return groups;
}

function editUrl(o) {
  return 'editor/editor.html'
    + '?offer='   + enc(o.id)
    + '&manager=' + enc(o.manager || '')
    + '&country=' + enc(o.country || '')
    + '&lang='    + enc(o.lang    || '')
    + '&created=' + enc(o.created || '');
}

function offerMetaLine(o) {
  const parts = [cap(o.sport), cap(o.country), cap(o.manager), o.lang].filter(Boolean);
  return parts.join(' · ');
}

function render(offers) {
  const main    = document.getElementById('bases-main');
  const counter = document.getElementById('count-total');
  const groups    = groupByBase(offers);
  const baseNames = Object.keys(groups).sort((a, b) => a.localeCompare(b));
  const shownCount = baseNames.reduce((sum, base) => sum + groups[base].length, 0);

  counter.textContent = shownCount ? `(${shownCount})` : '';
  main.innerHTML = '';

  if (shownCount === 0) {
    main.innerHTML =
      '<div class="empty">' +
      '<img src="img/svg-icons/folder.svg" alt="" class="empty-icon">' +
      '<div class="empty-title">No offers</div>' +
      '</div>';
    return;
  }

  baseNames.forEach(base => {
    const list = groups[base];

    const section = document.createElement('section');
    section.className = 'base-group';

    const heading = document.createElement('div');
    heading.className = 'base-heading';
    heading.innerHTML = '<span class="base-name">' + base + '</span>' +
      '<span class="base-count">Used in ' + list.length + ' offer' + (list.length > 1 ? 's' : '') + '</span>';
    section.appendChild(heading);

    const ul = document.createElement('div');
    ul.className = 'base-offers';
    list.forEach(o => {
      const a = document.createElement('a');
      a.className = 'base-offer';
      a.href = editUrl(o);
      a.innerHTML = '<span class="base-offer-name">' + (o.name || o.id) + '</span>' +
        '<span class="base-offer-meta">' + offerMetaLine(o) + '</span>';
      ul.appendChild(a);
    });
    section.appendChild(ul);

    main.appendChild(section);
  });
}

async function init() {
  let offers = [];
  try { offers = await apiList(); } catch (e) { offers = []; }
  render(offers);
}

init();
