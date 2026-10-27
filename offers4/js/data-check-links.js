// data-check-links.js — быстрые галочки "только со ссылкой на кемп / на старый оффер" и их счётчики

function hasCamp(o) { return String(o.campLink || '').trim() !== ''; }
function hasLegacy(o) { return String(o.legacyLink || '').trim() !== ''; }

// «Другие» — нет ни ссылки на кемп, ни ссылки на старый оффер
function isOther(o) { return !hasCamp(o) && !hasLegacy(o); }

// Применяет включённые галочки к списку
function applyLinkOnly(list) {
  const camp = document.getElementById('only-camp').checked;
  const legacy = document.getElementById('only-legacy').checked;
  const other = document.getElementById('only-other').checked;
  return list.filter(o => (!camp || hasCamp(o)) && (!legacy || hasLegacy(o)) && (!other || isOther(o)));
}

// Счётчики считаются по текущему списку (учитывают режим разработчика и левые фильтры)
function renderLinkCounts(base) {
  document.getElementById('only-camp-n').textContent = base.filter(hasCamp).length;
  document.getElementById('only-legacy-n').textContent = base.filter(hasLegacy).length;
  document.getElementById('only-other-n').textContent = base.filter(isOther).length;
}
