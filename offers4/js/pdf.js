// pdf.js — генератор PDF-превью оффера

const BRAND_META = {
  activeplanetsports: {
    sports:        ['football', 'swimming', 'athletics', 'basketball'],
    managers:      ['oleg', 'diana', 'violetta', 'ruslana'],
    has13:         ['oleg', 'diana', 'violetta', 'ruslana'],
    readyManagers: ['oleg', 'diana', 'violetta', 'ruslana'],
  },
  bestcampsports: {
    sports:        ['football'],
    managers:      ['oleg', 'diana', 'violetta', 'ruslana'],
    has13:         ['oleg', 'diana', 'violetta', 'ruslana'],
    readyManagers: ['oleg', 'diana', 'violetta', 'ruslana'],
  },
};

const PRICE_FILES = {
  standard:  '02.html',
  '4prices': '02-4prices.html',
  '5prices': '02-5prices.html',
  triple:    '02triple-room.html',
};

const BRAND_LABELS   = { activeplanetsports: 'ActivePlanet Sports', bestcampsports: 'BestSportCamps' };
const SPORT_LABELS   = { football: '⚽ Football Soccer', swimming: '🏊 Swimming', athletics: '🏃 Athletics', basketball: '🏀 Basketball' };
const MANAGER_LABELS = { oleg: 'Oleg', diana: 'Diana', violetta: 'Violetta', ruslana: 'Ruslana' };
const PRICES_LABELS  = { standard: '2 цены', triple: '3 цены', '4prices': '4 цены', '5prices': '5 цен' };

const PLACEHOLDER = 'common/placeholder.html'; // SHORT_PAGE_IDS приходит из editor/js/fields.js

function getParams() {
  const p = new URLSearchParams(window.location.search);
  return {
    offer:   p.get('offer')   || '',
    brand:   p.get('brand')   || 'activeplanetsports',
    sport:   p.get('sport')   || 'football',
    manager: p.get('manager') || 'oleg',
    prices:  p.get('prices')  || 'standard',
    version: p.get('version') || 'full',
  };
}

function getSlides(state) {
  const { brand: b, sport: s, manager: m, prices } = state;
  const meta  = BRAND_META[b];
  const pf    = PRICE_FILES[prices] || '02.html';
  const ready = meta.readyManagers.includes(m);
  const slide09   = ready ? `${b}/09${m}.html` : PLACEHOLDER;
  const slide13   = ready ? `${b}/13${m}.html` : PLACEHOLDER;
  const show13    = meta.has13.includes(m) || !ready;
  const sport1011 = meta.sports.includes(s) ? s : meta.sports[0];

  const all = [
    { pageNum: 1,  src: `${b}/01-${s}.html` },
    { pageNum: 2,  src: `${b}/${pf}` },
    { pageNum: 3,  src: `${b}/03.html` },
    { pageNum: 4,  src: `${b}/04.html` },
    { pageNum: 5,  src: `${b}/05.html` },
    { pageNum: 6,  src: `${b}/06.html` },
    { pageNum: 7,  src: `${b}/07.html` },
    { pageNum: 8,  src: `${b}/08.html` },
    { pageNum: 9,  src: slide09 },
    { pageNum: 10, src: `${b}/10-${sport1011}.html` },
    { pageNum: 11, src: `${b}/11-${sport1011}.html` },
    { pageNum: 12, src: `${b}/12.html` },
    ...(show13 ? [{ pageNum: 13, src: slide13 }] : []),
  ];

  const ids = (typeof versionPageIds === 'function') ? versionPageIds(state.version) : null;
  return ids ? all.filter(sl => ids.includes(sl.pageNum)) : all;
}

function buildMeta(state) {
  const info = document.getElementById('ctrl-info');
  const rows = [
    ['Бренд / Digital Product', BRAND_LABELS[state.brand] || state.brand],
    ['Спорт',     SPORT_LABELS[state.sport]   || state.sport],
    ['Менеджер',  MANAGER_LABELS[state.manager] || state.manager],
    ['Цены',      PRICES_LABELS[state.prices]  || state.prices],
    ['Версия',    (typeof OFFER_VERSIONS !== 'undefined' && OFFER_VERSIONS[state.version]) ? OFFER_VERSIONS[state.version].label : 'Full13'],
  ];

  rows.forEach(([label, value]) => {
    const row = document.createElement('div');
    row.className = 'ctrl-row';
    row.innerHTML = `<span class="ctrl-label">${label}</span><span class="ctrl-value">${value}</span>`;
    info.appendChild(row);
  });
}

const IFRAME_RESET = [
  'body{',
  '  padding:0!important;',
  '  margin:0!important;',
  '  background:#fff!important;',
  '  display:block!important;',
  '  align-items:unset!important;',
  '  min-height:unset!important;',
  '}',
  '.frame{box-shadow:none!important;}',
].join('');

