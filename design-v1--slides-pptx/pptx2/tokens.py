"""
tokens.py — дизайн-токены: цвета, размеры, пути.
Сопоставлено с design/css/main.css :root.
"""

import os
from pptx.util import Cm
from pptx.dml.color import RGBColor

# ── paths ────────────────────────────────────────────────────────────────
BASE   = os.path.dirname(os.path.abspath(__file__))
DESIGN = os.path.dirname(BASE)
IMG    = os.path.join(DESIGN, "img")

def p(rel):   return os.path.join(BASE, rel)
def img(rel): return os.path.join(IMG, rel)

# ── slide size (A4 portrait) ─────────────────────────────────────────────
W   = Cm(21)
H   = Cm(29.7)
PAD = Cm(1.55)

# ── colors ───────────────────────────────────────────────────────────────
NAVY   = RGBColor(0x06, 0x0E, 0x16)
ORANGE = RGBColor(0xF3, 0x95, 0x40)
BLUE   = RGBColor(0x5B, 0xBC, 0xE4)
GREEN  = RGBColor(0x95, 0xC0, 0x32)
WHITE  = RGBColor(0xFF, 0xFF, 0xFF)
INK    = RGBColor(0x1A, 0x1F, 0x2E)
MUTED  = RGBColor(0x7A, 0x87, 0x99)

BG_GREEN_LIGHT = RGBColor(0xF2, 0xF8, 0xE6)
BG_BLUE_LIGHT  = RGBColor(0xEA, 0xF6, 0xFD)
DIVIDER        = RGBColor(0xE0, 0xE4, 0xE8)
FOOTER_GREY    = RGBColor(0xCC, 0xCC, 0xCC)

# ── logo (исходник 703×154) ──────────────────────────────────────────────
LOGO_HS = Cm(1.2)
LOGO_WS = Cm(1.2 * 703 / 154)
