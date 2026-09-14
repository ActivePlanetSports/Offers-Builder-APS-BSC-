# BACKLOG — Page 12 · About

## Что сделано

| Этап | Что | Файл |
|---|---|---|
| 1 | Создана папка 12/ + screenshots/ | 12/ |
| 2 | build_slide12: шапка + фото full-width + заголовок + 5 параграфов | slide12.py |
| 3 | v1: первая сборка — параграфы видны, TITLE_MB=12px | screenshots/v1-1.png |
| 4 | v2: TITLE_MB 12px→8px (CSS: page-title--sm margin-bottom:8px) — файл обрезан Edit-ом | screenshots/v2-1.png |
| 5 | v3: slide12.py переписан через heredoc (Edit обрезал файл после строки 70) — все 5 параграфов отображаются | screenshots/v3-1.png |

## Текущее состояние

- **~95%+ совпадение** с HTML reference (`design/12.html`)
- Структура: light_frame + фото-плейсхолдер full-width + "About us" (Playfair 22pt) + 5 параграфов Inter 13pt weight-300 lh1.8

## Известная проблема (bug #N из BACKLOG-all.md)

- **Edit обрезает .py файлы** — всегда использовать `cat > ... << 'PYEOF'` heredoc для записи файлов
  (slide12.py был обрезан на строке 70, после `y` — цикл `for para_text in data["paras"]: y = _para(...)` был потерян)

## Параметры layout (стр 12)

| Элемент | Параметр |
|---|---|
| PHOTO_H | Cm(7.76) — 220px, full-width |
| PHOTO_COLOR | RGBColor(0x60, 0x80, 0xA0) |
| BLOCK_PT | Cm(0.849) — 24px padding-top about-block |
| TITLE_H | Cm(0.82) — Playfair 22pt |
| TITLE_MB | Cm(0.282) — 8px (CSS page-title--sm) |
| PARA_GAP | Cm(0.212) — 6px между абзацами |
| PARA_SIZE | 13pt Inter weight-300 |
| PARA_LH | 180% (line-height 1.8) |
| CPL (cpl) | 80 — chars/line для оценки высоты |

## Данные (DATA_12 в build.py)

5 параграфов About us — общий текст для всех менеджеров/видов спорта.

## Источник дизайна

- HTML: `design/12.html`
- CSS: `design/css/main.css` — секция `/* P12-P13 — ABOUT & CONTACT */`
