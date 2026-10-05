// create.js — создание нового оффера

const COUNTRY_FLAGS = {
  cyprus: 'cy', denmark: 'dk', estonia: 'ee', finland: 'fi', germany: 'de',
  hungary: 'hu', ireland: 'ie', italy: 'it', poland: 'pl', portugal: 'pt',
  slovakia: 'sk', slovenia: 'si', spain: 'es', ukraine: 'ua', albania: 'al',
  austria: 'at', belgium: 'be', croatia: 'hr', france: 'fr',
  greece: 'gr', malta: 'mt', montenegro: 'me', netherlands: 'nl',
  romania: 'ro', sanmarino: 'sm', serbia: 'rs', switzerland: 'ch',
  czechrepublic: 'cz', bulgaria: 'bg', majorca: 'majorca', tenerife: 'tenerife',
  egypt: 'eg', ethiopia: 'et', mauritius: 'mu', southafrica: 'za', morocco: 'ma', tunisia: 'tn',
  // Asia
  turkey: 'tr', singapore: 'sg', thailand: 'th',
  // Middle East
  qatar: 'qa', uae: 'ae', armenia: 'am', azerbaijan: 'az',
  // Americas
  usa: 'us',
};

// ── Автогенерация названия ──

function autoNameValue() {
  const brand   = document.getElementById('m-brand').value;
  const sport   = document.getElementById('m-sport').value;
  const country = document.getElementById('m-country').value;
  const lang    = document.getElementById('m-lang').value;
  const sLabel  = { football: 'Football-Soccer', swimming: 'Swimming', athletics: 'Athletics', basketball: 'Basketball' }[sport] || cap(sport);
  const cLabel  = cap(country);
  return (brand + '-offer-' + sLabel + '-' + cLabel + '-' + new Date().getFullYear() + '-' + lang).toLowerCase();
}

function autoName() {
  const field = document.getElementById('m-name');
  if (!field._edited) field.value = autoNameValue();
}

document.getElementById('m-name').addEventListener('input', function () {
  this._edited = this.value.trim() !== '';
});

['m-sport', 'm-country', 'm-lang', 'm-brand'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('change', () => { autoName(); handleAdd(id); updateFlagPreview(); });
});

// ── Флаг ──

function updateFlagPreview() {
  const country = document.getElementById('m-country').value;
  const code    = COUNTRY_FLAGS[country];
  const img     = document.getElementById('flag-preview');
  if (!img) return;
  if (code) {
    img.src = '../img/svg-icons/flags/flag-' + code + '.svg';
    img.style.display = '';
  } else {
    img.style.display = 'none';
  }
}

// ── Поле + Добавить ──

function handleAdd(selectId) {
  const sel   = document.getElementById(selectId);
  const type  = selectId.replace('m-', '');
  const input = document.getElementById('m-' + type + '-new');
  if (!input) return;

  if (sel.value === '__add__') {
    input.classList.add('visible');
    input.focus();
    input.onchange = () => {
      const val = input.value.trim();
      if (!val) return;
      const opt = document.createElement('option');
      opt.value       = val.toLowerCase().replace(/\s+/g, '-');
      opt.textContent = val;
      sel.insertBefore(opt, sel.querySelector('option[value="__add__"]'));
      sel.value = opt.value;
      input.classList.remove('visible');
      input.value = '';
      autoName();
    };
  } else {
    input.classList.remove('visible');
  }
}

// ── Создание оффера ──

async function createOffer() {
  const btn     = document.getElementById('btn-create');
  const errEl   = document.getElementById('error-msg');
  const sport   = document.getElementById('m-sport').value;
  const country = document.getElementById('m-country').value;
  const manager = document.getElementById('m-manager').value;
  const lang    = document.getElementById('m-lang').value;
  const brand   = document.getElementById('m-brand').value;
  const version = document.getElementById('m-version').value;
  let   name    = document.getElementById('m-name').value.trim() || autoNameValue();

  const now = new Date().toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  btn.disabled    = true;
  btn.textContent = 'Сохранение...';
  errEl.textContent = '';

  try {
    // Защита: если оффер с таким ID уже есть — не перезаписываем, а добавляем номер
    const existing = new Set((await apiList()).map(o => o.id));
    var id = name;
    for (var n = 2; existing.has(id); n++) id = name + '-' + n;
    name = id;
    const result = await apiSave({
      id: name, name, sport, country, manager, lang, brand, version,
      created: now, modified: now, createOnly: true,
    });
    if (!result.ok) throw new Error('Save failed');
  } catch (e) {
    errEl.textContent = 'Ошибка: ' + e.message;
    btn.disabled    = false;
    btn.textContent = 'Создать →';
    return;
  }

  window.location.href = 'editor.html'
    + '?offer='   + enc(name)
    + '&manager=' + enc(manager)
    + '&country=' + enc(country)
    + '&lang='    + enc(lang)
    + '&created=' + enc(now);
}

document.getElementById('btn-create').addEventListener('click', createOffer);

// ── Утилиты ──

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function enc(s) { return encodeURIComponent(s); }

// ── Предзаполнение из query-параметров (например, из демо-превью) ──

function prefillFromQuery() {
  const p = new URLSearchParams(location.search);
  const map = { brand: 'm-brand', sport: 'm-sport', country: 'm-country', manager: 'm-manager', lang: 'm-lang' };
  Object.keys(map).forEach(param => {
    const val = p.get(param);
    if (!val) return;
    const sel = document.getElementById(map[param]);
    if (sel && [...sel.options].some(o => o.value === val)) sel.value = val;
  });
  updateFlagPreview();
  autoName();
}

// ── Запуск ──

autoName();
prefillFromQuery();
