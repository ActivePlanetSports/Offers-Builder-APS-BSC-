# TODO — R2 хранилище для фотографий

## Этап 1. Подключить R2 в Cloudflare (создать bucket)

1. Дашборд Cloudflare → **Storage & Databases → R2 Object Storage** ✅
2. Добавить платёжный метод (R2 требует карту, списаний нет в рамках free tier) ✅
3. Создать bucket: `offers-photos`, регион: Eastern Europe, класс: Standard ✅
4. Открыть bucket → **Settings → Public Development URL → Enable** ✅
5. Публичный URL: `https://pub-7817a8b908464dac92fff779e004895c.r2.dev` ✅
6. **Settings → CORS Policy → + Add** — добавить политику:
```json
[
  {
    "AllowedOrigins": ["https://offer.design-b52.workers.dev"],
    "AllowedMethods": ["GET", "PUT"],
    "AllowedHeaders": ["*"]
  }
]
```

> **Заметка:** CORS не защищает от взлома сайта. Это правило для браузера — только наш домен может читать файлы из R2 через JS. Прямой доступ по URL к фото всё равно остаётся открытым — фото можно открыть по прямой ссылке зная URL. Для нас это нормально — фото локаций не секретные.
7. В Worker `offers-api` → **Settings → Bindings → Add a binding → R2 Bucket** ✅
8. Variable name: `PHOTOS`, Bucket: `offers-photos` → сохранить ✅

---

## Этап 2. Добавить в Worker эндпоинт для загрузки файлов

1. Открыть `offers-api` → **Edit code**
2. Добавить два новых эндпоинта перед `return new Response('Not found'...)`:

**`POST /api/upload`** — принимает файл и сохраняет в R2:
```javascript
if (url.pathname === '/api/upload' && request.method === 'POST') {
  const filename = url.searchParams.get('filename');
  const body = await request.arrayBuffer();
  const contentType = request.headers.get('content-type') || 'image/jpeg';
  await env.PHOTOS.put(filename, body, { httpMetadata: { contentType } });
  const publicUrl = 'https://pub-7817a8b908464dac92fff779e004895c.r2.dev/' + filename;
  return new Response(JSON.stringify({ ok: true, url: publicUrl }), { headers });
}
```

**`DELETE /api/photo?filename=...`** — удаляет файл из R2:
```javascript
if (url.pathname === '/api/photo' && request.method === 'DELETE') {
  const filename = url.searchParams.get('filename');
  await env.PHOTOS.delete(filename);
  return new Response(JSON.stringify({ ok: true }), { headers });
}
```

3. Нажать **Deploy**

---

## Этап 3. Добавить кнопку загрузки фото в `editor.html`

### Секция 1 — Фоновое фото обложки (R2)

1. Добавить новую секцию **"Фото обложки / Cover photo"** в панель редактора
2. Кнопка **"Загрузить фото / Upload photo"** — открывает диалог выбора файла
3. После выбора файл отправляется на `POST /api/upload?filename={offerId}-cover.jpg`
4. Worker сохраняет в R2, возвращает публичный URL
5. URL подставляется в превью страницы 1 (фон обложки `.photo--football`)
6. URL сохраняется в D1 вместе с остальными данными оффера (в колонку `data`)
7. При загрузке оффера — фото восстанавливается из сохранённого URL

**Имя файла в R2:** `{offerId}-cover.jpg` — уникально для каждого оффера

---

### Секция 2 — Флаг страны (без R2)

Флаг — SVG иконка из папки `img/svg-icons/flags/`.
Редактируется через селект и поле ввода вручную — уже реализовано.
R2 не нужен.
