/* === OFFERS-MAP: логика страницы списка офферов === */

var offers = [];
var filters = { sport: '', country: '', manager: '', lang: '', brand: '', version: '' };

/* Загрузить все офферы из D1 */
async function loadOffers() {
  try {
    offers = await apiList();
    offers = offers.map(function(o) {
      o.href = 'editor.html?offer=' + encodeURIComponent(o.id);
      return o;
    });
  } catch(e) { offers = []; }
  render();
}

/* Создать новый оффер */
async function createOffer() {
  var sport     = document.getElementById('m-sport').value;
  var country   = document.getElementById('m-country').value;
  var manager   = document.getElementById('m-manager').value;
  var lang      = document.getElementById('m-lang').value;
  var brand     = document.getElementById('m-brand').value;
  var version   = document.getElementById('m-version').value;
  var offerName = document.getElementById('m-name').value.trim()
    || ('offer-' + sport + '-' + country + '-' + new Date().getFullYear() + '-' + lang).toLowerCase();
  var now = new Date().toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  try {
    var result = await apiSave({
      id: offerName, name: offerName,
      sport: sport, country: country, manager: manager, lang: lang, brand: brand, version: version,
      created: now, modified: now
    });
    if (!result.ok) throw new Error('Save failed');
  } catch(e) { alert('Ошибка сохранения: ' + e.message); return; }

  await loadOffers();
  autoName();
  window.open('editor.html?offer=' + encodeURIComponent(offerName)
    + '&manager=' + encodeURIComponent(manager)
    + '&country=' + encodeURIComponent(country)
    + '&lang='    + encodeURIComponent(lang)
    + '&created=' + encodeURIComponent(now));
}

/* Навесить обработчики на чипы фильтров */
document.querySelectorAll('.chip').forEach(function(chip) {
  chip.addEventListener('click', function() {
    var f = chip.dataset.filter, val = chip.dataset.value;
    filters[f] = (filters[f] === val && val !== '') ? '' : val;
    document.querySelectorAll('[data-filter="' + f + '"]').forEach(function(c) {
      c.classList.toggle('active', c.dataset.value === filters[f] || (filters[f] === '' && c.dataset.value === ''));
    });
    render();
  });
});

/* Проверить соответствие оффера активным фильтрам */
function matchesFilters(o) {
  return (!filters.sport   || o.sport   === filters.sport)
      && (!filters.country || o.country === filters.country)
      && (!filters.manager || o.manager === filters.manager)
      && (!filters.lang    || o.lang    === filters.lang)
      && (!filters.brand   || o.brand   === filters.brand)
      && (!filters.version || o.version === filters.version);
}

/* Отрендерить список карточек */
function render() {
  var visible   = offers.filter(matchesFilters);
  var container = document.getElementById('cards');
  container.innerHTML = '';

  if (visible.length === 0) {
    container.innerHTML = '<div class="no-results">Нет офферов по выбранным фильтрам</div>';
  } else {
    visible.forEach(function(o) {
      var sportLabel   = { football: '⚽ Football', swimming: '🏊 Swimming', athletics: '🏃 Athletics' }[o.sport] || o.sport;
      var countryLabel = { slovenia: '🇸🇮 Slovenia' }[o.country] || o.country;
      var editUrl = 'editor.html?offer=' + encodeURIComponent(o.id)
        + '&manager=' + encodeURIComponent(o.manager || '')
        + '&country=' + encodeURIComponent(o.country || '')
        + '&lang='    + encodeURIComponent(o.lang    || '')
        + '&created=' + encodeURIComponent(o.created || '');
      var pdfUrl = 'index.html?sport=' + encodeURIComponent(o.sport || '')
        + '&manager=' + encodeURIComponent(o.manager || '')
        + '&offer='   + encodeURIComponent(o.id || '');
      var card = document.createElement('div');
      card.className = 'offer-card';
      card.innerHTML =
        '<div class="offer-card-name">' + o.name + '</div>' +
        '<div class="offer-card-meta">' +
          '<span><b>Спорт:</b> ' + sportLabel + '</span>' +
          '<span><b>Страна:</b> ' + countryLabel + '</span>' +
          '<span><b>Менеджер:</b> ' + cap(o.manager) + '</span>' +
          '<span><b>Создан:</b> ' + o.created + '</span>' +
          '<span><b>Изменён:</b> ' + o.modified + '</span>' +
        '</div>' +
        '<div class="offer-card-lang">' + o.lang + '</div>' +
        '<div class="offer-card-actions">' +
          '<a class="btn-edit" href="' + editUrl + '"><span class="btn-icon">✏️</span><span class="btn-label">Редактировать</span></a>' +
          '<a class="btn-pdf"  href="' + pdfUrl  + '" target="_blank"><span class="btn-icon">🖨</span><span class="btn-label">PDF</span></a>' +
        '</div>';
      container.appendChild(card);
    });
  }

  document.getElementById('count-total').textContent = '(' + offers.length + ')';
  updateCounts();
}

