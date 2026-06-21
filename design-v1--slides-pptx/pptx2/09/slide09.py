"""
slide09.py -- Page 9 Booking
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

from tokens import W, H, PAD, INK, ORANGE, MUTED
from shapes import hline
from text   import tb, run, stb, set_line_spacing, bullets, bullets_rich
from frame  import light_frame

BODY_PAD_TOP  = Cm(1.129)
SEC_GAP       = Cm(0.56)
SEC_DIV_EXTRA = Cm(0.85)
SEC_TITLE_H   = Cm(0.72)
SEC_TITLE_MB  = Cm(0.35)
CPL           = 62


def _sec_title(slide, l, t, w, text):
    stb(slide, l, t, w, SEC_TITLE_H, text, 18, bold=True, color=INK,
        font="Playfair Display")
    return t + SEC_TITLE_H + SEC_TITLE_MB


def _extra_col(slide, l, t, w, items):
    bullets(slide, l, t, w, items,
            dot_color=MUTED, size=13,
            line_height_pct=150, chars_per_line=34,
            render_calib=1.18,
            auto_height=False)


def build_slide09(slide, data):
    cw    = W - PAD * 2
    email = data["manager_email"]
    y     = light_frame(slide, "Booking", 9, data["total_pages"]) + BODY_PAD_TOP

    y = _sec_title(slide, PAD, y, cw, "Confirmation and Booking conditions")

    steps = [
        [
            ("This offer and rates are valid ", False, INK),
            ("14 calendar days.", True, INK),
        ],
        [
            ("For the booking confirmation you must send us official confirmation to ",
             False, INK),
            (email, False, ORANGE),
            (" or send a message to your sales manager to any convenient social network.",
             False, INK),
        ],
        [
            ("After official confirmation we will send you a contract and invoice for ",
             False, INK),
            ("50% prepayment.", True, INK),
            (" You can also make a prepayment of 30% if it will work for you better.",
             False, INK),
        ],
        [
            ("After we receive prepayment, we will send you ", False, INK),
            ("Booking Confirmation", True, INK),
            (" for your training camp.", False, INK),
        ],
        [
            ("If you would like to book the flight with us, please let us know. "
             "We will send you the best options and rates. All payment conditions "
             "for the flight will be sent separately -- you will have ", False, INK),
            ("5 working days", True, INK),
            (" to confirm.", False, INK),
        ],
    ]

    _, steps_h = bullets_rich(
        slide, PAD, y, cw, steps,
        dot_color=ORANGE,
        size=13,
        line_height_pct=160,
        chars_per_line=CPL,
        space_after_pt=0,
        space_before_pt=6,
        indent_cm=0.5,
        render_calib=1.08,
        auto_height=False,
    )
    y += steps_h

    y += SEC_GAP
    hline(slide, PAD, y, cw)
    y += Cm(0.025) + SEC_DIV_EXTRA

    y = _sec_title(slide, PAD, y, cw, "Extra cost and services")

    extra = [
        # Left column
        "Sports Massage, physiotherapy, rehabilitation",
        "Excursions and tours",
        "Sports Inventory",
        "Organization of Friendly games and tournaments",
        "Training Sessions with our coaches",
        "Conference Halls and coffee breaks",
        # Right column
        "Extra transfers",
        "SPA and SPA services",
        "Audio System",
        "Extra food, meals, drinks",
        "Video Shooting of your training Sessions",
        "Parking services",
    ]

    col_gap = Cm(0.849)
    col_w   = (cw - col_gap) / 2

    _extra_col(slide, PAD,                   y, col_w, extra[:6])
    _extra_col(slide, PAD + col_w + col_gap, y, col_w, extra[6:])
