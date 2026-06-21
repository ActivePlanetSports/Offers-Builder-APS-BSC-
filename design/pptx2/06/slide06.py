"""
slide06.py - Page 6 Hotel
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

PHOTO_MAIN_H = Cm(6.0)
PHOTO_SM_H   = Cm(5.0)
PHOTO_GAP    = Cm(0.42)
BODY_TOP     = Cm(0.85)
TITLE_MB     = Cm(0.7)
PHOTO_ROW_MT = Cm(0.56)
OVERLAY_H    = Cm(2.0)
CAP_PAD_X    = Cm(0.42)
CAP_PAD_B    = Cm(0.35)

PARA_SIZE         = 14
PARA_LINE_H_PCT   = 155
PARA_CPL          = 72
PARA_SPACE_BEF_PT = 9
RENDER_CALIB      = 1.35

PH_IMAGES = [
    img("p04-facilities/p04-pitch-1190x750.jpg"),
    img("p04-facilities/p04-gym-1190x750.jpg"),
]


def _photo_with_caption(slide, l, t, w, h, img_path, caption):
    slide.shapes.add_picture(img_path, l, t, w, h)
    rect(slide, l, t + h - OVERLAY_H, w, OVERLAY_H, RGBColor(0, 0, 0), alpha=55)
    cap_h = Cm(0.55)
    stb(slide, l + CAP_PAD_X, t + h - CAP_PAD_B - cap_h,
        w - CAP_PAD_X * 2, cap_h,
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


def build_slide06(slide, data):
    """
    data = {
        "total_pages": "13",
        "stars": "3",
        "para1": "...", "para2": "...", "para3": "...", "para4": "...",
        "captions": ["Guest room", "Indoor swimming pool"],
    }
    """
    cw = W - PAD * 2
    y_content = light_frame(slide, "Hotel", 6, data["total_pages"])
    y_photo = y_content - Cm(0.5)

    slide.shapes.add_picture(
        img("p04-facilities/p04-main-field-2480x920.jpg"),
        Cm(0), y_photo, W, PHOTO_MAIN_H
    )

    y = y_photo + PHOTO_MAIN_H + BODY_TOP

    title_h = Cm(1.3)
    box = tb(slide, PAD, y, cw, title_h)
    tf = box.text_frame
    tf.word_wrap = False
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    p = tf.paragraphs[0]
    run(p, "Hotel ", 28, bold=True, color=INK, font="Playfair Display")
    run(p, data["stars"], 28, bold=True, color=INK, font="Inter")
    run(p, "*", 28, bold=True, color=INK, font="Playfair Display")
    y += title_h + TITLE_MB

    para_texts = [data[k] for k in ("para1", "para2", "para3", "para4")]
    y = _paras_block(slide, PAD, y, cw, para_texts)

    y += PHOTO_ROW_MT

    photo_w = (cw - PHOTO_GAP) / 2
    for i, caption in enumerate(data["captions"]):
        x = PAD + i * (photo_w + PHOTO_GAP)
        _photo_with_caption(slide, x, y, photo_w, PHOTO_SM_H, PH_IMAGES[i], caption)
