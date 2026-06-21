# BACKLOG — Page 3 · Training & Transfers

## Что сделано

| Этап | Что | Файл |
|---|---|---|
| 1 | Новый модуль blocks.py: sec_label, blue_block, price_card_compact | ../blocks.py |
| 2 | Training Sessions (sec_label + blue_block) | slide03.py |
| 3 | Services Included (2-колоночная сетка, 6 native bullets) | slide03.py |
| 4 | Additional Services (2 price-карты компактные) | slide03.py |
| 5 | Transfer (sec_label + blue_block) | slide03.py |
| 6 | Регистрация в build.py с importlib | ../build.py |
| 7 | Итерация воздуха между секциями (gap 0.2→0.9) | slide03.py |

## Текущее состояние

- **~85-90% совпадение** с PDF reference (`page-03.png`)
- Финальный рендер: `screenshots/v3-4-1.png`
- Side-by-side: `screenshots/compare-v3-4.png`
- XML валидация: p:style=0, effectRef=0, effectLst=14, buChar=6

## Параметры layout (стр 3)

| Элемент | Параметр |
|---|---|
| sec_label | 10pt bold caps MUTED + hline под (Cm(0.55) gap) |
| blue_block main | 13pt bold INK |
| blue_block note | 12pt MUTED |
| blue_block padding | Cm(0.5) left, левая полоса BLUE Cm(0.1) |
| Bullet grid | 2 колонки, col_w=(cw-Cm(0.5))/2, chars_per_line=38, size=12 |
| price_card_compact | Cm(3.1) высота, label 12pt GREEN, € 13pt MUTED, цифра 22pt bold INK, note 11pt MUTED |
| Card gap | Cm(0.4) |
| Section gap | Cm(0.9) между секциями |

## Возможные доработки до 95-100%

- [ ] Раздвинуть секции ещё на Cm(0.3-0.5) чтобы TRANSFER был ниже к низу страницы
- [ ] Возможно label в карте FRIENDLY GAME выглядит чуть мельче чем должен (12pt → 13pt)
- [ ] note во второй карте занимает 2 строки — проверить что не упирается в нижнюю границу карты

## Тестовые данные (DATA_03 в build.py)

```python
DATA_03 = {
    "total_pages": "13",
    "training_main": "Two 1.5-hour training sessions per day on a professional, full-size grass field",
    "training_note": "Gym: 1 hour per day (futsal court, fitness hall, weightlifting room)",
    "services": [
        "Dressing room",
        "Laundry (sportswear – 2 times per day)",
        "Swimming pool, sauna",
        "Ice for training / 10 kg per training",
        "Meeting room with A/V equipment",
        "Room for kit manager and equipment",
    ],
    "additional": [
        {"label": "Snack", "price": "7", "note": "per person / per day"},
        {"label": "Friendly Game", "price": "1 200",
         "note": "Organization, pitch, dressing room, referees, ambulance"},
    ],
    "transfer_main": "Ljubljana Airport – Hotel – Ljubljana Airport",
    "transfer_note": "A 2-hour shuttle bus transfer on arrival and departure days",
}
```

## Найденные проблемы в процессе работы

### Stale .pyc в подпапке `03/__pycache__/`

importlib.spec_from_file_location создаёт фрагмент модуля, но Python всё равно использует кэш .pyc из __pycache__, если mtime совпадают. После Edit инструмента mtime у .py не всегда обновляется → грузится stale bytecode.

**Решение:** `touch 03/slide03.py` перед каждым перерендером после Edit. Или удалять .pyc (часто нет прав в sandbox).

Записано в BACKLOG-all.md (правило #4).

### Edit инструмент обрезает build.py при больших правках

При вставке DATA_03 (большая структура) build.py обрезался на строке 71. Решение: использовать bash heredoc для добавления больших блоков.

## Источник дизайна

- HTML: `design/03.html`
- CSS: `design/css/main.css` — секция `/* P03 — TRAINING & TRANSFERS */`
- PDF reference: `Print — ActivePlanet Offer.pdf` стр 3 → `outputs/page-03.png`
