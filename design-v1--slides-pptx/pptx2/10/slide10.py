"""
slide10.py — Page 10 · Training Camp Package (football).
Аналог design/10-football.html.

v4 (2026-05-22): переход на bullets() — один textbox = одна секция.
В Google Slides менеджер редактирует это как обычный список (Tab/Enter работают).
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm
from pptx.enum.text import PP_ALIGN

from tokens import W, H, PAD, INK, MUTED, BLUE, FOOTER_GREY, LOGO_HS, LOGO_WS
from tokens import p as logo_path
from shapes import hline
from text   import stb, bullets

# ── layout-параметры стр 10 (cols-2) ────────────────────────────────────────
HDR_PAD_TOP  = Cm(0.849)   # 24px от верха до логотипа
HDR_PAD_BOT  = Cm(0.495)   # 14px от низа hline шапки
COL_GAP      = Cm(0.849)   # 24px между двумя колонками (CSS cols-2 gap)
SEC_GAP      = Cm(0.354)   # 10px перед следующей секцией (один параметр везде)
SEC_LABEL_PB = Cm(0.141)   # 4px паддинг внутри sec-label перед hline
SEC_LABEL_MB = Cm(0.212)   # 6px после hline перед буллетами
BODY_PT      = Cm(0.85)    # отступ от шапки до контента
CPL_LABEL    = 32          # для динам. высоты sec-label при wrap

# ── параметры буллетов (cols-2, эмпирически откалибровано под LibreOffice) ──
# Понизили 12pt → 11pt: при 12pt контент не влезает после перехода на bullets()
# (один tb = одна секция), LibreOffice добавляет per-paragraph overhead.
# 11pt × lh 150% — баланс читаемости и плотности. Унифицировано со стр 11.
BULLET_SIZE  = 11
BULLET_LH    = 150         # line-height %, CSS 1.5 для cols-2
BULLET_CPL   = 44          # chars/line при col_w ≈ 8.5cm и Inter 11pt


def _camp_header(slide):
    """Шапка стр 10/11: логотип слева, 2-строчный правый блок, hline снизу.
    Возвращает y начала контента."""
    slide.shapes.add_picture(logo_path("logo-color.png"),
                             PAD, HDR_PAD_TOP, LOGO_WS, LOGO_HS)

    right_l = PAD + LOGO_WS + Cm(0.5)
    right_w = W - right_l - PAD

    stb(slide, right_l, HDR_PAD_TOP + Cm(0.1), right_w, Cm(0.55),
        "Training Camp Package", 13, bold=True, color=INK,
        align=PP_ALIGN.RIGHT, caps=True)

    stb(slide, right_l, HDR_PAD_TOP + Cm(0.62), right_w, Cm(0.60),
        "Accommodation, Catering & Team Services", 11, color=MUTED,
        align=PP_ALIGN.RIGHT, caps=True)

    hdr_bot = HDR_PAD_TOP + LOGO_HS + HDR_PAD_BOT
    hline(slide, PAD, hdr_bot, W - PAD * 2)

    # Footer — line + number on same level (like light_frame / slides 12-13)
    _num_w  = Cm(2.5)
    _gap    = Cm(0.3)
    _line_y = H - PAD
    _text_y = _line_y - Cm(0.2125)
    hline(slide, PAD, _line_y, W - PAD * 2 - _num_w - _gap + Cm(1.412))
    stb(slide, W - PAD - _num_w, _text_y,
        _num_w, Cm(0.45), "10 / 13", 10,
        color=FOOTER_GREY, align=PP_ALIGN.RIGHT)

    return hdr_bot + BODY_PT


def _sec_label(slide, l, t, w, text):
    """Лейбл секции: Inter 13pt bold BLUE caps + hline снизу.
    Высота динамическая (учитываем wrap для длинных лейблов)."""
    n_lines  = max(1, (len(text) + CPL_LABEL - 1) // CPL_LABEL)
    label_h  = Cm(n_lines * (13 * 1.2 / 72 * 2.54) + 0.12)
    stb(slide, l, t, w, label_h, text, 13, bold=True, color=BLUE, caps=True)
    t += label_h + SEC_LABEL_PB
    hline(slide, l, t, w)
    t += Cm(0.025) + SEC_LABEL_MB
    return t


def _col(slide, l, t, w, sections):
    """Колонка: список (label, items). Каждая секция = sec-label + ОДИН textbox с N буллетами.
    Между секциями фиксированный gap SEC_GAP."""
    y = t
    for i, (label, items) in enumerate(sections):
        if i > 0:
            y += SEC_GAP
        y = _sec_label(slide, l, y, w, label)
        _, h = bullets(slide, l, y, w, items,
                       dot_color=MUTED, size=BULLET_SIZE,
                       line_height_pct=BULLET_LH,
                       chars_per_line=BULLET_CPL)
        y += h
    return y


def build_slide10(slide, data):
    cw    = W - PAD * 2
    col_w = (cw - COL_GAP) / 2
    y     = _camp_header(slide)

    _col(slide, PAD,                   y, col_w, data["left_sections"])
    _col(slide, PAD + col_w + COL_GAP, y, col_w, data["right_sections"])
