/* === EDITOR: вся логика редактора (editor.html) === */

var sport = 'football';
var currentBrand = 'aps';

/* Масштаб превью под размер экрана */
function scalePreview() {
  var wrap  = document.getElementById('preview-wrap');
  var scale = document.getElementById('preview-scale');
  if (!wrap || !scale) return;
  var s = Math.min((wrap.clientWidth - 40) / 595, (wrap.clientHeight - 40) / 842);
  scale.style.transform = 'scale(' + s + ')';
}
window.addEventListener('resize', scalePreview);
scalePreview();

/* Названия страниц (тултип на кнопках) */
var pageNames = [
  'Cover', 'Terms & Prices', 'Included', 'Facilities',
  'Fields', 'Hotel', 'Gallery', 'Wellness',
  'About', 'Contact', 'Sport p.1', 'Sport p.2', 'Closing'
];
var currentPage = 1;

/* Построить переключатель страниц */
function buildPageSwitcher() {
  var sw = document.getElementById('page-switcher');
  sw.innerHTML = '';
  pageNames.forEach(function(name, i) {
    var btn = document.createElement('button');
    btn.className = 'page-btn' + (i === 0 ? ' active' : '');
    btn.textContent = i + 1;
    btn.title = name;
    btn.addEventListener('click', function() {
      currentPage = i + 1;
      document.querySelectorAll('.page-btn').forEach(function(b, j) {
        b.classList.toggle('active', j === i);
      });
      switchPage(i + 1);
    });
    sw.appendChild(btn);
  });
}

/* Переключить контент страницы (панель остаётся, меняется только нижняя часть) */
function switchPage(n) {
  var previewWrap = document.getElementById('preview-wrap');

  /* BSC: поля недоступны, превью из bestsportcamps/ */
  if (currentBrand === 'bsc') {
    for (var bi = 1; bi <= 13; bi++) {
      var bId = (bi === 12) ? 'fields-p12' : (bi <= 8) ? ('fields-p' + bi) : 'fields-stub';
      var bEl = document.getElementById(bId);
      if (bEl) bEl.style.display = 'none';
    }
    var stub = document.getElementById('fields-stub');
    stub.style.display = 'block';
    stub.innerHTML =
      '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:24px 0;text-align:center;">' +
      '<div style="font-size:22px;">🏕️</div>' +
      '<div style="font-size:12px;font-weight:600;color:#4a5260;text-transform:uppercase;letter-spacing:.07em;">Best Sport Camps</div>' +
      '<div style="font-size:12px;color:#444;">Editing — в разработке</div></div>';
    var bscSrc = getBscPageSrc(n);
    if (bscSrc === null) {
      showBscStub(pageNames[n - 1]);
    } else {
      loadPreview_pN(bscSrc, null);
    }
    return;
  }

  /* Показываем нужный блок полей */
  var pageFields = [
    null,
    'fields-p1', 'fields-p2', 'fields-p3', 'fields-p4',
    'fields-p5', 'fields-p6', 'fields-p7', 'fields-p8',
    'fields-stub'
  ];
  for (var i = 1; i <= 13; i++) {
    var blockId = (i === 12) ? 'fields-p12' : (i <= 8) ? ('fields-p' + i) : 'fields-stub';
    var el = document.getElementById(blockId);
    if (el) el.style.display = 'none';
  }
  document.getElementById('fields-stub').style.display = 'none';

  var blockToShow = (n === 12) ? 'fields-p12' : (n >= 1 && n <= 8) ? 'fields-p' + n : null;
  if (blockToShow) {
    var block = document.getElementById(blockToShow);
    if (block) {
      block.style.display = 'flex';
      /* Ждём следующий фрейм — браузер успевает посчитать layout */
      setTimeout(function() {
        block.querySelectorAll('textarea').forEach(function(ta) {
          ta.style.height = 'auto';
          ta.style.height = ta.scrollHeight + 'px';
        });
      }, 0);
    }
  } else {
    document.getElementById('fields-stub').style.display = 'block';
    document.getElementById('fields-stub').innerHTML =
      '<div style="color:#555;font-size:12px;font-family:sans-serif;padding:20px 0;text-align:center;">This page is not editable</div>';
  }

  if (n === 1) {
    previewWrap.innerHTML = '<div id="preview-scale"><iframe id="preview" scrolling="no"></iframe></div>';
    scalePreview();
    document.getElementById('preview').addEventListener('load', applyChanges);
    loadPreview();
  } else if (n === 2) {
    loadPreview_p2();
  } else if (n === 3) {
    loadPreview_pN('03.html', applyChanges_p3);
  } else if (n === 4) {
    loadPreview_pN('04.html', function() { applyChanges_p4(); applyPhotos_p4(); });
  } else if (n === 5) {
    loadPreview_pN('05.html', applyPhotos_p5);
  } else if (n === 6) {
    loadPreview_pN('06.html', function() { applyChanges_p6(); applyPhotos_p6(); });
  } else if (n === 7) {
    loadPreview_pN('07.html', applyPhotos_p7);
  } else if (n === 8) {
    loadPreview_pN('08.html', applyPhotos_p8);
  } else if (n === 9) {
    loadPreview_pN('09' + offerManager + '.html', null);
  } else if (n === 10) {
    loadPreview_pN('10-' + sport + '.html', null);
  } else if (n === 11) {
    loadPreview_pN('11-' + sport + '.html', null);
  } else if (n === 12) {
    loadPreview_pN('12.html', function() { applyChanges_p12(); applyPhotos_p12(); });
  } else if (n === 13) {
    loadPreview_pN('13' + offerManager + '.html', null);
  } else {
    previewWrap.innerHTML =
      '<div style="color:#444;font-size:14px;font-family:sans-serif;text-align:center;">' +
      '<div style="font-size:13px;margin-bottom:8px;color:#333;">' + pageNames[n-1] + '</div>' +
      '<div style="color:#555;">In development</div>' +
      '</div>';
  }
}

/* Загрузить iframe произвольной страницы */
function loadPreview_pN(src, onloadFn) {
  var previewWrap = document.getElementById('preview-wrap');
  previewWrap.innerHTML = '<div id="preview-scale"><iframe id="preview" scrolling="no"></iframe></div>';
  scalePreview();
  var iframe = document.getElementById('preview');
  iframe.onload = onloadFn || null;
  iframe.src = src;
}

