// site-menu.js — гамбургер-меню со всеми пунктами главной; рисуется в #site-menu

const SITE_MENU = [
  ['catalog2.html', 'Каталог офферов v2'],
  ['stats.html', 'Информация и Статистика'],
  ['data-check.html', 'Проверка данных'],
  ['editor/create.html', 'Создать новый оффер'],
  ['bases.html', 'Базы и офферы'],
  ['types.html', 'Базы по типам'],
  ['images.html', 'Все изображения'],
  ['r2-catalog.html', 'Каталог Изображений R2'],
  ['availability.html', 'Доступный период (В разработке)'],
  ['media-library.html', 'Медиатека'],
  ['preview.html', 'Превью демо-оффера'],
  ['templates-facility.html', 'Шаблоны спортивных сооружений'],
  ['templates-hotel.html', 'Шаблоны мест проживания'],
  ['guide-collab.html', 'Инструкции'],
  ['catalog.html', 'Каталог офферов (старый)'],
];

function buildSiteMenu(box) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sm-btn';
  btn.setAttribute('aria-label', 'Меню');
  btn.innerHTML = '<img src="img/svg-icons/menu.svg" alt="" width="24" height="24">';

  const list = document.createElement('nav');
  list.className = 'sm-list';
  list.hidden = true;
  const here = location.pathname.split('/').pop();
  SITE_MENU.forEach(([href, text]) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    if (href === here) a.className = 'current';
    list.appendChild(a);
  });

  btn.addEventListener('click', e => { e.stopPropagation(); list.hidden = !list.hidden; });
  document.addEventListener('click', () => { list.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') list.hidden = true; });
  box.appendChild(btn);
  box.appendChild(list);
}

document.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('site-menu');
  if (box) buildSiteMenu(box);
});
