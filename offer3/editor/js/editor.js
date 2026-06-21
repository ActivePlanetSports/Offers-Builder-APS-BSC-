// editor.js — core editor logic

// ── URL params ──

var params   = new URLSearchParams(location.search);
var OFFER_ID = params.get('offer')   || '';
var MANAGER  = params.get('manager') || 'oleg';
var COUNTRY  = params.get('country') || 'slovenia';
var LANG     = params.get('lang')    || 'EN';
var CREATED  = params.get('created') || '';

var meta = { sport: 'football', manager: MANAGER, country: COUNTRY, lang: LANG, brand: 'aps', base: '', seasons: [] };
var fieldData    = {};   // { pageNum: { key: value, ... } }
var currentPage  = 1;
var offerRecord  = null;
var roomType     = 'double'; // page 2 variant
var pendingApply = null;
var pendingSave  = null;

// ── Country display names ──

var COUNTRY_NAMES = {
  cyprus: 'Cyprus', denmark: 'Denmark', estonia: 'Estonia', finland: 'Finland',
  germany: 'Germany', hungary: 'Hungary', ireland: 'Ireland', italy: 'Italy',
  poland: 'Poland', portugal: 'Portugal', slovakia: 'Slovakia', slovenia: 'Slovenia',
  spain: 'Spain', ukraine: 'Ukraine',
  egypt: 'Egypt', ethiopia: 'Ethiopia', mauritius: 'Mauritius', southafrica: 'South Africa',
};

function autoFillCountry(countryKey) {
  var name = COUNTRY_NAMES[countryKey] || (countryKey.charAt(0).toUpperCase() + countryKey.slice(1));

  // Auto-fill country-name input
  var countryInput = document.getElementById('field-1-country-name');
  if (countryInput) {
    countryInput.value = name;
    if (!fieldData[1]) fieldData[1] = {};
    fieldData[1]['country-name'] = name;
    scheduleApply(1);
    scheduleSave();
  }

  // Highlight city input as a hint
  var cityInput = document.getElementById('field-1-city');
  if (cityInput) {
    cityInput.classList.add('field-input--hint');
    cityInput.addEventListener('focus', function onFocus() {
      cityInput.classList.remove('field-input--hint');
      cityInput.removeEventListener('focus', onFocus);
    }, { once: true });
  }
}

// ── Continent country counts ──

function updateContinentCounts() {
  document.querySelectorAll('[data-continent-label]').forEach(function(label) {
    var continent = label.dataset.continentLabel;
    var chips = document.querySelector('[data-continent="' + continent + '"]');
    if (!chips) return;
    var count = chips.querySelectorAll('[data-country]').length;
    var name = label.dataset.continentName || label.textContent.replace(/\s*\(\d+\)$/, '').trim();
    label.dataset.continentName = name;
    label.textContent = count > 0 ? name + ' (' + count + ')' : name;
  });
}

// ── Sport detection from offer ID ──

function detectSport(id) {
  var s = (id || '').toLowerCase();
  if (s.indexOf('swimming')  >= 0) return 'swimming';
  if (s.indexOf('athletics') >= 0) return 'athletics';
  if (s.indexOf('basketball')>= 0) return 'basketball';
  return 'football';
}

// ── Auto PDF title ──

function autoTitleValue() {
  var brand   = (offerRecord && offerRecord.brand) || 'aps';
  var sport   = meta.sport   || 'football';
  var country = meta.country || 'slovenia';
  var lang    = meta.lang    || 'EN';
  var CAP = function(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };
  return (sport + '-' + country + '-' + new Date().getFullYear() + '-' + lang).toLowerCase();
}

function autoTitle() {
  var titleEl = document.getElementById('offer-title');
  if (titleEl && !titleEl._edited) titleEl.value = autoTitleValue();
}

// ── Init ──

