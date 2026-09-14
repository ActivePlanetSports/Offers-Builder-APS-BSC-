"""
slide11.py - Page 11 - Training Facilities & Services (FOOTBALL).

Params identical to athletics/slide11.py.

v1 (2026-05-23): first build.
v2 (2026-05-24): removed stretch logic, reduced BULLET_CALIB 1.65->1.0.
v3 (2026-05-25): synced with athletics: BULLET_SIZE=9, BULLET_CPL=33, BULLET_CALIB=1.18, auto_height=False.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from pptx.util import Cm
from pptx.enum.text import PP_ALIGN

from tokens import W, H, PAD, INK, MUTED, BLUE, FOOTER_GREY, LOGO_HS, LOGO_WS
from tokens import p as logo_path
from shapes import hline
from text   import stb, bullets

# layout params slide 11 (cols-3) - identical to athletics
HDR_PAD_TOP  = Cm(0.849)
HDR_PAD_BOT  = Cm(0.495)
COL_GAP      = Cm(0.635)
SEC_GAP      = Cm(0.25)
SUB_GAP      = Cm(0.08)
SEC_LABEL_PB = Cm(0.10)
SEC_LABEL_MB = Cm(0.12)
SUB_LABEL_MT = Cm(0.0)
SUB_LABEL_MB = Cm(0.05)
BODY_PT      = Cm(0.85)
CPL_LABEL    = 35

# bullet params (cols-3) - synced with athletics
BULLET_SIZE   = 9
BULLET_LH     = 130
BULLET_CPL    = 33
BULLET_CALIB  = 1.25

SEC_LABEL_PT  = 9
SUB_LABEL_PT  = 9


def _camp_header(slide, hdr_title, hdr_section, page_num, total_pages):
    slide.shapes.add_picture(logo_path("logo-color.png"),
                             PAD, HDR_PAD_TOP, LOGO_WS, LOGO_HS)

    right_l = PAD + LOGO_WS + Cm(0.5)
    right_w = W - right_l - PAD

    stb(slide, right_l, HDR_PAD_TOP + Cm(0.1), right_w, Cm(0.55),
        hdr_title, 13, bold=True, color=INK,
        align=PP_ALIGN.RIGHT, caps=True)

    stb(slide, right_l, HDR_PAD_TOP + Cm(0.62), right_w, Cm(0.60),
        hdr_section, 11, color=MUTED,
        align=PP_ALIGN.RIGHT, caps=True)

    hdr_bot = HDR_PAD_TOP + LOGO_HS + HDR_PAD_BOT
    hline(slide, PAD, hdr_bot, W - PAD * 2)

    # Footer: line + number on same level (like light_frame / slides 12-13)
    _num_w  = Cm(2.5)
    _gap    = Cm(0.3)
    _line_y = H - PAD
    _text_y = _line_y - Cm(0.2125)
    hline(slide, PAD, _line_y, W - PAD * 2 - _num_w - _gap + Cm(1.412))
    stb(slide, W - PAD - _num_w, _text_y,
        _num_w, Cm(0.45), f"{page_num} / {total_pages}", 10,
        color=FOOTER_GREY, align=PP_ALIGN.RIGHT)

    return hdr_bot + BODY_PT


def _sec_label(slide, l, t, w, text):
    n_lines  = max(1, (len(text) + CPL_LABEL - 1) // CPL_LABEL)
    label_h  = Cm(n_lines * (SEC_LABEL_PT * 1.2 / 72 * 2.54) + 0.12)
    stb(slide, l, t, w, label_h, text, SEC_LABEL_PT,
        bold=True, color=BLUE, caps=True)
    t += label_h + SEC_LABEL_PB
    hline(slide, l, t, w)
    t += Cm(0.025) + SEC_LABEL_MB
    return t


def _sub_label(slide, l, t, w, text):
    label_h  = Cm(SUB_LABEL_PT * 1.2 / 72 * 2.54 + 0.10)
    t += SUB_LABEL_MT
    stb(slide, l, t, w, label_h, text, SUB_LABEL_PT,
        bold=True, color=MUTED, caps=True)
    return t + label_h + SUB_LABEL_MB


def _col(slide, l, t, w, sections):
    y = t
    for i, (label, content) in enumerate(sections):
        if i > 0:
            y += SEC_GAP
        y = _sec_label(slide, l, y, w, label)

        if content and isinstance(content[0], tuple):
            for j, (sub_label, items) in enumerate(content):
                if j > 0:
                    y += SUB_GAP
                y = _sub_label(slide, l, y, w, sub_label)
                _, h = bullets(slide, l, y, w, items,
                               dot_color=MUTED, size=BULLET_SIZE,
                               line_height_pct=BULLET_LH,
                               chars_per_line=BULLET_CPL,
                               render_calib=BULLET_CALIB,
                               auto_height=False)
                y += h
        else:
            _, h = bullets(slide, l, y, w, content,
                           dot_color=MUTED, size=BULLET_SIZE,
                           line_height_pct=BULLET_LH,
                           chars_per_line=BULLET_CPL,
                           render_calib=BULLET_CALIB,
                           auto_height=False)
            y += h
    return y


def build_slide11(slide, data):
    cw    = W - PAD * 2
    col_w = (cw - COL_GAP * 2) / 3
    y     = _camp_header(slide,
                         data['hdr_title'], data['hdr_section'],
                         data['page_num'], data['total_pages'])

    for i, col_sections in enumerate(data['columns']):
        col_l = PAD + i * (col_w + COL_GAP)
        _col(slide, col_l, y, col_w, col_sections)
