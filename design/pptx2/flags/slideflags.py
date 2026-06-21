"""
slide_flags.py - Flags Reference page.
v1 (2026-05-25): first build.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm, Pt
from pptx.enum.text import PP_ALIGN

from tokens import W, H, PAD, MUTED, INK, FOOTER_GREY, LOGO_HS, LOGO_WS, img
from tokens import p as logo_path
from shapes import hline, rect
from text   import stb
from frame  import light_frame

# layout
FLAG_W       = Cm(0.64)   # 18px @ 96dpi → ~0.476cm, slightly larger for clarity
FLAG_H       = Cm(0.43)   # 12px @ 96dpi → ~0.318cm
LABEL_PT     = 7
LABEL_H      = Cm(0.30)
ITEM_W       = Cm(1.55)   # horizontal step per flag item
ITEM_H       = FLAG_H + Cm(0.08) + LABEL_H  # total height of flag+label block
ROW_GAP      = Cm(0.85)   # vertical gap between rows
CONT_GAP     = Cm(0.55)   # gap between continent sections
CONT_TITLE_H = Cm(0.32)
CONT_TITLE_PT = 8
CONT_TITLE_MB = Cm(0.55)
LINE_MB       = Cm(0.18)

BLUE_DOT   = (0x00, 0x81, 0xC8)
BLACK_DOT  = (0x1A, 0x1A, 0x1A)
YELLOW_DOT = (0xFC, 0xB1, 0x31)
RED_DOT    = (0xEE, 0x33, 0x4E)
GREEN_DOT  = (0x00, 0xA6, 0x51)

from pptx.dml.color import RGBColor

CONTINENTS = [
    ("Europe",   BLUE_DOT, [
        ("cy", "Cyprus"), ("de", "Germany"), ("dk", "Denmark"), ("ee", "Estonia"),
        ("fi", "Finland"), ("hu", "Hungary"), ("ie", "Ireland"), ("it", "Italy"),
        ("pl", "Poland"),  ("pt", "Portugal"), ("si", "Slovenia"), ("sk", "Slovakia"),
        ("es", "Spain / Tenerife"), ("ua", "Ukraine"),
    ]),
    ("Africa",   BLACK_DOT, [
        ("eg", "Egypt"), ("et", "Ethiopia"), ("mu", "Mauritius"), ("za", "South Africa"),
    ]),
    ("Asia",     YELLOW_DOT, []),
    ("Americas", RED_DOT,   []),
    ("Oceania",  GREEN_DOT, []),
]


def _dot(slide, x, y, color_tuple):
    sz = Cm(0.18)
    from pptx.util import Emu
    sp = slide.shapes.add_shape(
        1,  # MSO_SHAPE_TYPE.RECTANGLE → use freeform? use rect helper
        int(x), int(y), int(sz), int(sz)
    )
    sp.fill.solid()
    sp.fill.fore_color.rgb = RGBColor(*color_tuple)
    sp.line.fill.background()
    # make it a circle via adjustments not possible simply; keep as small square
    return sp


def _continent_block(slide, l, y, cw, name, dot_color, flags):
    """Draw one continent section. Returns new y after the block."""
    dot_sz = Cm(0.18)
    dot_y  = y + (CONT_TITLE_H - dot_sz) / 2

    # dot
    from lxml import etree
    from pptx.oxml.ns import qn
    sp = slide.shapes.add_shape(1, int(l), int(dot_y), int(dot_sz), int(dot_sz))
    sp.fill.solid(); sp.fill.fore_color.rgb = RGBColor(*dot_color); sp.line.fill.background()
    sp_el = sp._element
    for st in sp_el.findall(qn('p:style')): sp_el.remove(st)
    spPr = sp_el.find(qn('p:spPr'))
    if spPr is not None:
        for tag in ('a:effectLst', 'a:effectDag'):
            for el in spPr.findall(qn(tag)): spPr.remove(el)
        etree.SubElement(spPr, qn('a:effectLst'))

    # title
    stb(slide, l + dot_sz + Cm(0.18), y, cw - dot_sz - Cm(0.18), CONT_TITLE_H,
        name.upper(), CONT_TITLE_PT, bold=True, color=MUTED)

    y += CONT_TITLE_H + Cm(0.06)
    hline(slide, l, y, cw)
    y += Cm(0.025) + CONT_TITLE_MB

    if not flags:
        stb(slide, l, y, cw, Cm(0.28), "— no flags yet —", 7, color=MUTED)
        y += Cm(0.28)
        return y

    # flags grid
    cols = max(1, int(cw / ITEM_W))
    x = l
    row_start_y = y

    for i, (code, country) in enumerate(flags):
        col = i % cols
        row = i // cols
        fx = l + col * ITEM_W
        fy = y + row * (ITEM_H + ROW_GAP)

        flag_path = img(f"svg-icons/flags/flag-{code}.png")
        if os.path.exists(flag_path):
            # center flag horizontally within item cell
            fx_img = fx + (ITEM_W - FLAG_W) / 2
            slide.shapes.add_picture(flag_path, int(fx_img), int(fy), int(FLAG_W), int(FLAG_H))

        label_y = fy + FLAG_H + Cm(0.18)
        stb(slide, fx, label_y, ITEM_W, LABEL_H, country, LABEL_PT, color=INK,
            align=PP_ALIGN.CENTER)

    n_rows = (len(flags) + cols - 1) // cols
    y += n_rows * (ITEM_H + ROW_GAP) - ROW_GAP
    return y


def build_slide_flags(slide, data):
    cw = W - PAD * 2
    y  = light_frame(slide, "Flags Reference", data.get("page_num", "—"),
                     data.get("total_pages", "13"))

    for i, (name, dot_color, flags) in enumerate(CONTINENTS):
        if i > 0:
            y += CONT_GAP
        y = _continent_block(slide, PAD, y, cw, name, dot_color, flags)
