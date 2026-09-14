// types.js — список баз, сгруппированных по типу (Resort / Hotel / Sports Facility)

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function enc(s) { return encodeURIComponent(s || ''); }

const TYPE_SECTIONS = [
  { key: 'resort',   label: 'Resort',          nameField: 'resortName' },
  { key: 'hotel',     label: 'Hotel',           nameField: 'hotelName' },
  { key: 'facility',  label: 'Sports Facility', nameField: 'facilityName' },
];

// ── Типы оффера (может быть несколько сразу) ──
function offerTypes(o) {
  if (Array.isArray(o.types)) return o.types;
  try { return JSON.parse(o.types || '[]'); } catch (e) { return []; }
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
  return [cap(o.sport), cap(o.country), cap(o.manager), o.lang].filter(Boolean).join(' · ');
}

// ── Сгруппировать офферы по названию объекта внутри одного типа ──
function groupByName(offers, nameField) {
  const groups = {};
  offers.forEach(o => {
    const name = o[nameField] || 'Без названия';
    if (!groups[name]) groups[name] = [];
    groups[name].push(o);
  });
  return groups;
}

function renderOfferRow(o) {
  const row = document.createElement('div');
  row.className = 'type-offer-row';

  const a = document.createElement('a');
  a.className = 'type-offer';
  a.href = editUrl(o);
  a.innerHTML = '<span class="type-offer-name">' + (o.name || o.id) + '</span>' +
    '<span class="type-offer-meta">' + offerMetaLine(o) + '</span>';
  row.appendChild(a);

  if (o.campLink) {
    const link = document.createElement('a');
    link.className = 'type-camp-link';
    link.href = o.campLink;
    link.target = '_blank';
    link.rel = 'noopener';
    link.title = 'Открыть ссылку на кемп';
    link.textContent = '↗';
    row.appendChild(link);
  }

  return row;
}

function renderSection(section, offers) {
  const inSection = offers.filter(o => offerTypes(o).indexOf(section.key) !== -1);
  if (inSection.length === 0) return null;

  const wrap = document.createElement('section');
  wrap.className = 'type-section';

  const title = document.createElement('div');
  title.className = 'type-section-title';
  title.textContent = section.label + ' (' + inSection.length + ')';
  wrap.appendChild(title);

  const groups = groupByName(inSection, section.nameField);
  const names  = Object.keys(groups).sort((a, b) => {
    if (a === 'Без названия') return 1;
    if (b === 'Без названия') return -1;
    return a.localeCompare(b);
  });

  names.forEach(name => {
    const group = document.createElement('div');
    group.className = 'name-group';

    const heading = document.createElement('div');
    heading.className = 'name-heading';
    heading.textContent = name;
    group.appendChild(heading);

    groups[name].forEach(o => group.appendChild(renderOfferRow(o)));
    wrap.appendChild(group);
  });

  return wrap;
}

function render(offers) {
  const main    = document.getElementById('types-main');
  const counter = document.getElementById('count-total');
  const typed   = offers.filter(o => offerTypes(o).length > 0);
  counter.textContent = typed.length ? `(${typed.length})` : '';
  main.innerHTML = '';

  if (typed.length === 0) {
    main.innerHTML =
      '<div class="empty">' +
      '<img src="img/svg-icons/folder.svg" alt="" class="empty-icon">' +
      '<div class="empty-title">No typed offers yet</div>' +
      '<div class="empty-desc">Отметь Type (Resort/Hotel/Sports Facility) в редакторе оффера.</div>' +
      '</div>';
    return;
  }

  TYPE_SECTIONS.forEach(section => {
    const el = renderSection(section, typed);
    if (el) main.appendChild(el);
  });
}

async function init() {
  let offers = [];
  try { offers = await apiList(); } catch (e) { offers = []; }
  render(offers);
}

init();
