# BACKLOG 2 — Page 11 · Training Facilities & Services

| # | Проблема | Статус | Решение | Файл |
|---|---|---|---|---|
| 1 | Высота контейнера текстовых списков не соответствует высоте содержимого — пустое место снизу или наезд на следующую секцию | ✅ Решена | `BULLET_CPL=33`, `BULLET_CALIB=1.18`, `auto_height=False`. CPL подобран эмпирически по замерам из Google Slides (Inter 9pt, cols-3, ширина колонки ≈5.54cm). `auto_height=False` обязателен — Google Slides игнорирует `spAutoFit` при импорте PPTX и не авторесайзит контейнеры. | `pptx2/11/athletics/slide11.py` |
| 2 | Подбор размера шрифта для bullet-списков | ✅ Решена | Протестированы 8pt, 9pt, 10pt. 10pt не вмещается в колонки. Финальное значение: **9pt** (`BULLET_SIZE=9`, `BULLET_CPL=33`). | `pptx2/11/athletics/slide11.py` |
