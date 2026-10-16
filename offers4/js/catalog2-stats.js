// catalog2-stats.js — вкладка "Информация и Статистика" каталога v2

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']; // неделя начинается с понедельника

// Тестовые офферы (meta.isTest) исключаются из всей статистики
function statsOffers() {
  return offers.filter(o => !o.isTest);
}

let statsYear     = new Date().getFullYear();
let statsMonth    = new Date().getMonth(); // 0-based; текущий (правый) из двух показанных месяцев
let selectedDate  = null;   // { year, month, day } — выбранный для просмотра карточек день
let statsMode     = 'all';  // 'all' | 'created' | 'updated'
let statsPeriod   = 'all';  // 'today' | 'week' | 'month' | 'lastMonth' | 'all' — период для плашек статистики

// ── Переключение периода плашек статистики ──

document.querySelectorAll('.stats-period-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    statsPeriod = btn.dataset.period;
    document.querySelectorAll('.stats-period-btn').forEach(b => b.classList.toggle('on', b === btn));
    renderSummary();
  });
});

// ── Переключение режима: All / Created only / Updated only ──

document.querySelectorAll('.stats-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    statsMode    = btn.dataset.mode;
    selectedDate = null;
    selectedWeek = null;
    document.querySelectorAll('.stats-mode-btn').forEach(b => b.classList.toggle('on', b === btn));
    renderStats();
  });
});

// ── Навигация по месяцам ──

document.getElementById('stats-prev').addEventListener('click', () => {
  statsMonth--;
  if (statsMonth < 0) { statsMonth = 11; statsYear--; }
  selectedDate = null;
  selectedWeek = null;
  renderStats();
});

document.getElementById('stats-next').addEventListener('click', () => {
  statsMonth++;
  if (statsMonth > 11) { statsMonth = 0; statsYear++; }
  selectedDate = null;
  selectedWeek = null;
  renderStats();
});

function isFutureMonth(year, month) {
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month > now.getMonth());
}

// ── Подсчёт офферов по дням месяца по конкретному полю даты (created / modified) ──

function countByField(year, month, field) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const counts = new Array(daysInMonth + 1).fill(0);

  statsOffers().forEach(o => {
    const ts = parseRuDate(o[field]);
    if (!ts) return;
    const d = new Date(ts);
    if (d.getFullYear() === year && d.getMonth() === month) counts[d.getDate()]++;
  });

  return counts;
}

function offersOnDayByField(year, month, day, field) {
  return statsOffers().filter(o => {
    const ts = parseRuDate(o[field]);
    if (!ts) return false;
    const d = new Date(ts);
    return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
  });
}

// ── Подсчёт/карточки с учётом текущего режима (all = created ∪ updated) ──

function countsForMode(year, month) {
  if (statsMode === 'created') return countByField(year, month, 'created');
  if (statsMode === 'updated') return countByField(year, month, 'modified');

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const counts = new Array(daysInMonth + 1).fill(0);
  statsOffers().forEach(o => {
    const days = new Set();
    [o.created, o.modified].forEach(str => {
      const ts = parseRuDate(str);
      if (!ts) return;
      const d = new Date(ts);
      if (d.getFullYear() === year && d.getMonth() === month) days.add(d.getDate());
    });
    days.forEach(day => counts[day]++);
  });
  return counts;
}

// ── Разбивка одного дня на 3 категории (created only / updated only / same day) ──

function dayBreakdown(year, month, day) {
  const createdRaw = offersOnDayByField(year, month, day, 'created');
  const updatedRaw = offersOnDayByField(year, month, day, 'modified');
  const updatedIds = new Set(updatedRaw.map(o => o.id));
  const sameday     = createdRaw.filter(o => updatedIds.has(o.id)).length;
  const createdOnly = createdRaw.length - sameday;
  const updatedOnly = updatedRaw.length - sameday;
  return { createdOnly, updatedOnly, sameday, total: createdOnly + updatedOnly + sameday };
}

function isWeekend(year, month, day) {
  const dow = new Date(year, month, day).getDay(); // 0 = Sun, 6 = Sat
  return dow === 0 || dow === 6;
}

