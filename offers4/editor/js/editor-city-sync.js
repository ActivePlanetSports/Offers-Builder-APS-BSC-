// editor-city-sync.js — City в левой панели и City на обложке (стр. 1) заполняются друг из друга; потом их можно править отдельно

var CITY_PANEL_ID = 'input-city';
var CITY_COVER_ID = 'field-1-city';
var cityLastValue = {};
var citySyncing   = false;

function cityCoverDefault() {
  var def = '';
  (FIELDS[1] || []).forEach(function(f) { if (f.key === 'city') def = f.def || ''; });
  return def;
}

function cityCopyTo(targetId, value) {
  var target = document.getElementById(targetId);
  if (!target) return;
  citySyncing  = true;
  target.value = value;
  target.dispatchEvent(new Event('input', { bubbles: true }));
  cityLastValue[targetId] = value;
  citySyncing  = false;
}

// Главное поле — City справа (обложка): то, что вводят там, дублируется в левую панель.
// Левая панель копируется в обложку только если обложка пустая или была заполнена автоматически.
// Любое поле можно потом править отдельно — тогда автокопирование для него прекращается.
var cityPanelAuto = false;
var cityCoverAuto = false;

function cityOnInput(e) {
  var id = e.target && e.target.id;
  if (citySyncing || (id !== CITY_PANEL_ID && id !== CITY_COVER_ID)) return;
  var oldValue = (cityLastValue[id] || '').trim();
  cityLastValue[id] = e.target.value;

  if (id === CITY_COVER_ID) {
    cityCoverAuto = false;
    var panel = document.getElementById(CITY_PANEL_ID);
    var panelValue = panel ? panel.value.trim() : '';
    if (panel && (panelValue === '' || cityPanelAuto || panelValue === oldValue)) {
      cityCopyTo(CITY_PANEL_ID, e.target.value);
      cityPanelAuto = true;
    }
    return;
  }
  cityPanelAuto = false;
  var cover = document.getElementById(CITY_COVER_ID);
  var coverValue = cover ? cover.value.trim() : '';
  if (cover && (coverValue === '' || cityCoverAuto || coverValue === cityCoverDefault())) {
    cityCopyTo(CITY_COVER_ID, e.target.value);
    cityCoverAuto = true;
  }
}

// Запоминаем значение при входе в поле, чтобы знать, что было до правки
function cityOnFocus(e) {
  var id = e.target && e.target.id;
  if (id === CITY_PANEL_ID || id === CITY_COVER_ID) cityLastValue[id] = e.target.value;
}

// При открытии оффера: если City слева пустой, а справа (на обложке) уже заполнен — дублируем слева
function citySyncFromData() {
  var panel = document.getElementById(CITY_PANEL_ID);
  var cover = ((fieldData[1] || {}).city || '').trim();
  if (!panel || panel.value.trim() !== '' || cover === '' || cover === cityCoverDefault()) return;
  panel.value = cover;
  meta.city   = cover;
  cityLastValue[CITY_PANEL_ID] = cover;
  cityPanelAuto = true;
}

document.addEventListener('focusin', cityOnFocus);
document.addEventListener('input', cityOnInput);
