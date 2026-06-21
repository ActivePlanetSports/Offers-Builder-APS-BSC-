"""
shapes.py — базовые шейпы без рамок, скруглений и теней.
"""

from pptx.util import Cm
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn
from lxml import etree

from tokens import DIVIDER


def _shape(slide, kind, l, t, w, h, rgb, alpha=100):
    """Базовый шейп без рамок, без скругления, без тени."""
    sh = slide.shapes.add_shape(kind, l, t, w, h)
    sh.line.fill.background()
    sh.line.width = 0
    sh.fill.solid()
    sh.fill.fore_color.rgb = rgb
    if alpha < 100:
        sf = sh.fill._xPr.find(qn('a:solidFill'))
        if sf is not None:
            sc = sf.find(qn('a:srgbClr'))
            if sc is not None:
                a = etree.SubElement(sc, qn('a:alpha'))
                a.set('val', str(int(alpha * 1000)))

    # ── убрать тень и theme-эффекты ──
    # 1) удалить <p:style> (он содержит <a:effectRef idx="2"/> на shadow)
    sp_el = sh._element
    for st in sp_el.findall(qn('p:style')):
        sp_el.remove(st)
    # 2) пустой <a:effectLst/> в <p:spPr> — переопределяет любые theme-эффекты
    spPr = sp_el.find(qn('p:spPr'))
    if spPr is not None:
        for tag in ('a:effectLst', 'a:effectDag'):
            for el in spPr.findall(qn(tag)):
                spPr.remove(el)
        etree.SubElement(spPr, qn('a:effectLst'))
    return sh


def rect(slide, l, t, w, h, rgb, alpha=100):
    return _shape(slide, MSO_SHAPE.RECTANGLE, l, t, w, h, rgb, alpha)


def oval(slide, l, t, w, h, rgb, alpha=100):
    return _shape(slide, MSO_SHAPE.OVAL, l, t, w, h, rgb, alpha)


def hline(slide, l, t, w, rgb=RGBColor(0, 0, 0), alpha=7):
    """Тонкая горизонтальная линия."""
    return rect(slide, l, t, w, Cm(0.025), rgb, alpha)


def vline(slide, l, t, h, rgb=DIVIDER):
    """Тонкая вертикальная линия."""
    return rect(slide, l, t, Cm(0.025), h, rgb)
