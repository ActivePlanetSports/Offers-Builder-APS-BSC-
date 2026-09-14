// versions.js — история версий (заполнять булетами, коротко и лаконично, на русском языке)

// Нумерация версий: 1-я цифра — глобальные изменения, 2-я — крупные функции, 3-я — мелкие доработки и правки

const VERSIONS = [
  {
    version: '1.10.3',
    items: ['Каталог v2: фильтр «Exclude test» — скрывает офферы, отмеченные как тестовые'],
  },
  {
    version: '1.10.2',
    items: ['Редактор: флаг «Test offer» (раздел «Offer status») — исключает оффер из статистики каталога v2; в каталоге такая карточка показывается в оттенках серого с меткой «Test»'],
  },
  {
    version: '1.10.1',
    items: [
      'Каталог v2, вкладка «Информация и Статистика»: календарь активности за два месяца (создание/обновление офферов) с переключением All / Created only / Updated only',
      'Клик по дню открывает карточки офферов за этот день тремя колонками — Created, Updated, Created & updated same day',
    ],
  },
  {
    version: '1.10.0',
    items: ['Новый раздел «Каталог офферов v2»: те же фильтры, что и в текущем каталоге, плюс даты создания/обновления в карточке, ссылка на кемп, статус «старый формат» и сортировка по дате обновления'],
  },
  {
    version: '1.9.13',
    items: ['Стр. 3: подписи «Snack», «Friendly Game», «per person / per day» и заголовок «Additional Services» теперь редактируемые поля, а не хардкод в шаблоне'],
  },
  {
    version: '1.9.12',
    items: ['Добавлена возможность скрыть блок «Additional Services» (Snack + Friendly Game) на стр. 3 — по образцу переключателя Notes на стр. 2'],
  },
  {
    version: '1.9.11',
    items: ['Добавлены Majorca и Tenerife (флаги SVG+PNG) — доступны в редакторе, при создании оффера, в каталоге и в демо-превью'],
  },
  {
    version: '1.9.10',
    items: ['Исправлен баг: в карточках каталога заголовок обложки показывал только явно сохранённую часть — остальные (дефолтные) части пропадали, так как превью каталога не передавало список полей с дефолтами'],
  },
  {
    version: '1.9.9',
    items: ['Добавлены Bulgaria и Tunisia (флаги SVG+PNG) — доступны в редакторе, при создании оффера, в каталоге и в демо-превью'],
  },
  {
    version: '1.9.8',
    items: ['Добавлено 21 новых стран (флаги, оптимизированные SVG+PNG): Austria, Belgium, Croatia, France, Greece, Malta, Montenegro, Netherlands, Romania, San Marino, Serbia, Switzerland, Czech Republic, Singapore, Thailand, Qatar, UAE, Armenia, Azerbaijan, Morocco, USA — доступны в редакторе, при создании оффера, в каталоге и в демо-превью'],
  },
  {
    version: '1.9.7',
    items: ['Исправлен баг: Албания не подтягивалась в демо-превью на главной (страну добавили не во все файлы) — теперь доступна в выборе страны демо'],
  },
  {
    version: '1.9.6',
    items: ['Исправлен баг: Албания не подтягивала флаг и название в каталоге офферов (страну добавили не во все файлы) — теперь флаг Албании отображается в фильтрах и карточках каталога'],
  },
  {
    version: '1.9.5',
    items: ['Добавлена страна Албания (флаг, чипсы в редакторе, список стран при создании оффера и в медиатеке)'],
  },
  {
    version: '1.9.4',
    items: ['Исправлен баг: фото не показывались на слайде, если в названии базы/города есть пробелы или буквы с диакритикой (é, ë) — URL картинки теперь оборачивается в кавычки'],
  },
  {
    version: '1.9.3',
    items: [
      'Исправлен баг: высота и вертикальное смещение главных фото (стр. 4, 6, 12) не подставляли дефолт, если поле не тронуто — теперь как у заголовка',
      'Демо-шаблон About Us (стр. 12): выравнивание фото по умолчанию (220px, 14%) — для обоих брендов',
    ],
  },
  {
    version: '1.9.2',
    items: ['«Все изображения»: добавлено имя файла и вес (KB) — подтягивается напрямую из R2 через Worker'],
  },
  {
    version: '1.9.1',
    items: ['Главная страница: кнопки разделов в два столбика, единый стиль (убран акцент у кнопки «Создать оффер»)'],
  },
  {
    version: '1.9.0',
    items: ['Новая версия оффера Short11 — все страницы кроме Sport Info (стр. 10-11); доступна в редакторе, при создании оффера и в демо-превью'],
  },
  {
    version: '1.8.3',
    items: ['Защита от «задвоенного» JSON в данных оффера/шаблона (баг некоторых старых скопированных офферов) — редактор, PDF, каталог, медиатека теперь корректно разворачивают такие записи'],
  },
  {
    version: '1.8.2',
    items: ['Исправлен баг: при редактировании одной части заголовка (стр. 1) остальные, ещё не сохранённые части, пропадали со слайда вместо показа дефолта'],
  },
  {
    version: '1.8.1',
    items: ['Шаблоны спортобъекта (стр. 4-5) — тот же принцип переиспользования, что и у отеля'],
  },
  {
    version: '1.8.0',
    items: ['Шаблоны отеля (стр. 6-7-8) — переиспользование текста и фото между офферами: поиск по объекту, загрузка, сохранение новой версии при изменении'],
  },
  {
    version: '1.7.2',
    items: ['На главной — счётчик офферов в кнопке «Каталог офферов», подпись обновлена'],
  },
  {
    version: '1.7.1',
    items: [
      'Кнопка «Из медиатеки» у каждого фото-поля — выбор уже загруженного фото вместо повторной загрузки',
      'В медиатеке City подсказывает уже существующие города по выбранной стране (для переиспользования)',
    ],
  },
  {
    version: '1.7.0',
    items: [
      'Медиатека — общее хранилище фото по схеме Тип/Страна/Город/Объект/Категория, просмотр и загрузка',
      'Поле City в редакторе оффера — хранится в мете, влияет на путь загрузки фото',
      'Загрузка фото в редакторе теперь строит путь автоматически по Тип/Страна/Город/Объект/Категория',
    ],
  },
  {
    version: '1.6.3',
    items: ['Заготовка страницы «Доступный период» — концепт сезонности спорта по странам'],
  },
  {
    version: '1.6.2',
    items: [
      'Каталог: счётчики у Country и Season, логотипы брендов в чипсах',
      'Демо-превью: колонка Country, кнопка «Создать оффер», спорт и страна — выпадающими списками',
    ],
  },
  {
    version: '1.6.1',
    items: [
      'Новая страница «Базы и офферы» — список баз и привязанных офферов',
      'Новая страница «Базы по типам» — группировка по Resort/Hotel/Sports Facility',
      'Новая страница «Все изображения» — превью, размер, формат, подпись, ссылка на оффер',
    ],
  },
  {
    version: '1.6.0',
    items: ['Тип базы Resort/Hotel/Sports Facility — мульти-выбор, поля названий, ссылка на кемп с иконкой перехода'],
  },
  {
    version: '1.5.0',
    items: ['Версия оффера Full13/Short4 — переключатель в редакторе, фильтрация страниц, PDF, нумерация футера'],
  },
  {
    version: '1.4.0',
    items: ['Добавлена страница версий'],
  },
];