// Возвращает Promise, который резолвится массивом iframe-элементов
// (в порядке слайдов) после того, как каждый слайд полностью загружен,
// к нему применены данные полей и (для 1-й страницы) собран фон.
// Это нужно и для печати, и для последующего рендера в PPTX (html2canvas
// должен снимать «слепок» уже готового, полностью отрисованного слайда).
function buildSlides(slides, fieldData, meta) {
  const container = document.getElementById('slides');

  const donePromises = slides.map(({ pageNum, src }) => new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'page-wrap';
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = '';
    iframe.setAttribute('scrolling', 'no');
    iframe.style.width  = '595px';
    iframe.style.height = '842px';
    iframe.addEventListener('load', async () => {
      try {
        const doc = iframe.contentDocument;
        if (doc) {
          const style = doc.createElement('style');
          style.textContent = IFRAME_RESET;
          doc.head.appendChild(style);
        }
      } catch (e) { /* cross-origin — пропускаем */ }
      if (fieldData && meta && typeof applyToIframe === 'function') {
        applyToIframe(iframe, pageNum, fieldData[pageNum] || {}, meta, FIELDS[pageNum]);
      }
      // Merge photo + gradient for iOS (page 1, all sports and brands)
      if (pageNum === 1) {
        await mergePhotoCover(iframe);
      }
      try {
        const doc2 = iframe.contentDocument;
        if (doc2 && doc2.fonts && doc2.fonts.ready) {
          await doc2.fonts.ready;
        }
      } catch (e) { /* игнорируем */ }
      // Даём браузеру дорисовать кадр после всех правок выше
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      resolve(iframe);
    });
    wrap.appendChild(iframe);
    container.appendChild(wrap);
  }));

  document.getElementById('slide-count').textContent = slides.length + ' страниц';
  return Promise.all(donePromises);
}

// ── Экспорт в PPTX ──
// Каждый слайд оффера уже отрисован в отдельном iframe (595×842 CSS px,
// то же соотношение сторон, что и у A4). html2canvas делает растровый
// снимок содержимого iframe, а PptxGenJS собирает эти снимки в один файл
// .pptx — по одному изображению на весь слайд презентации.
const PPTX_PAGE_W_IN = 8.27;  // A4 portrait, дюймы
const PPTX_PAGE_H_IN = 11.69;

// Фото, загруженные менеджером через медиатеку (страницы Facility/Fields/
// Hotel/Hotel Photos/Wellness — поля типа photo с подсказкой "Fill in"),
// хранятся в Cloudflare R2 на отдельном домене (pub-....r2.dev) и
// подставляются как обычный CSS background-image (см. applyPhotos в
// apply.js). Чтобы html2canvas мог прочитать их пиксели для снимка,
// хранилище должно отдавать CORS-заголовки на анонимный запрос — иначе
// картинка просто не попадает в canvas, и на её месте остаётся пустое
// место (при этом сам файл photo отлично отображается в браузере обычным
// img/фоном — там же CORS не требуется). Поэтому заранее, как и для фото
// обложки (mergePhotoCover), сами загружаем такие фото через <img
// crossorigin="anonymous">, перерисовываем в canvas и подставляем готовый
// data:-URI вместо ссылки. Если конкретный файл отдаётся без CORS —
// изображение по-прежнему не встроится, но мы хотя бы не роняем экспорт
// целиком и оставляем понятное предупреждение в консоли.
//
// Публичный домен R2 (pub-....r2.dev) — это "Public Development URL",
// который Cloudflare прямо не рекомендует для production и на котором
// CORS-заголовки отдаются ненадёжно (см. предупреждение в самом Cloudflare
// Dashboard: "not recommended for production... Connect a custom domain").
// Поэтому вместо прямого обращения к r2.dev мы переписываем такие ссылки
// на собственный Cloudflare Worker-проксі (offer-photos-proxy), который
// читает файл из того же R2-бакета через binding и сам добавляет корректный
// Access-Control-Allow-Origin — независимо от настроек CORS на самом R2.
const R2_PUBLIC_BASE = 'https://pub-7817a8b908464dac92fff779e004895c.r2.dev/';
const R2_PROXY_BASE  = 'https://offer-photos-proxy.design-b52.workers.dev/';

function toProxiedPhotoURL(url) {
  return url.indexOf(R2_PUBLIC_BASE) === 0
    ? R2_PROXY_BASE + url.slice(R2_PUBLIC_BASE.length)
    : url;
}

