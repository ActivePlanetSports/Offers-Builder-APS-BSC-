# Plan: Dynamic list fields

## Задача

Добавить возможность динамически добавлять и удалять пункты в списках на слайдах (сейчас фиксированные acc1/2/3, meal1/2/3).

## Текущее состояние

Слайд 2 — фиксированные ключи:
- `acc1`, `acc2`, `acc3` → `data-p2="acc1"` в HTML
- `meal1`, `meal2`, `meal3` → `data-p2="meal1"` в HTML

## Подход

Новый тип поля `list` в `fields.js`:

```js
{ key: 'acc',  label: 'Accommodation', type: 'list', def: ['Hotel 3* — 500m from the football field', 'Double and Single rooms', 'Free Wi-Fi'] }
{ key: 'meal', label: 'Meal Plan',     type: 'list', def: ['Full Board (menus can be agreed with team manager / doctor)', 'Natural water for the trainings and matches', 'Self service buffet (soft drinks)'] }
```

## Что нужно изменить

| Файл | Изменение |
|---|---|
| `fields.js` | Заменить acc1/2/3 → `{ key: 'acc', type: 'list' }`, то же для meal |
| `editor-fields.js` | Добавить рендер типа `list`: список textarea + кнопка `+` снизу + `×` у каждого пункта |
| `apply.js` | Логика перестройки bullet-list в HTML слайда из массива |
| API / save | Данные массива сериализуются как обычный JSON |
| Миграция | При загрузке старых данных (acc1/acc2/acc3) конвертировать в массив `acc: [...]` |

## Где ещё актуально

Перед реализацией — проверить все слайды на похожие перечни:
- Слайд 3 (Services) — srv1…srv6
- Слайд 10/11 (Sport Info / Sport 2) — возможно списки
- Другие слайды с bullet-пунктами

Собрать полный список → дополнить ТЗ → реализовать единообразно.

## Статус

❌ Отменено — решили использовать фиксированные поля с ручным добавлением через fields.js. Динамический список избыточен.

### TODO перед реализацией

- [ ] Пройтись по всем 13 слайдам и выписать все bullet/list блоки
- [ ] Определить где нужен динамический список, а где фиксированный
- [ ] Дополнить ТЗ полным списком затронутых слайдов и ключей