// ── Группировка версий по major.minor (1-я и 2-я цифры) ──

function groupVersions() {
  const groups = [];
  VERSIONS.forEach(v => {
    const parts = v.version.split('.').map(Number);
    const groupKey = parts[0] + '.' + parts[1];
    let group = groups[groups.length - 1];
    if (!group || group.key !== groupKey) {
      group = { key: groupKey, major: parts[0], minor: parts[1], entries: [] };
      groups.push(group);
    }
    group.entries.push(v);
  });
  return groups;
}

function renderVersions() {
  const wrap = document.getElementById('versions-list');
  wrap.innerHTML = '';
  const groups = groupVersions();

  groups.forEach((group, i) => {
    const details = document.createElement('details');
    details.className = 'version-group';
    details.open = (i === 0); // последняя (текущая) группа раскрыта по умолчанию

    const summary = document.createElement('summary');
    summary.className = 'version-group-summary';
    summary.textContent = 'v' + group.key + '.x' + (i === 0 ? ' — текущая' : '');
    details.appendChild(summary);

    const list = document.createElement('div');
    list.className = 'version-group-list';

    group.entries.forEach(v => {
      const card = document.createElement('div');
      card.className = 'version-card';
      const title = document.createElement('div');
      title.className = 'version-title';
      title.textContent = 'v' + v.version;
      card.appendChild(title);
      const ul = document.createElement('ul');
      ul.className = 'version-items';
      v.items.forEach(text => {
        const li = document.createElement('li');
        li.textContent = text;
        ul.appendChild(li);
      });
      card.appendChild(ul);
      list.appendChild(card);
    });

    details.appendChild(list);
    wrap.appendChild(details);
  });
}

document.addEventListener('DOMContentLoaded', renderVersions);
