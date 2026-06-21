/* === OFFER-APPLY: применить данные оффера к странице 1 в iframe === */
/* Используется в index.html (PDF-превью) и editor.html */

function applyOfferDataToPage1(doc, offerData) {
  if (!offerData) return;
  var v = function(key) { return offerData[key] || ''; };

  var flagFile = v('f-flag-custom') || v('f-flag') || 'flag-si.svg';

  /* Лейбл оффера с флагом */
  var label = doc.querySelector('.offer-label');
  if (label) label.innerHTML = v('f-label') +
    ' <img src="img/svg-icons/flags/' + flagFile + '" style="width:18px;height:12px;border-radius:2px;flex-shrink:0;">';

  /* Главный заголовок */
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

  /* Контакты */
  var rows = doc.querySelectorAll('.c-row');
  if (rows[0]) { var a = rows[0].querySelector('a'); if(a){ a.textContent = v('f-email'); a.href = 'mailto:' + v('f-email'); } }
  if (rows[1]) { var a = rows[1].querySelector('a'); if(a){ a.textContent = v('f-web'); a.href = 'https://' + v('f-web'); } }
  if (rows[2]) {
    var cyp = rows[2].querySelector('.cyp'); if(cyp) cyp.textContent = v('f-country');
    var a = rows[2].querySelector('a'); if(a){ a.textContent = v('f-phone'); a.href = 'tel:' + v('f-phone').replace(/\s/g,''); }
  }

  /* Фото обложки */
  if (offerData.coverPhotoUrl) {
    var photo = doc.querySelector('.photo--football, .photo--swimming, .photo--athletics');
    if (photo) photo.style.backgroundImage = 'url(' + offerData.coverPhotoUrl + ')';
  }
}
