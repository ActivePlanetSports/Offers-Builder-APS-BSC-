// index-counts.js — счётчики картинок на главной: «Все изображения» (в офферах) и «Каталог Изображений R2» (в хранилище)

const R2_LIST_URL = 'https://r2-list.vladimir-bcd.workers.dev/';

// Столько же, сколько карточек на странице «Все изображения»: заполненные фото-поля во всех офферах
function countOfferImages(offers) {
  let total = 0;
  offers.forEach(o => {
    let data = {};
    try { data = JSON.parse(o.data || '{}'); } catch (e) {}
    PAGES.forEach(page => {
      const pageData = data[page.id];
      if (!pageData) return;
      (FIELDS[page.id] || []).forEach(f => {
        if (f.type === 'photo' && pageData[f.key]) total++;
      });
    });
  });
  return total;
}

function showImageCounts(offers) {
  const el = document.getElementById('images-count');
  if (el) el.textContent = '(' + countOfferImages(offers) + ')';
}

// Все картинки в R2: список отдаёт воркер r2-list
async function loadR2Count() {
  const el = document.getElementById('r2-count');
  try {
    const res  = await fetch(R2_LIST_URL);
    const list = await res.json();
    // ключи на «/» — папки, не картинки
    if (el) el.textContent = '(' + list.filter(d => !d.key.endsWith('/')).length + ')';
  } catch (e) {
    if (el) el.textContent = '';
  }
}
