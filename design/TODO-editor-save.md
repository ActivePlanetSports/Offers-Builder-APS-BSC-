# TODO — Сохранение и загрузка данных редактора страницы 1

## Цель
При открытии карточки оффера из offers-map — редактор загружает сохранённые данные из D1.
При изменении полей — данные автоматически сохраняются в D1.

---

## План

| # | Задача | Файл | Статус |
|---|--------|------|--------|
| 1 | В `/api/save` Worker принимает и сохраняет поле `data` (JSON со всеми полями редактора) | `offers-api` Worker | ✅ |
| 2 | В `/api/get?id=...` Worker возвращает одну запись по ID | `offers-api` Worker | ✅ |
| 3 | В `editor.html` при автосохранении — отправлять все поля в D1 через `POST /api/save` | `editor.html` | ✅ |
| 4 | В `editor.html` при загрузке с `?offer=id` — делать `GET /api/get?id=...` и заполнять поля из `data` | `editor.html` | ✅ |
| 5 | Убрать localStorage из редактора — данные теперь в D1 | `editor.html` | ✅ |
| 6 | Задеплоить обновлённые файлы на Pages | Cloudflare | ✅ |
| 7 | Протестировать: создать оффер → открыть редактор → изменить → закрыть → открыть снова | — | ⬜ |

---

## Детали

### Шаг 1-2 — обновить Worker

Добавить в `offers-api` новый эндпоинт `GET /api/get`:

```javascript
if (url.pathname === '/api/get' && request.method === 'GET') {
  const id = url.searchParams.get('id');
  const row = await env.DB.prepare('SELECT * FROM offers WHERE id = ?').bind(id).first();
  return new Response(JSON.stringify(row || null), { headers });
}
```

### Шаг 3 — автосохранение в D1

В `editor.html` заменить `saveToStorage()`:

```javascript
async function saveToStorage() {
  if (!offerId) return;
  var data = { sport: sport };
  FIELDS.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) data[id] = el.value;
  });
  await fetch('https://offers-api.design-b52.workers.dev/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: offerId,
      name: offerId,
      sport: data.sport,
      country: '', manager: '', lang: '',
      created: '', modified: new Date().toLocaleDateString('ru-RU'),
      data: JSON.stringify(data)
    })
  });
}
```

### Шаг 4 — загрузка из D1

В `editor.html` заменить `loadFromStorage()`:

```javascript
async function loadFromStorage() {
  if (!offerId) return;
  var res = await fetch('https://offers-api.design-b52.workers.dev/api/get?id=' + encodeURIComponent(offerId));
  var row = await res.json();
  if (!row || !row.data) return;
  var data = JSON.parse(row.data);
  if (data.sport) setSport(data.sport);
  FIELDS.forEach(function(id) {
    if (data[id] !== undefined) {
      var el = document.getElementById(id);
      if (el) el.value = data[id];
    }
  });
}
```