/* BSC: определить src страницы (null = заглушка) */
function getBscPageSrc(n) {
  var sportReady = (sport === 'football');
  var mgrReady   = (offerManager === 'oleg');
  var roomSrc = {
    double:   'bestsportcamps/02.html',
    triple:   'bestsportcamps/02triple-room.html',
    '4prices':'bestsportcamps/02-4prices.html',
    '5prices':'bestsportcamps/02-5prices.html'
  }[roomType] || 'bestsportcamps/02.html';
  var map = {
    1:  sportReady ? 'bestsportcamps/01-' + sport + '.html' : null,
    2:  roomSrc,
    3:  'bestsportcamps/03.html',
    4:  'bestsportcamps/04.html',
    5:  'bestsportcamps/05.html',
    6:  'bestsportcamps/06.html',
    7:  'bestsportcamps/07.html',
    8:  'bestsportcamps/08.html',
    9:  'bestsportcamps/09' + offerManager + '.html',
    10: sportReady ? 'bestsportcamps/10-' + sport + '.html' : null,
    11: sportReady ? 'bestsportcamps/11-' + sport + '.html' : null,
    12: 'bestsportcamps/12.html',
    13: mgrReady ? 'bestsportcamps/13oleg.html' : null,
  };
  return (map[n] !== undefined) ? map[n] : null;
}

/* BSC: показать заглушку в превью */
function showBscStub(label) {
  var pw = document.getElementById('preview-wrap');
  pw.innerHTML =
    '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;' +
    'flex-direction:column;gap:12px;font-family:-apple-system,sans-serif;background:#111416;">' +
    '<div style="font-size:28px;">🏕️</div>' +
    '<div style="font-size:14px;font-weight:600;color:#666;">Best Sport Camps</div>' +
    '<div style="font-size:12px;color:#444;">' + label + ' — в разработке</div></div>';
}

/* BSC: установить бренд и перегрузить текущую страницу */
function setBrand(brand) {
  currentBrand = brand;
  switchPage(currentPage);
}

/* Дефолтный лейбл оффера по виду спорта */
var sportDefaults = {
  football:  { label: 'Football Camps in Zrece, Slovenia' },
  swimming:  { label: 'Swimming Camps in Zrece, Slovenia' },
  athletics: { label: 'Athletics Camps in Zrece, Slovenia' }
};

/* Сменить вид спорта */
function setSport(s) {
  sport = s;
  var sel = document.getElementById('f-sport');
  if (sel) sel.value = s;

  /* Обновляем label только если он не редактировался вручную */
  var labelEl = document.getElementById('f-label');
  if (labelEl && sportDefaults[s]) {
    var cur = labelEl.value.trim();
    var isDefault = Object.values(sportDefaults).some(function(d) { return d.label === cur; });
    if (isDefault || cur === '') labelEl.value = sportDefaults[s].label;
  }
  if (currentPage === 10) loadPreview_pN('10-' + sport + '.html', null);
  else if (currentPage === 11) loadPreview_pN('11-' + sport + '.html', null);
  else loadPreview();
}

/* Загрузить iframe нужного спорта */
function loadPreview() {
  var iframe = document.getElementById('preview');
  iframe.onload = applyChanges;
  iframe.src = '01-' + sport + '.html';
}

/* Применить значения полей к странице 1 в iframe */
function applyChanges() {
  var doc = document.getElementById('preview').contentDocument;
  if (!doc) return;

  /* Убираем отступы внутри iframe */
  var s = doc.createElement('style');
  s.textContent = 'body{padding:0!important;margin:0!important;background:#060A0E!important;display:block!important;min-height:unset!important;}';
  doc.head.appendChild(s);

  var flagFile = v('f-flag-custom').trim() || v('f-flag');

  /* Лейбл с флагом */
  var label = doc.querySelector('.offer-label');
  if (label) label.innerHTML = v('f-label') +
    ' <img src="img/svg-icons/flags/' + flagFile + '" style="width:18px;height:12px;border-radius:2px;flex-shrink:0;">';

  /* Заголовок */
  var hMain = doc.querySelector('.h-main');
  if (hMain) hMain.innerHTML =
    v('f-h1') + ' <span style="color:#5BBCE4">' + v('f-blue') + '</span> ' + v('f-h1b') + '<br>' +
    '<span style="color:#F39540">' + v('f-orange') + '</span> ' + v('f-h2');

  /* Подзаголовки */
  var creds = doc.querySelectorAll('.h-cred');
  if (creds[0]) creds[0].textContent = v('f-cred1');
  if (creds[1]) creds[1].textContent = v('f-cred2');

  /* Плашки */
  var pills = doc.querySelectorAll('.h-pill');
  var pillData = [
    { val: v('f-dur'),   sub: 'Duration' },
    { val: v('f-group'), sub: 'Group size' },
    { val: v('f-dates'), sub: 'Camp dates' },
    { val: v('f-hotel'), sub: 'Accommodation' },
  ];
  pillData.forEach(function(p, i) {
    if (pills[i]) {
      pills[i].querySelector('.h-pill-val').textContent = p.val;
      pills[i].querySelector('.h-pill-sub').textContent = p.sub;
    }
  });

  /* Фото обложки */
  if (coverPhotoUrl) applyCoverPhoto(coverPhotoUrl);

  /* Контакты */
  var rows = doc.querySelectorAll('.c-row');
  if (rows[0]) { var a = rows[0].querySelector('a'); if(a){ a.textContent = v('f-email'); a.href = 'mailto:' + v('f-email'); } }
  if (rows[1]) { var a = rows[1].querySelector('a'); if(a){ a.textContent = v('f-web'); a.href = 'https://' + v('f-web'); } }
  if (rows[2]) {
    var cyp = rows[2].querySelector('.cyp'); if(cyp) cyp.textContent = v('f-country');
    var a = rows[2].querySelector('a'); if(a){ a.textContent = v('f-phone'); a.href = 'tel:' + v('f-phone').replace(/\s/g,''); }
  }
}

/* Получить значение поля по ID */
function v(id) { return document.getElementById(id).value; }

/* Список полей страницы 1 для сохранения */
var FIELDS = [
  'f-offer-name','f-country-setting','f-lang-setting',
  'f-label','f-h1','f-blue','f-h1b','f-orange','f-h2',
  'f-cred1','f-cred2','f-dur','f-group','f-dates','f-hotel',
  'f-email','f-web','f-country','f-phone','f-flag','f-flag-custom'
];

/* ===================== СТРАНИЦА 2 ===================== */

var roomType = 'double'; /* текущий шаблон страницы 2 */

/* Список полей страницы 2 для сохранения */
var FIELDS_P2 = [
  'p2-nights','p2-dates','p2-athletes','p2-coaches',
  'p2-price-single','p2-price-double','p2-price-triple','p2-price-quad','p2-price-5bed',
  'p2-note1','p2-note2',
  'p2-acc1','p2-acc2','p2-acc3',
  'p2-meal1','p2-meal2','p2-meal3'
];

