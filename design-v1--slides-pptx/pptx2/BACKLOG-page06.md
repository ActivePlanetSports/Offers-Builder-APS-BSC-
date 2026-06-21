# BACKLOG — Page 6 · Hotel

## Что сделано

| Этап | Что | Файл |
|---|---|---|
| 1 | Создана папка 06/ + screenshots/ | 06/ |
| 2 | build_slide06: шапка + плейсхолдер главного фото | slide06.py |
| 3 | Заголовок "Hotel 3*" — 3 run (Playfair + Inter + Playfair) | slide06.py |
| 4 | helper _para() с line_spacing | slide06.py |
| 5 | 4 параграфа текста | slide06.py |
| 6 | Два нижних плейсхолдера с подписями | slide06.py |
| 7 | Итерация (v1→v2): PARA_GAP 0.42→0.2, line_spacing 170→155 | slide06.py |
| 8 | Финальный рендер v2 | screenshots/v2-1.png |

## Текущее состояние

- **~88-90% совпадение** с HTML reference (`design/06.html`)
- Все три фото — цветные плейсхолдеры, менеджер заменит в Google Slides
- Смешанный шрифт в заголовке работает корректно

## Параметры layout (стр 6)

| Элемент | Параметр |
|---|---|
| Главное фото | full-width Cm(6.0), плейсхолдер `#6080A0` |
| Body padding-top | Cm(0.85) |
| Заголовок | 3 run: "Hotel " Playfair 28pt + stars Inter 28pt + "*" Playfair 28pt, mb Cm(0.7) |
| Параграфы | Inter 14pt, line_spacing=155, gap Cm(0.2) между |
| Photo-row mt | Cm(0.56) |
| Нижние фото | Cm(5.0) высота, gap Cm(0.42) |
| Тёмный оверлей | rect() black alpha=55, высота Cm(2.0) |
| Подпись | Inter 12pt bold WHITE |
| Плейсхолдер room | `#6878A0` |
| Плейсхолдер pool | `#5888A8` |

## Возможные доработки до 95-100%

- [ ] Проверить "Hotel 3*" в Google Slides — шрифты Inter + Playfair Display
- [ ] Нижние фото можно чуть увеличить Cm(5.0) → Cm(5.3) если текст параграфов будет короче

## Тестовые данные (DATA_06 в build.py)

```python
DATA_06 = {
    "total_pages": "13",
    "stars": "3",
    "para1": "The hotel sits in the Rogla Olympic and Ski Centre in Zrece...",
    "para2": "The 2,200 m2 hall includes courts for volleyball...",
    "para3": "Guests can dine at two restaurants or the Stara Koca...",
    "para4": "From late autumn to spring, the area offers 11 tow lifts...",
    "captions": ["Guest room", "Indoor swimming pool"],
}
```

## Источник дизайна

- HTML: `design/06.html`
- CSS: `design/css/main.css` — секции `/* P04 */` (photo-main) + `/* P06 — HOTEL */`
- Изображения: `design/img/p06-hotel/` (пустая — плейсхолдеры)
