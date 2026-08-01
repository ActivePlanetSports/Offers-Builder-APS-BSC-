// versions.js — история версий (заполнять булетами, коротко и лаконично, на русском языке)

const VERSIONS = [
  {
    version: '1.5.1',
    items: [
      'Версия оффера Full13/Short4 — переключатель в редакторе, фильтрация страниц, PDF, нумерация футера',
      'Тип базы Resort/Hotel/Sports Facility — мульти-выбор, поля названий, ссылка на кемп с иконкой перехода',
      'Новая страница «Базы и офферы» — список баз и привязанных офферов',
      'Новая страница «Базы по типам» — группировка по Resort/Hotel/Sports Facility',
      'Новая страница «Все изображения» — превью, размер, формат, подпись, ссылка на оффер',
      'Демо-превью: колонка Country, кнопка «Создать оффер», спорт и страна — выпадающими списками',
      'Каталог: счётчики у Country и Season, логотипы брендов в чипсах',
      'Заготовка страницы «Доступный период» — концепт сезонности спорта по странам',
    ],
  },
  {
    version: '1.4',
    items: [
      'Добавлена страница версий',
    ],
  },
];

function renderVersions() {
  const wrap = document.getElementById('versions-list');
  wrap.innerHTML = '';
  VERSIONS.forEach(v => {
    const block = document.createElement('section');
    block.className = 'version-block';
    const title = document.createElement('div');
    title.className = 'version-title';
    title.textContent = 'v' + v.version;
    block.appendChild(title);
    const ul = document.createElement('ul');
    ul.className = 'version-items';
    v.items.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      ul.appendChild(li);
    });
    block.appendChild(ul);
    wrap.appendChild(block);
  });
}

document.addEventListener('DOMContentLoaded', renderVersions);
