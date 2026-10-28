// editor-panel.js — right panel (meta chips, brand/sport/country/lang/seasons)
// ── Right panel ──

function buildRightPanel() {
  // Created / modified
  var createdEl  = document.getElementById('meta-created');
  var modifiedEl = document.getElementById('meta-modified');
  if (createdEl)  createdEl.textContent  = CREATED  || '—';
  if (modifiedEl) modifiedEl.textContent = (offerRecord && offerRecord.modified) || '—';

  // Test offer toggle
  var btnTestOffer = document.getElementById('btn-test-offer');
  if (btnTestOffer) {
    btnTestOffer.classList.toggle('active', !!meta.isTest);
    btnTestOffer.addEventListener('click', function() {
      meta.isTest = !meta.isTest;
      btnTestOffer.classList.toggle('active', meta.isTest);
      scheduleSave();
    });
  }

  // Sport chips
  document.querySelectorAll('[data-sport]').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.sport === meta.sport);
    btn.addEventListener('click', function() {
      meta.sport = btn.dataset.sport;
      document.querySelectorAll('[data-sport]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.sport === meta.sport);
      });
      autoTitle();
      refreshDynamicFields();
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
        refreshDynamicFields();
        loadSlide(currentPage);
      });
      btnAddSport.parentNode.insertBefore(btn, btnAddSport);
      meta.sport = key;
      document.querySelectorAll('[data-sport]').forEach(function(b) {
        b.classList.toggle('active', b.dataset.sport === meta.sport);
      });
      autoTitle();
      refreshDynamicFields();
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
      // Обновить email/website если в них ещё дефолт другого бренда
      var BRAND_CONTACTS = {
        aps: { email: 'info@activeplanet.com', website: 'www.activeplanet.com' },
        bsc: { email: 'info@bestsportcamps.com', website: 'www.bestsportcamps.com' },
      };
      var allEmails = Object.values(BRAND_CONTACTS).map(function(b) { return b.email; });
      var allWebs   = Object.values(BRAND_CONTACTS).map(function(b) { return b.website; });
      var bc = BRAND_CONTACTS[meta.brand];
      var emailEl = document.getElementById('field-1-email');
      var webEl   = document.getElementById('field-1-website');
      if (emailEl && allEmails.indexOf(emailEl.value) !== -1) {
        emailEl.value = bc.email;
        if (!fieldData[1]) fieldData[1] = {};
        fieldData[1].email = bc.email;
      }
      if (webEl && allWebs.indexOf(webEl.value) !== -1) {
        webEl.value = bc.website;
        if (!fieldData[1]) fieldData[1] = {};
        fieldData[1].website = bc.website;
      }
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
      if (currentPage === 1) scheduleApply(1);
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

