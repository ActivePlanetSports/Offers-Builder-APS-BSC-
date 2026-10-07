// offer-backup-json.js — данные оффера для бэкапа: запись из базы, страницы и какая картинка в какой файл попала

const BACKUP_FORMAT = 'aps-offer-backup';
const BACKUP_VERSION = 1;

// Значения в базе бывают завёрнуты в JSON несколько раз — разворачиваем до объекта
function parseDeepJson(v, fallback) {
  let val = v;
  for (let i = 0; i < 10 && typeof val === 'string'; i++) {
    try { val = JSON.parse(val); } catch (e) { return fallback; }
  }
  return val == null ? fallback : val;
}

// Поля записи оффера в читаемом виде (списки и объекты — не строками)
function backupOfferFields(record) {
  const r = record || {};
  return {
    id: r.id, name: r.name, sport: r.sport, country: r.country, city: r.city, manager: r.manager, lang: r.lang,
    brand: r.brand, base: r.base, roomType: r.roomType, version: r.version,
    seasons: parseDeepJson(r.seasons, []), types: parseDeepJson(r.types, []),
    resortName: r.resortName, hotelName: r.hotelName, facilityName: r.facilityName,
    campLink: r.campLink, legacyLink: r.legacyLink,
    confirmed: parseDeepJson(r.confirmed, {}),
    legacyFormat: !!r.legacyFormat, isTest: !!r.isTest,
    created: r.created, modified: r.modified,
  };
}

// images — список из collectOfferImages: { page, field, folder, name, url, bytes? }
function buildOfferBackup(record, fieldData, images) {
  return {
    format:   BACKUP_FORMAT,
    version:  BACKUP_VERSION,
    exported: new Date().toISOString(),
    offer:    backupOfferFields(record),
    pages:    fieldData || {},
    images:   images.map(i => ({
      page: i.page, field: i.field, file: i.folder + '/' + i.name, url: i.url, downloaded: !!i.bytes,
    })),
  };
}
