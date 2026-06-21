# BACKLOG — Page 11 · Training Facilities & Services

Варианты: **athletics** (базовый), **swimming** (импортирует из athletics), **football** (отдельный файл).

---

## Что сделано

| Этап | Что | Файл / итог |
|---|---|---|
| 1 | Созданы папки 11/athletics/, 11/football/, 11/swimming/ | 11/ |
| 2 | v1 (2026-05-22): первая сборка athletics. cols-3, кастомная шапка, sec-label + sub-label + bullets. | slide11.py (athletics) v1 |
| 3 | Калибровка плотности: 11pt → 10pt → 9pt → 8pt; calib 1.35 → 1.40 → 1.55 → 1.65. Итог v5: 8pt × lh 130 × CALIB 1.65 → 4.5% запас снизу в LibreOffice. | версии v1–v5 |
| 4 | v1 (2026-05-23): football, swimming созданы как порты athletics. | slide11.py (football/swimming) v1 |
| 5 | 2026-05-24: футер исправлен во всех 3 вариантах — короткая линия + номер на одном уровне (как light_frame / стр 12-13). | все три v2 |
| 6 | 2026-05-24: убрана stretch-логика (extra_gap, _measure_col, _count_gaps) — она растягивала пробелы между секциями, что воспринималось как лишнее пространство. | все три v2 |
| 7 | 2026-05-24: BULLET_CALIB снижен с 1.65 → 1.35 (athletics/swimming). Убраны пустые зоны между подсекциями. | v2 |
| 8 | 2026-05-24: добавлен параметр `min_box_height=True` в `bullets()` (text.py). При включении — начальная высота textbox = 0.1cm, `spAutoFit` вырастает до ровно высоты текста. BULLET_CALIB=1.0 для оценки y-advance под Inter/Google Slides. Применено к athletics + swimming. | text.py + athletics v3 |

---

## Текущее состояние

### Athletics & Swimming (на согласовании)

**Статус: 🟡 НА СОГЛАСОВАНИИ**

Применён подход `min_box_height=True` + `BULLET_CALIB=1.0`:
- Каждый bullet-textbox создаётся с высотой 0.1cm + `spAutoFit` → Google Slides автоматически вырастит box до точной высоты текста (Inter).
- `BULLET_CALIB=1.0` используется только для оценки y-advance между секциями (не для размера box).
- LibreOffice-превью выглядит с overlap (DejaVu крупнее Inter) — это ожидаемо; canonical reference — Google Slides.

**Ожидает проверки:** загрузить `slide-11-athletics.pptx` и `slide-11-swimming.pptx` в Google Slides и подтвердить, что:
1. Текстовые блоки плотно прилегают к содержимому (нет пустого места ниже текста)
2. Между секциями есть видимый отступ (SEC_GAP = 0.25cm, SUB_GAP = 0.08cm)
3. Нет наложений между секциями

Если в Google Slides есть overlap → поднять BULLET_CALIB в athletics/slide11.py (шаг 0.1, тест повторить).
Если пробелы всё ещё велики → снизить BULLET_CALIB или уменьшить bottom_pad_cm.

### Football (заморожен, не тестировался)

BULLET_CALIB=1.35, `min_box_height` не применён. Ждёт решения по athletics как эталону.

---

## Параметры layout (актуальные, v3)

| Элемент | Параметр | Примечание |
|---|---|---|
| HDR_PAD_TOP | Cm(0.849) | 24px |
| COL_GAP | Cm(0.635) | 18px между колонками |
| SEC_GAP | Cm(0.25) | между секциями |
| SUB_GAP | Cm(0.08) | между подсекциями |
| SEC_LABEL_PB | Cm(0.10) | паддинг до hline |
| SEC_LABEL_MB | Cm(0.12) | после hline до буллетов |
| SUB_LABEL_MB | Cm(0.05) | после sub-label до буллетов |
| BODY_PT | Cm(0.85) | от шапки до контента |
| **BULLET_SIZE** | **8pt** | минимум для atletika col2 |
| **BULLET_LH** | **130%** | |
| **BULLET_CPL** | **50** | при col_w ≈ 5.5cm × Inter 8pt |
| **BULLET_CALIB** | **1.0 (athletics/swimming)** / 1.35 (football) | CALIB=1.0 только для y-tracking |
| **min_box_height** | **True (athletics/swimming)** / False (football) | box height = 0.1cm → spAutoFit |

---

## Структура данных (col2 — самая плотная)

Athletics col2: 1 sec-label + **6 sub-label** + **30 буллетов** (рекорд плотности оффера).
Swimming col2: 1 sec-label + **4 sub-label** + **25 буллетов**.
Football col2: 1 sec-label + **5 sub-label** + **25 буллетов**.

---

## Открытые вопросы

| # | Проблема | Статус |
|---|---|---|
| 11.1 | Вынести `_camp_header` из slide10/slide11 в общий модуль (сейчас дублируется 3×) | TODO |
| 11.2 | **Высота textbox буллетов: BULLET_CALIB=1.0 + min_box_height=True.** В LibreOffice overlap (DejaVu). Нужна проверка в Google Slides: если блоки плотно прилегают и нет overlap → ПРИНЯТО; если overlap → поднять CALIB. | 🟡 НА СОГЛАСОВАНИИ |
| 11.3 | Football slide 11 — применить тот же подход что утверждён для athletics после закрытия #11.2 | Ждёт #11.2 |
| 11.4 | Валидация swimming: slide-11-swimming.pptx импортирует build_slide11 из athletics — проверить что это не ломается при изменении athletics | TODO |
