"""
slide04.py - Page 4 Training Facilities
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_AUTO_SIZE

from tokens import W, H, PAD, INK, img
from shapes import rect
from text   import tb, run, stb, set_line_spacing
from frame  import light_frame

WHITE = RGBColor(0xFF, 0xFF, 0xFF)

PHOTO_MAIN_H = Cm(6.5)
PHOTO_SM_H   = Cm(6.8)
PHOTO_GAP    = Cm(0.42)
BODY_TOP     = Cm(1.0)
BODY_GAP     = Cm(0.55)
TITLE_MB     = Cm(0.55)
PHOTO_ROW_MT = Cm(1.0)

PARA_SIZE         = 14
PARA_LINE_H_PCT   = 170
PARA_CPL          = 72
RENDER_CALIB      = 1.35
# BODY_GAP = Cm(0.55) -> 0.55/2.54*72 ~ 15.6pt
PARA_SPACE_BEF_PT = 16


def _photo_with_caption(slide, l, t, w, h, img_path, caption):
    slide.shapes.add_picture(img_path, l, t, w, h)
    overlay_h = Cm(2.5)
    rect(slide, l, t + h - overlay_h, w, overlay_h, RGBColor(0, 0, 0), alpha=55)
    cap_h = Cm(0.6)
    stb(slide, l + Cm(0.42), t + h - cap_h - Cm(0.35),
        w - Cm(0.84), cap_h,
        caption, 12, bold=True, color=WHITE, wrap=False)


def _paras_block(slide, l, t, w, texts):
    """ONE textbox, N paragraphs, plain text, no bullets."""
    per_item_lines = [
        max(1, (len(text) + PARA_CPL - 1) // PARA_CPL)
        for text in texts
    ]
    total_lines  = sum(per_item_lines)
    line_h_cm    = PARA_SIZE * (PARA_LINE_H_PCT / 100.0) / 72.0 * 2.54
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
        set_line_spacing(para, PARA_LINE_H_PCT)
        run(para, text, PARA_SIZE, color=INK)

    return t + h


def build_slide04(slide, data):
    cw = W - PAD * 2
    y_content = light_frame(slide, "Training Facilities", 4, data["total_pages"])
    y_photo = y_content - Cm(0.5)

    slide.shapes.add_picture(
        img("p04-facilities/p04-main-field-2480x920.jpg"),
        Cm(0), y_photo, W, PHOTO_MAIN_H
    )

    y = y_photo + PHOTO_MAIN_H + BODY_TOP

    title_h = Cm(1.3)
    stb(slide, PAD, y, cw, title_h,
        "Training Facilities", 28, bold=True,
        color=INK, font="Playfair Display")
    y += title_h + TITLE_MB

    para_texts = [data["para1"], data["para2"]]
    y = _paras_block(slide, PAD, y, cw, para_texts)

    y += PHOTO_ROW_MT

    photo_w = (cw - PHOTO_GAP) / 2
    photos = [
        (img("p04-facilities/p04-pitch-1190x750.jpg"), data["captions"][0]),
        (img("p04-facilities/p04-gym-1190x750.jpg"),   data["captions"][1]),
    ]
    for i, (img_path, caption) in enumerate(photos):
        x = PAD + i * (photo_w + PHOTO_GAP)
        _photo_with_caption(slide, x, y, photo_w, PHOTO_SM_H, img_path, caption)
