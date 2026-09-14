# Медиафайлы офера — ActivePlanet Sports

Все файлы лежат в `design/img/`. Два типа: **фото** и **иконки**.

---

## 🖼 ФОТО

> Все фото — **300 DPI**. JPG (фото локации) или PNG (фото менеджеров).

### Как фото попадают в HTML

| Способ | Страницы | Описание |
|--------|----------|----------|
| **CSS `background-image`** (hardcoded) | 01, 04 | Прописаны прямо в `css/main.css` |
| **Editor upload** (динамически) | 04, 05, 06, 07, 08, 12, 13 | Менеджер загружает в редакторе, сохраняется в Cloudflare R2 |

---

### Страница 01 — Обложка
**Папка:** `img/p01-cover/`  
**Подключение:** CSS `.photo--football / .photo--swimming / .photo--athletics`

| Файл | Размер | Стр | HTML-файл | Описание |
|------|--------|-----|-----------|----------|
| `p01-cover-bg-2480x3508-football.jpg` | 2480×3508 | 01 | `01-football.html` | Фон обложки — Football |
| `p01-cover-bg-2480x3508-swimming.jpg` | 2480×3508 | 01 | `01-swimming.html` | Фон обложки — Swimming |
| `p01-cover-bg-2480x3508-athletics.jpg` | 2480×3508 | 01 | `01-athletics.html` | Фон обложки — Athletics |
| `p01-cover-bg-2480x3508-basketball.jpg` | 2480×3508 | 01 | `01-basketball.html` | Фон обложки — Basketball *(файл ещё не загружен)* |

---

### Страница 04 — Training Facilities
**Папка:** `img/p04-facilities/`  
**Подключение:** CSS `#p04-photo-main`, `#photo-pitch`, `#photo-gym` + editor override

| Файл | Размер | Стр | HTML-файл | Описание |
|------|--------|-----|-----------|----------|
| `p04-main-field-2480x920.jpg` | 2480×920 | 04 | `04.html` | Главное фото — вид на комплекс |
| `p04-pitch-1190x750.jpg` | 1190×750 | 04 | `04.html` | Футбольное поле |
| `p04-gym-1190x750.jpg` | 1190×750 | 04 | `04.html` | Зал / Gym & Recovery |

---

### Страница 05 — Football Fields
**Папка:** `img/p05-football/`  
**Подключение:** editor (`p5Photo1`, `p5Photo2`) → `#p05-photo1`, `#p05-photo2`

| Файл | Размер | Стр | HTML-файл | Описание |
|------|--------|-----|-----------|----------|
| `p08-aerial-complex-1984x1080.jpg` | 1984×1080 | 05 | `05.html` | Aerial view — Football Training Complex |
| `p08-pitch-field-1984x1080.jpg` | 1984×1080 | 05 | `05.html` | Professional natural grass pitch |

---

### Страница 06 — Hotel
**Папка:** `img/p06-hotel/`  
**Подключение:** editor (`p6PhotoMain`, `p6PhotoRoom`, `p6PhotoPool`) → `#p06-photo-main`, `#p06-photo-room`, `#p06-photo-pool`

| Файл | Размер | Стр | HTML-файл | Описание |
|------|--------|-----|-----------|----------|
| `p06-hotel-main-1984x733.jpg` | 1984×733 | 06 | `06.html` | Панорамный вид отеля — главное фото |
| `p06-hotel-room-1190x750.jpg` | 1190×750 | 06 | `06.html` | Guest room |
| `p06-hotel-pool-1190x750.jpg` | 1190×750 | 06 | `06.html` | Indoor swimming pool |

---

### Страница 07 — Hotel Gallery
**Папка:** `img/p07-hotel-gallery/`  
**Подключение:** editor (`p7Photos.ph1`–`ph9`) → `#p07-ph1`–`#p07-ph9`

| Файл | Размер | Стр | HTML-файл | Описание |
|------|--------|-----|-----------|----------|
| `p06-hotel-tower-510x510.jpg` | 510×510 | 07 | `07.html` | Observation tower |
| `p06-hotel-exterior-1075x510.jpg` | 1075×510 | 07 | `07.html` | Hotel exterior |
| `p06-hotel-restaurant-772x510.jpg` | 772×510 | 07 | `07.html` | Stara Koča restaurant |
| `p06-hotel-pool-772x510.jpg` | 772×510 | 07 | `07.html` | Indoor swimming pool |
| `p06-hotel-buffet-510x510.jpg` | 510×510 | 07 | `07.html` | Buffet dining area |
| `p06-hotel-conference-510x510.jpg` | 510×510 | 07 | `07.html` | Conference hall |
| `p06-hotel-room-510x510.jpg` | 510×510 | 07 | `07.html` | Guest room |
| `p06-hotel-terrace-1075x510.jpg` | 1075×510 | 07 | `07.html` | Hotel terrace in summer |
| `p06-hotel-bathroom-510x510.jpg` | 510×510 | 07 | `07.html` | Private bathroom |

