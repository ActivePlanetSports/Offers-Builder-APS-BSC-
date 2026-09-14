# Мультиязычность — текущее состояние

**Решение (июнь 2026):** 1 карточка = 1 язык. Язык — просто фильтр в каталоге и метаданные оффера. Правая панель редактора при смене языка не обновляется. Сложная мультиязычная структура (shared/translations) не реализуется.

---

# Архив: план мультиязычности и мульти-менеджера в одной карточке

## Контекст

Сейчас каждый оффер — отдельная запись на каждый язык и менеджера.
Цель: одна карточка в каталоге = один кампа. Языки и менеджеры — измерения внутри.

---

## Идеи — ещё думаю как лучше делать

**Идея №1** — описана ниже: одна карточка, языки внутри как `translations[lang]`.

**Идея №2** — языки отдельным каталогом: создаёшь оффер на EN, он автоматически появляется в каталогах других языков со статусом "не переведён". Каждый язык редактируется отдельно. Статус — просто флаг: если `translations[lang]` пустой → бейдж "не переведён".

---

## Новая структура данных

```json
{
  "id": "offer-football-slovenia-2026",
  "sport": "football",
  "country": "slovenia",
  "roomType": "double",
  "managers": ["oleg", "diana", "violetta"],
  "languages": ["EN", "DE"],
  "created": "25.05.2026, 16:08",
  "modified": "06.06.2026, 17:18",

  "shared": {
    "photo-cover": "https://r2.../photo.jpg",
    "dates": "09.06 – 13.06 / 2026",
    "nights": "4 nights",
    "athletes": "18 Athletes",
    "coaches": "3 Coaches",
    "price-single": "195",
    "price-double": "165",
    "price-triple": "145",
    "price-quad": "135",
    "price-5bed": "130",
    "email": "info@activeplanet.com",
    "website": "www.activeplanet.com",
    "phone": "+357 (96) 78 59 22",
    "pill1-val": "4 nights",
    "pill2-val": "21 people",
    "pill3-val": "09.06 – 13.06",
    "pill4-val": "Hotel 3★"
  },

  "translations": {
    "EN": {
      "label": "Football Camps in Zreče, Slovenia",
      "h-pre": "Train where ",
      "h-blue": "Alpine calm",
      "h-mid": " meets",
      "h-orange": "Olympic-grade",
      "h-tail": " infrastructure",
      "cred1": "Offer built according to UEFA/FIFA standards",
      "cred2": "Suitable for professional training camps",
      "pill1-sub": "Duration",
      "pill2-sub": "Group size",
      "pill3-sub": "Camp dates",
      "pill4-sub": "Accommodation"
    },
    "DE": {
      "label": "Fußballcamps in Zreče, Slowenien"
    }
  }
}
```

### Ключевые правила
- `shared` — хранится один раз, применяется ко всем языкам
- `translations[lang]` — текстовые поля конкретного языка
- При инъекции данных: `merge(shared, translations[lang])`
- Менеджер влияет только на выбор шаблона страниц 9 и 13 (`09oleg.html`, `13diana.html`), данных не добавляет
- Страницы 9 и 13 — автоматические, редактируемых полей нет

---

## Какие поля shared: true

В `fields.js` у каждого поля добавляется флаг `shared: true`:

**Страница 1:**
- `photo-cover` ✓ shared
- `email`, `website`, `phone` ✓ shared
- `pill1-val`, `pill2-val`, `pill3-val`, `pill4-val` ✓ shared
- `label`, `h-*`, `cred1`, `cred2`, `pill*-sub` — переводятся

**Страница 2:**
- `nights`, `dates`, `athletes`, `coaches` ✓ shared
- `price-single`, `price-double`, `price-triple`, `price-quad`, `price-5bed` ✓ shared
- `note1`, `note2` — переводятся

**Страницы 3–12:**
- Все `photo-*` ✓ shared
- Весь остальной текст — переводится

---

## UI в редакторе

### Переключатель языка
- Вместо чипов Language → полноценный switcher в панели
- При смене языка перегружаются только текстовые поля
- Shared-поля остаются неизменными

### Бейдж и тултип для shared-полей
- Рядом с лейблом поля — маленький бейдж **SHARED**
- При наведении тултип: *«Это поле общее для всех языков. Изменение затронет EN, DE и все остальные переводы этого оффера.»*

### Менеджеры
- Чипы с мультиселектом (можно выбрать несколько)
- Влияют только на превью страниц 9 и 13

---

## План реализации

### Фаза 1 — Данные
1. `fields.js` — добавить `shared: true` к нужным полям
2. `js/api.js` — обновить `apiGet` / `apiSave` под новую структуру
3. `js/migrate.js` — скрипт миграции старых офферов (запускается один раз вручную через браузер)

### Фаза 2 — Редактор
4. `apply.js` — мержить `shared + translations[lang]` при инъекции
5. `editor.js` — переключатель языка, при смене грузить нужный `translations[lang]`
6. `editor.js` + `editor.css` — бейдж SHARED и тултип на shared-полях
7. `editor.js` — менеджеры с мультиселектом

### Фаза 3 — Каталог
8. `catalog.js` — карточка показывает языки и менеджеров как теги
9. `create.html` — при создании выбрать начальный язык и менеджеров

### Зависимости
Фаза 1 → Фаза 2 → Фаза 3. Внутри фаз можно параллельно.

---

## Миграция старых офферов

`migrate.js` — скрипт запускается один раз в браузере на странице редактора.

Алгоритм:
1. `apiGet(oldId)` — загружает старый оффер
2. Определяет язык из суффикса `-en` / `-de` в ID
3. Раскладывает `data` по `shared` и `translations[lang]`
4. Сохраняет под новым ID (без суффикса языка) через `apiSave`
5. (опционально) помечает старый оффер как мигрированный

Старые офферы не удаляются сразу — сначала проверить что новые работают корректно.

---

## Текущее состояние редактора (на момент написания)

- `offer3/editor/editor.html` — хедер (лого 350px / название / даты / кнопки 350px), три колонки + нижняя навигация
- `offer3/editor/css/editor.css` — тёмная тема, `--panel-w: 350px`
- `offer3/editor/js/editor.js` — автосейв 1500ms, room type switcher, page nav с количеством шаблонов
- `offer3/editor/js/fields.js` — 13 страниц, поле `count` у каждой страницы
- `offer3/editor/js/apply.js` — инъекция данных в iframe
- `offer3/js/api.js` — `apiGet` / `apiSave` → Cloudflare Worker
