// templates-groups.js — общая группировка офферов для каталогов сооружений / мест проживания и счётчиков на главной

const SECTIONS = {
  sportfacility: { pages: [4, 5],    nameKeys: ['facilityName'] },
  accommodation: { pages: [6, 7, 8], nameKeys: ['hotelName', 'resortName'] },
};

function objectName(o, cfg) {
  for (const k of cfg.nameKeys) {
    if (o[k] && String(o[k]).trim()) return String(o[k]).trim();
  }
  return '';
}

// Офферы с заполненными страницами: один набор на название объекта, без названия — по офферу
function groupOffers(offers, cfg) {
  const groups = {};
  offers.filter(o => offerHasPages(o, cfg.pages)).forEach(o => {
    const name = objectName(o, cfg);
    const key  = name ? 'n:' + name.toLowerCase() : 'o:' + o.id;
    if (!groups[key]) groups[key] = { title: name || (o.name || o.id), offers: [] };
    groups[key].offers.push(o);
  });
  return Object.values(groups).sort((a, b) => a.title.localeCompare(b.title));
}
