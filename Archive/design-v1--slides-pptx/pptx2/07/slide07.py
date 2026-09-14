"""
slide07.py - Page 7 Hotel Gallery
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm
from pptx.dml.color import RGBColor

from tokens import W, H, PAD, img
from shapes import rect
from text   import stb
from frame  import light_frame

WHITE    = RGBColor(0xFF, 0xFF, 0xFF)
PH_IMAGE = img("p04-facilities/p04-main-field-2480x920.jpg")

ROW_H    = Cm(5.471)
GAP      = Cm(0.282)
BODY_TOP = Cm(0.7)


def _cell(slide, l, t, w, h, caption):
    slide.shapes.add_picture(PH_IMAGE, l, t, w, h)
    overlay_h = Cm(1.8)
    rect(slide, l, t + h - overlay_h, w, overlay_h, RGBColor(0, 0, 0), alpha=55)
    cap_h = Cm(0.5)
    stb(slide, l + Cm(0.42), t + h - cap_h - Cm(0.28),
        w - Cm(0.56), cap_h,
        caption, 11, bold=True, color=WHITE, wrap=False)


def build_slide07(slide, data):
    """
    data = {
        "total_pages": "13",
        "captions": [cap1..cap9],
    }
    """
    cw   = W - PAD * 2
    y    = light_frame(slide, "Hotel", 7, data["total_pages"]) + BODY_TOP
    sq   = Cm(5.471)
    third = (cw - 2 * GAP) / 3
    half  = (cw - GAP) / 2
    caps  = data["captions"]

    # Row 1: square | wide
    _cell(slide, PAD,             y, sq,          ROW_H, caps[0])
    _cell(slide, PAD + sq + GAP,  y, cw-sq-GAP,   ROW_H, caps[1])
    y += ROW_H + GAP

    # Row 2: two equal
    _cell(slide, PAD,             y, half, ROW_H, caps[2])
    _cell(slide, PAD + half+GAP,  y, half, ROW_H, caps[3])
    y += ROW_H + GAP

    # Row 3: three equal
    for i, cap in enumerate(caps[4:7]):
        _cell(slide, PAD + i*(third+GAP), y, third, ROW_H, cap)
    y += ROW_H + GAP

    # Row 4: wide | third
    _cell(slide, PAD,             y, cw-third-GAP, ROW_H, caps[7])
    _cell(slide, PAD + cw-third,  y, third,        ROW_H, caps[8])