// opts.format: 'jpeg' (по умолчанию, для полноразмерных фото — меньше вес)
// или 'png' (для мелких UI-иконок/флагов — нужна прозрачность, у JPEG её нет).
// opts.width/height: принудительный размер канвы (иначе — натуральный размер
// картинки); для маленьких SVG-иконок рендерим с запасом по пикселям, чтобы
// не размылось при увеличении в PPTX.
function loadImageAsDataURL(url, opts) {
  opts = opts || {};
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width  = opts.width  || img.naturalWidth  || img.width;
        canvas.height = opts.height || img.naturalHeight || img.height;
        if (!canvas.width || !canvas.height) { reject(new Error('empty image')); return; }
        const ctx = canvas.getContext('2d');
        // CSS-эффекты (filter/opacity), которые обычно применяет сам браузер
        // при показе <img>, при таком «ручном» перерисовывании в canvas не
        // копируются сами по себе — если элемент их использует, печём прямо
        // в пиксели здесь же (ctx поддерживает тот же синтаксис filter, что
        // и CSS), иначе итоговая картинка будет неверного цвета/прозрачности.
        if (opts.filter) ctx.filter = opts.filter;
        if (opts.opacity != null && opts.opacity !== 1) ctx.globalAlpha = opts.opacity;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(opts.format === 'png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.92));
      } catch (e) { reject(e); }
    };
    img.onerror = () => reject(new Error('image failed to load'));
    img.src = url;
  });
}

// html2canvas у некоторых версий ненадёжно рендерит <img src="*.svg">
// (часть SVG-иконок остаётся пустой/закрашенной плейсхолдером — например
// иконка телефона и флаги стран на странице контактов), хотя в самом
// браузере эти же файлы отображаются корректно. Растровые PNG-логотипы и
// фото это не затрагивает. Поэтому подменяем такие <img> на растровый
// data:-URI ДО снимка — рендерим их тем же браузером через <img>+canvas
// (то есть тем самым native SVG-рендерером, что уже правильно показывает
// картинку на странице), так что визуально ничего не меняется.
async function inlineSvgImgElements(doc) {
  const win = doc.defaultView;
  const imgs = Array.prototype.filter.call(doc.querySelectorAll('img'), (img) => {
    const src = img.getAttribute('src') || '';
    return src && src.indexOf('data:') !== 0 && /\.svg(\?|#|$)/i.test(src);
  });
  await Promise.all(imgs.map(async (img) => {
    const url = img.src; // .src (не getAttribute) — уже абсолютный URL
    const rect = img.getBoundingClientRect();
    const w = Math.max(1, Math.round((rect.width  || img.naturalWidth  || 24) * 3));
    const h = Math.max(1, Math.round((rect.height || img.naturalHeight || 24) * 3));
    // Некоторые иконки красятся под тёмный фон через CSS (например
    // .ico { filter:invert(1); opacity:.6 } у иконок email/сайта/телефона в
    // шапке страницы 1) — html2canvas не всегда умеет повторить filter, тогда
    // иконка рисуется в исходном (тёмном) цвете и на тёмном фоне становится
    // еле видной серой кляксой. Печём filter/opacity прямо в саму картинку.
    const cs = win.getComputedStyle(img);
    const cssFilter = cs.filter && cs.filter !== 'none' ? cs.filter : null;
    const cssOpacity = parseFloat(cs.opacity);
    try {
      const dataUrl = await loadImageAsDataURL(url, {
        format: 'png', width: w, height: h,
        filter: cssFilter,
        opacity: isNaN(cssOpacity) ? 1 : cssOpacity,
      });
      img.src = dataUrl;
      // filter/opacity уже «впечены» в картинку выше — обнуляем CSS-версии,
      // чтобы html2canvas не применил их ещё раз поверх готового результата.
      if (cssFilter) img.style.setProperty('filter', 'none', 'important');
      if (!isNaN(cssOpacity) && cssOpacity !== 1) img.style.setProperty('opacity', '1', 'important');
    } catch (e) {
      console.warn('[exportPPTX] Не удалось встроить SVG-иконку в PPTX:', url);
    }
  }));
}

async function inlineRemoteBackgroundPhotos(doc) {
  const els = Array.prototype.filter.call(doc.querySelectorAll('*'), (el) => {
    return el.style && el.style.backgroundImage && /^url\(/i.test(el.style.backgroundImage.trim());
  });

  await Promise.all(els.map(async (el) => {
    const m = el.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/i);
    if (!m) return;
    let url = m[1];
    if (url.indexOf('data:') === 0) return; // уже встроено (например, обложка через mergePhotoCover)
    try { url = new URL(url, doc.baseURI).href; } catch (e) { /* оставляем как есть */ }
    const proxiedUrl = toProxiedPhotoURL(url);
    try {
      const dataUrl = await loadImageAsDataURL(proxiedUrl);
      el.style.backgroundImage = 'url("' + dataUrl + '")';
    } catch (e) {
      console.warn('[exportPPTX] Не удалось встроить фото в PPTX (вероятно, на источнике не настроен CORS):', proxiedUrl);
    }
  }));
}

// ── Редактируемый текст ──
// Простой скриншот слайда даёт нередактируемую картинку — весь текст
// «вплавлен» в пиксели. Чтобы текст можно было редактировать прямо в
// PowerPoint, мы: 1) находим на странице текстовые «блоки» (эвристикой по
// геометрии, см. ниже), 2) для каждого считываем шрифт/цвет/позицию и
// добавляем как настоящий текстовый объект slide.addText(), 3) прячем
// оригинальный текст (visibility:hidden — не влияет на раскладку) перед
// снимком фона, чтобы он не задвоился под текстовым блоком, и возвращаем
// видимость обратно сразу после снимка.
const PX_PER_INCH = 595 / PPTX_PAGE_W_IN; // ≈ 71.95 — тот же масштаб, что и у слайда целиком

function rgbToHex(rgbStr) {
  const m = (rgbStr || '').match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = m[1].split(',').map((s) => parseFloat(s));
  if (parts.length === 4 && parts[3] === 0) return null; // полностью прозрачный
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return (toHex(parts[0]) + toHex(parts[1]) + toHex(parts[2])).toUpperCase();
}

function isExcludedTextTag(tag) {
  return ['img', 'svg', 'br', 'script', 'style', 'canvas', 'iframe'].indexOf(tag) !== -1;
}

function visibleElementChildren(win, el) {
  return Array.prototype.filter.call(el.children, (c) => {
    const tag = c.tagName.toLowerCase();
    if (isExcludedTextTag(tag)) return false;
    const cs = win.getComputedStyle(c);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  });
}

function hasDirectText(el) {
  return Array.prototype.some.call(el.childNodes, (n) => n.nodeType === 3 && n.textContent.trim() !== '');
}

// «Дети на разных строках» (разный вертикальный диапазон = разные визуальные
// строки/блоки — их нужно развернуть в отдельные текстовые блоки) против
// «дети в одной строке» (например, цветные <span> внутри заголовка — это
// один текстовый блок с несколькими «прогонами» форматирования).
function childrenAreStacked(kids) {
  if (kids.length < 2) return false;
  const rects = kids.map((k) => k.getBoundingClientRect());
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (overlap <= 0) return true;
    }
  }
  return false;
}

