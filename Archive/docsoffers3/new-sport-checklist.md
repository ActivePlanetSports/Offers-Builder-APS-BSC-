# Добавление нового вида спорта — чеклист

## Шаги

**1. Добавить картинку обложки**

Положить в `img/p01-cover/` с именем `p01-cover-bg-2480x3508-<sport>.jpg`.

**2. Добавить CSS класс обложки**

В `activeplanetsports/css/main.css` и `bestcampsports/css/main.css`:

```css
.photo--tennis { background:url(../../img/p01-cover/p01-cover-bg-2480x3508-tennis.jpg) center/cover no-repeat; }
```

**3. Создать обложку — страница 01**

```
activeplanetsports/01-tennis.html
bestcampsports/01-tennis.html
```

Скопировать из `01-football.html`, заменить `photo--football` → `photo--tennis` и лейбл.

**4. Создать заглушки «В разработке» — страницы 10 и 11**

```
activeplanetsports/10-tennis.html  (копия 10-basketball.html)
activeplanetsports/11-tennis.html  (копия 11-basketball.html)
bestcampsports/10-tennis.html      (копия 10-basketball.html)
bestcampsports/11-tennis.html      (копия 11-basketball.html)
```

**5. Добавить спорт в превью — `js/preview.js`**

```js
const SPORT_LABELS = { ..., tennis: '🎾 Tennis' };

// в BRAND_META для обоих брендов:
sports: ['football', 'swimming', 'athletics', 'basketball', 'tennis'],
```

**6. Добавить спорт в редактор — `editor/editor.html`**

```html
<button class="meta-chip" data-sport="tennis">🎾 Tennis</button>
```

Добавить перед кнопкой `+ Add` в блоке `chips-sport`.

**7. Добавить спорт в фильтр каталога — `catalog.html`**

```html
<button class="chip" data-filter="sport" data-value="tennis">🎾 Tennis <span class="chip-count" id="n-sport-tennis"></span></button>
```

Добавить в блок `chips-sport`. Также добавить в `SPORT_LABELS` в `catalog.js`:

```js
const SPORT_LABELS = { ..., tennis: '🎾 Tennis' };
```
