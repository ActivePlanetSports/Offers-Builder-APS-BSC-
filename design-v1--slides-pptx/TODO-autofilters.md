# TODO — Автофильтры при добавлении нового спорта/страны/языка

**Файл:** `offers-map.html`
**Найти:** комментарий `TODO: При добавлении нового вида спорта...` — перед функцией `showAdd()`

## Задача

Когда менеджер добавляет новый вид спорта, страну или язык — новый чип-фильтр должен автоматически появляться в соответствующей строке фильтров вверху страницы.

---

## План реализации

### Откуда брать данные

Офферы уже приходят из D1 через `loadOffers()`. После загрузки в массиве `offers` есть все значения — достаточно пройтись по ним и собрать уникальные значения для каждого фильтра.

### Шаг 1. Собирать уникальные значения из D1

После `loadOffers()` добавить функцию `buildFiltersFromData()`:

```javascript
function buildFiltersFromData() {
  var sports    = [...new Set(offers.map(function(o){ return o.sport; }))];
  var countries = [...new Set(offers.map(function(o){ return o.country; }))];
  var managers  = [...new Set(offers.map(function(o){ return o.manager; }))];
  var langs     = [...new Set(offers.map(function(o){ return o.lang; }))];

  rebuildFilterRow('sport',   sports);
  rebuildFilterRow('country', countries);
  rebuildFilterRow('manager', managers);
  rebuildFilterRow('lang',    langs);
}
```

### Шаг 2. Перестраивать строку фильтров динамически

```javascript
function rebuildFilterRow(filterType, values) {
  var row = document.querySelector('.filter-row[data-type="' + filterType + '"]');
  // Оставляем чип "Все", удаляем остальные
  row.querySelectorAll('.chip:not([data-value=""])').forEach(function(c){ c.remove(); });
  values.forEach(function(val) {
    var chip = document.createElement('span');
    chip.className = 'chip';
    chip.dataset.filter = filterType;
    chip.dataset.value = val;
    chip.innerHTML = val + ' <span class="n">(0)</span>';
    chip.addEventListener('click', onChipClick);
    row.appendChild(chip);
  });
}
```

### Шаг 3. Добавить `data-type` к filter-row в HTML

```html
<div class="filter-row" data-type="sport">...</div>
<div class="filter-row" data-type="country">...</div>
<div class="filter-row" data-type="manager">...</div>
<div class="filter-row" data-type="lang">...</div>
```

### Шаг 4. Вызвать после загрузки

В `loadOffers()` добавить:
```javascript
offers = await res.json();
buildFiltersFromData(); // ← добавить
render();
```

---

## Результат

- Фильтры строятся автоматически из реальных данных D1
- Добавили новый спорт/страну → сохранили оффер → перезагрузили страницу → новый чип появился сам
- Никаких захардкоженных значений в HTML не нужно
