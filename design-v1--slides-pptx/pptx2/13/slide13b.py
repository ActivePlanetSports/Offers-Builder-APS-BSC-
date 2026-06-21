"""
slide13.py — Page 13 · Contact.
Layout: header · Manager Contacts (avatar + rows) · Company Contacts (rows).

v2 (2026-05-23): fixed label width, country width, phone-number width,
                 socials-value width calc; larger row heights for better proportion.
v3 (2026-05-23): all placeholders (photo, icons, flags, app-icons) replaced with
                 real images — each is an add_picture shape so Google Slides
                 allows replacing them individually.
v4 (2026-05-23): stb_mid inline (bypasses cached text.pyc); _sec_header uses
                 direct add_textbox with wrap=none + wide box; company block added.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

from tokens import W, H, PAD, INK, MUTED, BLUE, GREEN, FOOTER_GREY, LOGO_HS, LOGO_WS
from tokens import p as logo_path, img as img_path
from shapes import hline, rect, oval
from text   import stb
from pptx.oxml.ns import qn as _qn
from lxml import etree as _etree


def stb_mid(slide, l, mid, w, text, size, bold=False, color=None,
            align=PP_ALIGN.LEFT, font="Inter", caps=False):
    """Textbox vertically centered at `mid`. noAutofit + anchor=ctr for GSlides."""
    _INK = RGBColor(0x1A, 0x1F, 0x2E)
    color = color if color is not None else _INK
    h = Cm(size * 0.0489)
    t = mid - h / 2
    box = slide.shapes.add_textbox(l, t, w, h)
    tf  = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    bodyPr = tf._txBody.find(_qn('a:bodyPr'))
    for tag in (_qn('a:spAutoFit'), _qn('a:normAutofit'), _qn('a:noAutofit')):
        for el in bodyPr.findall(tag):
            bodyPr.remove(el)
    bodyPr.append(_etree.Element(_qn('a:noAutofit')))
    bodyPr.set('anchor', 'ctr')
    para = tf.paragraphs[0]
    para.alignment = align
    r = para.add_run()
    r.text = text
    r.font.name = font
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = color
    if caps:
        r._r.get_or_add_rPr().set('cap', 'all')
    return box


# Default placeholder image — one PNG reused for every icon/photo slot.
_PH_IMG = img_path("p10-contact/p10-manager-photo-500x500-oleg.png")

# ── design constants ──────────────────────────────────────────────────────
HDR_PAD_TOP   = Cm(0.849)
HDR_PAD_BOT   = Cm(0.495)
BODY_PT       = Cm(0.85)

SEC_DOT_D     = Cm(0.22)
SEC_LABEL_PT  = 11
SEC_LINE_MB   = Cm(0.50)

AVATAR_W      = Cm(5.0)
AVATAR_H      = Cm(5.0)
AVATAR_COL_W  = Cm(5.3)

PH_CLR   = RGBColor(0xC8, 0xD0, 0xD8)
FLAG_CLR = RGBColor(0xC0, 0xCB, 0xD5)
APP_CLR  = RGBColor(0xB8, 0xC8, 0xD5)

ICON_S    = Cm(0.38)
FLAG_W    = Cm(0.65)
FLAG_H    = Cm(0.50)
APP_S     = Cm(0.55)
APP_GAP   = Cm(0.12)

LABEL_W   = Cm(1.90)
LABEL_PT  = 9
LABEL_GAP = Cm(0.15)

ROW_H         = Cm(1.40)
PHONE_ROW_H   = Cm(1.10)
PHONE_ROW_GAP = Cm(0.10)
ROW_AFTER_GAP = Cm(0.15)

SECTION_GAP   = Cm(1.00)


def _header(slide, page_num, total_pages):
    slide.shapes.add_picture(logo_path("logo-color.png"),
                              PAD, HDR_PAD_TOP, LOGO_WS, LOGO_HS)
    right_l = PAD + LOGO_WS + Cm(0.5)
    right_w = W - right_l - PAD
    stb(slide, right_l, HDR_PAD_TOP + Cm(0.1), right_w, Cm(0.55),
        "Contact", 11, bold=True, color=MUTED, align=PP_ALIGN.RIGHT, caps=True)
    hdr_bot = HDR_PAD_TOP + LOGO_HS + HDR_PAD_BOT
    hline(slide, PAD, hdr_bot, W - PAD * 2)
    hline(slide, PAD, H - PAD, W - PAD * 2)
    stb(slide, W - PAD - Cm(2.5), H - PAD - Cm(0.5),
        Cm(2.5), Cm(0.45), f"{page_num} / {total_pages}", 10,
        color=FOOTER_GREY, align=PP_ALIGN.RIGHT)
    return hdr_bot + BODY_PT


def _sec_header(slide, l, t, w, title, dot_color):
    """Section header: dot · TITLE ————————— (line to the right)."""
    title_h = Cm((SEC_LABEL_PT * 1.35) / 72 * 2.54)
    mid_y   = t + title_h / 2

    # Dot centered vertically
    oval(slide, l, mid_y - SEC_DOT_D / 2, SEC_DOT_D, SEC_DOT_D, dot_color)

    # Title — direct add_textbox to bypass any cached stb; wide box, wrap=none
    title_l = l + SEC_DOT_D + Cm(0.20)
    title_w = Cm(9.00)
    box = slide.shapes.add_textbox(title_l, mid_y - Cm(0.22), title_w, Cm(0.44))
    tf = box.text_frame
    tf.word_wrap = False
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    bodyPr = tf._txBody.find(_qn('a:bodyPr'))
    bodyPr.set('wrap', 'none')
    # noAutofit so the box stays single-line height
    for tag in (_qn('a:spAutoFit'), _qn('a:normAutofit'), _qn('a:noAutofit')):
        for el in bodyPr.findall(tag):
            bodyPr.remove(el)
    bodyPr.append(_etree.Element(_qn('a:noAutofit')))
    para = tf.paragraphs[0]
    r = para.add_run()
    r.text = title
    r.font.name  = "Inter"
    r.font.size  = Pt(SEC_LABEL_PT)
    r.font.bold  = True
    r.font.color.rgb = MUTED

    # Separator line to the right of the title box
    line_l = title_l + title_w + Cm(0.25)
    hline(slide, line_l, mid_y, w - (line_l - l))

    return t + title_h + SEC_LINE_MB


def _ph(slide, l, t, w, h, color=None, img=None):
    slide.shapes.add_picture(img or _PH_IMG, l, t, w, h)


def _ph_labeled(slide, l, t, w, h, label, color=None, img=None):
    slide.shapes.add_picture(img or _PH_IMG, l, t, w, h)


def _manager_col(slide, l, t, name, role):
    ax = l + (AVATAR_COL_W - AVATAR_W) / 2
    _ph_labeled(slide, ax, t, AVATAR_W, AVATAR_H, "Photo")
    y = t + AVATAR_H + Cm(0.30)
    stb(slide, l, y, AVATAR_COL_W, Cm(1.0), name, 13, bold=True, color=INK,
        align=PP_ALIGN.CENTER)
    y += Cm(1.0) + Cm(0.08)
    role_lines = max(1, (len(role) + 20) // 21)
    role_h = Cm(role_lines * (9 * 1.4 / 72 * 2.54) + 0.05)
    stb(slide, l, y, AVATAR_COL_W, role_h, role, 9, color=MUTED,
        align=PP_ALIGN.CENTER)
    return y + role_h


def _phone_block(slide, l, t, w, phones):
    y = t
    for country, number, n_apps in phones:
        mid = y + PHONE_ROW_H / 2
        _ph(slide, l, mid - FLAG_H / 2, FLAG_W, FLAG_H, FLAG_CLR)
        cx = l + FLAG_W + Cm(0.15)
        stb_mid(slide, cx, mid, Cm(1.60), country, 9, color=MUTED)
        cx += Cm(1.60) + Cm(0.10)
        stb_mid(slide, cx, mid, Cm(4.50), number, 11, bold=True, color=INK)
        cx += Cm(4.50) + Cm(0.15)
        for _ in range(n_apps):
            _ph(slide, cx, mid - APP_S / 2, APP_S, APP_S, APP_CLR)
            cx += APP_S + APP_GAP
        y += PHONE_ROW_H + PHONE_ROW_GAP
    return y - PHONE_ROW_GAP


def _contact_rows(slide, l, t, w, phones, email, languages):
    y = t
    val_l = l + ICON_S + Cm(0.15) + LABEL_W + LABEL_GAP
    val_w = w - (val_l - l)

    def _divider():
        nonlocal y
        hline(slide, l, y, w)
        y += Cm(0.025) + ROW_AFTER_GAP

    mid = y + PHONE_ROW_H / 2
    _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S)
    stb_mid(slide, l + ICON_S + Cm(0.15), mid, LABEL_W,
            "Phone:", LABEL_PT, color=MUTED, caps=True)
    pb_l = l + ICON_S + Cm(0.15) + LABEL_W + LABEL_GAP
    pb_w = w - (pb_l - l)
    y = _phone_block(slide, pb_l, y, pb_w, phones) + Cm(0.20)
    _divider()

    mid = y + ROW_H / 2
    _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S)
    stb_mid(slide, l + ICON_S + Cm(0.15), mid, LABEL_W,
            "Email:", LABEL_PT, color=MUTED, caps=True)
    stb_mid(slide, val_l, mid, val_w, email, 12, color=INK)
    y += ROW_H
    _divider()

    mid = y + ROW_H / 2
    _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S)
    stb_mid(slide, l + ICON_S + Cm(0.15), mid, LABEL_W,
            "Lang:", LABEL_PT, color=MUTED, caps=True)
    stb_mid(slide, val_l, mid, val_w, languages, 12, color=INK)
    y += ROW_H
    return y


def _company_block(slide, l, t, w, company):
    y = t
    val_l = l + ICON_S + Cm(0.15) + LABEL_W + LABEL_GAP
    val_w = w - (val_l - l)

    def _row(label, value, pt=12, last=False):
        nonlocal y
        mid = y + ROW_H / 2
        _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S)
        stb_mid(slide, l + ICON_S + Cm(0.15), mid, LABEL_W,
                label, LABEL_PT, color=MUTED, caps=True)
        stb_mid(slide, val_l, mid, val_w, value, pt, color=INK)
        y += ROW_H
        if not last:
            hline(slide, l, y, w)
            y += Cm(0.025) + ROW_AFTER_GAP

    _row("Website:", company['website'])
    _row("Email:",   company['email'])
    _row("Address:", company['address'], pt=11)
    _row("Maps:",    company['maps_label'], last=True)

    hline(slide, l, y, w)
    y += Cm(0.025) + ROW_AFTER_GAP

    mid = y + ROW_H / 2
    _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S)
    stb_mid(slide, l + ICON_S + Cm(0.15), mid, LABEL_W,
            "Socials:", LABEL_PT, color=MUTED, caps=True)

    sub_h     = Cm(0.72)
    sub_y     = y + (ROW_H - 2 * sub_h - Cm(0.12)) / 2
    SUB_LBL_W = Cm(2.10)
    for sub_label, sub_val in (("Instagram:", company['instagram']),
                                ("YouTube:",   company['youtube'])):
        sub_mid = sub_y + sub_h / 2
        _ph(slide, val_l, sub_mid - ICON_S / 2, ICON_S, ICON_S)
        lbl_x = val_l + ICON_S + Cm(0.10)
        stb(slide, lbl_x, sub_y + Cm(0.05), SUB_LBL_W, sub_h - Cm(0.10),
            sub_label, 8, bold=True, color=MUTED, caps=True)
        val_x = lbl_x + SUB_LBL_W + Cm(0.10)
        stb(slide, val_x, sub_y + Cm(0.05),
            val_l + val_w - val_x, sub_h - Cm(0.10),
            sub_val, 11, color=INK)
        sub_y += sub_h + Cm(0.12)

    y += ROW_H
    return y


def build_slide13(slide, data):
    cw = W - PAD * 2
    y  = _header(slide, data['page_num'], data['total_pages'])

    y = _sec_header(slide, PAD, y, cw, "MANAGER CONTACTS", BLUE)

    contacts_l = PAD + AVATAR_COL_W + Cm(0.50)
    contacts_w = W - contacts_l - PAD
    block_t    = y

    _manager_col(slide, PAD, block_t, data['manager_name'], data['manager_role'])
    contacts_bottom = _contact_rows(
        slide, contacts_l, block_t, contacts_w,
        data['phones'], data['email'], data['languages'],
    )

    avatar_bottom = block_t + AVATAR_H + Cm(0.30) + Cm(1.0) + Cm(0.08) + Cm(0.80)
    y = max(avatar_bottom, contacts_bottom) + SECTION_GAP

    y = _sec_header(slide, PAD, y, cw, "COMPANY CONTACTS", GREEN)
    _company_block(slide, PAD, y, cw, data['company'])

    contacts_bottom = _contact_rows(
        slide, contacts_l, block_t, contacts_w,
        data['phones'], data['email'], data['languages'],
    )

    avatar_bottom = block_t + AVATAR_H + Cm(0.30) + Cm(1.0) + Cm(0.08) + Cm(0.80)
    y = max(avatar_bottom, contacts_bottom) + SECTION_GAP

    y = _sec_header(slide, PAD, y, cw, "COMPANY CONTACTS", GREEN)
    _company_block(slide, PAD, y, cw, data['company'])
