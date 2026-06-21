Все JS и CSS файлы — не более 300–500 строк; никаких инлайн-стилей и инлайн-скриптов.

Никаких инлайн SVG — только отдельными файлами.

Никаких скруглений (border-radius: 0 везде).

---

## Исключения

**Инлайн скрипт iframe-reset** — во всех шаблонах страниц допускается одна строка:
```html
<script>if(window!==window.top){document.body.style.cssText="padding:0!important;margin:0!important;display:block!important;min-height:unset!important;"}</script>
```
Нужна для корректного отображения слайда внутри iframe редактора. Выносить в отдельный файл нецелесообразно — блокирует рендер.

**border-radius в слайд-шаблонах** — в `activeplanetsports/css/main.css`, `bestcampsports/css/main.css` и обоих `print.css` допускаются ненулевые `border-radius`. Скругления там — часть дизайна слайдов (чипы, пиллы, бейджи), не интерфейс редактора.
