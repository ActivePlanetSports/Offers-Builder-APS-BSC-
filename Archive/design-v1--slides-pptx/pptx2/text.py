"""
text.py -- text helpers: textbox, run, native bullets.
"""

from pptx.util import Cm, Pt
from pptx.enum.text import PP_ALIGN, MSO_AUTO_SIZE
from pptx.enum.text import MSO_ANCHOR
from pptx.oxml.ns import qn
from lxml import etree

from tokens import INK, GREEN


def tb(slide, l, t, w, h):
    return slide.shapes.add_textbox(l, t, w, h)


def run(para, text, size, bold=False, color=INK, font="Inter", caps=False):
    r = para.add_run()
    r.text = text
    r.font.name = font
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = color
    if caps:
        r._r.get_or_add_rPr().set('cap', 'all')
    return r


def set_line_spacing(para, pct):
    pPr = para._p.get_or_add_pPr()
    for old in pPr.findall(qn('a:lnSpc')):
        pPr.remove(old)
    lnSpc = etree.Element(qn('a:lnSpc'))
    spcPct = etree.SubElement(lnSpc, qn('a:spcPct'))
    spcPct.set('val', str(int(pct * 1000)))
    pPr.insert(0, lnSpc)


def stb(slide, l, t, w, h, text, size, bold=False, color=INK,
        align=PP_ALIGN.LEFT, font="Inter", caps=False, wrap=True,
        line_spacing=None, valign=None):
    box = tb(slide, l, t, w, h)
    tf  = box.text_frame
    tf.word_wrap = wrap
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    if valign is not None:
        tf.auto_size = MSO_AUTO_SIZE.NONE
        tf.vertical_anchor = valign
    para = tf.paragraphs[0]
    para.alignment = align
    if line_spacing:
        set_line_spacing(para, line_spacing)
    run(para, text, size, bold=bold, color=color, font=font, caps=caps)
    return box


def stb_mid(slide, l, mid, w, text, size, bold=False, color=INK,
            align=PP_ALIGN.LEFT, font="Inter", caps=False):
    """Textbox vertically centered at mid. Height computed from font size."""
    h = Cm(size * 0.0489)
    t = mid - h / 2
    box = slide.shapes.add_textbox(l, t, w, h)
    tf  = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    bodyPr = tf._txBody.find(qn('a:bodyPr'))
    for tag in (qn('a:spAutoFit'), qn('a:normAutofit'), qn('a:noAutofit')):
        for el in bodyPr.findall(tag):
            bodyPr.remove(el)
    bodyPr.append(etree.Element(qn('a:noAutofit')))
    bodyPr.set('anchor', 'ctr')
    para = tf.paragraphs[0]
    para.alignment = align
    run(para, text, size, bold=bold, color=color, font=font, caps=caps)
    return box


def _set_bullet(para, char="•", color_rgb=GREEN, size_pct=100, indent_cm=0.4):
    pPr = para._p.get_or_add_pPr()
    for tag in ('a:buChar', 'a:buAutoNum', 'a:buNone',
                'a:buClr', 'a:buFont', 'a:buSzPct'):
        for el in pPr.findall(qn(tag)):
            pPr.remove(el)

    buClr = etree.SubElement(pPr, qn('a:buClr'))
    sc = etree.SubElement(buClr, qn('a:srgbClr'))
    sc.set('val', f'{color_rgb[0]:02X}{color_rgb[1]:02X}{color_rgb[2]:02X}')

    buSzPct = etree.SubElement(pPr, qn('a:buSzPct'))
    buSzPct.set('val', str(size_pct * 1000))

    buFont = etree.SubElement(pPr, qn('a:buFont'))
    buFont.set('typeface', 'Arial')

    buChar = etree.SubElement(pPr, qn('a:buChar'))
    buChar.set('char', char)

    pPr.set('marL', str(Cm(indent_cm)))
    pPr.set('indent', str(-Cm(indent_cm)))