// Не давать «не-стековым» (в один визуальный ряд) детям слипаться в один
// блок, если это на самом деле не строчные прогоны текста (span/a/b/…),
// а колонки блочной вёрстки (например, два <div> рядом — «Duration» и
// «Group» или карточки-«пилюли») — их нужно разбирать по отдельности.
const INLINE_RUN_TAGS = ['span', 'a', 'b', 'i', 'em', 'strong', 'small', 'sub', 'sup', 'u'];
function looksLikeInlineRun(el) {
  return INLINE_RUN_TAGS.indexOf(el.tagName.toLowerCase()) !== -1;
}

// Тег — ненадёжный сигнал «это один текстовый прогон»: в этой вёрстке
// <span> используется не только для цветных слов внутри заголовка
// (.h-accent-blue — действительно один прогон текста), но и как ячейка
// flex/grid-раскладки (например .c-icon + .c-label — иконка и подпись
// «Email» рядом в строке .contact-row: display:flex). Раньше оба span
// считались «строчными прогонами» и склеивались в один блок, у которого
// общий bounding rect начинался от иконки — а реального текста внутри
// была только подпись. В PPTX подпись «Email» печаталась начиная от
// координат иконки и наезжала на неё. Поэтому если раскладку детей задаёт
// сам браузер через flex/grid (а не естественный текстовый поток), это
// однозначно отдельные ячейки, а не куски одной фразы — даже если тег span.
function isFlexOrGridContainer(win, el) {
  const display = win.getComputedStyle(el).display;
  return display === 'flex' || display === 'inline-flex' || display === 'grid' || display === 'inline-grid';
}

function collectTextRegions(doc) {
  const win = doc.defaultView;
  const regions = [];
  function walk(el) {
    const kids = visibleElementChildren(win, el);
    const directText = hasDirectText(el);
    if (kids.length === 0) {
      if (directText) regions.push(el);
      return;
    }
    if (directText) { regions.push(el); return; } // смешанный текст+теги — один блок целиком
    if (kids.length === 1) { walk(kids[0]); return; } // просто обёртка — идём глубже
    const stacked = childrenAreStacked(kids);
    const allInlineLike = kids.every(looksLikeInlineRun) && !isFlexOrGridContainer(win, el);
    if (stacked || !allInlineLike) {
      kids.forEach(walk); // разные строки ИЛИ блочные/flex-колонки — разбираем по отдельности
    } else if (el.textContent && el.textContent.trim() !== '') {
      regions.push(el); // строчные прогоны в одну строку — единый блок с разными «прогонами»
    }
  }
  walk(doc.body);
  return regions;
}

// Раньше перед фоновым снимком мы прятали весь элемент региона целиком
// (visibility:hidden), чтобы исходный текст не задвоился под новым
// текстовым блоком PPTX. Но у некоторых блоков (например «24/7 online
// support…» — .support-v2) текст лежит ПРЯМО в том же элементе, который
// несёт декоративный фон/рамку (background/border-left) — целиком пряча
// такой элемент, мы прятали вместе с текстом и его фон, и на фоновом
// снимке от цветного «плашки»-блока не оставалось вообще ничего. Поэтому
// прячем только сам текст — красим его (и всех потомков, у которых мог
// быть свой явный color, например разноцветные «прогоны» в заголовке) в
// прозрачный, а background/border/padding элемента остаются как есть.
function hideRegionText(el) {
  const nodes = [el].concat(Array.prototype.slice.call(el.querySelectorAll('*')));
  const prevColors = nodes.map((n) => n.style.getPropertyValue('color'));
  nodes.forEach((n) => n.style.setProperty('color', 'transparent', 'important'));
  return { nodes: nodes, prevColors: prevColors };
}

