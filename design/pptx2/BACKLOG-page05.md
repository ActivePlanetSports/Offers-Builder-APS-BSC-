# BACKLOG — Page 5 · Football Fields

## Что сделано

| Этап | Что | Файл |
|---|---|---|
| 1 | Создана папка 05/ + screenshots/ | 05/ |
| 2 | build_slide05: шапка + 2 фото-плейсхолдера | slide05.py |
| 3 | Тёмный оверлей + подписи белым | slide05.py |
| 4 | Итерация отступа (v1→v2, PHOTOS_PT 0.7→0.3) | slide05.py |
| 5 | Финальный рендер v2 | screenshots/v2-1.png |

## Текущее состояние

- **~90%+ совпадение** с HTML reference (`design/05.html`)
- Фото — цветные плейсхолдеры (тёмно-зелёный), менеджер заменит в Google Slides
- XML валидация: без теней, без скруглений

## Параметры layout (стр 5)

| Элемент | Параметр |
|---|---|
| Секция шапки | "Football Fields" |
| Отступ после шапки | Cm(0.3) |
| Gap между фото | Cm(0.35) |
| Высота каждого фото | (footer_top − photos_top − gap) / 2 ≈ Cm(11.5) динамически |
| Плейсхолдер цвет 1 | `#2A5018` (тёмно-зелёный) |
| Плейсхолдер цвет 2 | `#1E4010` (темнее) |
| Тёмный оверлей | rect() black alpha=55, высота Cm(3.0) снизу |
| Подпись | Inter 14pt bold WHITE, Cm(0.56) от края, Cm(0.5) от низа |

## Замечания

- Фото реальные отсутствуют (`img/p05-football/` пустая) — это ожидаемо
- Менеджер вставляет реальные фото поверх плейсхолдеров в Google Slides
- Страница sport-specific: для swimming/athletics нужно менять `section` и `captions` в DATA

## Тестовые данные (DATA_05 в build.py)

```python
DATA_05 = {
    "total_pages": "13",
    "section": "Football Fields",
    "captions": [
        "Aerial view — Football Training Complex",
        "Professional natural grass pitch — field level view",
    ],
}
```

## Источник дизайна

- HTML: `design/05.html`
- CSS: `design/css/main.css` — секция `/* P05 P07 P08 — PHOTO PAGES */`