/* Обновить счётчики в чипах */
function updateCounts() {
  function cnt(f, val) { return offers.filter(function(o) { return !val || o[f] === val; }).length; }
  document.getElementById('n-sport-all').textContent        = '(' + offers.length + ')';
  document.getElementById('n-sport-football').textContent   = '(' + cnt('sport', 'football') + ')';
  document.getElementById('n-sport-swimming').textContent   = '(' + cnt('sport', 'swimming') + ')';
  document.getElementById('n-sport-athletics').textContent  = '(' + cnt('sport', 'athletics') + ')';
  document.getElementById('n-country-all').textContent      = '(' + offers.length + ')';
  document.getElementById('n-country-slovenia').textContent = '(' + cnt('country', 'slovenia') + ')';
  document.getElementById('n-manager-all').textContent      = '(' + offers.length + ')';
  document.getElementById('n-manager-diana').textContent    = '(' + cnt('manager', 'diana') + ')';
  document.getElementById('n-manager-oleg').textContent     = '(' + cnt('manager', 'oleg') + ')';
  document.getElementById('n-manager-violetta').textContent = '(' + cnt('manager', 'violetta') + ')';
  document.getElementById('n-lang-all').textContent         = '(' + offers.length + ')';
  document.getElementById('n-lang-en').textContent          = '(' + cnt('lang', 'EN') + ')';
  document.getElementById('n-lang-de').textContent          = '(' + cnt('lang', 'DE') + ')';
  document.getElementById('n-brand-all').textContent        = '(' + offers.length + ')';
  document.getElementById('n-brand-aps').textContent        = '(' + cnt('brand', 'aps') + ')';
  document.getElementById('n-brand-bsc').textContent        = '(' + cnt('brand', 'bsc') + ')';
  document.getElementById('n-version-all').textContent      = '(' + offers.length + ')';
  document.getElementById('n-version-full').textContent     = '(' + cnt('version', 'full') + ')';
  document.getElementById('n-version-short').textContent    = '(' + cnt('version', 'short') + ')';
}

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

/* Автогенерация названия оффера */
function autoName() {
  var sport   = document.getElementById('m-sport').value;
  var country = document.getElementById('m-country').value;
  var lang    = document.getElementById('m-lang').value;
  var sLabel  = { football: 'Football', swimming: 'Swimming', athletics: 'Athletics' }[sport] || cap(sport);
  var cLabel  = { slovenia: 'Slovenia' }[country] || cap(country);
  document.getElementById('m-name').value =
    ('offer-' + sLabel + '-' + cLabel + '-' + new Date().getFullYear() + '-' + lang).toLowerCase();
}

/* Обновлять автоназвание при смене селектов */
['m-sport', 'm-country', 'm-lang'].forEach(function(id) {
  document.getElementById(id).addEventListener('change', autoName);
});

/* Показать поле для ввода нового значения в селекте */
function showAdd(type, sel) {
  var input = document.getElementById('m-' + type + '-new');
  if (sel.value === '__add__') {
    input.style.display = 'block'; input.focus();
    input.onchange = function() {
      var val = input.value.trim();
      if (!val) return;
      var opt = document.createElement('option');
      opt.value = val.toLowerCase().replace(/\s+/g, '-');
      opt.textContent = val;
      sel.insertBefore(opt, sel.querySelector('option[value="__add__"]'));
      sel.value = opt.value;
      input.style.display = 'none'; input.value = '';
    };
  } else {
    input.style.display = 'none';
  }
}

/* Запуск */
loadOffers();
autoName();
