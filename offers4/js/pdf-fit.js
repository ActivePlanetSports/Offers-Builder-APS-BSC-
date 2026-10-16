// pdf-fit.js — масштаб страниц PDF-превью под ширину экрана (телефоны и планшеты)

const PAGE_W = 595;            // ширина страницы оффера, px
const WIDE_MIN = 900;          // с этой ширины справа панель управления
const SIDE_WIDE = 300;         // панель 244 + отступы
const SIDE_NARROW = 24;        // боковые отступы на узких экранах

// Коэффициент масштаба в CSS-переменную --s (не больше 1: увеличивать страницы не нужно)
function fitSlides() {
  const width = document.documentElement.clientWidth;
  const side  = width >= WIDE_MIN ? SIDE_WIDE : SIDE_NARROW;
  const scale = Math.max(0.3, Math.min(1, (width - side) / PAGE_W));
  document.documentElement.style.setProperty('--s', scale.toFixed(4));
}

window.addEventListener('resize', fitSlides);
window.addEventListener('orientationchange', fitSlides);
fitSlides();