function isToday(year, month, day) {
  const now = new Date();
  return year === now.getFullYear() && month === now.getMonth() && day === now.getDate();
}

// ── Понедельник = 0 ... воскресенье = 6 (JS Date даёт воскресенье = 0) ──

function mondayFirstIndex(jsDay) {
  return (jsDay + 6) % 7;
}

// ── Сводка: диапазон дат по выбранному периоду плашек ──

// Границы периода [start, end) в мс; null у 'all' — период не ограничен
function periodRange(period) {
  const now = new Date();

  if (period === 'today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end   = new Date(start.getTime());
    end.setDate(end.getDate() + 1);
    return { start: start.getTime(), end: end.getTime() };
  }

  if (period === 'week') {
    // ближайшая прошедшая полная рабочая неделя: понедельник — пятница
    const dow         = mondayFirstIndex(now.getDay());
    const thisMonday  = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
    const lastMonday  = new Date(thisMonday.getTime());
    lastMonday.setDate(lastMonday.getDate() - 7);
    const end = new Date(lastMonday.getTime());
    end.setDate(end.getDate() + 5); // пн–пт, сб/вс не входят
    return { start: lastMonday.getTime(), end: end.getTime() };
  }

  if (period === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end   = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return { start: start.getTime(), end: end.getTime() };
  }

  if (period === 'lastMonth') {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end   = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start: start.getTime(), end: end.getTime() };
  }

  return null; // 'all'
}

function inRange(ts, range) {
  if (!range) return true;
  return ts >= range.start && ts < range.end;
}

function periodFieldCount(range, field) {
  return statsOffers().filter(o => {
    const ts = parseRuDate(o[field]);
    return ts && inRange(ts, range);
  }).length;
}

function periodWorkingDaysCount(range, field) {
  return statsOffers().filter(o => {
    const ts = parseRuDate(o[field]);
    if (!ts || !inRange(ts, range)) return false;
    const d = new Date(ts);
    return !isWeekend(d.getFullYear(), d.getMonth(), d.getDate());
  }).length;
}

function periodSameDayCount(range) {
  return statsOffers().filter(o => {
    const c = parseRuDate(o.created);
    const m = parseRuDate(o.modified);
    if (!c || !m) return false;
    const cd = new Date(c);
    const md = new Date(m);
    const sameDay = cd.getFullYear() === md.getFullYear() && cd.getMonth() === md.getMonth() && cd.getDate() === md.getDate();
    return sameDay && inRange(c, range);
  }).length;
}

// ── Средний темп сборки офферов в месяц за весь период (без тестовых) ──

function monthKey(ts) {
  const d = new Date(ts);
  return d.getFullYear() * 12 + d.getMonth();
}

function allTimeMonthlyAverage() {
  const timestamps = statsOffers().map(o => parseRuDate(o.created)).filter(Boolean);
  if (!timestamps.length) return null;

  const minKey    = Math.min(...timestamps.map(monthKey));
  const nowKey    = monthKey(Date.now());
  const monthSpan = nowKey - minKey + 1;
  const avg       = timestamps.length / monthSpan;

  const now = new Date();
  const thisMonthCount = timestamps.filter(ts => monthKey(ts) === monthKey(now.getTime())).length;

  return { avg, thisMonthCount };
}

// months: [{year, month}, ...] — период, за который считаем сводку (прошлый + текущий месяц)
function statTile(cls, value, label) {
  return '<div class="stat-tile ' + cls + '">'
    + '<div class="stat-tile-value">' + value + '</div>'
    + '<div class="stat-tile-label">' + label + '</div>'
    + '</div>';
}