function restoreRegionText(state) {
  state.nodes.forEach((n, i) => {
    if (state.prevColors[i]) n.style.setProperty('color', state.prevColors[i]);
    else n.style.removeProperty('color');
  });
}

function computeRunOptions(win, el) {
  const cs = win.getComputedStyle(el);
  const opts = {};
  const color = rgbToHex(cs.color);
  if (color) opts.color = color;
  const weight = parseInt(cs.fontWeight, 10);
  if (!isNaN(weight) && weight >= 600) opts.bold = true;
  if (cs.fontStyle === 'italic') opts.italic = true;
  // Некоторые блоки содержат «прогон» с отдельным, отличным от остального
  // блока кеглем — например мелкий серый значок валюты «€» перед крупной
  // ценой (.price-currency 20px внутри .price-amount 44px). Раньше кегль
  // задавался только один раз на весь текстовый блок (по родителю), и «€»
  // выходил раздутым до размера самой цены. Считаем размер на каждом
  // «прогоне» отдельно — PptxGenJS поддерживает свой fontSize на каждый run.
  const fontSizePx = parseFloat(cs.fontSize);
  if (!isNaN(fontSizePx)) opts.fontSize = Math.max(6, Math.round(fontSizePx * 72 / PX_PER_INCH));
  return opts;
}

// Многие лейблы дизайна (Duration, Accommodation, Meal Plan…) в HTML
// записаны обычным регистром, а капсом показываются только через CSS
// text-transform: uppercase/lowercase/capitalize. Мы читаем «сырой»
// textContent, поэтому без этого текст в PPTX окажется в оригинальном
// регистре — визуально не соответствуя дизайну.
function applyTextTransform(text, transform) {
  switch (transform) {
    case 'uppercase':  return text.toUpperCase();
    case 'lowercase':  return text.toLowerCase();
    case 'capitalize': return text.replace(/\b\w/g, (c) => c.toUpperCase());
    default:           return text;
  }
}

// Разбирает содержимое текстового блока на «прогоны» (runs) — сохраняем
// разное форматирование внутри одного блока (например, синее/оранжевое
// слово в заголовке) и переводим <br> в разрыв строки.
function extractRuns(win, regionEl, baseOptions) {
  const runs = [];
  function walkNode(node, inheritedOptions) {
    if (node.nodeType === 3) {
      // HTML-разметка отформатирована с отступами — переносы строк и серии
      // пробелов между тегами надо схлопывать в один пробел, как это делает
      // сам браузер при отрисовке, иначе в PPTX попадут сырые "\n        ".
      // getComputedStyle уже учитывает наследование, поэтому transform
      // родителя текстового узла — это финальное реальное значение.
      const parentEl = node.parentElement || regionEl;
      const transform = win.getComputedStyle(parentEl).textTransform;
      const t = applyTextTransform(node.textContent.replace(/\s+/g, ' '), transform);
      if (t !== '') runs.push({ text: t, options: Object.assign({}, inheritedOptions) });
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'br') {
      if (runs.length) runs[runs.length - 1].options.breakLine = true;
      else runs.push({ text: '', options: Object.assign({}, inheritedOptions, { breakLine: true }) });
      return;
    }
    if (isExcludedTextTag(tag)) return;
    const childOptions = Object.assign({}, inheritedOptions, computeRunOptions(win, node));
    Array.prototype.forEach.call(node.childNodes, (child) => walkNode(child, childOptions));
  }
  Array.prototype.forEach.call(regionEl.childNodes, (child) => walkNode(child, baseOptions));
  if (!runs.length) {
    const transform = win.getComputedStyle(regionEl).textTransform;
    const text = applyTextTransform((regionEl.textContent || '').replace(/\s+/g, ' ').trim(), transform);
    return [{ text: text, options: baseOptions }];
  }
  // Убираем полностью пустые пробельные «прогоны» на самом старте/конце блока
  while (runs.length && runs[0].text.trim() === '' && !runs[0].options.breakLine) runs.shift();
  while (runs.length > 1 && runs[runs.length - 1].text.trim() === '') runs.pop();
  return runs;
}

