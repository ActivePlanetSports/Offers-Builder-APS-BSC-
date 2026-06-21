# BACKLOG — Всё, что применимо ко всем страницам

## Решённые универсальные проблемы

| # | Проблема | Решение | Файл |
|---|---|---|---|
| 1 | Тени на shapes (price-карта, Support, divider) | Удалить `<p:style>` целиком + добавить пустой `<a:effectLst/>` в `<p:spPr>` | shapes.py `_shape` |
| 2 | Квадратные точки буллетов | Нативные PPTX-маркеры через `<a:buChar char="•"/>` + `<a:buClr>` | text.py `_set_bullet` |
| 3 | Маркер наезжал на текст при wrap | Native bullets дают hanging indent через `marL` + `indent` в `<a:pPr>` | text.py `_set_bullet` |
| 4 | Stale bytecode в `__pycache__` — Python грузил старую версию. Edit не обновлял mtime у .py → .pyc оставался "свежим" | Запуск через `PYTHONDONTWRITEBYTECODE=1 python3 build.py`. После Edit обязательно `touch NN/slideNN.py` чтобы инвалидировать .pyc | команда запуска |
| 5 | Null-байты в `.py` после Write/Edit | Стрипать `\x00` через bash перед запуском | workflow |
| 6 | Edit обрезал большие файлы | Разбили на 4 модуля поменьше (tokens, shapes, text, frame), каждый <100 строк | структура |
| 7 | Footer X/24 вместо X/13 | `data["total_pages"] = "13"` зашито в build.py | frame.py `light_frame` |
| 8 | Caps-labels обрезались ("Germany" → "German") | `wrap=False` только там где текст гарантированно короткий | text.py `stb` |
| 9 | Подзаголовки секций наезжали на пункты | gap между секциями ≥ Cm(0.18) | layout rule |
| 10 | Промежуточные PNG терялись/перезаписывались | Все рендеры в `pptx2/screenshots/` | workflow |

## Жёсткие правила (применяются ко всем страницам)

1. **Без скруглений** углов вообще — плоские прямоугольники
2. **Без теней** — `<p:style>` удалён, `<a:effectLst/>` пустой
3. **Letter-spacing — стандартный** (PPTX/Google Slides не поддерживают)
4. **Footer** — `"N / 13"` стандартные пробелы
5. **Буллеты — нативные PPTX** через `<a:buChar>` (менеджер редактирует как обычный list в Google Slides — Tab/Shift+Tab, Enter, кнопка списка)
6. **Скриншоты — в `screenshots/`** — никогда не удалять
7. **Каждая страница — в отдельном файле** `slideNN.py`, а не всё в одном; переиспользовать общий код из tokens/shapes/text/frame
8. **Все shapes — только через `rect()` / `oval()` / `hline()` / `vline()`** (они автоматически снимают тени и стиль)
9. **Буллеты — через `bullets()`** (мн.ч., один textbox = одна секция, N параграфов с native markers). `bullet()` (ед.ч.) оставлен только для LEGACY-кода стр 2-9.
10. **Все textbox — через `stb()` или `tb()` + `run()`** (правильные margins, Inter font)

## Требования Kleo (2026-05-22) — критические для всех страниц с буллет-списками

11. **Тексты не должны наезжать друг на друга.** Между секциями обязательно полный SEC_GAP, между буллетом и sec-label следующей секции не должно быть наложений. Контролируется через эмпирическую калибровку `BULLETS_RENDER_CALIB` в `text.py`.
12. **Разделительная линия под sec-label — одинаковый отступ везде.** Контролируется константами `SEC_LABEL_PB` (паддинг до hline) и `SEC_LABEL_MB` (отступ после hline до первого буллета). Не менять между секциями.
13. **Каждая секция — это ОДИН textbox с N параграфами**, а не N независимых textbox-ов. Достигается через `bullets()`. В Google Slides менеджер редактирует это как обычный list — Tab/Shift+Tab, Enter, кнопка списка работают штатно. Расстояние между строчками внутри секции — автоматически одинаковое (через `<a:lnSpc>` на каждом параграфе).
14. **Расстояние между секциями — одно константой `SEC_GAP` везде.** Не варьировать.
15. **Sub-label — отдельный textbox**, НЕ часть bullets-tb. Свой стиль (MUTED 10pt 600 caps, без border-bottom). Менеджер не должен случайно превратить sub-label в bullet.
16. **Текст обязан вмещаться на страницу, нумерация в футере должна быть видна.** При расчёте высоты — закладывать ≥3-5% запас снизу (≈0.7-1.2 см). Не больше — иначе «недозаполненная» страница; не меньше — иначе любое добавление пункта менеджером сломает страницу.
17. **Размеры шрифтов калибруются от самой ёмкой страницы оффера** (11-athletics col2 = 30 буллетов + 6 sub-label, см. `BACKLOG-page11.md` когда будет создан). Если влезает athletics-11 с 3-5% запаса — football-11 автоматически влезет с большим запасом, и не придётся возвращаться при добавлении других видов спорта.