function averageTile() {
  const stat = allTimeMonthlyAverage();
  if (!stat) return '';

  const avgRounded = Math.round(stat.avg * 10) / 10;
  const diff        = stat.thisMonthCount - stat.avg;
  const isUp        = diff > 0.05;
  const isDown      = diff < -0.05;
  const arrow       = isUp ? '↑' : (isDown ? '↓' : '→');
  const trendCls     = isUp ? 'stat-trend--up' : (isDown ? 'stat-trend--down' : 'stat-trend--flat');
  const trendText    = isUp
    ? 'above average — raising the overall pace'
    : (isDown ? 'below average — pulling the pace down' : 'right at the average pace');

  return '<div class="stat-tile stat-tile--average">'
    + '<div class="stat-tile-value">' + avgRounded + ' <span class="stat-tile-unit">/ month</span></div>'
    + '<div class="stat-tile-label">All-time average (non-test)</div>'
    + '<div class="stat-trend ' + trendCls + '">' + arrow + ' ' + stat.thisMonthCount + ' this month, ' + trendText + '</div>'
    + '</div>';
}

function renderSummary() {
  const summary  = document.getElementById('stats-summary');
  const range    = periodRange(statsPeriod);
  const totalAll = statsOffers().length;
  let tiles      = statTile('stat-tile--total', totalAll, 'Total offers (non-test)');

  if (statsMode === 'all') {
    const createdTotal = periodFieldCount(range, 'created');
    const updatedTotal = periodFieldCount(range, 'modified');
    const sameDayTotal = periodSameDayCount(range);
    tiles += statTile('stat-tile--created', createdTotal, 'Created');
    tiles += statTile('stat-tile--updated', updatedTotal, 'Updated');
    tiles += statTile('stat-tile--sameday', sameDayTotal,  'Created & updated');
  } else {
    const field     = statsMode === 'created' ? 'created' : 'modified';
    const totalField = periodFieldCount(range, field);
    const totalWork  = periodWorkingDaysCount(range, field);
    const verb       = statsMode === 'created' ? 'Created' : 'Updated';
    tiles += statTile('stat-tile--created', totalField, verb + ' total');
    tiles += statTile('stat-tile--updated', totalWork,  'on working days');
  }

  tiles += averageTile();
  summary.innerHTML = tiles;
}

// ── Рендер календаря ──

// Рендерит одну сетку месяца в контейнер с id chartId
function renderMonthGrid(chartId, year, month) {
  const counts      = countsForMode(year, month);
  const daysInMonth = counts.length - 1;
  const maxCount    = Math.max(1, ...counts.slice(1));

  const chart = document.getElementById(chartId);
  chart.innerHTML = '';

  WEEKDAY_NAMES.forEach(name => {
    const head = document.createElement('div');
    head.className = 'calendar-head';
    head.textContent = name;
    chart.appendChild(head);
  });
  const weekHead = document.createElement('div');
  weekHead.className = 'calendar-head';
  weekHead.textContent = 'Week';
  chart.appendChild(weekHead);

  const firstDow = mondayFirstIndex(new Date(year, month, 1).getDay());
  for (let i = 0; i < firstDow; i++) {
    const pad = document.createElement('div');
    pad.className = 'calendar-cell calendar-cell--pad';
    chart.appendChild(pad);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const n         = counts[day];
    const heat      = n ? Math.max(0.15, n / maxCount) : 0;
    const isSelected = selectedDate && selectedDate.year === year && selectedDate.month === month && selectedDate.day === day;

    const cell = document.createElement('div');
    cell.className = 'calendar-cell'
      + (n ? ' calendar-cell--active calendar-cell--clickable' : '')
      + (isToday(year, month, day) ? ' calendar-cell--today' : '')
      + (isSelected ? ' calendar-cell--selected' : '');

    let countMarkup = '';
    if (n && statsMode === 'all') {
      const b = dayBreakdown(year, month, day);
      countMarkup = '<div class="calendar-breakdown">'
        + (b.createdOnly ? '<span class="cal-badge cal-badge--created">' + b.createdOnly + '</span>' : '')
        + (b.updatedOnly ? '<span class="cal-badge cal-badge--updated">' + b.updatedOnly + '</span>' : '')
        + (b.sameday     ? '<span class="cal-badge cal-badge--sameday">' + b.sameday     + '</span>' : '')
        + '</div>';
    } else if (n) {
      countMarkup = '<span class="calendar-count">' + n + '</span>';
    }

    cell.innerHTML = '<span class="calendar-day">' + day + '</span>' + countMarkup;
    if (n) {
      cell.style.setProperty('--heat', heat);
      cell.addEventListener('click', () => {
        selectedDate = isSelected ? null : { year, month, day };
        selectedWeek = null;
        renderStats();
      });
    }
    chart.appendChild(cell);

    const pos = (firstDow + day - 1) % 7;
    if (pos === 6 || day === daysInMonth) appendWeekCell(chart, year, month, day, pos);
  }
}

