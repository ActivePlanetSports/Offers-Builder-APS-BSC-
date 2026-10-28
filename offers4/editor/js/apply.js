// apply.js — apply field data to slide iframes

const COUNTRY_FLAGS_APPLY = {
  cyprus: 'cy', denmark: 'dk', estonia: 'ee', finland: 'fi', germany: 'de',
  hungary: 'hu', ireland: 'ie', italy: 'it', poland: 'pl', portugal: 'pt',
  slovakia: 'sk', slovenia: 'si', spain: 'es', ukraine: 'ua', albania: 'al',
  austria: 'at', belgium: 'be', croatia: 'hr', france: 'fr',
  greece: 'gr', malta: 'mt', montenegro: 'me', netherlands: 'nl',
  romania: 'ro', sanmarino: 'sm', serbia: 'rs', switzerland: 'ch',
  czechrepublic: 'cz', bulgaria: 'bg',
  majorca: 'majorca', tenerife: 'tenerife',
  egypt: 'eg', ethiopia: 'et', mauritius: 'mu', southafrica: 'za',
  morocco: 'ma', tunisia: 'tn',
  turkey: 'tr', singapore: 'sg', thailand: 'th',
  qatar: 'qa', uae: 'ae', armenia: 'am', azerbaijan: 'az',
  usa: 'us',
};

// ── Page 1: class-based apply ──

const SPORT_PREFIX = {
  football:   'Football Camps in',
  swimming:   'Swimming Camps in',
  athletics:  'Athletics Camps in',
  basketball: 'Basketball Camps in',
};

// ── Дефолт поля по ключу (из fields.js), если fieldData ещё не тронуто ──

function getFieldDef(fields, key, meta) {
  const f = (fields || []).find(function(x) { return x.key === key; });
  if (!f) return '';
  return typeof f.def === 'function' ? (f.def(meta) || '') : (f.def || '');
}

// Поля с dynamic: true (дефолт зависит от спорта или бренда): пока значения нет или оно пустое, берём дефолт по meta
function withDynamicDefaults(fields, data, meta) {
  const out = Object.assign({}, data);
  (fields || []).forEach(function(f) {
    if (f.dynamic && (out[f.key] == null || String(out[f.key]).trim() === '')) {
      out[f.key] = getFieldDef(fields, f.key, meta);
    }
  });
  return out;
}

