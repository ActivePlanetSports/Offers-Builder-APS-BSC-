// app-version.js — подставляет номер последней версии из versions.js во все футеры (элементы с классом app-version)

(function () {
  if (typeof VERSIONS === 'undefined' || !VERSIONS.length) return;
  const text = 'v' + VERSIONS[0].version;
  document.querySelectorAll('.app-version').forEach(el => { el.textContent = text; });
})();