## Калибровочные константы (после внедрения `bullets()`, 2026-05-22)

| Параметр | Стр 10 (cols-2) | Стр 11 (cols-3) | Источник |
|---|---|---|---|
| BULLET_SIZE | 11pt | 11pt | empirical (CSS 12/10 не помещается в LO-рендере) |
| BULLET_LH | 150 (% line-height) | 130 | CSS cols-2 / cols-3 |
| BULLET_CPL | 44 chars/line | 33 chars/line | измерено по col_w |
| BULLETS_RENDER_CALIB | 1.35 | 1.35 | empirical: LO рендерит ≈1.32× CSS-line-h, +3% safety |
| SEC_GAP | Cm(0.354) | Cm(0.30) | 10px / 8.5px |
| SEC_LABEL_PB | Cm(0.141) | Cm(0.10) | 4px / 3px (под hline) |
| SEC_LABEL_MB | Cm(0.212) | Cm(0.18) | 6px / 5px (после hline) |

## Структура pptx2/

```
pptx2/
├── tokens.py        # константы (цвета, размеры, paths, logo)
├── shapes.py        # _shape, rect, oval, hline, vline (без рамок/теней)
├── text.py          # tb, run, stb, _set_bullet, bullet (native)
├── frame.py         # light_frame (header+footer), remove_slide_bg
├── slide02.py       # build_slide02
├── slide03.py       # build_slide03  ← каждая страница отдельным файлом
├── ...
├── slide13.py
├── build.py         # SLIDES = [(builder, data), ...]
├── logo-color.png
├── screenshots/     # ВСЕ промежуточные PNG (история итераций)
├── BACKLOG-page02.md  # что сделано/осталось на стр 2
├── BACKLOG-all.md     # этот файл — универсальные правила
└── BACKLOG.md         # временный — для будущих страниц
```

## Дизайн-токены (из `design/css/main.css`)

| Token | Hex | Назначение |
|---|---|---|
| `ORANGE` | `#F39540` | акцент 1 |
| `GREEN`  | `#95C032` | price-карта, буллеты |
| `BLUE`   | `#5BBCE4` | Support-блок |
| `INK`    | `#1A1F2E` | основной текст |
| `MUTED`  | `#7A8799` | label, caps, notes |
| `BG_GREEN_LIGHT` | `#F2F8E6` | фон price-карты |
| `BG_BLUE_LIGHT`  | `#EAF6FD` | фон Support-блока |
| `DIVIDER`        | `#E0E4E8` | vertical divider |
| `FOOTER_GREY`    | `#CCCCCC` | номер страницы |
| `NAVY`           | `#060E16` | dark backgrounds (стр 1) |
| `WHITE`          | `#FFFFFF` | text on dark |

## Шрифты

- **Inter** — основной (300/400/500/600/700)
- **Playfair Display** — заголовки страниц (800)
- В PNG-рендере LibreOffice не имеет Inter → fallback DejaVu. В Google Slides рендер корректный.

## Чек-лист на каждой странице

- [ ] Шапка: логотип слева, section-label справа caps MUTED, hline под
- [ ] Footer: hline + "N / 13" справа FOOTER_GREY
- [ ] Все shapes без `<p:style>`, c пустым `<a:effectLst/>` (валидация: `p:style: 0`)
- [ ] Все буллеты — native через `_set_bullet()` (валидация: `a:buChar` > 0)
- [ ] caps-labels не обрезаны (wrap=True или запас по ширине)
- [ ] Колонки: gap ≥ Cm(0.18) между секциями
- [ ] PNG-сравнение с PDF reference сохранено в `screenshots/`

## Команды