async function init() {
  var titleEl = document.getElementById('offer-title');
  if (titleEl) {
    titleEl.value = OFFER_ID || '';
    titleEl.addEventListener('input', function() {
      this._edited = this.value.trim() !== '';
    });
  }

  meta.sport = detectSport(OFFER_ID);

  try {
    offerRecord = await apiGet(OFFER_ID);
    if (offerRecord) {
      if (offerRecord.sport)   meta.sport   = offerRecord.sport;
      if (offerRecord.manager) meta.manager = offerRecord.manager;
      if (offerRecord.country) meta.country = offerRecord.country;
      if (offerRecord.lang)    meta.lang    = offerRecord.lang;
      if (offerRecord.brand)    meta.brand   = offerRecord.brand;
      if (offerRecord.base)     meta.base    = offerRecord.base;
      if (offerRecord.seasons)  meta.seasons = typeof offerRecord.seasons === 'string' ? JSON.parse(offerRecord.seasons) : offerRecord.seasons;
      if (offerRecord.roomType) roomType     = offerRecord.roomType;
      if (offerRecord.data) {
        try { fieldData = JSON.parse(offerRecord.data); } catch (e) {}
      }
    }
  } catch (e) {
    console.warn('Could not load offer:', e);
  }

  buildPageNav();
  selectPage(1);
  scaleSlide();
  buildRightPanel();
}

// ── Right panel ──

