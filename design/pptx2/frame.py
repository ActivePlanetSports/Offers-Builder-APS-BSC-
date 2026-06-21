"""
frame.py -- shapka, futer i udalenie defoltnogo fona slayda.
"""

from pptx.util import Cm
from pptx.enum.text import PP_ALIGN
from pptx.oxml.ns import qn
from lxml import etree

from tokens import (
    W, H, PAD, LOGO_HS, LOGO_WS,
    MUTED, FOOTER_GREY,
    p,
)
from shapes import hline
from text import stb


def light_frame(slide, section, pg, total="13"):
    """
    Header: logo left, section-label right, hline below.
    Footer: hline left + page number right in one row (like HTML .ftr flex-row).
    Returns y of content area start.
    """
    slide.shapes.add_picture(p("logo-color.png"), PAD, PAD, LOGO_WS, LOGO_HS)
    stb(slide, Cm(10), PAD + Cm(0.25), W - Cm(10) - PAD, Cm(0.7),
        section, 11, bold=True, color=MUTED,
        align=PP_ALIGN.RIGHT, caps=True)
    hdr_bot = PAD + LOGO_HS + Cm(0.45)
    hline(slide, PAD, hdr_bot, W - PAD * 2)

    # Footer: line on left (not full width) + number on right, same row
    # HTML: display:flex; align-items:center -- line flex:1, number flex-shrink:0
    _num_w = Cm(2.5)
    _gap = Cm(0.3)
    _line_y = H - PAD
    # Center textbox (h=0.45) vertically on line (h=0.025):
    # text_y = line_y + 0.025/2 - 0.45/2 = line_y - 0.2125
    _text_y = _line_y - Cm(0.2125)
    hline(slide, PAD, _line_y, W - PAD * 2 - _num_w - _gap + Cm(1.412))
    stb(slide, W - PAD - _num_w, _text_y,
        _num_w, Cm(0.45),
        f"{pg} / {total}", 10, color=FOOTER_GREY, align=PP_ALIGN.RIGHT)

    return hdr_bot + Cm(0.5)


def remove_slide_bg(slide):
    """Remove default white slide background."""
    sp = slide._element
    bg = sp.find(qn('p:bg'))
    if bg is None:
        spTree = sp.find(qn('p:spTree'))
        idx = list(sp).index(spTree) if spTree is not None else 2
        bg = etree.Element(qn('p:bg'))
        sp.insert(idx, bg)
    bgPr = bg.find(qn('p:bgPr'))
    if bgPr is None:
        bgPr = etree.SubElement(bg, qn('p:bgPr'))
    for child in list(bgPr):
        bgPr.remove(child)
    etree.SubElement(bgPr, qn('a:noFill'))
