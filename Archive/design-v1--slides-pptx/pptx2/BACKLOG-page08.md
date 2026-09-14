# BACKLOG — Page 8 · Wellness & Gym

## Что сделано

| Этап | Что | Файл |
|---|---|---|
| 1 | Создана папка 08/ + screenshots/ | 08/ |
| 2 | build_slide08: шапка + 2 стека фото-плейсхолдеров | slide08.py |
| 3 | Финальный рендер v1 | screenshots/v1-1.png |

## Текущее состояние

- **~90%+ совпадение** с HTML reference (`design/08.html`)
- Структура идентична стр 5 (Football Fields) — два full-width фото стопкой
- Оба фото — цветные плейсхолдеры, менеджер заменит в Google Slides

## Параметры layout (стр 8)

| Элемент | Параметр |
|---|---|
| Раздел шапки | "Wellness & Gym" |
| PHOTOS_PT (отступ после шапки) | Cm(0.3) |
| PHOTO_GAP | Cm(0.35) |
| Высота каждого фото | (footer_top − y_photos − GAP) / 2 — динамически |
| Плейсхолдер цвет 1 (Wellness) | `#A08030` (золотисто-коричневый) |
| Плейсхолдер цвет 2 (Gym) | `#304858` (тёмно-синий) |
| Тёмный оверлей | rect() black alpha=55, высота Cm(3.0) снизу |
| Подпись | Inter 14pt bold WHITE, l+Cm(0.56), t+h−cap_h−Cm(0.5) |

## Данные (DATA_08 в build.py)

```python
DATA_08 = {
    "total_pages": "13",
    "section": "Wellness & Gym",
    "captions": [
        "Wellness & Sauna",
        "Gym & Fitness Hall",
    ],
}
```

## Источник дизайна

- HTML: `design/08.html`
- CSS: `design/css/main.css` — секция `/* P05 P07 P08 — PHOTO PAGES */`
- Изображения: нет (только плейсхолдеры)