function applyPage1(doc, data, meta, fields) {
  // Offer label + flag
  const label = doc.querySelector('.offer-label');
  if (label) {
    const code     = COUNTRY_FLAGS_APPLY[meta.country];
    const flagHtml = code
      ? '<img src="../img/svg-icons/flags/flag-' + code + '.svg" class="flag-offer">'
      : '';

    var text;
    if (data['city'] != null || data['country-name'] != null) {
      const pfx      = SPORT_PREFIX[meta.sport] || (meta.sport + ' Camps in');
      const city     = data['city']         != null ? escHtml(data['city'])         : '';
      const country  = data['country-name'] != null ? escHtml(data['country-name']) : '';
      const location = [city, country].filter(Boolean).join(', ');
      text = location ? pfx + ' ' + location : label.textContent.trim();
    } else if (data['label'] != null) {
      text = escHtml(data['label']); // backward compat
    } else {
      text = label.textContent.trim();
    }
    label.innerHTML = text + (flagHtml ? ' ' + flagHtml : '');
  }

  // Headline font size
  const hMain = doc.querySelector('.h-main');
  if (hMain && data['h-size'] != null) hMain.style.fontSize = data['h-size'] + 'px';

  // Headline .h-main — only apply if at least one part has saved data

  const headlineKeys = ['h-pre', 'h-blue', 'h-mid', 'h-orange', 'h-tail'];
  if (hMain && headlineKeys.some(function(k) { return data[k] != null; })) {
    const pre    = escHtml(data['h-pre']    != null ? data['h-pre']    : getFieldDef(fields, 'h-pre',    meta));
    const blue   = escHtml(data['h-blue']   != null ? data['h-blue']   : getFieldDef(fields, 'h-blue',   meta));
    const mid    = escHtml(data['h-mid']    != null ? data['h-mid']    : getFieldDef(fields, 'h-mid',    meta));
    const orange = escHtml(data['h-orange'] != null ? data['h-orange'] : getFieldDef(fields, 'h-orange', meta));
    const tail   = escHtml(data['h-tail']   != null ? data['h-tail']   : getFieldDef(fields, 'h-tail',   meta));
    hMain.innerHTML =
      pre +
      (blue   ? '<span class="h-accent-blue">'   + blue   + '</span>' : '') +
      mid +
      (orange ? '<span class="h-accent-orange">' + orange + '</span>' : '') +
      tail;
  }

  // Credentials .h-cred ×2
  const creds = doc.querySelectorAll('.h-cred');
  if (creds[0] && data['cred1'] != null) creds[0].textContent = data['cred1'];
  if (creds[1] && data['cred2'] != null) creds[1].textContent = data['cred2'];

  // Pills .h-pill ×4
  const pills = doc.querySelectorAll('.h-pill');
  [1, 2, 3, 4].forEach(function(n, i) {
    const pill = pills[i];
    if (!pill) return;
    const valEl = pill.querySelector('.h-pill-val');
    const subEl = pill.querySelector('.h-pill-sub');
    if (valEl && data['pill' + n + '-val'] != null) valEl.textContent = data['pill' + n + '-val'];
    if (subEl && data['pill' + n + '-sub'] != null) subEl.textContent = data['pill' + n + '-sub'];
  });
  fitPills(doc);

  // Contacts .c-row ×3: email, website, phone
  const rows = doc.querySelectorAll('.c-row');
  if (rows[0] && data['email'] != null) {
    const a = rows[0].querySelector('a');
    if (a) { a.href = 'mailto:' + data['email']; a.textContent = data['email']; }
  }
  if (rows[1] && data['website'] != null) {
    const a = rows[1].querySelector('a');
    if (a) { a.href = 'https://' + data['website']; a.textContent = data['website']; }
  }
  if (rows[2] && data['phone'] != null) {
    const a = rows[2].querySelector('a') || rows[2].querySelector('span');
    if (a && a.tagName === 'A') { a.href = 'tel:' + data['phone']; a.textContent = data['phone']; }
  }
}

// ── Pages 2–13: data-pN attribute inject ──

function applyPageN(doc, pageNum, data) {
  const attr = 'data-p' + pageNum;
  doc.querySelectorAll('[' + attr + ']').forEach(function(el) {
    const key = el.getAttribute(attr);
    if (data[key] != null) {
      el.textContent = data[key];
      var bulletItem = el.closest ? el.closest('.bullet-item') : null;
      if (bulletItem) bulletItem.style.display = data[key].trim() === '' ? 'none' : '';
      // Hide .transfer-block when its route field is empty
      if (el.classList && el.classList.contains('transfer-route')) {
        var tb = el.closest ? el.closest('.transfer-block') : null;
        if (tb) tb.style.display = data[key].trim() === '' ? 'none' : '';
      }
    }
  });
}

// ── Photos: set background-image by target selector ──

function applyPhotos(doc, fields, data) {
  (fields || []).forEach(function(f) {
    if (f.type !== 'photo') return;
    var el = doc.querySelector(f.target);
    if (!el) return;
    var url = data[f.key];
    if (url) {
      el.style.backgroundImage = 'url("' + url + '")'; // в кавычках — иначе пробелы в пути (название базы/города) ломают CSS url()
      el.style.backgroundSize  = 'cover';
    }
    var yOffset = data[f.key + '-y'] != null ? data[f.key + '-y'] : getFieldDef(fields, f.key + '-y', null);
    if (url) {
      el.style.backgroundPosition = 'center ' + (yOffset != null && yOffset !== '' ? yOffset : 50) + '%';
    }
  });
}

// ── Footer page number: пересчитать под короткую версию (1/4, 2/4, 3/4, 4/4) ──

function applyPageNumber(doc, pageNum, meta) {
  const numEl = doc.querySelector('.ftr-num') || doc.querySelector('.pg-num'); // .pg-num — номер на странице 1 (Cover)
  if (!numEl) return;
  const version = meta && meta.version;
  const ids = (version && version !== 'full' && typeof versionPageIds === 'function') ? versionPageIds(version) : null;
  const idx = ids ? ids.indexOf(pageNum) : -1;
  if (ids && idx !== -1) {
    numEl.textContent = (idx + 1) + ' / ' + ids.length; // короткая версия: 1/N .. N/N
  } else if (pageNum > 1) {
    numEl.textContent = pageNum + ' / 13'; // полная версия: восстановить исходную нумерацию
  }
}

