// editor-version.js — переключатель версии оффера (Фул13 / Шорт4)

function buildVersionChips() {
  var chips = document.querySelectorAll('#chips-version [data-version]');
  chips.forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.version === meta.version);
    btn.addEventListener('click', function() {
      meta.version = btn.dataset.version;
      chips.forEach(function(b) { b.classList.toggle('active', b.dataset.version === meta.version); });
      onVersionChange();
      scheduleSave();
    });
  });
}

function onVersionChange() {
  buildPageNav();
  var stillVisible = visiblePages().some(function(p) { return p.id === currentPage; });
  if (!stillVisible) selectPage(visiblePages()[0].id);
  else scheduleApply(currentPage); // обновить нумерацию футера, если страница не изменилась
}
