// editor-media-path.js — строит путь загрузки фото по схеме Тип/Страна/Город/Объект/Категория

var TYPE_FOLDER_MAP = {
  'resort':            'Sport Resorts',
  'hotel':              'Accommodation',
  'hotel+facility':     'Sport Facility with Accommodation',
  'facility':          'Sport Facility',
};

// ── Папка типа: приоритет resort > hotel+facility > hotel > facility ──

function mediaTypeFolder() {
  var t = meta.types || [];
  if (t.indexOf('resort') !== -1) return TYPE_FOLDER_MAP.resort;
  if (t.indexOf('hotel') !== -1 && t.indexOf('facility') !== -1) return TYPE_FOLDER_MAP['hotel+facility'];
  if (t.indexOf('hotel') !== -1) return TYPE_FOLDER_MAP.hotel;
  if (t.indexOf('facility') !== -1) return TYPE_FOLDER_MAP.facility;
  return null;
}

// ── Название объекта: берём то название, что соответствует выбранному типу ──

function mediaFacilityName() {
  var t = meta.types || [];
  if (t.indexOf('resort') !== -1 && meta.resortName) return meta.resortName;
  if (t.indexOf('hotel') !== -1 && meta.hotelName) return meta.hotelName;
  if (t.indexOf('facility') !== -1 && meta.facilityName) return meta.facilityName;
  return meta.base || null;
}

function sanitizePathPart(s) {
  return (s || '').trim().replace(/[\\/]+/g, '-');
}

function mediaCap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

// ── Собрать ключ для R2, или null — если Тип/Страна/Город/Объект ещё не заполнены (тогда используем старую схему) ──

function buildMediaKey(field, ext) {
  var typeFolder = mediaTypeFolder();
  var facility   = mediaFacilityName();
  var country    = meta.country;
  var city       = meta.city;

  if (!typeFolder || !facility || !country || !city) return null;

  var category = field.category || 'General';
  var parts = [typeFolder, mediaCap(country), sanitizePathPart(city), sanitizePathPart(facility), category, field.key + '-' + Date.now() + '.' + ext];
  return parts.map(sanitizePathPart).join('/');
}