function renderStats() {
  const prevMonth = statsMonth === 0 ? 11 : statsMonth - 1;
  const prevYear  = statsMonth === 0 ? statsYear - 1 : statsYear;

  document.getElementById('stats-month-label-prev').textContent = MONTH_NAMES[prevMonth] + ' ' + prevYear;
  document.getElementById('stats-month-label-curr').textContent = MONTH_NAMES[statsMonth] + ' ' + statsYear;
  document.getElementById('stats-next').disabled = isFutureMonth(statsYear, statsMonth);

  renderSummary();

  renderMonthSummary('stats-month-summary-prev', prevYear, prevMonth);
  renderMonthSummary('stats-month-summary-curr', statsYear, statsMonth);
  renderMonthGrid('stats-chart-prev', prevYear, prevMonth);
  renderMonthGrid('stats-chart-curr', statsYear, statsMonth);

  renderDayDetail();
}

// ── Карточки офферов выбранного дня ──

function offerEditUrl(o) {
  return 'editor/editor.html'
    + '?offer='   + enc(o.id)
    + '&manager=' + enc(o.manager || '')
    + '&country=' + enc(o.country || '')
    + '&lang='    + enc(o.lang    || '')
    + '&created=' + enc(o.created || '');
}

function dayCardEl(o) {
  const brandLabel = BRAND_LABELS[o.brand] || cap(o.brand);
  const a = document.createElement('a');
  a.className = 'day-card day-card--' + (o.brand || 'aps');
  a.href = offerEditUrl(o);
  a.innerHTML =
    '<span class="day-card-brand">' + brandLabel + '</span>' +
    '<span class="day-card-name">' + o.name + '</span>' +
    '<span class="day-card-meta">' + cap(o.sport) + ' · ' + cap(o.country) + ' · ' + cap(o.manager) + '</span>' +
    '<span class="day-card-dates">Created: ' + (o.created || '—') + '</span>' +
    '<span class="day-card-dates">Updated: ' + (o.modified || '—') + '</span>';
  return a;
}

function fillColumn(containerId, list) {
  const el = document.getElementById(containerId);
  el.innerHTML = '';
  list.forEach(o => el.appendChild(dayCardEl(o)));
}

function renderDayDetail() {
  const wrap  = document.getElementById('stats-day-detail');
  const title = document.getElementById('stats-day-title');

  if (selectedWeek) {
    renderWeekDetail();
    return;
  }

  if (!selectedDate) {
    wrap.classList.add('hidden');
    return;
  }

  const { year, month, day } = selectedDate;
  const createdRaw = offersOnDayByField(year, month, day, 'created');
  const updatedRaw = offersOnDayByField(year, month, day, 'modified');
  const createdIds = new Set(createdRaw.map(o => o.id));
  const updatedIds = new Set(updatedRaw.map(o => o.id));

  const sameDay = createdRaw.filter(o => updatedIds.has(o.id));
  const created = createdRaw.filter(o => !updatedIds.has(o.id));
  const updated = updatedRaw.filter(o => !createdIds.has(o.id));

  const dateLabel = day + ' ' + MONTH_NAMES[month] + ' ' + year;
  title.textContent = 'Offer activity on ' + dateLabel;

  document.getElementById('stats-col-created-head').textContent = 'Created only (' + created.length + ')';
  document.getElementById('stats-col-updated-head').textContent = 'Updated only (' + updated.length + ')';
  document.getElementById('stats-col-sameday-head').textContent = 'Created & updated same day (' + sameDay.length + ')';

  fillColumn('stats-col-created', created);
  fillColumn('stats-col-updated', updated);
  fillColumn('stats-col-sameday', sameDay);

  wrap.classList.remove('hidden');
}
