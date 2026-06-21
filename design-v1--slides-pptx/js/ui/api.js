/* === API: константа и низкоуровневые fetch-обёртки === */

var API = 'https://offers-api.design-b52.workers.dev';

/* Сохранить запись оффера */
async function apiSave(payload) {
  var res = await fetch(API + '/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

/* Получить одну запись по ID */
async function apiGet(id) {
  var res = await fetch(API + '/api/get?id=' + encodeURIComponent(id));
  return res.json();
}

/* Получить список всех офферов */
async function apiList() {
  var res = await fetch(API + '/api/list');
  return res.json();
}

/* Загрузить файл в R2 */
async function apiUpload(filename, file) {
  var res = await fetch(API + '/api/upload?filename=' + encodeURIComponent(filename), {
    method: 'POST',
    headers: { 'content-type': file.type },
    body: file
  });
  return res.json();
}