function buildRightPanel() {
  // Created / modified
  var createdEl  = document.getElementById('meta-created');
  var modifiedEl = document.getElementById('meta-modified');
  if (createdEl)  createdEl.textContent  = CREATED  || '—';
  if (modifiedEl) modifiedEl.textContent = (offerRecord && offerRecord.modified) || '—';

  // Sport chips
  document.querySelectorAll('[data-sport]').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.sport === meta.sport);
    btn.addEventListener('click', function() {
      meta.sport = btn.dataset.sport;
      document.querySelectorAll('[data-sport]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.sport === meta.sport);
      });
      autoTitle();
      loadSlide(currentPage);
    });
  });

  // Sport "+ Add"
  var btnAddSport = document.getElementById('btn-add-sport');
  var inputSport  = document.getElementById('input-sport');
  if (btnAddSport) {
    btnAddSport.addEventListener('click', function() {
      inputSport.classList.toggle('hidden');
      if (!inputSport.classList.contains('hidden')) inputSport.focus();
    });
    inputSport.addEventListener('keydown', function(e) {
      if (e.key !== 'Enter') return;
      var val = inputSport.value.trim();
      if (!val) return;
      var key = val.toLowerCase().replace(/\s+/g, '');
      var btn = document.createElement('button');
      btn.className      = 'meta-chip';
      btn.dataset.sport  = key;
      btn.textContent    = val;
      btn.addEventListener('click', function() {
        meta.sport = key;
        document.querySelectorAll('[data-sport]').forEach(function(b) {
          b.classList.toggle('active', b.dataset.sport === meta.sport);
        });
        autoTitle();
        loadSlide(currentPage);
      });
      btnAddSport.parentNode.insertBefore(btn, btnAddSport);
      meta.sport = key;
      document.querySelectorAll('[data-sport]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.sport === meta.sport);
      });
      autoTitle();
      loadSlide(currentPage);
      inputSport.value = '';
      inputSport.classList.add('hidden');
    });
  }

  // Manager chips
  document.querySelectorAll('[data-manager]').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.manager === meta.manager);
    btn.addEventListener('click', function() {
      meta.manager = btn.dataset.manager;
      document.querySelectorAll('[data-manager]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.manager === meta.manager);
      });
      loadSlide(currentPage);
    });
  });

  // Brand chips
  function updateOfferPrefix(brand) {
    var prefix = document.getElementById('offer-prefix');
    if (prefix) prefix.textContent = brand + '-';
  }
  updateOfferPrefix(meta.brand);
  document.querySelectorAll('[data-brand]').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.brand === meta.brand);
    btn.addEventListener('click', function() {
      meta.brand = btn.dataset.brand;
      if (offerRecord) offerRecord.brand = btn.dataset.brand;
      document.querySelectorAll('[data-brand]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.brand === meta.brand);
      });
      updateOfferPrefix(meta.brand);
      loadSlide(currentPage);
    });
  });

  // Country chips
  document.querySelectorAll('[data-country]').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.country === meta.country);
    btn.addEventListener('click', function() {
      meta.country = btn.dataset.country;
      document.querySelectorAll('[data-country]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.country === meta.country);
      });
      autoTitle();
      autoFillCountry(meta.country);
      loadSlide(currentPage);
    });
  });

  // Country "+ Add" per continent
  document.querySelectorAll('[data-add-continent]').forEach(function(addBtn) {
    var continent = addBtn.dataset.addContinent;
    var input = document.querySelector('[data-continent-input="' + continent + '"]');
    addBtn.addEventListener('click', function() {
      input.classList.toggle('hidden');
      if (!input.classList.contains('hidden')) input.focus();
    });
    input.addEventListener('keydown', function(e) {
      if (e.key !== 'Enter') return;
      var val = input.value.trim();
      if (!val) return;
      var key = val.toLowerCase().replace(/\s+/g, '');
      var btn = document.createElement('button');
      btn.className       = 'meta-chip';
      btn.dataset.country = key;
      btn.textContent     = val;
      btn.addEventListener('click', function() {
        meta.country = key;
        document.querySelectorAll('[data-country]').forEach(function(b) {
          b.classList.toggle('active', b.dataset.country === meta.country);
        });
        autoTitle();
        autoFillCountry(meta.country);
        loadSlide(currentPage);
      });
      addBtn.parentNode.insertBefore(btn, addBtn);
      meta.country = key;
      document.querySelectorAll('[data-country]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.country === meta.country);
      });
      autoTitle();
      input.value = '';
      input.classList.add('hidden');
      updateContinentCounts();
    });
  });

  updateContinentCounts();

  // Lang chips
  document.querySelectorAll('[data-lang]').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.lang === meta.lang);
    btn.addEventListener('click', function() {
      meta.lang = btn.dataset.lang;
      document.querySelectorAll('[data-lang]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.lang === meta.lang);
      });
      autoTitle();
      loadSlide(currentPage);
    });
  });

  // Lang "+ Add"
  var btnAddLang = document.getElementById('btn-add-lang');
  var inputLang  = document.getElementById('input-lang');
  if (btnAddLang) {
    btnAddLang.addEventListener('click', function() {
      inputLang.classList.toggle('hidden');
      if (!inputLang.classList.contains('hidden')) inputLang.focus();
    });
    inputLang.addEventListener('keydown', function(e) {
      if (e.key !== 'Enter') return;
      var val = inputLang.value.trim().toUpperCase();
      if (!val) return;
      var btn = document.createElement('button');
      btn.className    = 'meta-chip';
      btn.dataset.lang = val;
      btn.textContent  = val;
      btn.addEventListener('click', function() {
        meta.lang = val;
        document.querySelectorAll('[data-lang]').forEach(function(b) {
          b.classList.toggle('active', b.dataset.lang === meta.lang);
        });
      });
      btnAddLang.parentNode.insertBefore(btn, btnAddLang);
      meta.lang = val;
      document.querySelectorAll('[data-lang]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.lang === meta.lang);
      });
      inputLang.value = '';
      inputLang.classList.add('hidden');
    });
  }

  // ── Base name ──
  var inputBase = document.getElementById('input-base');
  if (inputBase) {
    inputBase.value = meta.base || '';
    inputBase.addEventListener('input', function() {
      meta.base = inputBase.value.trim();
      scheduleSave();
    });
  }

  // ── Seasons (multi-select) ──
  document.querySelectorAll('.season-chip').forEach(function(btn) {
    btn.classList.toggle('active', (meta.seasons || []).includes(btn.dataset.season));
    btn.addEventListener('click', function() {
      var s = btn.dataset.season;
      if (!meta.seasons) meta.seasons = [];
      var idx = meta.seasons.indexOf(s);
      if (idx === -1) meta.seasons.push(s);
      else meta.seasons.splice(idx, 1);
      btn.classList.toggle('active', meta.seasons.includes(s));
      scheduleSave();
    });
  });
}

