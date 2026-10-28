// editor-fields.js — left fields panel (buildFields + helpers)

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
  el.style.height = (el.scrollHeight + 4) + 'px';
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
    // hideWhen — скрыть поле если контрол-поле равно заданному значению
    if (f.hideWhen) {
      var hw = f.hideWhen;
      var hwVal = data[hw.field] !== undefined ? data[hw.field] : false;
      if (hwVal === hw.is) return;
    }

    // Section divider
    if (f.type === 'section') {
      var sec = document.createElement('div');
      sec.className = 'fields-section';
      sec.textContent = f.label;
      panel.appendChild(sec);
      return;
    }
    if (f.type === 'divider') {
      var div = document.createElement('div');
      div.className = 'fields-divider';
      panel.appendChild(div);
      return;
    }
    if (f.type === 'radio-toggle') {
      var rtgGroup = document.createElement('div');
      rtgGroup.className = 'field-group';
      var rtgLbl = document.createElement('label');
      rtgLbl.textContent = f.label;
      rtgGroup.appendChild(rtgLbl);
      var rtgNav = document.createElement('div');
      rtgNav.className = 'room-type-nav';
      var curVal = data[f.key] !== undefined ? data[f.key] : f.def;
      f.options.forEach(function(opt) {
        var btn = document.createElement('button');
        btn.className = 'room-type-btn' + (curVal === opt.value ? ' active' : '');
        btn.textContent = opt.label;
        btn.addEventListener('click', function() {
          if (!fieldData[pageNum]) fieldData[pageNum] = {};
          fieldData[pageNum][f.key] = opt.value;
          buildFields(pageNum);
          scheduleApply(pageNum);
          scheduleSave();
        });
        rtgNav.appendChild(btn);
      });
      rtgGroup.appendChild(rtgNav);
      panel.appendChild(rtgGroup);
      return;
    }
    if (f.type === 'fontsize') {
      var fsGroup = document.createElement('div');
      fsGroup.className = 'field-group fontsize-group';
      var fsLbl = document.createElement('label');
      fsLbl.textContent = f.label;
      var fsCtrl = document.createElement('div');
      fsCtrl.className = 'fontsize-ctrl';
      var curSize = (data[f.key] !== undefined ? data[f.key] : f.def) || f.def;
      var fsInput = document.createElement('input');
      fsInput.type = 'text';
      fsInput.className = 'fontsize-val fontsize-input';
      fsInput.value = curSize;
      var fsPx = document.createElement('span');
      fsPx.className = 'fontsize-px';
      fsPx.textContent = f.unit || 'px';
      var fsMinus = document.createElement('button');
      fsMinus.className = 'fontsize-btn';
      fsMinus.textContent = '−';
      var fsPlus = document.createElement('button');
      fsPlus.className = 'fontsize-btn';
      fsPlus.textContent = '+';
      function setFontSize(val) {
        val = Math.max(f.min !== undefined ? f.min : 20, Math.min(f.max !== undefined ? f.max : 80, val));
        fsInput.value = val;
        if (!fieldData[pageNum]) fieldData[pageNum] = {};
        fieldData[pageNum][f.key] = val;
        scheduleApply(pageNum);
        scheduleSave();
      }
      function addHoldBtn(btn, delta) {
        var holdTimer = null;
        var holdInterval = null;
        function step() {
          var cur = (fieldData[pageNum] && fieldData[pageNum][f.key] != null) ? fieldData[pageNum][f.key] : f.def;
          setFontSize(cur + delta);
        }
        function stop() {
          clearTimeout(holdTimer);
          clearInterval(holdInterval);
          holdTimer = null;
          holdInterval = null;
        }
        btn.addEventListener('mousedown', function(e) {
          if (e.button !== 0) return;
          step();
          holdTimer = setTimeout(function() {
            holdInterval = setInterval(step, 60);
          }, 400);
        });
        btn.addEventListener('mouseup', stop);
        btn.addEventListener('mouseleave', stop);
      }
      addHoldBtn(fsMinus, -1);
      addHoldBtn(fsPlus,  +1);
      fsInput.addEventListener('change', function() {
        var val = parseInt(fsInput.value, 10);
        if (!isNaN(val)) setFontSize(val);
        else fsInput.value = (fieldData[pageNum] && fieldData[pageNum][f.key] != null) ? fieldData[pageNum][f.key] : f.def;
      });
      fsCtrl.appendChild(fsMinus);
      fsCtrl.appendChild(fsInput);
      fsCtrl.appendChild(fsPx);
      fsCtrl.appendChild(fsPlus);
      fsGroup.appendChild(fsLbl);
      fsGroup.appendChild(fsCtrl);
      panel.appendChild(fsGroup);
      return;
    }

    // Hide irrelevant price fields based on room type
    if (pageNum === 2 && (P2_HIDE[roomType] || []).indexOf(f.key) !== -1) return;

    var group = document.createElement('div');
    group.className = 'field-group';

    var lbl = document.createElement('label');
    lbl.textContent = f.label + (f.size ? ' (' + f.size + ')' : '');
    var hintBadge = null;
    if (f.hint) {
      var isConfirmed = confirmedFields[pageNum] && confirmedFields[pageNum][f.key];
      hintBadge = document.createElement('span');
      hintBadge.className = 'field-hint-badge' + (isConfirmed ? ' field-hint-badge--done' : '');
      hintBadge.textContent = isConfirmed ? f.hint + ' (Done)' : f.hint;
      hintBadge.addEventListener('click', function() {
        if (!confirmedFields[pageNum]) confirmedFields[pageNum] = {};
        var nowDone = !confirmedFields[pageNum][f.key];
        if (nowDone) confirmedFields[pageNum][f.key] = true;
        else delete confirmedFields[pageNum][f.key];
        hintBadge.className = 'field-hint-badge' + (nowDone ? ' field-hint-badge--done' : '');
        hintBadge.textContent = nowDone ? f.hint + ' (Done)' : f.hint;
        scheduleSave();
      });
      lbl.appendChild(hintBadge);
    }
    group.appendChild(lbl);

    if (f.type === 'photo') {
      // ── Photo upload UI ──

      var thumb = document.createElement('img');
      thumb.className = 'upload-thumb';
      if (data[f.key]) { thumb.src = data[f.key]; thumb.style.display = 'block'; }
      else              { thumb.style.display = 'none'; }
      thumb.addEventListener('click', function() {
        if (!thumb.src) return;
        var lb = document.createElement('div');
        lb.className = 'thumb-lightbox';
        var img = document.createElement('img');
        img.src = thumb.src;
        lb.appendChild(img);
        lb.addEventListener('click', function() { document.body.removeChild(lb); });
        document.body.appendChild(lb);
      });

      var uploadBtn = document.createElement('button');
      uploadBtn.className = 'btn-upload';
      uploadBtn.textContent = '↑ Upload photo';

      var fileInput = document.createElement('input');
      fileInput.type   = 'file';
      fileInput.accept = 'image/*';
      fileInput.style.display = 'none';

      var status = document.createElement('div');
      status.className = 'upload-status';

      if (f.locked) {
        uploadBtn.disabled = true;
        var photoLockWrap = document.createElement('div');
        photoLockWrap.className = 'field-lock-wrap';
        var photoLockBtn = document.createElement('button');
        photoLockBtn.className = 'btn-field-lock';
        photoLockBtn.title = 'Разблокировать';
        var photoLockImg = document.createElement('img');
        photoLockImg.src = '../img/svg-icons/lock.svg';
        photoLockImg.alt = 'lock';
        photoLockBtn.appendChild(photoLockImg);
        photoLockBtn.addEventListener('click', function() {
          var isLocked = uploadBtn.disabled;
          uploadBtn.disabled  = !isLocked;
          libraryBtn.disabled = !isLocked;
          r2Btn.disabled      = !isLocked;
          photoLockImg.src = isLocked ? '../img/svg-icons/lock-open.svg' : '../img/svg-icons/lock.svg';
          photoLockBtn.title = isLocked ? 'Заблокировать' : 'Разблокировать';
        });
        photoLockWrap.appendChild(uploadBtn);
        photoLockWrap.appendChild(photoLockBtn);
        group.appendChild(photoLockWrap);
      }

      uploadBtn.addEventListener('click', function() { if (!uploadBtn.disabled) fileInput.click(); });

      var libraryBtn = document.createElement('button');
      libraryBtn.className = 'btn-upload btn-upload--library';
      libraryBtn.textContent = '📁 Из медиатеки';
      libraryBtn.addEventListener('click', function() {
        if (libraryBtn.disabled) return;
        openMediaLibraryPicker(f, pageNum, thumb, status, updateThumbMeta);
      });
      var r2Btn = document.createElement('button');
      r2Btn.className = 'btn-upload btn-upload--library';
      r2Btn.textContent = '📁 Каталог изображений R2';
      r2Btn.addEventListener('click', function() {
        if (r2Btn.disabled) return;
        openMediaLibraryPicker(f, pageNum, thumb, status, updateThumbMeta, 'r2');
      });
      if (f.locked) libraryBtn.disabled = true;
      if (f.locked) r2Btn.disabled = true;

      fileInput.addEventListener('change', async function() {
        var file = fileInput.files[0];
        if (!file) return;
        uploadBtn.disabled = true;
        status.textContent = 'Uploading...';
        status.className   = 'upload-status';
        try {
          var ext      = file.name.split('.').pop();
          var filename = (typeof buildMediaKey === 'function' && buildMediaKey(f, ext)) || (OFFER_ID + '/p' + pageNum + '-' + f.key + '.' + ext);
          var result   = await apiUpload(filename, file);
          var url      = result.url || result.src || '';
          if (!url) throw new Error('No URL returned');
          if (!fieldData[pageNum]) fieldData[pageNum] = {};
          fieldData[pageNum][f.key] = url;
          thumb.src           = url;
          thumb.style.display = 'block';
          updateThumbMeta(url, file.name);
          status.textContent  = 'Uploaded ✓';
          status.className    = 'upload-status upload-ok';
          applyToIframe(document.getElementById('slide-frame'), pageNum, fieldData[pageNum], meta, FIELDS[pageNum]);
          scheduleSave();
        } catch (e) {
          status.textContent = 'Error: ' + e.message;
          status.className   = 'upload-status upload-err';
        }
        if (!f.locked) uploadBtn.disabled = false;
      });

      var thumbMeta = document.createElement('div');
      thumbMeta.className = 'upload-thumb-meta';

      // Убрать фото можно всегда (в том числе выбранное из медиатеки), после подтверждения
      var removeBtn = document.createElement('button');
      removeBtn.className   = 'btn-upload btn-upload--remove';
      removeBtn.textContent = '✕ Remove photo / Убрать фото';
      removeBtn.style.display = data[f.key] ? '' : 'none';
      removeBtn.addEventListener('click', function() {
        if (!window.confirm('Вы уверены, что хотите убрать фото? / Remove this photo?')) return;
        if (fieldData[pageNum]) delete fieldData[pageNum][f.key];
        thumb.removeAttribute('src');
        thumb.style.display = 'none';
        thumbMeta.textContent = '';
        removeBtn.style.display = 'none';
        status.textContent = '';
        try {
          var slide = document.getElementById('slide-frame').contentDocument.querySelector(f.target);
          if (slide) slide.style.backgroundImage = '';
        } catch (e) { /* превью обновится при следующей загрузке страницы */ }
        scheduleSave();
      });

      function updateThumbMeta(url, fileName) {
        removeBtn.style.display = url ? '' : 'none';
        if (!url) { thumbMeta.textContent = ''; return; }
        var tmpImg = new Image();
        tmpImg.onload = function() {
          var ext = fileName ? fileName.split('.').pop().toUpperCase() : 'IMG';
          thumbMeta.textContent = fileName + '  ·  ' + tmpImg.naturalWidth + ' × ' + tmpImg.naturalHeight + ' px  ·  ' + ext;
        };
        tmpImg.src = url;
      }

      if (data[f.key]) updateThumbMeta(data[f.key], data[f.key].split('/').pop());

      group.appendChild(thumb);
      group.appendChild(thumbMeta);
      if (!f.locked) group.appendChild(uploadBtn);
      group.appendChild(libraryBtn);
      group.appendChild(r2Btn);
      group.appendChild(removeBtn);
      group.appendChild(fileInput);
      group.appendChild(status);

      // ── Inline caption (if photo has cap defined) ──
      if (f.cap) {
        (function(capDef) {
          var capLbl = document.createElement('label');
          capLbl.className = 'field-label field-cap-label';
          capLbl.textContent = 'Caption';
          var capBadge = null;
          if (capDef.hint) {
            var capConfirmed = confirmedFields[pageNum] && confirmedFields[pageNum][capDef.key];
            capBadge = document.createElement('span');
            capBadge.className = 'field-hint-badge' + (capConfirmed ? ' field-hint-badge--done' : '');
            capBadge.textContent = capConfirmed ? capDef.hint + ' (Done)' : capDef.hint;
            capBadge.addEventListener('click', function() {
              if (!confirmedFields[pageNum]) confirmedFields[pageNum] = {};
              var nowDone = !confirmedFields[pageNum][capDef.key];
              if (nowDone) confirmedFields[pageNum][capDef.key] = true;
              else delete confirmedFields[pageNum][capDef.key];
              capBadge.className = 'field-hint-badge' + (nowDone ? ' field-hint-badge--done' : '');
              capBadge.textContent = nowDone ? capDef.hint + ' (Done)' : capDef.hint;
              scheduleSave();
            });
            capLbl.appendChild(capBadge);
          }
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
            if (capBadge && confirmedFields[pageNum] && confirmedFields[pageNum][capDef.key]) {
              delete confirmedFields[pageNum][capDef.key];
              capBadge.className = 'field-hint-badge';
              capBadge.textContent = capDef.hint;
            }
            scheduleApply(pageNum);
            scheduleSave();
          });

          group.appendChild(capInput);
        })(f.cap);
      }

    } else {
      // ── Text / textarea ──
      var input = document.createElement('textarea');
      input.rows = 1;
      input.className   = 'field-input';
      input.id          = 'field-' + pageNum + '-' + f.key;
      input.value       = data[f.key] !== undefined ? data[f.key] : (typeof f.def === 'function' ? f.def(meta) : (f.def || ''));
      input.placeholder = f.label;

      setTimeout(function() { autoResize(input); }, 0);
      input.addEventListener('input', function() { autoResize(input); });

      input.addEventListener('input', function() {
        if (!fieldData[pageNum]) fieldData[pageNum] = {};
        fieldData[pageNum][f.key] = input.value;
        // Reset confirmed badge if field is changed
        if (hintBadge && confirmedFields[pageNum] && confirmedFields[pageNum][f.key]) {
          delete confirmedFields[pageNum][f.key];
          hintBadge.className = 'field-hint-badge';
          hintBadge.textContent = f.hint;
        }
        scheduleApply(pageNum);
        scheduleSave();
      });

      if (f.locked) {
        input.readOnly = true;
        input.classList.add('field-input--locked');
        var lockWrap = document.createElement('div');
        lockWrap.className = 'field-lock-wrap';
        var lockBtn = document.createElement('button');
        lockBtn.className = 'btn-field-lock';
        lockBtn.title = 'Разблокировать';
        var lockImg = document.createElement('img');
        lockImg.src = '../img/svg-icons/lock.svg';
        lockImg.alt = 'lock';
        lockBtn.appendChild(lockImg);
        lockBtn.addEventListener('click', function() {
          var isLocked = input.readOnly;
          input.readOnly = !isLocked;
          input.classList.toggle('field-input--locked', !isLocked);
          lockImg.src = isLocked ? '../img/svg-icons/lock-open.svg' : '../img/svg-icons/lock.svg';
          lockBtn.title = isLocked ? 'Заблокировать' : 'Разблокировать';
          if (isLocked) input.focus();
        });
        lockWrap.appendChild(input);
        lockWrap.appendChild(lockBtn);
        group.appendChild(lockWrap);
      } else {
        group.appendChild(input);
      }
    }

    panel.appendChild(group);
  });
}

