# BACKLOG — Page 9 · Booking

## Что сделано

| Этап | Что | Файл |
|---|---|---|
| 1 | Создана папка 09/ + screenshots/ | 09/ |
| 2 | build_slide09: шапка + 5 шагов (inline bold/orange) + 2-col extra-grid | slide09.py |
| 3 | v1: шаги перекрывались (CPL=90 → слишком мало высоты) | screenshots/v1-1.png |
| 4 | v2: CPL=78 → всё ещё перекрываются | screenshots/v2-1.png |
| 5 | v3: CPL=62 (DejaVu в LibreOffice шире Inter) → шаги чистые | screenshots/v3-1.png |

## Текущее состояние

- **~90%+ совпадение** с HTML reference (`design/09oleg.html`)
- Inline bold работает через множественные `run()` в одном параграфе
- Email менеджера в оранжевом через `run()` с `color=ORANGE`
- 2-col extra-grid через два отдельных textbox с `bullet()` (MUTED точки)
- Единственное отличие между diana/oleg/violetta — `manager_email` в DATA_09

## Параметры layout (стр 9)

| Элемент | Параметр |
|---|---|
| BODY_PAD_TOP | Cm(1.129) — 32px |
| SEC_GAP | Cm(0.56) |
| SEC_DIV_EXTRA | Cm(0.85) |
| STEP_GAP | Cm(0.21) |
| DOT_SIZE | Cm(0.177) — 5px oval ORANGE |
| TEXT_L_OFF | Cm(0.50) — отступ текста от left |
| SEC_TITLE_H | Cm(0.72) — Playfair Display 18pt |
| SEC_TITLE_MB | Cm(0.35) — margin-bottom |
| CPL | 62 — chars/line для DejaVu в LibreOffice (в Google Slides будет Inter, выглядит иначе) |
| LINE_H | 13 * 1.6 / 72 * 2.54 ≈ 0.733 cm/строка |
| col_gap (extra-grid) | Cm(0.849) — 24px |
| col_w | (cw − col_gap) / 2 |

## Проблемы и решения

| # | Проблема | Решение |
|---|---|---|
| 1 | Шаги перекрывались (v1, v2) | CPL=62 — LibreOffice рендерит DejaVu (шире Inter) |
| 2 | Inline bold/orange внутри абзаца | Множественные `run()` в одном `tb()` параграфе |

## Данные (DATA_09 в build.py)

```python
DATA_09 = {
    "total_pages": "13",
    "manager_email": "oleg@activeplanet.com",  # diana / oleg / violetta
}
```

## Источник дизайна

- HTML: `design/09oleg.html` (эталон — Олег)
- CSS: `design/css/main.css` — секция `/* P09 — BOOKING */`