// ── Page nav ──

function buildPageNav() {
  var nav = document.getElementById('page-nav');
  nav.innerHTML = '';
  PAGES.forEach(function(p) {
    var btn = document.createElement('button');
    btn.className   = 'nav-page';
    btn.id          = 'nav-p' + p.id;
    var numEl = document.createElement('span');
    numEl.className   = 'nav-num';
    numEl.textContent = p.id;
    var lblEl = document.createElement('span');
    lblEl.className   = 'nav-lbl';
    lblEl.textContent = p.label + (p.count > 1 ? ' (' + p.count + ')' : '');
    btn.appendChild(numEl);
    btn.appendChild(lblEl);
    btn.addEventListener('click', function() { selectPage(p.id); });
    nav.appendChild(btn);
  });
}

function selectPage(num) {
  currentPage = num;

  document.querySelectorAll('.nav-page').forEach(function(b) {
    b.classList.toggle('active', b.id === 'nav-p' + num);
  });

  loadSlide(num);
  buildFields(num);
}

// ── Slide loading ──

function loadSlide(num) {
  var page   = PAGES.find(function(p) { return p.id === num; });
  var folder = meta.brand === 'bsc' ? '../bestcampsports/' : '../activeplanetsports/';
  var file   = page.file(meta);
  if (num === 2) {
    var p2map = { double: '02.html', triple: '02triple-room.html', '4prices': '02-4prices.html', '5prices': '02-5prices.html' };
    file = p2map[roomType] || '02.html';
  }
  var iframe = document.getElementById('slide-frame');

  iframe.onload = function() {
    var doc = null;
    try { doc = iframe.contentDocument; } catch(e) {}
    if (!doc || !doc.body) return;
    try {
      var s = doc.createElement('style');
      s.textContent = 'body{padding:0!important;margin:0!important;display:block!important;min-height:unset!important;}';
      doc.head.appendChild(s);
    } catch (e) {}
    applyToIframe(iframe, num, fieldData[num] || {}, meta, FIELDS[num]);
  };

  iframe.src = folder + file;
}

// ── Field panel ──

// Fields to hide on page 2 per room type
var P2_HIDE = {
  double:   ['price-triple', 'price-quad', 'price-5bed'],
  triple:   ['price-quad', 'price-5bed'],
  '4prices':['price-5bed'],
  '5prices':[]
};

// Room type labels
var RT_LABELS = { double: 'Double', triple: 'Triple', '4prices': '4 Prices', '5prices': '5 Prices' };

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
}

