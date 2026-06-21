# BACKLOG — Page 7 · Hotel Gallery

## Что сделано

| Этап | Что | Файл |
|---|---|---|
| 1 | Создана папка 07/ + screenshots/ | 07/ |
| 2 | build_slide07: шапка + 4 строки фото-сетки | slide07.py |
| 3 | helper _cell(): плейсхолдер + тёмный оверлей + подпись | slide07.py |
| 4 | v1: "Modern private bathroom" обрезалась в узкой ячейке | screenshots/v1-1.png |
| 5 | v2: укоротили подпись до "Private bathroom" — всё на одной строке | screenshots/v2-1.png |

## Текущее состояние

- **~90%+ совпадение** с HTML reference (`design/07.html`)
- Все 9 фото — цветные плейсхолдеры, менеджер заменит в Google Slides
- Все подписи на одной строке, без переноса

## Параметры layout (стр 7)

| Элемент | Параметр |
|---|---|
| BODY_TOP | Cm(0.7) |
| ROW_H | Cm(5.471) — 155px |
| GAP | Cm(0.282) — 8px между ячейками и строками |
| sq (квадратная ячейка) | Cm(5.471) |
| third | (cw − 2×GAP) / 3 ≈ Cm(5.779) |
| half | (cw − GAP) / 2 ≈ Cm(8.809) |
| Тёмный оверлей | rect() black alpha=55, высота Cm(1.8) снизу |
| cap_h | Cm(0.5) |
| Подпись | Inter 11pt bold WHITE, l+Cm(0.42), t+h−cap_h−Cm(0.28) |

## Раскладка строк

| Строка | Ячейки | Captions |
|---|---|---|
| Row 1 | квадрат + широкий (остаток) | Observation tower / Hotel exterior |
| Row 2 | два равных half | Stara Koca restaurant / Indoor swimming pool |
| Row 3 | три равных third | Buffet dining area / Conference hall / Guest room |
| Row 4 | широкий (cw−third−GAP) + third | Hotel terrace in summer / Private bathroom |

## Проблемы и решения

| # | Проблема | Решение |
|---|---|---|
| 1 | "Modern private bathroom" переносилась в узкой third-ячейке | Сократить подпись до "Private bathroom" |

## Данные (DATA_07 в build.py)

```python
DATA_07 = {
    "total_pages": "13",
    "captions": [
        "Observation tower",
        "Hotel exterior",
        "Stara Koca restaurant",
        "Indoor swimming pool",
        "Buffet dining area",
        "Conference hall",
        "Guest room",
        "Hotel terrace in summer",
        "Private bathroom",
    ],
}
```

## Источник дизайна

- HTML: `design/07.html`
- CSS: `design/css/main.css` — секция `/* P07 — HOTEL GALLERY */`
- Изображения: нет (только плейсхолдеры)
