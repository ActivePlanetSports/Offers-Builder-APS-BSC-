# Cloudflare Deploy — Инструкция

## Summary

Перенести хранение офферов с localStorage на Cloudflare Workers + D1.
Данные станут доступны с любого устройства. Дизайн и логика не меняются.

---

## Шаг 1. Загрузить проект на Cloudflare Pages

1. Открыть дашборд Cloudflare → **Compute → Workers & Pages**
2. **Create application** → **Pages** → **Direct Upload**
3. Перетащить папку `design/`
4. Сайт появится по адресу `activeplanet.pages.dev`

При обновлении файлов — загрузить папку снова через Direct Upload.

✅ Выполнено.

---

## Шаг 2. Создать D1 базу данных

1. Дашборд Cloudflare → **Storage & Databases → D1 SQL Database → Create database**
2. Назвать: `offers-db`, регион: Eastern Europe
3. Открыть вкладку **Console**, вставить и выполнить SQL:

```sql
CREATE TABLE IF NOT EXISTS offers (
  id        TEXT PRIMARY KEY,
  name      TEXT,
  sport     TEXT,
  country   TEXT,
  manager   TEXT,
  lang      TEXT,
  created   TEXT,
  modified  TEXT,
  data      TEXT
);
```

✅ Выполнено.

---

## Шаг 3. Создать новый Worker для API

Worker `offer` — это статический хостинг, редактор кода в нём недоступен. Нужен отдельный Worker для API.

1. Дашборд → **Compute → Workers & Pages → Create application**
2. Выбрать **Start with Hello World!**
3. В поле **Worker name** ввести: `offers-api`
4. Нажать **Deploy**
5. Откроется страница Worker `offers-api` → нажать кнопку **Edit code** (правый верхний угол)
6. Заменить весь код на:

```javascript
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers });

    if (url.pathname === '/api/list' && request.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT * FROM offers ORDER BY created DESC').all();
      return new Response(JSON.stringify(results), { headers });
    }

    if (url.pathname === '/api/save' && request.method === 'POST') {
      const data = await request.json();
      await env.DB.prepare(
        'INSERT OR REPLACE INTO offers (id, name, sport, country, manager, lang, created, modified, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(data.id, data.name, data.sport, data.country, data.manager, data.lang, data.created, data.modified, JSON.stringify(data)).run();
      return new Response(JSON.stringify({ ok: true }), { headers });
    }

    if (url.pathname === '/api/delete' && request.method === 'DELETE') {
      const id = url.searchParams.get('id');
      await env.DB.prepare('DELETE FROM offers WHERE id = ?').bind(id).run();
      return new Response(JSON.stringify({ ok: true }), { headers });
    }

    return new Response('Not found', { status: 404 });
  }
};
```

4. Нажать **Deploy**

---

## Шаг 4. Подключить D1 к Worker

1. Со страницы редактора нажать **← offers-api** (стрелка назад вверху слева)
2. Вкладка **Bindings** → **Add a binding** → **D1 Database**
3. **Variable name:** `DB`
4. **D1 database:** выбрать `offers-db` из списка
5. Нажать **Add Binding**

✅ После этого Worker сможет писать и читать из базы через `env.DB`.

---

## Шаг 5. Обновить код в offers-map.html

✅ Выполнено — код уже обновлён.

Что было сделано:
- Удалён блок File System API (локальные папки)
- Добавлена `loadOffers()` — загружает офферы из D1 через `GET /api/list`
- `createOffer()` теперь отправляет `POST /api/save` к Worker и записывает в D1
- Worker URL: `https://offers-api.design-b52.workers.dev`

---

## Шаг 6. Загрузить обновлённые файлы на Pages

1. Дашборд → **Compute → Workers & Pages**
2. Кликнуть на **offer** (не offers-api — это только API)
3. **New deployment** → перетащить папку `design/`

`offers-api` — только Worker с кодом API, туда файлы не загружаются.