// ── Main entry ──

function applyToIframe(iframe, pageNum, data, meta, fields) {
  try {
    const doc = iframe.contentDocument;
    if (!doc || !doc.body) return;
    if (pageNum === 1) {
      applyPage1(doc, data, meta, fields);
    } else {
      applyPageN(doc, pageNum, withDynamicDefaults(fields, data, meta));
    }
    applyPhotos(doc, fields, data);
    applyPageNumber(doc, pageNum, meta);
    if (pageNum === 2) {
      const notes = doc.querySelector('.price-notes');
      if (notes) notes.classList.toggle('hidden', !!data['notes-hidden']);
    }
    if (pageNum === 3) {
      const additional = doc.querySelector('#p03-additional');
      const snackCard  = doc.querySelector('#p03-snack');
      const gameCard   = doc.querySelector('#p03-game');
      // Карточка скрывается, если её цена очищена (как пустые пункты списков и Transfer)
      const snackEmpty = data['snack-price'] != null && String(data['snack-price']).trim() === '';
      const gameEmpty  = data['game-price']  != null && String(data['game-price']).trim()  === '';
      if (snackCard) snackCard.classList.toggle('hidden', snackEmpty);
      if (gameCard)  gameCard.classList.toggle('hidden', gameEmpty);
      // Весь блок скрыт: переключателем или когда пусты обе карточки
      const bothHidden = snackEmpty && gameEmpty;
      if (additional) additional.classList.toggle('hidden', !!data['additional-hidden'] || bothHidden);
    }
    if (pageNum === 4) {
      const photoMain = doc.querySelector('#p04-photo-main');
      const hVal4 = data['photo-main-h'] != null ? data['photo-main-h'] : getFieldDef(fields, 'photo-main-h', meta);
      if (photoMain && hVal4 != null) photoMain.style.height = hVal4 + 'px';
      const photoRow4 = doc.querySelector('#p04-photo-row');
      if (photoRow4) photoRow4.classList.toggle('hidden', !!data['photos-row-hidden']);
    }
    if (pageNum === 6) {
      const photoMain = doc.querySelector('#p06-photo-main');
      const hVal6 = data['photo-main-h'] != null ? data['photo-main-h'] : getFieldDef(fields, 'photo-main-h', meta);
      if (photoMain && hVal6 != null) photoMain.style.height = hVal6 + 'px';
      const photoRow6 = doc.querySelector('#p06-photo-row');
      if (photoRow6) photoRow6.classList.toggle('hidden', !!data['photos-row-hidden']);
    }
    if (pageNum === 12) {
      const photoMain = doc.querySelector('#p12-photo-main');
      const hVal12 = data['photo-main-h'] != null ? data['photo-main-h'] : getFieldDef(fields, 'photo-main-h', meta);
      if (photoMain && hVal12 != null) photoMain.style.height = hVal12 + 'px';
    }
  } catch (e) {
    // cross-origin or not yet loaded — silently skip
  }
}

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ── Плашки стр. 1: если текст длиннее — шрифт и отступы чуть уменьшаются (не ниже 80%) ──

const PILL_MIN_SCALE = 0.8;
const PILL_GAP       = 8;   // gap между плашками в main.css
const PILL_EXTRA     = 42;  // горизонтальные padding (20 + 20) + border (1 + 1)

function fitPills(doc) {
  const row = doc.querySelector('.h-pills');
  if (!row) return;

  const run = function() {
    if (!row.clientWidth) return;
    row.style.setProperty('--pill-fit', '1');
    const pills = row.querySelectorAll('.h-pill');
    let need = 0;
    pills.forEach(function(pill) {
      const val = pill.querySelector('.h-pill-val');
      const sub = pill.querySelector('.h-pill-sub');
      need += Math.max(val ? val.scrollWidth : 0, sub ? sub.scrollWidth : 0) + PILL_EXTRA;
    });
    if (!need) return;
    const free  = row.clientWidth - PILL_GAP * (pills.length - 1);
    const scale = Math.max(PILL_MIN_SCALE, Math.min(1, free / need));
    row.style.setProperty('--pill-fit', String(scale));
  };

  run();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(run);
}