function buildFields(pageNum) {
  var panel  = document.getElementById('fields-panel');
  var fields = FIELDS[pageNum] || [];

  if (fields.length === 0) {
    panel.innerHTML = '<div class="no-fields">No editable fields<br>on this page</div>';
    return;
  }

  panel.innerHTML = '';
  var data = fieldData[pageNum] || {};

  // ── Room type switcher (page 2 only) ──
  if (pageNum === 2) {
    var rtNav = document.createElement('div');
    rtNav.className = 'room-type-nav';
    Object.keys(RT_LABELS).forEach(function(rt) {
      var btn = document.createElement('button');
      btn.className = 'room-type-btn' + (rt === roomType ? ' active' : '');
      btn.textContent = RT_LABELS[rt];
      btn.addEventListener('click', function() {
        roomType = rt;
        loadSlide(2);
        buildFields(2);
      });
      rtNav.appendChild(btn);
    });
    panel.appendChild(rtNav);
  }

  fields.forEach(function(f) {
    // Section divider
    if (f.type === 'section') {
      var sec = document.createElement('div');
      sec.className = 'fields-section';
      sec.textContent = f.label;
      panel.appendChild(sec);
      return;
    }

    // Hide irrelevant price fields based on room type
    if (pageNum === 2 && (P2_HIDE[roomType] || []).indexOf(f.key) !== -1) return;

    var group = document.createElement('div');
    group.className = 'field-group';

    var lbl = document.createElement('label');
    lbl.textContent = f.label + (f.size ? ' (' + f.size + ')' : '');
    group.appendChild(lbl);

    if (f.type === 'photo') {
      // ── Photo upload UI ──

      var thumb = document.createElement('img');
      thumb.className = 'upload-thumb';
      if (data[f.key]) { thumb.src = data[f.key]; thumb.style.display = 'block'; }
      else              { thumb.style.display = 'none'; }

      var uploadBtn = document.createElement('button');
      uploadBtn.className = 'btn-upload';
      uploadBtn.textContent = '↑ Upload photo';

      var fileInput = document.createElement('input');
      fileInput.type   = 'file';
      fileInput.accept = 'image/*';
      fileInput.style.display = 'none';

      var status = document.createElement('div');
      status.className = 'upload-status';

      uploadBtn.addEventListener('click', function() { fileInput.click(); });

      fileInput.addEventListener('change', async function() {
        var file = fileInput.files[0];
        if (!file) return;
        uploadBtn.disabled = true;
        status.textContent = 'Uploading...';
        status.className   = 'upload-status';
        try {
          var ext      = file.name.split('.').pop();
          var filename = OFFER_ID + '/p' + pageNum + '-' + f.key + '.' + ext;
          var result   = await apiUpload(filename, file);
          var url      = result.url || result.src || '';
          if (!url) throw new Error('No URL returned');
          if (!fieldData[pageNum]) fieldData[pageNum] = {};
          fieldData[pageNum][f.key] = url;
          thumb.src           = url;
          thumb.style.display = 'block';
          status.textContent  = 'Uploaded ✓';
          status.className    = 'upload-status upload-ok';
          applyToIframe(document.getElementById('slide-frame'), pageNum, fieldData[pageNum], meta, FIELDS[pageNum]);
          scheduleSave();
        } catch (e) {
          status.textContent = 'Error: ' + e.message;
          status.className   = 'upload-status upload-err';
        }
        uploadBtn.disabled = false;
      });

      group.appendChild(thumb);
      group.appendChild(uploadBtn);
      group.appendChild(fileInput);
      group.appendChild(status);

      // ── Inline caption (if photo has cap defined) ──
      if (f.cap) {
        (function(capDef) {
          var capLbl = document.createElement('label');
          capLbl.className = 'field-label field-cap-label';
          capLbl.textContent = 'Caption';
          group.appendChild(capLbl);

          var capInput = document.createElement('textarea');
          capInput.rows = 1;
          capInput.className   = 'field-input field-cap-input';
          capInput.id          = 'field-' + pageNum + '-' + capDef.key;
          capInput.value       = data[capDef.key] !== undefined ? data[capDef.key] : (capDef.def || '');
          capInput.placeholder = 'Caption text';

          setTimeout(function() { autoResize(capInput); }, 0);
          capInput.addEventListener('input', function() { autoResize(capInput); });

          capInput.addEventListener('input', function() {
            if (!fieldData[pageNum]) fieldData[pageNum] = {};
            fieldData[pageNum][capDef.key] = capInput.value;
            scheduleApply(pageNum);
            scheduleSave();
          });

          group.appendChild(capInput);
        })(f.cap);
      }

    } else {
      // ── Text / textarea — все поля растягиваются по содержимому ──
      var input = document.createElement('textarea');
      input.rows = 1;
      input.className   = 'field-input';
      input.id          = 'field-' + pageNum + '-' + f.key;
      input.value       = data[f.key] !== undefined ? data[f.key] : (f.def || '');
      input.placeholder = f.label;

      setTimeout(function() { autoResize(input); }, 0);
      input.addEventListener('input', function() { autoResize(input); });

      input.addEventListener('input', function() {
        if (!fieldData[pageNum]) fieldData[pageNum] = {};
        fieldData[pageNum][f.key] = input.value;
        scheduleApply(pageNum);
        scheduleSave();
      });

      group.appendChild(input);
    }

    panel.appendChild(group);
  });
}