/* Переключить шаблон типа номеров */
function setRoomType(type) {
  roomType = type;
  document.querySelectorAll('#room-type-switcher .page-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.room === type);
  });
  loadPreview_p2();
  saveToStorage();
}

/* Загрузить iframe страницы 2 */
function loadPreview_p2() {
  var previewWrap = document.getElementById('preview-wrap');

  var src = { double: '02.html', triple: '02triple-room.html', '4prices': '02-4prices.html', '5prices': '02-5prices.html' }[roomType] || '02.html';
  previewWrap.innerHTML = '<div id="preview-scale"><iframe id="preview" scrolling="no"></iframe></div>';
  scalePreview();
  var iframe = document.getElementById('preview');
  iframe.onload = applyChanges_p2;
  iframe.src = src;
}

/* Применить данные полей к iframe страницы 2 */
function applyChanges_p2() {
  var iframe = document.getElementById('preview');
  if (!iframe) return;
  var doc = iframe.contentDocument;
  if (!doc) return;

  /* Убираем отступы iframe */
  var s = doc.createElement('style');
  s.textContent = 'body{padding:0!important;margin:0!important;background:#fff!important;display:block!important;min-height:unset!important;}';
  doc.head.appendChild(s);

  /* Подставляем значения по data-p2 атрибутам */
  function set(key, val) {
    var el = doc.querySelector('[data-p2="' + key + '"]');
    if (el) el.textContent = val;
  }
  function vp2(id) {
    var el = document.getElementById(id);
    return el ? el.value : '';
  }

  set('nights',       vp2('p2-nights'));
  set('dates',        vp2('p2-dates'));
  set('athletes',     vp2('p2-athletes'));
  set('coaches',      vp2('p2-coaches'));
  set('price-single', vp2('p2-price-single'));
  set('price-double', vp2('p2-price-double'));
  if (roomType === 'triple' || roomType === '4prices' || roomType === '5prices') set('price-triple', vp2('p2-price-triple'));
  if (roomType === '4prices' || roomType === '5prices') set('price-quad', vp2('p2-price-quad'));
  if (roomType === '5prices') set('price-5bed', vp2('p2-price-5bed'));
  set('note1',  vp2('p2-note1'));
  set('note2',  vp2('p2-note2'));
  set('acc1',   vp2('p2-acc1'));
  set('acc2',   vp2('p2-acc2'));
  set('acc3',   vp2('p2-acc3'));
  set('meal1',  vp2('p2-meal1'));
  set('meal2',  vp2('p2-meal2'));
  set('meal3',  vp2('p2-meal3'));
}

/* ===================== СТРАНИЦА 2 — end ===================== */

/* ===================== СТРАНИЦЫ 3–6 ===================== */

var FIELDS_P3 = [
  'p3-training-main','p3-training-note',
  'p3-srv1','p3-srv2','p3-srv3','p3-srv4','p3-srv5','p3-srv6',
  'p3-snack-price','p3-game-price','p3-game-note',
  'p3-transfer-route','p3-transfer-note'
];

var FIELDS_P4 = ['p4-para1','p4-para2','p4-cap1','p4-cap2'];
var FIELDS_P5 = ['p5-cap1','p5-cap2'];

var FIELDS_P6 = ['p6-stars','p6-para1','p6-para2','p6-para3','p6-para4','p6-cap1','p6-cap2'];
var FIELDS_P7 = ['p7-cap1','p7-cap2','p7-cap3','p7-cap4','p7-cap5','p7-cap6','p7-cap7','p7-cap8','p7-cap9'];
var FIELDS_P8 = ['p8-cap1','p8-cap2'];