---

### Страница 08 — Wellness & Gym
**Папка:** `img/p08-wellness/`  
**Подключение:** editor (`p8Photos.ph1`, `ph2`) → `#p08-ph1`, `#p08-ph2`

| Файл | Размер | Стр | HTML-файл | Описание |
|------|--------|-----|-----------|----------|
| `p07-wellness-sauna-1984x1080.jpg` | 1984×1080 | 08 | `08.html` | Wellness & Sauna |
| `p07-gym-fitness-1984x1080.jpg` | 1984×1080 | 08 | `08.html` | Gym & Fitness Hall |

---

### Страница 12 — About
**Папка:** `img/p12-about/`  
**Подключение:** editor → `#p12-photo-main`

| Файл | Размер | Стр | HTML-файл | Описание |
|------|--------|-----|-----------|----------|
| `p12-about-bg-1984x733.jpg` | 1984×733 | 12 | `12.html` | Фоновое фото — шапка страницы About |

---

### Страница 13 — Contact (фото менеджеров)
**Папка:** `img/p10-contact/`  
**Подключение:** `<img src="...">` напрямую в HTML

| Файл | Размер | Стр | HTML-файл | Описание |
|------|--------|-----|-----------|----------|
| `p10-manager-photo-500x500-diana.png` | 500×500 | 13 | `13diana.html` | Фото Diana Handaricova |
| `p10-manager-photo-500x500-oleg.png` | 500×500 | 13 | `13oleg.html` | Фото Oleg Shats |
| `p10-manager-photo-500x500-violetta.png` | 500×500 | 13 | `13violetta.html` | Фото Violetta Akkieva |

---

## 🔷 ИКОНКИ (SVG + PNG)

> Все иконки в `img/svg-icons/`. Исходники — SVG (вектор). PNG-версии (scale ×2) сгенерированы через `cairosvg` и лежат рядом с SVG в тех же папках.

### Логотипы
**Папка:** `img/svg-icons/logos/`

| Файл | PNG | Стр | HTML-файл | Описание | Цвет текста в SVG |
|------|-----|-----|-----------|----------|-------------------|
| `logo-color.svg` | `logo-color.png` | 02–13 | все страницы кроме обложки | Логотип цветной — светлый фон | `#000000` (чёрный) |
| `logo-dark.svg` | `logo-dark.png` | 01 | `01-football/swimming/athletics.html` | Логотип белый — тёмный фон обложки | `#FFFFFF` (белый) |

> Эмблема одинакова в обоих файлах: `#95C032` (зелёный), `#F39540` (оранжевый), `#5BBCE4` (голубой), `#D8D9D8` (серый низ).

---