```bash
cd design/pptx2
PYTHONDONTWRITEBYTECODE=1 python3 build.py
libreoffice --headless --convert-to pdf slide-NN.pptx
pdftoppm -r 130 -png slide-NN.pdf screenshots/vNN-<iteration>
```

### Валидация качества (после каждой сборки)

```bash
python3 -c "
import zipfile
with zipfile.ZipFile('slide-NN.pptx') as z:
    xml = z.read('ppt/slides/slide1.xml').decode('utf-8')
print('p:style:', xml.count('<p:style>'),   '← должно быть 0')
print('effectRef:', xml.count('a:effectRef'), '← должно быть 0')
print('effectLst:', xml.count('a:effectLst'), '← > 0 (по одному на shape)')
print('buChar:',   xml.count('a:buChar'),   '← по одному на буллет')
"
```

---

## Открытые задачи на будущие страницы

> Проблемы, которые предположительно повторятся на страницах 4–13.
> Когда страница сделана — её специфичные пункты переезжают в `BACKLOG-pageNN.md`.

| # | Слайд | Проблема (предположительно повторится) | План решения | Приоритет |
|---|---|---|---|---|
| 1 | стр 7 (Hotel Gallery) | Подпись правой нижней ячейки выходила за границу слайда | Укорачивать подписи + bottom margin + `wrap=False` на подписях | средний |
| 9 | стр 5/8 (фото-страницы) | footer_top считался как `H - PAD` вместо `H - PAD - Cm(0.5)` → футер перекрывался фотоплейсхолдером | `footer_top = H - PAD - Cm(0.5)` во всех photo-pages | **ИСПРАВЛЕНО в стр 8** |
| 10 | стр 10/11 (camp-pkg секции) | Фиксированный label_h перекрывает буллеты при 2-строчных лейблах | `label_h` динамический: `n_lines = max(1, (len(text)+CPL_LABEL-1)//CPL_LABEL)`, CPL_LABEL=32 | **ИСПРАВЛЕНО в стр 10** |
| 2 | стр 13 (Contact — все менеджеры) | Avatar растягивался непропорционально | Считать ratio через PIL, задавать `aw` / `ah` отдельно | высокий |
| 3 | стр 13 (Contact — Diana) | 3 телефона наслаивались друг на друга | Динамический y-cursor с учётом высоты каждой строки | высокий |
| 4 | стр 9 (Booking) | Маркер наезжал на букву при wrap в узкой колонке | Native bullets решают автоматом (см. #3 выше) | низкий |
| 5 | стр 5, 7, 8 (фото) | Цветные плейсхолдеры вместо фото | Не править — менеджер вставляет фото вручную в Google Slides | не делать |
| 6 | стр 13 (Contact) | LibreOffice рендерит emoji флагов как □□ | Не править — в Google Slides рендер корректный | не делать |
| 7 | стр 11 (Training Facilities — Football/Swimming/Athletics) | Подзаголовки категорий наезжали на последние пункты | gap между категориями ≥ Cm(0.18) (см. #9 выше) | средний |
| 8 | стр 4 (Training Facilities) | Видео/фото нужны | Менеджер заменит в Google Slides | низкий |

## Чек-лист на старт каждой новой страницы

1. Прочитать `BACKLOG-all.md` — универсальные правила
2. Прочитать `BACKLOG-pageNN.md` (если есть) — открытые задачи для конкретной страницы
3. Посмотреть HTML-исходник `design/NN<sport_or_manager>.html`
4. Посмотреть PDF reference `outputs/page-NN.png`
5. Создать папку `NN/` и файл `NN/slideNN.py` (НЕ дописывать в существующие)
6. Использовать общий код из tokens/shapes/text/frame/blocks
7. Добавить в `build.py` в `PAGES`
8. Собрать, отрендерить в `NN/screenshots/vNN-1.png`
9. Сравнить с PDF, итерировать
10. Когда страница принята — создать `BACKLOG-pageNN.md` в корне `pptx2/`

## Очередь страниц

- [x] стр 2 — Terms & Prices → `02/` ✅
- [x] стр 3 — Training & Transfers → `03/` ✅
- [x] стр 4 — Training Facilities → `04/` ✅
- [x] стр 5 — Football Fields → `05/` ✅
- [x] стр 6 — Hotel → `06/` ✅
- [x] стр 7 — Hotel Gallery (общая, фото-сетка) → `07/` ✅
- [x] стр 8 — Wellness & Gym (общая, фото) → `08/` ✅
- [x] стр 9 — Booking (зависит от менеджера) → `09/` ✅
- [x] стр 10 — Training Camp Package (football) → `10/` ✅
- [ ] стр 11 — Training Facilities full (зависит от спорта)
- [ ] стр 12 — About (общая)
- [ ] стр 13 — Contact (зависит от менеджера)

---

## Обновление 2026-05-23 — спортивные варианты стр 10 и 11

### Добавлены варианты (все v1)

| Ключ build.py | Папка | Статус |
|---|---|---|
| `10-athletics` | `10/athletics/` | ✅ собран |
| `10-swimming` | `10/swimming/` | ✅ собран |
| `11-football` | `11/football/` | ✅ собран (2026-05-22) |
| `11-swimming` | `11/swimming/` | ✅ собран |
| `11-athletics` | `11/athletics/` | ✅ собран (2026-05-22) |

### Структура slide10.py-вариантов

`10/athletics/slide10.py` и `10/swimming/slide10.py` — тонкие обёртки,
импортируют `build_slide10` из родительского `10/slide10.py`.
Одинаковый layout cols-2, отличаются только данными в build.py.

### Структура slide11.py-вариантов

`11/athletics/slide11.py` — каноничный builder (cols-3, BULLET_SIZE=8pt, CALIB=1.65).
`11/football/slide11.py` — независимая копия (чуть меньше контента → запас снизу больше).
`11/swimming/slide11.py` — тонкая обёртка, импортирует из `athletics/`.

### Очередь страниц — обновление

- [x] стр 10 football → `10/` ✅
- [x] стр 10 athletics → `10/athletics/` ✅
- [x] стр 10 swimming → `10/swimming/` ✅
- [x] стр 11 athletics → `11/athletics/` ✅
- [x] стр 11 football → `11/football/` ✅
- [x] стр 11 swimming → `11/swimming/` ✅
- [ ] стр 12 — About (общая)
- [x] стр 13 diana → `13/diana/` ✅
- [x] стр 13 oleg → `13/oleg/` ✅
- [x] стр 13 violetta → `13/violetta/` ✅

### Заметка по LibreOffice-рендеру стр 11

LO-рендер стр 11 (все виды спорта) показывает наложения из-за отсутствия
шрифта Inter (fallback DejaVu). В Google Slides рендер корректный.
Канонический reference — `athletics/screenshots/v5-1.png` (3-5% запас, принято).

---

## Обновление 2026-05-23 — стр 01 (Cover) и стр 13 (Contact)

### Добавлены варианты

| Ключ build.py | Папка | Статус |
|---|---|---|
| `01-football`  | `01/football/`  | ✅ собран |
| `01-athletics` | `01/athletics/` | ✅ собран |
| `01-swimming`  | `01/swimming/`  | ✅ собран |
| `13-diana`     | `13/diana/`     | ✅ собран |
| `13-oleg`      | `13/oleg/`      | ✅ собран |
| `13-violetta`  | `13/violetta/`  | ✅ собран |

### Структура стр 01

`01/slide01.py` — полный builder (~350 строк): фото-фон, OOXML градиент-оверлей,
контакты, offer-label + флаг-заглушка, Playfair Display 46pt h_main, h_creds, pills, footer.
`01/football/`, `01/athletics/`, `01/swimming/` — тонкие обёртки.
`logo-dark.png` — конвертирован через wand из `img/svg-icons/logos/logo-dark.svg`,
фон прозрачный (2812×616px).

### Структура стр 13

`13/slide13.py` — builder Contact-страницы (layout: header · Manager Contacts · Company Contacts).
Данные-специфика менеджера: имя, роль, список телефонов (страна, номер, кол-во app-иконок), email, языки.
`13/diana/`, `13/oleg/`, `13/violetta/` — тонкие обёртки.

Все иконки (phone, email, lang, web, location, maps, socials, flag, WA, Viber, Instagram, YouTube)
— серые прямоугольные заглушки. Менеджер вставит реальные иконки в Google Slides вручную.

### Заметка по LibreOffice-рендеру стр 13

LO-рендер `13/diana/` показывает небольшой wrap на sub-лейблах "INSTAGRAM:" / "YOUTUBE:"
(LO использует DejaVu вместо Inter — лейблы чуть шире). В Google Slides с Inter рендер корректный.