/* Применить данные к iframe страницы 3 */
function applyChanges_p3() {
  var iframe = document.getElementById('preview');
  if (!iframe) return;
  var doc = iframe.contentDocument;
  if (!doc) return;
  var s = doc.createElement('style');
  s.textContent = 'body{padding:0!important;margin:0!important;background:#fff!important;display:block!important;min-height:unset!important;}';
  doc.head.appendChild(s);
  function set(key, val) {
    var el = doc.querySelector('[data-p3="' + key + '"]');
    if (el) el.textContent = val;
  }
  function vp(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  set('training-main',   vp('p3-training-main'));
  set('training-note',   vp('p3-training-note'));
  set('srv1',  vp('p3-srv1'));
  set('srv2',  vp('p3-srv2'));
  set('srv3',  vp('p3-srv3'));
  set('srv4',  vp('p3-srv4'));
  set('srv5',  vp('p3-srv5'));
  set('srv6',  vp('p3-srv6'));
  set('snack-price',     vp('p3-snack-price'));
  set('game-price',      vp('p3-game-price'));
  set('game-note',       vp('p3-game-note'));
  set('transfer-route',  vp('p3-transfer-route'));
  set('transfer-note',   vp('p3-transfer-note'));
}

/* Применить данные к iframe страницы 4 */
function applyChanges_p4() {
  var iframe = document.getElementById('preview');
  if (!iframe) return;
  var doc = iframe.contentDocument;
  if (!doc) return;
  var s = doc.createElement('style');
  s.textContent = 'body{padding:0!important;margin:0!important;background:#fff!important;display:block!important;min-height:unset!important;}';
  doc.head.appendChild(s);
  function set(key, val) {
    var el = doc.querySelector('[data-p4="' + key + '"]');
    if (el) el.textContent = val;
  }
  function vp(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  set('para1', vp('p4-para1'));
  set('para2', vp('p4-para2'));
  set('cap1', vp('p4-cap1'));
  set('cap2', vp('p4-cap2'));
}

/* Применить данные к iframe страницы 6 */
function applyChanges_p6() {
  var iframe = document.getElementById('preview');
  if (!iframe) return;
  var doc = iframe.contentDocument;
  if (!doc) return;
  var s = doc.createElement('style');
  s.textContent = 'body{padding:0!important;margin:0!important;background:#fff!important;display:block!important;min-height:unset!important;}';
  doc.head.appendChild(s);
  function set(key, val) {
    var el = doc.querySelector('[data-p6="' + key + '"]');
    if (el) el.textContent = val;
  }
  function vp(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  set('stars', vp('p6-stars'));
  set('para1', vp('p6-para1'));
  set('para2', vp('p6-para2'));
  set('para3', vp('p6-para3'));
  set('para4', vp('p6-para4'));
  set('cap1', vp('p6-cap1'));
  set('cap2', vp('p6-cap2'));
}

/* ===================== СТРАНИЦЫ 3–6 — end ===================== */

/* ===================== СТРАНИЦА 5 — фото ===================== */

/* ===================== СТРАНИЦА 4 — фото ===================== */

var p4PhotoMainUrl = null;
var p4PhotoPitchUrl = null;
var p4PhotoGymUrl = null;

/* Применить фото страницы 4 к iframe */
function applyPhotos_p4() {
  var iframe = document.getElementById('preview');
  if (!iframe) return;
  var doc = iframe.contentDocument;
  if (!doc) return;
  if (p4PhotoMainUrl) {
    var el = doc.getElementById('p04-photo-main');
    if (el) el.style.backgroundImage = 'url(' + p4PhotoMainUrl + ')';
  }
  if (p4PhotoPitchUrl) {
    var el2 = doc.getElementById('p04-photo-pitch');
    if (el2) el2.style.backgroundImage = 'url(' + p4PhotoPitchUrl + ')';
  }
  if (p4PhotoGymUrl) {
    var el3 = doc.getElementById('p04-photo-gym');
    if (el3) el3.style.backgroundImage = 'url(' + p4PhotoGymUrl + ')';
  }
}

/* Обработчик загрузки фото для страницы 4 */
function initP4PhotoUpload(inputId, thumbId, statusId, urlKey) {
  var input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('change', async function() {
    var file = this.files[0];
    if (!file) return;
    var status = document.getElementById(statusId);
    var thumb = document.getElementById(thumbId);
    var localUrl = URL.createObjectURL(file);
    if (urlKey === 'main')  p4PhotoMainUrl  = localUrl;
    if (urlKey === 'pitch') p4PhotoPitchUrl = localUrl;
    if (urlKey === 'gym')   p4PhotoGymUrl   = localUrl;
    if (thumb) { thumb.src = localUrl; thumb.style.display = 'block'; }
    if (status) { status.textContent = 'Uploading...'; status.style.color = '#aaa'; }
    applyPhotos_p4();
    try {
      var filename = offerId + '-p4-' + urlKey + '.' + file.name.split('.').pop();
      var data = await apiUpload(filename, file);
      if (urlKey === 'main')  p4PhotoMainUrl  = data.url;
      if (urlKey === 'pitch') p4PhotoPitchUrl = data.url;
      if (urlKey === 'gym')   p4PhotoGymUrl   = data.url;
      if (status) { status.textContent = 'Saved'; status.style.color = '#4caf7d'; }
      saveToStorage();
    } catch(e) {
      if (status) { status.textContent = 'Upload error'; status.style.color = '#f44'; }
    }
  });
}

var p5Photo1Url = null;
var p5Photo2Url = null;

/* Применить фото страницы 5 к iframe */
function applyPhotos_p5() {
  var iframe = document.getElementById('preview');
  if (!iframe) return;
  var doc = iframe.contentDocument;
  if (!doc) return;
  if (p5Photo1Url) {
    var ph1 = doc.getElementById('p05-photo1');
    if (ph1) ph1.style.backgroundImage = 'url(' + p5Photo1Url + ')';
  }
  if (p5Photo2Url) {
    var ph2 = doc.getElementById('p05-photo2');
    if (ph2) ph2.style.backgroundImage = 'url(' + p5Photo2Url + ')';
  }
  for (var c = 1; c <= 2; c++) {
    var capEl = doc.querySelector('[data-p5="cap' + c + '"]');
    var capIn = document.getElementById('p5-cap' + c);
    if (capEl && capIn) capEl.textContent = capIn.value;
  }
}

/* Универсальный обработчик загрузки фото для страницы 5 */
function initP5PhotoUpload(inputId, thumbId, statusId, photoNum) {
  var input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('change', async function() {
    var file = this.files[0];
    if (!file) return;
    var status = document.getElementById(statusId);
    var thumb  = document.getElementById(thumbId);
    status.style.color = '#aaa'; status.textContent = 'Загружаю...';
    var localUrl = URL.createObjectURL(file);
    thumb.src = localUrl; thumb.style.display = 'block';
    /* Применяем локально сразу */
    if (photoNum === 1) p5Photo1Url = localUrl;
    else                p5Photo2Url = localUrl;
    applyPhotos_p5();
    if (!offerId) {
      status.textContent = 'Откройте оффер из offers-map чтобы сохранить фото';
      status.style.color = '#F39540';
      return;
    }
    try {
      var filename = offerId + '-p5-photo' + photoNum + '.' + file.name.split('.').pop();
      var data = await apiUpload(filename, file);
      if (data.ok) {
        if (photoNum === 1) p5Photo1Url = data.url;
        else                p5Photo2Url = data.url;
        status.style.color = '#4caf7d'; status.textContent = 'Сохранено в R2';
        saveToStorage();
      }
    } catch(e) {
      status.style.color = '#e57373'; status.textContent = 'Ошибка: ' + e.message;
    }
  });
}

/* ===================== СТРАНИЦА 5 — end ===================== */

/* ===================== СТРАНИЦА 6 — фото ===================== */

var p6PhotoMainUrl = null;
var p6PhotoRoomUrl = null;
var p6PhotoPoolUrl = null;

/* Применить фото страницы 6 к iframe */
function applyPhotos_p6() {
  var iframe = document.getElementById('preview');
  if (!iframe) return;
  var doc = iframe.contentDocument;
  if (!doc) return;
  if (p6PhotoMainUrl) {
    var el = doc.getElementById('p06-photo-main');
    if (el) el.style.backgroundImage = 'url(' + p6PhotoMainUrl + ')';
  }
  if (p6PhotoRoomUrl) {
    var el = doc.getElementById('p06-photo-room');
    if (el) el.style.backgroundImage = 'url(' + p6PhotoRoomUrl + ')';
  }
  if (p6PhotoPoolUrl) {
    var el = doc.getElementById('p06-photo-pool');
    if (el) el.style.backgroundImage = 'url(' + p6PhotoPoolUrl + ')';
  }
}

/* Универсальный обработчик загрузки фото для страницы 6 */
function initP6PhotoUpload(inputId, thumbId, statusId, urlKey) {
  var input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('change', async function() {
    var file = this.files[0];
    if (!file) return;
    var status = document.getElementById(statusId);
    var thumb  = document.getElementById(thumbId);
    status.style.color = '#aaa'; status.textContent = 'Загружаю...';
    var localUrl = URL.createObjectURL(file);
    thumb.src = localUrl; thumb.style.display = 'block';
    if (urlKey === 'main') p6PhotoMainUrl = localUrl;
    else if (urlKey === 'room') p6PhotoRoomUrl = localUrl;
    else p6PhotoPoolUrl = localUrl;
    applyPhotos_p6();
    if (!offerId) {
      status.textContent = 'Откройте оффер из offers-map чтобы сохранить фото';
      status.style.color = '#F39540';
      return;
    }
    try {
      var filename = offerId + '-p6-' + urlKey + '.' + file.name.split('.').pop();
      var data = await apiUpload(filename, file);
      if (data.ok) {
        if (urlKey === 'main') p6PhotoMainUrl = data.url;
        else if (urlKey === 'room') p6PhotoRoomUrl = data.url;
        else p6PhotoPoolUrl = data.url;
        status.style.color = '#4caf7d'; status.textContent = 'Сохранено в R2';
        saveToStorage();
      }
    } catch(e) {
      status.style.color = '#e57373'; status.textContent = 'Ошибка: ' + e.message;
    }
  });
}

/* ===================== СТРАНИЦА 6 — end ===================== */

/* ===================== СТРАНИЦА 7 — Hotel Gallery ===================== */

var p7Photos = {};

function applyPhotos_p7() {
  var doc = document.getElementById('preview').contentDocument;
  if (!doc) return;
  for (var i = 1; i <= 9; i++) {
    if (p7Photos['ph' + i]) {
      var el = doc.getElementById('p07-ph' + i);
      if (el) el.style.backgroundImage = 'url(' + p7Photos['ph' + i] + ')';
    }
  }
  for (var j = 1; j <= 9; j++) {
    var capEl = doc.querySelector('[data-p7="cap' + j + '"]');
    var capIn = document.getElementById('p7-cap' + j);
    if (capEl && capIn) capEl.textContent = capIn.value;
  }
}

function initP7PhotoUpload(inputId, thumbId, statusId, num) {
  var input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('change', async function() {
    var file = this.files[0];
    if (!file) return;
    var status = document.getElementById(statusId);
    var thumb  = document.getElementById(thumbId);
    status.style.color = '#aaa'; status.textContent = 'Loading...';
    var localUrl = URL.createObjectURL(file);
    thumb.src = localUrl; thumb.style.display = 'block';
    p7Photos['ph' + num] = localUrl;
    applyPhotos_p7();
    if (!offerId) {
      status.textContent = 'Open offer from offers-map to save photo';
      status.style.color = '#F39540';
      return;
    }
    try {
      var filename = offerId + '-p7-ph' + num + '.' + file.name.split('.').pop();
      var data = await apiUpload(filename, file);
      if (data.ok) {
        p7Photos['ph' + num] = data.url;
        status.style.color = '#4caf7d'; status.textContent = 'Saved to R2';
        saveToStorage();
      }
    } catch(e) {
      status.style.color = '#e57373'; status.textContent = 'Error: ' + e.message;
    }
  });
}

/* switchManager: change manager, save to D1, reload preview if on p9/p13 */
function switchManager(val) {
  offerManager = val;
  saveToStorage();
  if (currentPage === 9) loadPreview_pN('09' + offerManager + '.html', null);
  if (currentPage === 13) loadPreview_pN('13' + offerManager + '.html', null);
}

/* ===================== СТРАНИЦА 8 — Wellness & Gym ===================== */

var p8Photos = {};

function applyPhotos_p8() {
  var doc = document.getElementById('preview').contentDocument;
  if (!doc) return;
  for (var i = 1; i <= 2; i++) {
    if (p8Photos['ph' + i]) {
      var el = doc.getElementById('p08-ph' + i);
      if (el) el.style.backgroundImage = 'url(' + p8Photos['ph' + i] + ')';
    }
  }
  for (var j = 1; j <= 2; j++) {
    var capEl = doc.querySelector('[data-p8="cap' + j + '"]');
    var capIn = document.getElementById('p8-cap' + j);
    if (capEl && capIn) capEl.textContent = capIn.value;
  }
}

function initP8PhotoUpload(inputId, thumbId, statusId, num) {
  var input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('change', async function() {
    var file = this.files[0];
    if (!file) return;
    var status = document.getElementById(statusId);
    var thumb  = document.getElementById(thumbId);
    status.style.color = '#aaa'; status.textContent = 'Loading...';
    var localUrl = URL.createObjectURL(file);
    thumb.src = localUrl; thumb.style.display = 'block';
    p8Photos['ph' + num] = localUrl;
    applyPhotos_p8();
    if (!offerId) {
      status.textContent = 'Open offer from offers-map to save photo';
      status.style.color = '#F39540';
      return;
    }
    try {
      var filename = offerId + '-p8-ph' + num + '.' + file.name.split('.').pop();
      var data = await apiUpload(filename, file);
      if (data.ok) {
        p8Photos['ph' + num] = data.url;
        status.style.color = '#4caf7d'; status.textContent = 'Saved to R2';
        saveToStorage();
      }
    } catch(e) {
      status.style.color = '#e57373'; status.textContent = 'Error: ' + e.message;
    }
  });
}

/* ===================== СТРАНИЦА 12 — About ===================== */

var p12PhotoUrl = null;
var FIELDS_P12 = ['p12-para1','p12-para2','p12-para3','p12-para4','p12-para5'];

function applyChanges_p12() {
  var doc = document.getElementById('preview').contentDocument;
  if (!doc) return;
  FIELDS_P12.forEach(function(id) {
    var key = id.replace('p12-','');
    var el = doc.querySelector('[data-p12="' + key + '"]');
    var inp = document.getElementById(id);
    if (el && inp) el.textContent = inp.value;
  });
}

function applyPhotos_p12() {
  var doc = document.getElementById('preview').contentDocument;
  if (!doc) return;
  if (p12PhotoUrl) {
    var el = doc.getElementById('p12-photo-main');
    if (el) el.style.backgroundImage = 'url(' + p12PhotoUrl + ')';
  }
}

function initP12PhotoUpload() {
  var input = document.getElementById('p12-photo-input');
  if (!input) return;
  input.addEventListener('change', async function() {
    var file = this.files[0];
    if (!file) return;
    var status = document.getElementById('p12-photo-status');
    var thumb  = document.getElementById('p12-photo-thumb');
    status.style.color = '#aaa'; status.textContent = 'Loading...';
    var localUrl = URL.createObjectURL(file);
    thumb.src = localUrl; thumb.style.display = 'block';
    p12PhotoUrl = localUrl;
    if (currentPage === 12) applyPhotos_p12();
    if (!offerId) { status.textContent = 'Open offer to save'; status.style.color = '#F39540'; return; }
    try {
      var filename = offerId + '-p12-photo.' + file.name.split('.').pop();
      var data = await apiUpload(filename, file);
      if (data.ok) { p12PhotoUrl = data.url; status.style.color = '#4caf7d'; status.textContent = 'Saved to R2'; saveToStorage(); }
    } catch(e) { status.style.color = '#e57373'; status.textContent = 'Error: ' + e.message; }
  });
}

/* ===================== СТРАНИЦА 12 — end ===================== */

/* Параметры из URL */
var params       = new URLSearchParams(window.location.search);
var offerId      = params.get('offer')   || null;
var offerManager = params.get('manager') || 'diana';
if (offerManager) {
  var mSelInit = document.getElementById('f-manager');
  if (mSelInit && mSelInit.querySelector('option[value="' + offerManager + '"]'))
    mSelInit.value = offerManager;
}
var offerCountry = params.get('country') || '';
var offerLang    = params.get('lang')    || '';
var offerCreated = params.get('created') || '';

/* Заполнить поля настроек из URL */
if (offerId) {
  var nameEl = document.getElementById('f-offer-name');
  if (nameEl) nameEl.value = offerId;
}
if (offerCountry) {
  var countryEl = document.getElementById('f-country-setting');
  if (countryEl && countryEl.querySelector('option[value="' + offerCountry + '"]'))
    countryEl.value = offerCountry;
}

/* Сохранить данные в D1 */
async function saveToStorage() {
  if (!offerId) return;
  var data = { sport: sport, roomType: roomType };
  /* Поля страницы 1 */
  FIELDS.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) data[id] = el.value;
  });
  /* Поля страницы 2 — сохраняются всегда, данные не теряются при смене шаблона */
  FIELDS_P2.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) data[id] = el.value;
  });
  /* Поля страниц 3, 4, 6 */
  FIELDS_P3.forEach(function(id) { var el = document.getElementById(id); if (el) data[id] = el.value; });
  FIELDS_P4.forEach(function(id) { var el = document.getElementById(id); if (el) data[id] = el.value; });
  FIELDS_P5.forEach(function(id) { var el = document.getElementById(id); if (el) data[id] = el.value; });
  FIELDS_P6.forEach(function(id) { var el = document.getElementById(id); if (el) data[id] = el.value; });
  FIELDS_P7.forEach(function(id) { var el = document.getElementById(id); if (el) data[id] = el.value; });
  FIELDS_P8.forEach(function(id) { var el = document.getElementById(id); if (el) data[id] = el.value; });
  if (coverPhotoUrl) data.coverPhotoUrl = coverPhotoUrl;
  if (p5Photo1Url)  data.p5Photo1Url  = p5Photo1Url;
  if (p5Photo2Url)  data.p5Photo2Url  = p5Photo2Url;
  if (p6PhotoMainUrl) data.p6PhotoMainUrl = p6PhotoMainUrl;
  FIELDS_P12.forEach(function(id) { var el = document.getElementById(id); if (el) data[id] = el.value; });
  if (p12PhotoUrl) data.p12PhotoUrl = p12PhotoUrl;
  if (p6PhotoRoomUrl) data.p6PhotoRoomUrl = p6PhotoRoomUrl;
  if (p6PhotoPoolUrl) data.p6PhotoPoolUrl = p6PhotoPoolUrl;
  if (p4PhotoMainUrl)  data.p4PhotoMainUrl  = p4PhotoMainUrl;
  if (p4PhotoPitchUrl) data.p4PhotoPitchUrl = p4PhotoPitchUrl;
  if (p4PhotoGymUrl)   data.p4PhotoGymUrl   = p4PhotoGymUrl;
  for (var i7 = 1; i7 <= 9; i7++) { if (p7Photos['ph'+i7]) data['p7_ph'+i7] = p7Photos['ph'+i7]; }
  for (var i8 = 1; i8 <= 2; i8++) { if (p8Photos['ph'+i8]) data['p8_ph'+i8] = p8Photos['ph'+i8]; }
  try {
    var modified = new Date().toLocaleString('ru-RU', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
    await apiSave({
      id: offerId, name: offerId,
      sport: sport, country: offerCountry, manager: offerManager, lang: offerLang,
      created: offerCreated, modified: modified,
      data: JSON.stringify(data)
    });
    var status = document.getElementById('save-status');
    if (status) {
      status.textContent = 'Saved ' + modified;
      status.style.color = '#4caf7d';
      setTimeout(function() { status.style.color = '#4a5260'; }, 3000);
    }
  } catch(e) {}
}