// Поля с dynamic: true (например заголовок стр. 5) следуют за спортом, пока их не правили вручную:
// при смене спорта обновляем текст в панели, если в fieldData нет своего значения
function refreshDynamicFields() {
  Object.keys(FIELDS).forEach(function(pageNum) {
    (FIELDS[pageNum] || []).forEach(function(f) {
      if (!f.dynamic) return;
      var own = fieldData[pageNum] && fieldData[pageNum][f.key];
      var input = document.getElementById('field-' + pageNum + '-' + f.key);
      if (!input || (own != null && String(own).trim() !== '')) return;
      input.value = typeof f.def === 'function' ? f.def(meta) : (f.def || '');
      autoResize(input);
    });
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
  // Пишем локальный черновик сразу, не дожидаясь debounce-таймера для сервера
  if (typeof saveDraftLocal === 'function') saveDraftLocal();
  clearTimeout(pendingSave);
  pendingSave = setTimeout(function() { doSave(true); }, 1500);
}

// ── Выбор фото из медиатеки (picker-режим) ──

var _mediaPickerTarget = null; // { field, pageNum, thumb, status, updateThumbMeta }

// source = 'r2': открыть медиатеку сразу с фильтром «Каталог изображений R2»
function openMediaLibraryPicker(field, pageNum, thumb, status, updateThumbMeta, source) {
  var typeFolder = (typeof mediaTypeFolder === 'function') ? mediaTypeFolder() : null;
  var facility   = (typeof mediaFacilityName === 'function') ? mediaFacilityName() : null;
  var category   = field.category || 'General';

  var qs = '?picker=1&category=' + encodeURIComponent(category);
  if (source === 'r2') {
    qs = '?picker=1&source=r2';
  } else {
    if (typeFolder) qs += '&type=' + encodeURIComponent(typeFolder);
    if (meta.country) qs += '&country=' + encodeURIComponent(meta.country);
    if (meta.city)    qs += '&city=' + encodeURIComponent(meta.city);
    if (facility)     qs += '&facility=' + encodeURIComponent(facility);
  }

  _mediaPickerTarget = { field: field, pageNum: pageNum, thumb: thumb, status: status, updateThumbMeta: updateThumbMeta };
  window.open('../media-library.html' + qs, 'mediaLibraryPicker', 'width=1000,height=800');
}

window.addEventListener('message', function(e) {
  if (!e.data || e.data.source !== 'media-library' || !e.data.url) return;
  if (!_mediaPickerTarget) return;

  var t   = _mediaPickerTarget;
  var url = e.data.url;

  if (!fieldData[t.pageNum]) fieldData[t.pageNum] = {};
  fieldData[t.pageNum][t.field.key] = url;
  t.thumb.src           = url;
  t.thumb.style.display = 'block';
  t.updateThumbMeta(url, url.split('/').pop());
  t.status.textContent  = 'Выбрано из медиатеки ✓';
  t.status.className    = 'upload-status upload-ok';
  applyToIframe(document.getElementById('slide-frame'), t.pageNum, fieldData[t.pageNum], meta, FIELDS[t.pageNum]);
  scheduleSave();

  _mediaPickerTarget = null;
});