// Считывает геометрию/стиль текстовых блоков ДО любых модификаций DOM
// (чтения не должны зависеть друг от друга — сначала все measure, потом все mutate).
function buildTextSpecs(doc) {
  const win = doc.defaultView;
  const regions = collectTextRegions(doc);
  const specs = [];
  regions.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const cs = win.getComputedStyle(el);

    // getBoundingClientRect() — это border-box (внешний край рамки), а не
    // рамка контента. Для большинства регионов текст лежит во вложенном
    // ребёнке без своего padding, так что это не заметно — но когда текст
    // лежит ПРЯМО в элементе с собственным padding (например .support-v2:
    // «24/7 online support…» с padding:12px 16px внутри цветной плашки),
    // рамка региона совпадала с внешним краем плашки, и новый текст в PPTX
    // печатался вплотную к левому краю/рамке — без внутреннего отступа,
    // будто прилип к border-left. Отступаем на реальный padding элемента.
    const padLeft   = parseFloat(cs.paddingLeft)   || 0;
    const padTop    = parseFloat(cs.paddingTop)    || 0;
    const padRight  = parseFloat(cs.paddingRight)  || 0;
    const padBottom = parseFloat(cs.paddingBottom) || 0;
    const contentLeft   = rect.left + padLeft;
    const contentTop    = rect.top  + padTop;
    const contentWidth  = Math.max(0, rect.width  - padLeft - padRight);
    const contentHeight = Math.max(0, rect.height - padTop  - padBottom);

    const baseOptions = computeRunOptions(win, el);
    const runs = extractRuns(win, el, baseOptions);
    const fontFamily = (cs.fontFamily || '').split(',')[0].replace(/["']/g, '').trim();
    const fontSizePx = parseFloat(cs.fontSize) || 14;
    const align = { left: 'left', right: 'right', center: 'center', justify: 'justify' }[cs.textAlign] || 'left';

    // PowerPoint у пользователя почти наверняка подменит веб-шрифт (Inter,
    // Playfair Display и т.п. обычно не установлены локально) на более
    // широкий системный — при точной по пикселям ширине/высоте блока текст
    // может перенестись на лишнюю строку и наехать на соседний блок. Даём
    // небольшой запас по размеру и просим PowerPoint само уменьшать кегль,
    // если текст всё равно не помещается (fit:'shrink'), вместо переполнения.
    //
    // Запас по ширине раньше всегда вычитался пополам из X (симметричное
    // расширение блока в обе стороны) — для широких, на всю колонку,
    // блоков (например длинные абзацы рядом с маркером-точкой слева) это
    // сдвигало левый край текста ЗА пределы исходного отступа и текст
    // наезжал на соседний элемент слева (буллет/номер шага/соседнюю
    // колонку). Для лево-выровненного текста (подавляющее большинство
    // блоков) запас безопаснее добавлять только справа, не трогая left —
    // это никогда не наедет на то, что стоит слева. Симметричный сдвиг
    // оставляем только для центрированного текста, где по краям обычно
    // нет соседних элементов вплотную.
    const wIn = (contentWidth  / PX_PER_INCH) * 1.06;
    const hIn = (contentHeight / PX_PER_INCH) * 1.3;
    const extraW = wIn - contentWidth / PX_PER_INCH;
    let xIn = contentLeft / PX_PER_INCH;
    if (align === 'center') {
      xIn -= extraW / 2;
    } else if (align === 'right') {
      xIn -= extraW; // растим влево, чтобы не съехать за правый край
    }

    specs.push({
      el: el,
      runs: runs,
      options: {
        x: xIn,
        y: contentTop / PX_PER_INCH,
        w: wIn,
        h: hIn,
        fontSize: Math.max(6, Math.round(fontSizePx * 72 / PX_PER_INCH)),
        fontFace: fontFamily || undefined,
        align: align,
        valign: 'top',
        margin: 0,
        wrap: true,
        fit: 'shrink',
        lineSpacingMultiple: 1,
        color: baseOptions.color,
        bold: !!baseOptions.bold,
        italic: !!baseOptions.italic,
      },
    });
  });

  // Запас по высоте (1.3×) нужен многострочным блокам (заголовок с
  // несколькими цветными «прогонами» и т.п.), чтобы при более широком
  // системном шрифте PowerPoint строка не обрезалась — но для высоких
  // блоков этот запас в абсолютных дюймах может оказаться больше, чем
  // реальный зазор до следующего блока под ним, и autofit («сжать текст
  // по рамке») тогда попросту не срабатывает: раз в раздутой рамке текст
  // и так помещается на исходный кегль, PowerPoint его не уменьшает — и
  // текст своей естественной высotой заезжает на соседний блок ниже.
  // Поэтому здесь высоту каждой рамки подрезаем так, чтобы она не
  // заходила за верх ближайшего блока под ней в той же колонке (по
  // пересечению X) — запас остаётся, но никогда не «съедает» чужое место.
  specs.forEach((spec) => {
    const a = spec.options;
    let minNextTop = Infinity;
    specs.forEach((other) => {
      if (other === spec) return;
      const b = other.options;
      if (b.y <= a.y) return; // интересуют только блоки НИЖЕ текущего
      const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      if (overlapX <= 0) return; // не пересекаются по горизонтали — не сосед по колонке
      if (b.y < minNextTop) minNextTop = b.y;
    });
    if (minNextTop !== Infinity) {
      const maxH = minNextTop - a.y;
      if (maxH > 0 && a.h > maxH) a.h = maxH;
    }
  });

  return specs;
}