/* Загрузить данные из D1 */
async function loadFromStorage() {
  if (!offerId) return;
  try {
    var row = await apiGet(offerId);
    if (!row || !row.data) return;
    var outerData  = JSON.parse(row.data);
    var editorData = outerData.data ? JSON.parse(outerData.data) : outerData;

    if (editorData.sport) { sport = editorData.sport; setSport(editorData.sport); }
    if (row.manager) {
      offerManager = row.manager;
      var mSel = document.getElementById('f-manager');
      if (mSel && mSel.querySelector('option[value="' + offerManager + '"]'))
        mSel.value = offerManager;
    }
    if (row.country) offerCountry = row.country;
    if (row.lang)    offerLang    = row.lang;
    if (row.created) offerCreated = row.created;
    var status = document.getElementById('save-status');
    if (status) status.textContent = row.modified ? 'Saved ' + row.modified : 'Not saved yet';

    /* Восстановить поля страницы 1 */
    FIELDS.forEach(function(id) {
      if (editorData[id] !== undefined) {
        var el = document.getElementById(id);
        if (el) el.value = editorData[id];
      }
    });

    /* Восстановить тип шаблона и поля страницы 2 */
    if (editorData.roomType) {
      roomType = editorData.roomType;
      document.querySelectorAll('#room-type-switcher .page-btn').forEach(function(btn) {
        btn.classList.toggle('active', btn.dataset.room === roomType);
      });
    }
    FIELDS_P2.forEach(function(id) {
      if (editorData[id] !== undefined) {
        var el = document.getElementById(id);
        if (el) el.value = editorData[id];
      }
    });
    /* Восстановить поля страниц 3, 4, 6 */
    [].concat(FIELDS_P3, FIELDS_P4, FIELDS_P5, FIELDS_P6, FIELDS_P7, FIELDS_P8).forEach(function(id) {
      if (editorData[id] !== undefined) {
        var el = document.getElementById(id);
        if (el) el.value = editorData[id];
      }
    });

    /* Восстановить фото обложки */
    if (editorData.coverPhotoUrl) {
      coverPhotoUrl = editorData.coverPhotoUrl;
      var thumb = document.getElementById('cover-thumb');
      thumb.src = coverPhotoUrl; thumb.style.display = 'block';
      document.getElementById('cover-status').textContent = 'Фото загружено';
      document.getElementById('cover-status').style.color = '#4caf7d';
    }
    /* Восстановить фото страницы 5 */
    if (editorData.p4PhotoMainUrl) {
      p4PhotoMainUrl = editorData.p4PhotoMainUrl;
      var tm = document.getElementById('p4-photo-main-thumb');
      if (tm) { tm.src = p4PhotoMainUrl; tm.style.display = 'block'; }
      var sm = document.getElementById('p4-photo-main-status');
      if (sm) { sm.textContent = 'Saved'; sm.style.color = '#4caf7d'; }
    }
    if (editorData.p4PhotoPitchUrl) {
      p4PhotoPitchUrl = editorData.p4PhotoPitchUrl;
      var tp = document.getElementById('p4-photo-pitch-thumb');
      if (tp) { tp.src = p4PhotoPitchUrl; tp.style.display = 'block'; }
      var sp = document.getElementById('p4-photo-pitch-status');
      if (sp) { sp.textContent = 'Saved'; sp.style.color = '#4caf7d'; }
    }
    if (editorData.p4PhotoGymUrl) {
      p4PhotoGymUrl = editorData.p4PhotoGymUrl;
      var tg = document.getElementById('p4-photo-gym-thumb');
      if (tg) { tg.src = p4PhotoGymUrl; tg.style.display = 'block'; }
      var sg = document.getElementById('p4-photo-gym-status');
      if (sg) { sg.textContent = 'Saved'; sg.style.color = '#4caf7d'; }
    }
    if (editorData.p5Photo1Url) {
      p5Photo1Url = editorData.p5Photo1Url;
      var t1 = document.getElementById('p5-photo1-thumb');
      if (t1) { t1.src = p5Photo1Url; t1.style.display = 'block'; }
      document.getElementById('p5-photo1-status').textContent = 'Фото загружено';
      document.getElementById('p5-photo1-status').style.color = '#4caf7d';
    }
    if (editorData.p5Photo2Url) {
      p5Photo2Url = editorData.p5Photo2Url;
      var t2 = document.getElementById('p5-photo2-thumb');
      if (t2) { t2.src = p5Photo2Url; t2.style.display = 'block'; }
      document.getElementById('p5-photo2-status').textContent = 'Фото загружено';
      document.getElementById('p5-photo2-status').style.color = '#4caf7d';
    }
    /* Восстановить фото страницы 6 */
    [['p6PhotoMainUrl','p6-photo-main-thumb','p6-photo-main-status'],
     ['p6PhotoRoomUrl','p6-photo-room-thumb','p6-photo-room-status'],
     ['p6PhotoPoolUrl','p6-photo-pool-thumb','p6-photo-pool-status']
    ].forEach(function(row) {
      var key = row[0], tId = row[1], sId = row[2];
      if (editorData[key]) {
        if (key === 'p6PhotoMainUrl') p6PhotoMainUrl = editorData[key];
        else if (key === 'p6PhotoRoomUrl') p6PhotoRoomUrl = editorData[key];
        else p6PhotoPoolUrl = editorData[key];
        var t = document.getElementById(tId);
        if (t) { t.src = editorData[key]; t.style.display = 'block'; }
        var s = document.getElementById(sId);
        if (s) { s.textContent = 'Uploaded'; s.style.color = '#4caf7d'; }
      }
    });
    /* Restore page 7 photos */
    for (var r7 = 1; r7 <= 9; r7++) {
      var k7 = 'p7_ph' + r7;
      if (editorData[k7]) {
        p7Photos['ph' + r7] = editorData[k7];
        var t7 = document.getElementById('p7-ph' + r7 + '-thumb');
        if (t7) { t7.src = editorData[k7]; t7.style.display = 'block'; }
        var s7 = document.getElementById('p7-ph' + r7 + '-status');
        if (s7) { s7.textContent = 'Uploaded'; s7.style.color = '#4caf7d'; }
      }
    }
    /* Restore page 8 photos */
    for (var r8 = 1; r8 <= 2; r8++) {
      var k8 = 'p8_ph' + r8;
      if (editorData[k8]) {
        p8Photos['ph' + r8] = editorData[k8];
        var t8 = document.getElementById('p8-ph' + r8 + '-thumb');
        if (t8) { t8.src = editorData[k8]; t8.style.display = 'block'; }
        var s8 = document.getElementById('p8-ph' + r8 + '-status');
        if (s8) { s8.textContent = 'Uploaded'; s8.style.color = '#4caf7d'; }
      }
    }
    /* Restore page 12 */
    FIELDS_P12.forEach(function(id) {
      if (editorData[id] !== undefined) { var el = document.getElementById(id); if (el) el.value = editorData[id]; }
    });
    if (editorData.p12PhotoUrl) {
      p12PhotoUrl = editorData.p12PhotoUrl;
      var t12 = document.getElementById('p12-photo-thumb');
      if (t12) { t12.src = p12PhotoUrl; t12.style.display = 'block'; }
      var s12 = document.getElementById('p12-photo-status');
      if (s12) { s12.textContent = 'Uploaded'; s12.style.color = '#4caf7d'; }
    }
  } catch(e) {}
}