def bullet(slide, l, t, w, text, dot_color=GREEN, size=13, gap=Cm(0.18),
           chars_per_line=38, **_kwargs):
    """[LEGACY] One textbox per item."""
    n_lines = max(1, (len(text) + chars_per_line - 1) // chars_per_line)
    line_h_cm = size * 1.55 / 72 * 2.54
    h = Cm(n_lines * line_h_cm + 0.15)

    box = tb(slide, l, t, w, h)
    tf  = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    para = tf.paragraphs[0]
    para.alignment = PP_ALIGN.LEFT
    run(para, text, size, color=INK)
    _set_bullet(para, char="•", color_rgb=dot_color, size_pct=90)

    return t + h + gap


BULLETS_RENDER_CALIB = 1.35


def bullets(slide, l, t, w, items, *,
            dot_color=GREEN, size=12, font="Inter",
            line_height_pct=150, chars_per_line=38,
            bottom_pad_cm=0.10,
            render_calib=BULLETS_RENDER_CALIB,
            auto_height=True,
            min_box_height=False):
    """ONE textbox, N paragraphs with native PPTX bullets (plain text items).

    min_box_height=True: box gets minimal initial height (0.1cm) so spAutoFit
    starts from near-zero and grows to exactly fit text in Google Slides.
    render_calib still controls the returned h for y-tracking.
    """
    if not items:
        return None, Cm(0)

    per_item_lines = [
        max(1, (len(it) + chars_per_line - 1) // chars_per_line)
        for it in items
    ]
    total_lines = sum(per_item_lines)
    line_h_cm   = size * (line_height_pct / 100.0) / 72.0 * 2.54
    h = Cm(total_lines * line_h_cm * render_calib + bottom_pad_cm)

    h_box = Cm(0.1) if (min_box_height and auto_height) else h
    box = tb(slide, l, t, w, h_box)
    tf  = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)

    if auto_height:
        tf.auto_size = MSO_AUTO_SIZE.SHAPE_TO_FIT_TEXT
    else:
        tf.auto_size = MSO_AUTO_SIZE.NONE

    for i, text in enumerate(items):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment = PP_ALIGN.LEFT
        para.space_before = Pt(0)
        para.space_after  = Pt(0)
        set_line_spacing(para, line_height_pct)
        run(para, text, size, color=INK, font=font)
        _set_bullet(para, char="•", color_rgb=dot_color, size_pct=90)

    return box, h


def bullets_rich(slide, l, t, w, items, *,
                 dot_color=GREEN, size=13, font="Inter",
                 line_height_pct=160, chars_per_line=62,
                 space_after_pt=0,
                 space_before_pt=0,
                 indent_cm=0.5,
                 bottom_pad_cm=0.10,
                 render_calib=BULLETS_RENDER_CALIB,
                 auto_height=False):
    """
    ONE textbox, N paragraphs with native PPTX bullets.
    Each paragraph supports multiple runs with different formatting.

    items       -- list[list[tuple[str, bool, RGBColor]]]
    auto_height -- False (default): noAutofit, box fixed at h
                   True: spAutoFit, box grows to fit content
    """
    if not items:
        return None, Cm(0)

    per_item_lines = [
        max(1, (sum(len(p[0]) for p in parts) + chars_per_line - 1) // chars_per_line)
        for parts in items
    ]
    total_lines  = sum(per_item_lines)
    line_h_cm    = size * (line_height_pct / 100.0) / 72.0 * 2.54
    space_aft_cm = space_after_pt  / 72.0 * 2.54
    space_bef_cm = space_before_pt / 72.0 * 2.54

    h = Cm(
        total_lines * line_h_cm * render_calib
        + len(items) * space_aft_cm
        + max(0, len(items) - 1) * space_bef_cm
        + bottom_pad_cm
    )

    box = tb(slide, l, t, w, h)
    tf  = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)

    if auto_height:
        tf.auto_size = MSO_AUTO_SIZE.SHAPE_TO_FIT_TEXT
    else:
        tf.auto_size = MSO_AUTO_SIZE.NONE

    for i, parts in enumerate(items):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment    = PP_ALIGN.LEFT
        para.space_before = Pt(0 if i == 0 else space_before_pt)
        para.space_after  = Pt(space_after_pt)
        set_line_spacing(para, line_height_pct)
        for text, bold, color in parts:
            run(para, text, size, bold=bold, color=color, font=font)
        _set_bullet(para, char="•", color_rgb=dot_color, size_pct=90)

    return box, h
