# Медиафайлы офера — Best Sport Camps

Все общие медиафайлы лежат в `design/img/` (общая папка с ActivePlanet Sports).  
HTML-файлы BSC лежат в `design/bestsportcamps/` и обращаются к ресурсам через `../`.

---

## 🖼 ФОТО

> Все фото — **300 DPI**. JPG (фото локации) или PNG (фото менеджеров).

### Страница 01 — Обложка

**Папка:** `../img/p01-cover/`  
**Подключение:** CSS `.photo--football / .photo--swimming / .photo--athletics`  
**Примечание:** пока реализован только Football. Swimming и Athletics — в разработке.

| Файл | Размер | HTML-файл | Статус |
|------|--------|-----------|--------|
| `p01-cover-bg-2480x3508-football.jpg` | 2480×3508 | `01-football.html` | ✅ |
| `p01-cover-bg-2480x3508-swimming.jpg` | 2480×3508 | `01-swimming.html` | в разработке |
| `p01-cover-bg-2480x3508-athletics.jpg` | 2480×3508 | `01-athletics.html` | в разработке |

### Страница 04 — Training Facilities

**Папка:** `../img/p04-facilities/`  
**Подключение:** CSS `#p04-photo-main`, `#p04-photo-pitch`, `#p04-photo-gym` + editor upload

| Файл | Размер | Описание |
|------|--------|----------|
| `p04-main-field-2480x920.jpg` | 2480×920 | Главное фото — вид на комплекс |
| `p04-pitch-1190x750.jpg` | 1190×750 | Футбольное поле |
| `p04-gym-1190x750.jpg` | 1190×750 | Зал / Gym & Recovery |

### Страница 05 — Football Fields

**Папка:** `../img/p05-football/`  
**Подключение:** editor upload → `#p05-photo1`, `#p05-photo2`

### Страница 06 — Hotel

**Папка:** `../img/p06-hotel/`  
**Подключение:** editor upload → `#p06-photo-main`, `#p06-photo-room`, `#p06-photo-pool`

### Страница 07 — Hotel Gallery

**Папка:** `../img/p07-hotel-gallery/`  
**Подключение:** editor upload → `#p07-ph1` … `#p07-ph9`

### Страница 08 — Wellness & Gym

**Папка:** `../img/p08-wellness/`  
**Подключение:** editor upload → `#p08-ph1`, `#p08-ph2`

---

## 🎨 ИКОНКИ И ЛОГОТИПЫ

### Логотипы Best Sport Camps

**Папка:** `../img/svg-icons/logos/`

| Файл | Страницы | Описание |
|------|----------|----------|
| `bsc-logo-dark.svg` | 01 | Логотип для тёмного фона (обложка) |
| `bsc-logo-color.svg` | 02–13 | Логотип для светлого фона (внутренние страницы) |

### Иконки контактов

**Папка:** `../img/svg-icons/contact/` — общая папка с ActivePlanet Sports.

| Файл | Страница |
|------|----------|
| `icon-email.svg` | 01 |
| `icon-web.svg` | 01 |
| `icon-phone.svg` | 01 |

### Флаги

**Папка:** `../img/svg-icons/flags/` — общая папка с ActivePlanet Sports.

| Файл | Страница | Описание |
|------|----------|----------|
| `flag-si.svg` | 01 | Флаг Словении (offer label) |

---

## 📋 Контакты BSC (страница 01)

| Поле | Значение |
|------|----------|
| Email | info@bestsportcamps.com |
| Сайт | www.bestsportcamps.com |
| Телефон | +357 (96) 78 59 22 |

---

## 📁 Структура папки `bestsportcamps/`

```
bestsportcamps/
  01-football.html       ✅
  01-swimming.html       — в разработке
  01-athletics.html      — в разработке
  02.html                ✅  (Double — 2 цены)
  02triple-room.html     ✅  (Triple — 3 цены)
  02-4prices.html        ✅  (4 цены)
  02-5prices.html        ✅  (5 цен)
  03.html                ✅
  04.html                ✅
  05.html                ✅
  06.html                ✅
  07.html                ✅
  08.html                ✅
  09diana.html           ✅  (email: info@bestsportcamps.com)
  09oleg.html            ✅  (email: info@bestsportcamps.com)
  09violetta.html        ✅  (email: info@bestsportcamps.com)
  10-football.html       ✅
  10-swimming.html       — в разработке
  10-athletics.html      — в разработке
  11-football.html       ✅
  11-swimming.html       — в разработке
  11-athletics.html      — в разработке
  12.html                ✅
  13oleg.html            ✅  (CEO of Best Sport Camps, info@bestsportcamps.com, Tallinn)
  13diana.html           — в разработке
  13violetta.html        — в разработке
  media.md               — этот файл
```