async function exportPPTX(iframes, state) {
  if (typeof html2canvas !== 'function' || typeof PptxGenJS !== 'function') {
    alert('Не удалось загрузить библиотеки для экспорта в PPTX. Обновите страницу и попробуйте снова.');
    return;
  }

  // При открытии файла напрямую (двойной клик, file://…) браузер блокирует
  // доступ к содержимому соседних HTML-файлов в iframe — это ограничение
  // безопасности самого браузера для протокола file:, обойти его кодом
  // нельзя. Печать в PDF при этом не страдает (работает визуально, без
  // доступа к DOM iframe), поэтому раньше могло казаться, что всё работает.
  if (window.location.protocol === 'file:') {
    alert(
      'Экспорт в PPTX не работает при открытии файла напрямую (file://).\n\n' +
      'Браузер блокирует доступ к содержимому соседних HTML-страниц оффера ' +
      'при таком запуске — это ограничение безопасности, а не ошибка.\n\n' +
      'Запустите проект через локальный сервер, например:\n' +
      '  npx serve .\n' +
      'или\n' +
      '  python -m http.server 8000\n\n' +
      'и откройте pdf.html по адресу http://localhost:.../pdf.html ' +
      '(или через боевой/опубликованный адрес сайта). Печать в PDF ' +
      'этому ограничению не подвержена и продолжит работать как раньше.'
    );
    return;
  }

  const btnPptx  = document.getElementById('btn-pptx');
  const btnPrint = document.getElementById('btn-print');
  const statusEl = document.getElementById('slide-count');
  const originalBtnHTML = btnPptx.innerHTML;
  const originalStatus  = statusEl.textContent;

  btnPptx.disabled  = true;
  btnPrint.disabled = true;

  try {
    const pptx = new PptxGenJS();
    pptx.defineLayout({ name: 'OFFER_A4', width: PPTX_PAGE_W_IN, height: PPTX_PAGE_H_IN });
    pptx.layout = 'OFFER_A4';

    let addedCount = 0;

    for (let i = 0; i < iframes.length; i++) {
      const iframe = iframes[i];
      btnPptx.textContent = `Rendering ${i + 1}/${iframes.length}…`;
      statusEl.textContent = `PPTX: page ${i + 1} of ${iframes.length}`;

      const doc = iframe.contentDocument;
      if (!doc || !doc.body) continue; // недоступный (cross-origin) кадр — пропускаем

      // html2canvas клонирует документ через document.open()/write() во
      // временный about:blank iframe — из-за этого относительные пути
      // (href="css/main.css" и т.п.) могут резолвиться не от каталога
      // страницы слайда, а от корня сайта, и стили просто не подгружаются.
      // Поэтому заранее разворачиваем href/src в уже готовые абсолютные URL.
      doc.querySelectorAll('link[rel="stylesheet"]').forEach((l) => { l.setAttribute('href', l.href); });
      doc.querySelectorAll('img').forEach((img) => { img.setAttribute('src', img.src); });

      // Фото из медиатеки (R2, отдельный домен) — встраиваем как data:URI,
      // иначе html2canvas не сможет прочитать их пиксели без CORS (см.
      // комментарий у inlineRemoteBackgroundPhotos выше).
      await inlineRemoteBackgroundPhotos(doc);

      // Иконки/флаги (<img src="*.svg">) — html2canvas ненадёжно рисует их
      // напрямую (см. комментарий у inlineSvgImgElements выше), поэтому
      // подменяем на растровый data:URI до снимка.
      await inlineSvgImgElements(doc);

      // Сначала считываем текстовые блоки (пока всё видимо и раскладка не
      // тронута), потом прячем их для фонового снимка, потом возвращаем —
      // иначе на фоне текст задвоится под текстовыми блоками PPTX.
      const textSpecs = buildTextSpecs(doc);
      const hideStates = textSpecs.map((s) => hideRegionText(s.el));

      let canvas;
      try {
        canvas = await html2canvas(doc.body, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          width: 595,
          height: 842,
          windowWidth: 595,
          windowHeight: 842,
        });
      } finally {
        hideStates.forEach(restoreRegionText);
      }

      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const slide = pptx.addSlide();
      slide.addImage({ data: dataUrl, x: 0, y: 0, w: PPTX_PAGE_W_IN, h: PPTX_PAGE_H_IN });

      textSpecs.forEach((spec) => {
        try {
          slide.addText(spec.runs, spec.options);
        } catch (e) {
          console.warn('[exportPPTX] Не удалось добавить редактируемый текстовый блок:', e);
        }
      });

      addedCount++;
    }

    if (addedCount === 0) {
      throw new Error('Не удалось получить содержимое ни одной страницы оффера (0 из ' + iframes.length + ').');
    }

    const namePart = (state.offer || 'offer').replace(/[^a-zA-Z0-9_-]+/g, '_');
    await pptx.writeFile({ fileName: `${namePart}-${state.brand}-${state.sport}.pptx` });
  } catch (e) {
    console.error('[exportPPTX] failed:', e);
    alert('Не удалось сформировать PPTX: ' + (e && e.message ? e.message : e));
  } finally {
    btnPptx.disabled  = false;
    btnPrint.disabled = false;
    btnPptx.innerHTML = originalBtnHTML;
    statusEl.textContent = originalStatus;
  }
}

