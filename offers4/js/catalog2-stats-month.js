// catalog2-stats-month.js — итог за месяц под названием месяца в календаре статистики

// Сводка месяца: созданные, обновлённые, и те и другие в этом месяце, активные офферы и дни
function monthSummary(year, month) {
  const from = new Date(year, month, 1).getTime();
  const to   = new Date(year, month + 1, 1).getTime();
  const inMonth = ts => ts && ts >= from && ts < to;

  const createdRaw = statsOffers().filter(o => inMonth(parseRuDate(o.created)));
  const updatedRaw = statsOffers().filter(o => inMonth(parseRuDate(o.modified)));
  const createdIds = new Set(createdRaw.map(o => o.id));
  const bothMonth  = updatedRaw.filter(o => createdIds.has(o.id)).length;
  const activeIds  = new Set(createdRaw.concat(updatedRaw).map(o => o.id));

  const days = new Set();
  createdRaw.concat(updatedRaw).forEach(o => {
    [o.created, o.modified].forEach(str => {
      const ts = parseRuDate(str);
      if (inMonth(ts)) days.add(new Date(ts).getDate());
    });
  });

  return { created: createdRaw.length, updated: updatedRaw.length, both: bothMonth, active: activeIds.size, days: days.size };
}

function monthTile(cls, value, label) {
  return '<div class="month-tile ' + cls + '"><span class="month-tile-value">' + value + '</span>'
    + '<span class="month-tile-label">' + label + '</span></div>';
}

function renderMonthSummary(containerId, year, month) {
  const s = monthSummary(year, month);
  document.getElementById(containerId).innerHTML =
    monthTile('month-tile--total', s.active, 'Active offers')
    + monthTile('month-tile--created', s.created, 'Created')
    + monthTile('month-tile--updated', s.updated, 'Updated')
    + monthTile('month-tile--sameday', s.both, 'Created &amp; updated in month')
    + monthTile('month-tile--days', s.days, 'Active days');
}