function scheduleApply(pageNum) {
  clearTimeout(pendingApply);
  pendingApply = setTimeout(function() {
    var iframe = document.getElementById('slide-frame');
    applyToIframe(iframe, pageNum, fieldData[pageNum] || {}, meta, FIELDS[pageNum]);
  }, 120);
}

function scheduleSave() {
  clearTimeout(pendingSave);
  pendingSave = setTimeout(function() { doSave(true); }, 1500);
}

// ── Slide scale ──

function scaleSlide() {
  var wrap  = document.getElementById('slide-wrap');
  var scale = document.getElementById('slide-scale');
  if (!wrap || !scale) return;

  var PW = 595, PH = 842;
  var wW = wrap.clientWidth  - 48;
  var wH = wrap.clientHeight - 48;
  var s  = Math.min(wW / PW, wH / PH, 1);

  scale.style.transform       = 'scale(' + s + ')';
  scale.style.transformOrigin = 'center center';
  // Keep the scaled wrapper from collapsing its parent
  wrap.style.minHeight = Math.round(PH * s + 48) + 'px';
}

window.addEventListener('resize', scaleSlide);

// ── Save ──

async function doSave(silent) {
  var btn = document.getElementById('btn-save');
  if (!silent) { btn.disabled = true; btn.textContent = 'Сохранение...'; }

  var now = new Date().toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  try {
    var nameInput = document.getElementById('offer-title');
    var offerName = (nameInput && nameInput.value.trim()) || OFFER_ID;
    var payload = Object.assign({}, offerRecord || {}, {
      id:       OFFER_ID,
      name:     offerName,
      manager:  meta.manager,
      country:  meta.country,
      lang:     meta.lang,
      sport:    meta.sport,
      brand:    meta.brand,
      base:     meta.base,
      seasons:  meta.seasons,
      roomType: roomType,
      data:     fieldData,
      created:  CREATED || now,
      modified: now,
    });
    await apiSave(payload);
    var modEl = document.getElementById('meta-modified');
    if (modEl) modEl.textContent = now;
    if (!silent) {
      btn.textContent = 'Сохранено ✓';
      setTimeout(function() { btn.disabled = false; btn.textContent = 'Сохранить'; }, 2000);
    }
  } catch (e) {
    if (!silent) {
      alert('Ошибка сохранения: ' + e.message);
      btn.disabled    = false;
      btn.textContent = 'Сохранить';
    }
  }
}

function saveOffer() { doSave(false); }

document.getElementById('btn-save').addEventListener('click', saveOffer);

// ── PDF ──

document.getElementById('btn-pdf').addEventListener('click', function() {
  var brand       = (offerRecord && offerRecord.brand) || 'aps';
  var brandFolder = { aps: 'activeplanetsports', bsc: 'bestcampsports' }[brand] || 'activeplanetsports';
  var pricesMap   = { double: 'standard', triple: 'triple', '4prices': '4prices', '5prices': '5prices' };
  var prices      = pricesMap[roomType] || 'standard';
  var url = '../pdf.html'
    + '?offer='   + encodeURIComponent(OFFER_ID)
    + '&brand='   + encodeURIComponent(brandFolder)
    + '&sport='   + encodeURIComponent(meta.sport)
    + '&manager=' + encodeURIComponent(meta.manager)
    + '&prices='  + encodeURIComponent(prices);
  window.open(url, '_blank');
});

// ── Start ──

init();