// ── TEST: merge photo + gradient for iOS (slide 1 / football only) ──

async function mergePhotoCover(iframe) {
  try {
    const doc = iframe.contentDocument;
    if (!doc) return;

    const photoEl = doc.querySelector('.photo');
    if (!photoEl) return;

    // Get background image URL
    const bgImg = doc.defaultView.getComputedStyle(photoEl).backgroundImage;
    const match = bgImg.match(/url\(["']?([^"')]+)["']?\)/);
    if (!match) return;

    let imgUrl = match[1];
    if (!imgUrl.startsWith('http')) {
      imgUrl = new URL(imgUrl, iframe.src).href;
    }
    imgUrl = toProxiedPhotoURL(imgUrl);

    // Load image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = imgUrl; });

    // Draw photo + gradients on canvas
    const W = 595, H = 842;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(img, 0, 0, W, H);

    // gradient 1: to top (bottom dark)
    const g1 = ctx.createLinearGradient(0, H, 0, 0);
    g1.addColorStop(0,    'rgba(6,14,22,1)');
    g1.addColorStop(0.20, 'rgba(6,14,22,0.99)');
    g1.addColorStop(0.38, 'rgba(6,14,22,0.88)');
    g1.addColorStop(0.54, 'rgba(6,14,22,0.55)');
    g1.addColorStop(0.68, 'rgba(6,14,22,0.15)');
    g1.addColorStop(0.82, 'rgba(6,14,22,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    // gradient 2: to bottom (top dark)
    const g2 = ctx.createLinearGradient(0, 0, 0, H);
    g2.addColorStop(0,    'rgba(6,14,22,0.82)');
    g2.addColorStop(0.18, 'rgba(6,14,22,0.4)');
    g2.addColorStop(0.36, 'rgba(6,14,22,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Replace background and hide overlay
    photoEl.style.backgroundImage = `url('${canvas.toDataURL('image/jpeg', 0.92)}')`;
    const overlayEl = doc.querySelector('.overlay');
    if (overlayEl) overlayEl.style.display = 'none';

  } catch (e) {
    console.warn('[mergePhotoCover] failed, keeping original layers:', e);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const state  = getParams();

  let fieldData = {};
  let offerRecord = null;
  let meta = {
    sport:   state.sport,
    country: '',
    manager: state.manager,
    brand:   state.brand,
    lang:    '',
    version: state.version,
  };

  if (state.offer) {
    try {
      const record = await apiGet(state.offer);
      offerRecord = record;
      if (record && record.data) {
        fieldData = safeParseJSON(record.data);
      }
      if (record) {
        meta = {
          sport:   record.sport   || state.sport,
          country: record.country || '',
          manager: record.manager || state.manager,
          brand:   record.brand   || state.brand,
          lang:    record.lang    || '',
        };
        if (record.version) state.version = record.version;
        meta.version = state.version;
      }
    } catch (e) { /* продолжаем без данных */ }
  }

  if (state.offer) document.title = state.offer;

  const slides = getSlides(state);

  buildMeta(state);
  if (typeof renderOfferInfo === 'function') renderOfferInfo(offerRecord);
  const slideFrames = await buildSlides(slides, fieldData, meta);

  document.getElementById('btn-print').addEventListener('click', () => window.print());
  document.getElementById('btn-pptx').addEventListener('click', () => exportPPTX(slideFrames, state));
  document.getElementById('btn-download').addEventListener('click', () => {
    downloadOfferBackup(state.offer, offerRecord, fieldData, document.getElementById('btn-download'),
      document.getElementById('download-status'));
  });
  setupBackupImport(document.getElementById('btn-import'), document.getElementById('import-file'),
    document.getElementById('import-status'));
  const editorUrl = state.offer
    ? 'editor/editor.html?offer=' + encodeURIComponent(state.offer)
    : 'editor/editor.html';
  document.getElementById('btn-back').href = editorUrl;

  // PPTX-экспорту нужен JS-доступ к содержимому соседних HTML-файлов —
  // при открытии страницы напрямую (file://) браузер этого не даёт
  // (ограничение безопасности), поэтому предупреждаем сразу, не дожидаясь
  // клика. На печать в PDF это не влияет — она работает и через file://.
  if (window.location.protocol === 'file:') {
    const btnPptx = document.getElementById('btn-pptx');
    btnPptx.title = 'Откройте страницу через http(s):// (локальный сервер или боевой адрес сайта), чтобы экспорт в PPTX заработал';
    btnPptx.style.opacity = '0.6';
  }
});
