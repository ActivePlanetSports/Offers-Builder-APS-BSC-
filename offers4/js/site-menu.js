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

  // наведение открывает меню, клик закрепляет его открытым (повторный клик закрывает)
  let pinned = false;
  let timer = 0;
  const open = () => { clearTimeout(timer); list.hidden = false; };
  const close = () => { clearTimeout(timer); list.hidden = true; pinned = false; };

  box.addEventListener('mouseenter', open);
  box.addEventListener('mouseleave', () => {
    if (!pinned) timer = setTimeout(() => { list.hidden = true; }, 250);
  });
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (pinned) { close(); return; }
    pinned = true;
    open();
  });
  document.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  box.appendChild(btn);
  box.appendChild(list);
}

document.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('site-menu');
  if (box) buildSiteMenu(box);
});
