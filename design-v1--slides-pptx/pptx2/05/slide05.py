"""
slide05.py - Page 5 Football Fields
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm
from pptx.dml.color import RGBColor

from tokens import W, H, PAD, img
from shapes import rect
from text   import stb
from frame  import light_frame

WHITE     = RGBColor(0xFF, 0xFF, 0xFF)

PHOTOS_PT = Cm(0.3)
PHOTO_GAP = Cm(0.35)
OVERLAY_H = Cm(3.0)
CAP_PAD_X = Cm(0.56)
CAP_PAD_B = Cm(0.5)

PH_IMAGES = [
    img("p04-facilities/p04-pitch-1190x750.jpg"),
    img("p04-facilities/p04-main-field-2480x920.jpg"),
]


def _photo(slide, l, t, w, h, img_path, caption):
    slide.shapes.add_picture(img_path, l, t, w, h)
    rect(slide, l, t + h - OVERLAY_H, w, OVERLAY_H, RGBColor(0, 0, 0), alpha=55)
    cap_h = Cm(0.7)
    stb(slide, l + CAP_PAD_X, t + h - CAP_PAD_B - cap_h,
        w - CAP_PAD_X * 2, cap_h,
        caption, 14, bold=True, color=WHITE)


def build_slide05(slide, data):
    """
    data = {
        "total_pages": "13",
        "section": "Football Fields",
        "captions": [
            "Aerial view - Football Training Complex",
            "Professional natural grass pitch - field level view",
        ],
    }
    """
    cw = W - PAD * 2
    y_content = light_frame(slide, data["section"], 5, data["total_pages"])

    y = y_content + PHOTOS_PT
    footer_top = H - PAD - Cm(0.5)
    available  = footer_top - y
    photo_h    = (available - PHOTO_GAP) / 2

    for i, caption in enumerate(data["captions"]):
        py = y + i * (photo_h + PHOTO_GAP)
        _photo(slide, PAD, py, cw, photo_h, PH_IMAGES[i], caption)