/* Заменить text-input на auto-resize textarea (верхняя часть + страница 1) */
document.querySelectorAll('#panel-top input[type="text"], #fields-p1 input[type="text"]').forEach(function(input) {
  var ta = document.createElement('textarea');
  ta.id = input.id; ta.value = input.value;
  ta.placeholder = input.placeholder || '';
  ta.rows = 1; ta.style.cssText = input.style.cssText;
  input.parentNode.replaceChild(ta, input);
  function resize() { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
  ta.addEventListener('input', function() { resize(); applyChanges(); saveToStorage(); });
  resize();
});
document.getElementById('f-flag').addEventListener('change', function() { applyChanges(); saveToStorage(); });

/* Auto-resize textarea + автосохранение для полей страницы 2 */
document.querySelectorAll('#fields-p2 input[type="text"]').forEach(function(input) {
  var ta = document.createElement('textarea');
  ta.id = input.id; ta.value = input.value;
  ta.placeholder = input.placeholder || '';
  ta.rows = 1; ta.style.cssText = input.style.cssText;
  input.parentNode.replaceChild(ta, input);
  function resize() { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
  ta.addEventListener('input', function() { resize(); applyChanges_p2(); saveToStorage(); });
  resize();
});

/* Добавить новое значение в селект настроек */
function showAddEditor(type, sel) {
  var input = document.getElementById('f-' + type + '-new');
  input.style.display = 'block'; input.style.marginTop = '4px';
  input.focus();
  input.onchange = function() {
    var val = input.value.trim();
    if (!val) return;
    var opt = document.createElement('option');
    opt.value = val.toLowerCase().replace(/\s+/g, '-');
    opt.textContent = val;
    sel.insertBefore(opt, sel.querySelector('option[value="__add__"]'));
    sel.value = opt.value;
    input.style.display = 'none'; input.value = '';
    if (type === 'sport') setSport(sel.value);
    saveToStorage();
  };
}

/* Загрузка фото обложки в R2 */
var coverPhotoUrl = null;

document.getElementById('cover-file-input').addEventListener('change', async function() {
  var file = this.files[0];
  if (!file) return;

  var status = document.getElementById('cover-status');
  var thumb  = document.getElementById('cover-thumb');

  status.style.color = '#aaa'; status.textContent = 'Загружаю...';
  var localUrl = URL.createObjectURL(file);
  thumb.src = localUrl; thumb.style.display = 'block';
  applyCoverPhoto(localUrl);

  if (!offerId) {
    status.textContent = 'Откройте оффер из offers-map чтобы сохранить фото';
    status.style.color = '#F39540';
    return;
  }

  try {
    var filename = offerId + '-cover.' + file.name.split('.').pop();
    var data = await apiUpload(filename, file);
    if (data.ok) {
      coverPhotoUrl = data.url;
      status.style.color = '#4caf7d'; status.textContent = 'Сохранено в R2';
      saveToStorage();
    }
  } catch(e) {
    status.style.color = '#e57373'; status.textContent = 'Error: ' + e.message;
  }
});

/* Apply cover photo to preview */
function applyCoverPhoto(url) {
  var doc = document.getElementById('preview').contentDocument;
  if (!doc) return;
  var photo = doc.querySelector('.photo--football, .photo--swimming, .photo--athletics');
  if (photo) photo.style.backgroundImage = 'url(' + url + ')';
}

/* Init collapsible sections within a container */
function initCollapsible(container, openCount) {
  openCount = openCount || 2;
  var titles = container.querySelectorAll('.section-title');
  titles.forEach(function(title) {
    var siblings = [], el = title.nextElementSibling;
    while (el && !el.classList.contains('section-title')) {
      siblings.push(el); el = el.nextElementSibling;
    }
    if (siblings.length === 0) return;
    var body = document.createElement('div');
    body.className = 'section-body';
    title.parentNode.insertBefore(body, siblings[0]);
    siblings.forEach(function(s) { body.appendChild(s); });
    title.addEventListener('click', function() {
      title.classList.toggle('collapsed');
      body.classList.toggle('collapsed');
      if (!title.classList.contains('collapsed')) {
        body.querySelectorAll('textarea').forEach(function(ta) {
          ta.style.height = 'auto';
          ta.style.height = ta.scrollHeight + 'px';
        });
      }
    });
  });
  titles.forEach(function(title, i) {
    if (i >= openCount) {
      title.classList.add('collapsed');
      var body = title.nextElementSibling;
      if (body && body.classList.contains('section-body')) body.classList.add('collapsed');
    }
  });
}

/* Auto-resize textarea + autosave for pages 3, 4, 6 */
['fields-p3','fields-p4','fields-p6','fields-p12'].forEach(function(containerId) {
  document.querySelectorAll('#' + containerId + ' input[type="text"]').forEach(function(input) {
    var ta = document.createElement('textarea');
    ta.id = input.id; ta.value = input.value;
    ta.placeholder = input.placeholder || '';
    ta.rows = 1; ta.style.cssText = input.style.cssText;
    input.parentNode.replaceChild(ta, input);
    function resize() { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
    var applyFn = containerId === 'fields-p3' ? applyChanges_p3
                : containerId === 'fields-p4' ? applyChanges_p4
                : containerId === 'fields-p12' ? applyChanges_p12
                : applyChanges_p6;
    ta.addEventListener('input', function() { resize(); if (currentPage === parseInt(containerId.replace('fields-p', ''))) applyFn(); saveToStorage(); });
    resize();
  });
});

/* Init page 12 photo upload */
initP12PhotoUpload();

/* Init page 5 photo uploads */
initP4PhotoUpload('p4-photo-main-input',  'p4-photo-main-thumb',  'p4-photo-main-status',  'main');
initP4PhotoUpload('p4-photo-pitch-input', 'p4-photo-pitch-thumb', 'p4-photo-pitch-status', 'pitch');
initP4PhotoUpload('p4-photo-gym-input',   'p4-photo-gym-thumb',   'p4-photo-gym-status',   'gym');
initP5PhotoUpload('p5-photo1-input', 'p5-photo1-thumb', 'p5-photo1-status', 1);
initP5PhotoUpload('p5-photo2-input', 'p5-photo2-thumb', 'p5-photo2-status', 2);

/* Init page 6 photo uploads */
initP6PhotoUpload('p6-photo-main-input', 'p6-photo-main-thumb', 'p6-photo-main-status', 'main');
initP6PhotoUpload('p6-photo-room-input', 'p6-photo-room-thumb', 'p6-photo-room-status', 'room');
initP6PhotoUpload('p6-photo-pool-input', 'p6-photo-pool-thumb', 'p6-photo-pool-status', 'pool');

/* Init page 7 photo uploads */
for (var j7 = 1; j7 <= 9; j7++) {
  initP7PhotoUpload('p7-ph'+j7+'-input', 'p7-ph'+j7+'-thumb', 'p7-ph'+j7+'-status', j7);
}

/* Init page 8 photo uploads */
for (var j8 = 1; j8 <= 2; j8++) {
  initP8PhotoUpload('p8-ph'+j8+'-input', 'p8-ph'+j8+'-thumb', 'p8-ph'+j8+'-status', j8);
}

/* Start */
buildPageSwitcher();
initCollapsible(document.getElementById('fields-p1'), 1);
initCollapsible(document.getElementById('fields-p2'), 2);
initCollapsible(document.getElementById('fields-p3'), 1);
initCollapsible(document.getElementById('fields-p4'), 1);
initCollapsible(document.getElementById('fields-p6'), 1);
if (document.getElementById('fields-p12')) initCollapsible(document.getElementById('fields-p12'), 1);

loadFromStorage().then(function() {
  switchPage(1);
  if (offerId) saveToStorage();
});
