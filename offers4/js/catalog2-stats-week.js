// catalog2-stats-week.js — недельная статистика в календаре: колонка Week и карточки офферов недели

let selectedWeek = null; // { start } — время понедельника выбранной недели

// Понедельник недели, в которую входит дата
function weekStartDate(year, month, day) {
  const d = new Date(year, month, day);
  d.setDate(d.getDate() - mondayFirstIndex(d.getDay()));
  return d;
}

function weekEndDate(start) {
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7); // следующий понедельник
}

// Номер недели по ISO (неделя начинается с понедельника)
function isoWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

// Подпись недели: "28 Sep – 4 Oct 2026"
function weekLabel(start) {
  const last = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const short = d => d.getDate() + ' ' + MONTH_NAMES[d.getMonth()].slice(0, 3);
  return short(start) + ' – ' + short(last) + ' ' + last.getFullYear();
}

// Офферы, у которых дата поля (created / modified) попала в неделю
function weekOffers(start, field) {
  const from = start.getTime();
  const to   = weekEndDate(start).getTime();
  return statsOffers().filter(o => {
    const ts = parseRuDate(o[field]);
    return ts && ts >= from && ts < to;
  });
}

// Разбивка недели: только созданные, только обновлённые, созданные и обновлённые в эту же неделю
function weekBreakdown(start) {
  const createdRaw = weekOffers(start, 'created');
  const updatedRaw = weekOffers(start, 'modified');
  const createdIds = new Set(createdRaw.map(o => o.id));
  const updatedIds = new Set(updatedRaw.map(o => o.id));
  return {
    createdRaw, updatedRaw,
    created: createdRaw.filter(o => !updatedIds.has(o.id)),
    updated: updatedRaw.filter(o => !createdIds.has(o.id)),
    sameWeek: createdRaw.filter(o => updatedIds.has(o.id)),
  };
}

function weekBadge(cls, n) {
  return n ? '<span class="cal-badge cal-badge--' + cls + '">' + n + '</span>' : '';
}

// Ячейка недели (8-я колонка): цифры недели, по клику — карточки офферов недели
function weekCellEl(start) {
  const b = weekBreakdown(start);
  const n = statsMode === 'created' ? b.createdRaw.length
    : (statsMode === 'updated' ? b.updatedRaw.length : b.created.length + b.updated.length + b.sameWeek.length);
  const isSelected = selectedWeek && selectedWeek.start === start.getTime();
  const weekNo = isoWeekNumber(start);

  const cell = document.createElement('div');
  cell.className = 'calendar-cell calendar-cell--week'
    + (n ? ' calendar-cell--clickable calendar-cell--week-active' : '')
    + (isSelected ? ' calendar-cell--selected' : '');
  cell.title = 'Week ' + weekNo + ' · ' + weekLabel(start) + ' — created only ' + b.created.length
    + ', updated only ' + b.updated.length + ', created & updated ' + b.sameWeek.length;

  let markup = '';
  if (n && statsMode === 'all') {
    markup = '<div class="calendar-breakdown">' + weekBadge('created', b.created.length)
      + weekBadge('updated', b.updated.length) + weekBadge('sameday', b.sameWeek.length) + '</div>';
  } else if (n) {
    markup = '<span class="calendar-count">' + n + '</span>';
  }
  cell.innerHTML = '<span class="calendar-day">W' + weekNo + '</span>' + markup;

  if (n) {
    cell.addEventListener('click', () => {
      selectedWeek = isSelected ? null : { start: start.getTime() };
      selectedDate = null;
      renderStats();
    });
  }
  return cell;
}

// Конец строки календаря: добираем пустые ячейки до воскресенья и добавляем ячейку недели
function appendWeekCell(chart, year, month, day, pos) {
  for (let i = pos; i < 6; i++) {
    const pad = document.createElement('div');
    pad.className = 'calendar-cell calendar-cell--pad';
    chart.appendChild(pad);
  }
  chart.appendChild(weekCellEl(weekStartDate(year, month, day)));
}

// Карточки офферов выбранной недели (та же панель, что у дня)
function renderWeekDetail() {
  const start = new Date(selectedWeek.start);
  const b = weekBreakdown(start);
  const active = b.created.length + b.updated.length + b.sameWeek.length;

  document.getElementById('stats-day-title').textContent = 'Week ' + isoWeekNumber(start) + ' · ' + weekLabel(start)
    + ' — ' + active + ' offers active (' + b.createdRaw.length + ' created, ' + b.updatedRaw.length + ' updated)';
  document.getElementById('stats-col-created-head').textContent = 'Created only (' + b.created.length + ')';
  document.getElementById('stats-col-updated-head').textContent = 'Updated only (' + b.updated.length + ')';
  document.getElementById('stats-col-sameday-head').textContent = 'Created & updated same week (' + b.sameWeek.length + ')';

  fillColumn('stats-col-created', b.created);
  fillColumn('stats-col-updated', b.updated);
  fillColumn('stats-col-sameday', b.sameWeek);
  document.getElementById('stats-day-detail').classList.remove('hidden');
}