### Флаги
**Папка:** `img/svg-icons/flags/`  
**Источник:** [`flag-icons`](https://github.com/lipis/flag-icons) (npm `flag-icons`, MIT) — прямоугольные флаги 4:3, SVG + PNG (160×120 px, 4:3, конвертация через cairosvg `--output-width 160`)

| Файл | PNG | Country | Континент | Описание |
|------|-----|---------|-----------|----------|
| `flag-cy.svg` | `flag-cy.png` | Cyprus | Europe | Флаг Кипра |
| `flag-de.svg` | `flag-de.png` | Germany | Europe | Флаг Германии |
| `flag-dk.svg` | `flag-dk.png` | Denmark | Europe | Флаг Дании |
| `flag-ee.svg` | `flag-ee.png` | Estonia | Europe | Флаг Эстонии |
| `flag-fi.svg` | `flag-fi.png` | Finland | Europe | Флаг Финляндии |
| `flag-hu.svg` | `flag-hu.png` | Hungary | Europe | Флаг Венгрии |
| `flag-ie.svg` | `flag-ie.png` | Ireland | Europe | Флаг Ирландии |
| `flag-it.svg` | `flag-it.png` | Italy | Europe | Флаг Италии |
| `flag-pl.svg` | `flag-pl.png` | Poland | Europe | Флаг Польши |
| `flag-pt.svg` | `flag-pt.png` | Portugal | Europe | Флаг Португалии |
| `flag-si.svg` | `flag-si.png` | Slovenia | Europe | Флаг Словении — рядом с названием офера |
| `flag-sk.svg` | `flag-sk.png` | Slovakia | Europe | Флаг Словакии |
| `flag-es.svg` | `flag-es.png` | Spain / Tenerife | Europe | Флаг Испании (Spain + Tenerife) |
| `flag-ua.svg` | `flag-ua.png` | Ukraine | Europe | Флаг Украины |
| `flag-eg.svg` | `flag-eg.png` | Egypt | Africa | Флаг Египта |
| `flag-et.svg` | `flag-et.png` | Ethiopia | Africa | Флаг Эфиопии |
| `flag-mu.svg` | `flag-mu.png` | Mauritius | Africa | Флаг Маврикия |
| `flag-za.svg` | `flag-za.png` | South Africa | Africa | Флаг ЮАР |

---

### Флаги — контактные телефоны (стр 13)

Флаги стран из телефонных номеров менеджеров на странице 13.

| Менеджер | Country | Код | Телефон | Флаг |
|----------|---------|-----|---------|------|
| Diana | Slovakia | `sk` | +421 952 009 402 | ✅ `flag-sk` |
| Diana | Germany | `de` | +49 176 202 406 76 | ✅ `flag-de` |
| Diana | Egypt | `eg` | +20 100 860 3974 | ✅ `flag-eg` |
| Oleg | Cyprus | `cy` | +357 96 785 922 | ✅ `flag-cy` |
| Oleg | Estonia | `ee` | +372 56 874 621 | ✅ `flag-ee` |
| Violetta | Ireland | `ie` | +353 87 959 2421 | ✅ `flag-ie` |

---

### Контактные иконки
**Папка:** `img/svg-icons/contact/`

> Иконки меняют цвет в зависимости от страницы:
> - **Стр 01** (тёмный фон): класс `.ico` → `filter: invert(1); opacity: 0.6` → иконки выглядят **белыми**
> - **Стр 09, 13** (светлый фон): `opacity: 0.5`, без фильтра → иконки в нативном цвете

| Файл | PNG | Стр | HTML-файл | Где в странице | Цвет в SVG (нативный) | Цвет на стр 01 | Цвет на стр 13 |
|------|-----|-----|-----------|----------------|----------------------|----------------|----------------|
| `icon-phone.svg` | `icon-phone.png` · `icon-phone-white.png` | 01, 09, 13 | `01-*.html`, `09*.html`, `13*.html` | Рядом с телефоном | `#1A1F2E` | `#FFFFFF` → `icon-phone-white.png` | `#1A1F2E` @ 50% → `icon-phone.png` |
| `icon-email.svg` | `icon-email.png` · `icon-email-white.png` | 01, 09, 13 | `01-*.html`, `09*.html`, `13*.html` | Рядом с email | `#1A1F2E` | `#FFFFFF` → `icon-email-white.png` | `#1A1F2E` @ 50% → `icon-email.png` |
| `icon-web.svg` | `icon-web.png` · `icon-web-white.png` | 01, 13 | `01-*.html`, `13*.html` | Сайт компании | `#1A1F2E` | `#FFFFFF` → `icon-web-white.png` | `#1A1F2E` @ 50% → `icon-web.png` |
| `icon-language.svg` | `icon-language.png` | 13 | `13*.html` | Языки менеджера | нет явного цвета | — | нативный @ 50% |
| `icon-location.svg` | `icon-location.png` | 13 | `13*.html` | Адрес компании | `#1A1F2E` | — | `#1A1F2E` @ 50% |
| `icon-socials.svg` | `icon-socials.png` | 13 | `13*.html` | Соцсети (общая) | `#1A1F2E` | — | `#1A1F2E` @ 50% |

---

### Бренд-иконки
**Папка:** `img/svg-icons/contact/`

| Файл | PNG | Бренд-цвет | Описание |
|------|-----|------------|----------|
| `icon-whatsapp.svg` | `icon-whatsapp.png` | `#02E677` | WhatsApp |
| `icon-viber.svg` | `icon-viber.png` | `#665CA7` | Viber |
| `icon-instagram.svg` | `icon-instagram.png` | градиент | Instagram |
| `icon-youtube.svg` | `icon-youtube.png` | `#FF0000` | YouTube |
| `icon-googlemaps.svg` | `icon-googlemaps.png` | градиент (Wikipedia, лого 2026) | Google Maps |
