# BACKLOG — Page 4 · Training Facilities

## Что сделано

| Этап | Что | Файл |
|---|---|---|
| 1 | Создана папка 04/ + screenshots/ | 04/ |
| 2 | Добавлен set_line_spacing() в text.py | ../text.py |
| 3 | build_slide04: шапка + большое фото full-width | slide04.py |
| 4 | Заголовок Playfair Display 28pt | slide04.py |
| 5 | Два параграфа с line_spacing=170 | slide04.py |
| 6 | Два нижних фото с тёмным оверлеем и подписями | slide04.py |
| 7 | Итерация размеров (v1→v2) | slide04.py |
| 8 | Финальный рендер v2 | screenshots/v2-1.png |

## Текущее состояние

- **~88-90% совпадение** с HTML reference (`design/04.html`)
- Шрифт в PNG-рендере — DejaVu (fallback LibreOffice). В Google Slides → Inter (корректно)
- XML валидация: без теней, без скруглений, нативные правила соблюдены

## Параметры layout (стр 4)

| Элемент | Параметр |
|---|---|
| Большое фото | full-width (Cm(0) left), высота Cm(6.5), `p04-main-field-2480x920.jpg` |
| Body padding-top | Cm(1.0) после большого фото |
| Page title | Playfair Display 28pt bold INK, высота Cm(1.3), mb Cm(0.55) |
| Параграфы | Inter 14pt, color INK, line_spacing=170, gap Cm(0.55) между |
| Нижние фото | высота Cm(6.8) каждое, gap Cm(0.42), margin-top Cm(1.0) |
| Тёмный оверлей | rect() black alpha=55, высота Cm(2.5) снизу фото |
| Подпись фото | Inter 12pt bold WHITE, Cm(0.42) от левого края, Cm(0.35) от низа |

## Возможные доработки до 95-100%

- [ ] Подправить высоту нижних фото — в HTML 180px ≈ Cm(6.35), сейчас Cm(6.8)
- [ ] Проверить выравнивание подписей нижних фото по вертикали
- [ ] В Google Slides проверить шрифт Inter на заголовке и параграфах

## Тестовые данные (DATA_04 в build.py)

```python
DATA_04 = {
    "total_pages": "13",
    "para1": "Professional natural grass full-size football pitch with floodlights, certified by UEFA Category 2 standards. Modern gym, indoor futsal court, athletics track and recovery zone with ice baths, sauna and massage rooms.",
    "para2": "Video analysis room with 65\" screen and projector. Meeting room with A/V equipment for tactical sessions and team briefings.",
    "captions": ["Football Pitch", "Gym & Recovery"],
}
```

## Источник дизайна

- HTML: `design/04.html`
- CSS: `design/css/main.css` — секции `/* P04 — TRAINING FACILITIES */`
- Изображения: `design/img/p04-facilities/`
