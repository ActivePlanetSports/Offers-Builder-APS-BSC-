// data-check-links.js — быстрые галочки "только со ссылкой на кемп / на старый оффер" и их счётчики

function hasCamp(o) { return String(o.campLink || '').trim() !== ''; }
function hasLegacy(o) { return String(o.legacyLink || '').trim() !== ''; }

// Применяет включённые галочки к списку
function applyLinkOnly(list) {
  const camp = document.getElementById('only-camp').checked;
  const legacy = document.getElementById('only-legacy').checked;
  return list.filter(o => (!camp || hasCamp(o)) && (!legacy || hasLegacy(o)));
}

// Счётчики считаются по текущему списку (учитывают режим разработчика и левые фильтры)
function renderLinkCounts(base) {
  document.getElementById('only-camp-n').textContent = base.filter(hasCamp).length;
  document.getElementById('only-legacy-n').textContent = base.filter(hasLegacy).length;
}
