// api.js — Cloudflare Worker API

const API = 'https://offers-api.design-b52.workers.dev';

async function apiList() {
  const res = await fetch(API + '/api/list');
  return res.json();
}

async function apiGet(id) {
  const res = await fetch(API + '/api/get?id=' + encodeURIComponent(id));
  return res.json();
}

async function apiSave(payload) {
  const res = await fetch(API + '/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

async function apiUpload(filename, file) {
  const res = await fetch(API + '/api/upload?filename=' + encodeURIComponent(filename), {
    method: 'POST',
    headers: { 'content-type': file.type },
    body: file,
  });
  return res.json();
}
