"""
slide12.py - Page 12 About

v2 (2026-05-25): PARA_SIZE 13->11pt, PARA_CPL 80->95.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_AUTO_SIZE

from tokens import W, H, PAD, INK, img
from shapes import rect
from text   import stb, set_line_spacing, tb, run
from frame  import light_frame

PHOTO_H      = Cm(7.76)

BLOCK_PT     = Cm(0.849)
TITLE_H      = Cm(0.82)
TITLE_MB     = Cm(0.282)
PARA_SIZE    = 11
PARA_LH      = 180
PARA_CPL     = 95
PARA_SPACE_BEF_PT = 6
RENDER_CALIB = 1.35


def _paras_block(slide, l, t, w, texts):
    """ONE textbox, N paragraphs, plain text, no bullets."""
    per_item_lines = [
        max(1, (len(text) + PARA_CPL - 1) // PARA_CPL)
        for text in texts
    ]
    total_lines  = sum(per_item_lines)
    line_h_cm    = PARA_SIZE * (PARA_LH / 100.0) / 72.0 * 2.54
    space_bef_cm = PARA_SPACE_BEF_PT / 72.0 * 2.54

    h = Cm(
        total_lines * line_h_cm * RENDER_CALIB
        + max(0, len(texts) - 1) * space_bef_cm
        + 0.10
    )

    box = tb(slide, l, t, w, h)
    tf  = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    tf.auto_size = MSO_AUTO_SIZE.NONE

    for i, text in enumerate(texts):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment    = PP_ALIGN.LEFT
        para.space_before = Pt(0 if i == 0 else PARA_SPACE_BEF_PT)
        para.space_after  = Pt(0)
        set_line_spacing(para, PARA_LH)
        run(para, text, PARA_SIZE, bold=False, color=INK)

    return t + h


def build_slide12(slide, data):
    """
    data = {
        "total_pages": "13",
        "paras": [para1, para2, para3, para4, para5],
    }
    """
    cw = W - PAD * 2
    y  = light_frame(slide, "About", 12, data["total_pages"])

    slide.shapes.add_picture(
        img("p04-facilities/p04-main-field-2480x920.jpg"),
        Cm(0), y, W, PHOTO_H
    )
    y += PHOTO_H + BLOCK_PT

    stb(slide, PAD, y, cw, TITLE_H, "About us", 22,
        bold=True, color=INK, font="Playfair Display")
    y += TITLE_H + TITLE_MB

    _paras_block(slide, PAD, y, cw, data["paras"])
