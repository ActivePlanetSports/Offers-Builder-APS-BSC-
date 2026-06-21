# BACKLOG — Page 10 · Training Camp Package (football, Oleg)

## Что сделано

| Этап | Что | Файл / итог |
|---|---|---|
| 1 | Создана папка 10/ + screenshots/ | 10/ |
| 2 | build_slide10: кастомная шапка + 2 кол. × 2 секции + bullet 12pt | slide10.py v1-v3 |
| 3 | v1: шапка subtitle обрезалась по высоте | screenshots/v1-1.png |
| 4 | v2: subtitle h Cm(0.45)→Cm(0.60) — полный текст | screenshots/v2-1.png |
| 5 | v3: label_h фиксированный → динамический по CPL_LABEL=32 (перекрытие лейбла с буллетами исчезло) | screenshots/v3-1.png |
| 6 | **v4 (2026-05-22): миграция на `bullets()`** — один textbox = одна секция, native bullet markers. В Google Slides менеджер редактирует как обычный list. | screenshots/v4-1.png — overlap из-за underestimate высоты |
| 7 | v5: добавлен render_calib=1.35 в bullets() для компенсации LO-рендера | screenshots/v5-1.png — правая колонка всё ещё наезжала |
| 8 | **v6 (ПРИНЯТО): понижение шрифта 12pt → 11pt × lh 150 × cpl 44.** Контент влезает с запасом ~2см в левой колонке, ~7см в правой. | screenshots/v6-1.png |

## Текущее состояние

- **≥95% совпадение** с HTML reference (`design/10-football.html`)
- Все 7 требований Kleo (BACKLOG-all #11-#17) соблюдены
- Только вариант **football + Oleg**. Swimming/athletics — вне scope (см. `project_offer_scope.md` в memory)
- DATA_10 ↔ 10-football.html: 1-в-1 совпадение по 32 буллетам и 4 секциям

## Параметры layout (v6, актуальные)

| Элемент | Параметр | Источник |
|---|---|---|
| HDR_PAD_TOP | Cm(0.849) — 24px | CSS camp-pkg .hdr |
| COL_GAP | Cm(0.849) — 24px | CSS cols-2 gap:0 24px |
| SEC_GAP | Cm(0.354) — 10px | margin перед след. sec-label |
| SEC_LABEL_PB | Cm(0.141) — 4px | паддинг внутри sec-label до hline |
| SEC_LABEL_MB | Cm(0.212) — 6px | отступ после hline до буллетов |
| BODY_PT | Cm(0.85) | от шапки до контента |
| CPL_LABEL | 32 | wrap-расчёт для sec-label |
| **BULLET_SIZE** | **11pt** | понижено с 12 (см. v6) |
| **BULLET_LH** | **150%** | CSS cols-2 line-height:1.5 |
| **BULLET_CPL** | **44** | при col_w≈8.5cm × Inter 11pt |
| BULLETS_RENDER_CALIB | 1.35 | empirical LO-калибровка из text.py |

## Особенности стр 10

- Кастомная шапка `_camp_header()` — двустрочный правый блок (INK + MUTED). НЕ использует общий `light_frame`.
- Футер отрисован вручную внутри `_camp_header()`.
- Каждая секция = ОДИН textbox с N параграфами через `bullets()` (см. BACKLOG-all #13).
- Между секциями фиксированный SEC_GAP, sec-label всегда с одинаковым паддингом до hline.

## Данные (DATA_10 в build.py) — football

| Колонка | Секция | Кол-во пп. |
|---|---|---|
| Left | Accommodation & Hospitality | 10 |
| Left | Catering & Nutrition | 6 |
| Right | Team Services | 8 |
| Right | Additional Services | 8 |

**Итого:** 32 буллета, сверено 1-в-1 с `10-football.html`.

## Источник дизайна

- HTML: `design/10-football.html` (эталон)
- CSS: `design/css/main.css` — секция `/* P10-P11 — CAMP PACKAGE */`

## Открытые вопросы / на потом

- Унификация `_camp_header` со стр 11 в общий модуль (задача #9 / 11.1). После этого `slide10.py` уменьшится на ~30 строк.
- Валидация в Google Slides (не в LibreOffice) — рендер может оказаться более компактным, тогда есть запас для возврата к 12pt. Сейчас этого теста нет.
