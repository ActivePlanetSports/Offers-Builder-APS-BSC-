"""
slide13.py — Page 13 · Contact.
Layout: header · Manager Contacts (avatar + rows) · Company Contacts (rows).

v2 (2026-05-23): fixed label width, country width, phone-number width,
                 socials-value width calc; larger row heights for better proportion.
v3 (2026-05-23): all placeholders (photo, icons, flags, app-icons) replaced with
                 real images — each is an add_picture shape so Google Slides
                 allows replacing them individually.
v4 (2026-05-23): real contact icon PNGs used instead of placeholder.
v5 (2026-05-24): sub-row icons (Instagram/YouTube): +4px offset from grey bg,
                 vertical centre via stb_mid.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

# PIL-based text width measurement for proportional country label sizing
try:
    from PIL import ImageFont as _IF
    _MEASURE_FONT = _IF.truetype(
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
except Exception:
    _MEASURE_FONT = None

def _country_text_cm(text, pad_cm=0.18):
    """Return accurate text width in cm at 9pt + inner padding on each side."""
    if _MEASURE_FONT:
        bbox = _MEASURE_FONT.getbbox(text)
        px   = bbox[2] - bbox[0]
        return Cm(px * 0.029) + Cm(pad_cm * 2)
    # fallback: char-count estimate
    return Cm(len(text) * 0.225) + Cm(pad_cm * 2)

from tokens import W, H, PAD, INK, MUTED, BLUE, GREEN, FOOTER_GREY, LOGO_HS, LOGO_WS
from tokens import p as logo_path, img as img_path
from shapes import hline, rect, oval
from text   import stb, stb_mid

# Default placeholder image
_PH_IMG = img_path("p10-contact/p10-manager-photo-500x500-oleg.png")

# Contact icon PNGs (converted from SVG at 2x, colour #1A1F2E)
_ICON_PHONE     = img_path("svg-icons/contact/icon-phone.png")
_ICON_EMAIL     = img_path("svg-icons/contact/icon-email.png")
_ICON_LANGUAGE  = img_path("svg-icons/contact/icon-language.png")
_ICON_WEB       = img_path("svg-icons/contact/icon-web.png")
_ICON_LOCATION  = img_path("svg-icons/contact/icon-location.png")
_ICON_SOCIALS   = img_path("svg-icons/contact/icon-socials.png")
_ICON_INSTAGRAM  = img_path("svg-icons/contact/icon-instagram.png")
_ICON_WHATSAPP   = img_path("svg-icons/contact/icon-whatsapp.png")
_ICON_VIBER      = img_path("svg-icons/contact/icon-viber.png")
_ICON_YOUTUBE    = img_path("svg-icons/contact/icon-youtube.png")
_ICON_GOOGLEMAPS = img_path("svg-icons/contact/icon-googlemaps.png")
_APP_ICONS       = [_ICON_WHATSAPP, _ICON_VIBER]

# design constants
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
FLAG_H    = Cm(0.49)   # 4:3 ratio: 0.65 × 0.75

# Country name → flag PNG (flag-icons 4x3, 160×107px)
_FLAGS = {
    "Cyprus":   img_path("svg-icons/flags/flag-cy.png"),
    "Denmark":  img_path("svg-icons/flags/flag-dk.png"),
    "Egypt":    img_path("svg-icons/flags/flag-eg.png"),
    "Estonia":  img_path("svg-icons/flags/flag-ee.png"),
    "Finland":  img_path("svg-icons/flags/flag-fi.png"),
    "Germany":  img_path("svg-icons/flags/flag-de.png"),
    "Hungary":  img_path("svg-icons/flags/flag-hu.png"),
    "Ireland":  img_path("svg-icons/flags/flag-ie.png"),
    "Italy":    img_path("svg-icons/flags/flag-it.png"),
    "Mauritius":img_path("svg-icons/flags/flag-mu.png"),
    "Poland":   img_path("svg-icons/flags/flag-pl.png"),
    "Portugal": img_path("svg-icons/flags/flag-pt.png"),
    "Slovakia": img_path("svg-icons/flags/flag-sk.png"),
    "Slovenia": img_path("svg-icons/flags/flag-si.png"),
    "Spain":    img_path("svg-icons/flags/flag-es.png"),
    "Ukraine":  img_path("svg-icons/flags/flag-ua.png"),
    "South Africa": img_path("svg-icons/flags/flag-za.png"),
}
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
    _num_w = Cm(2.5)
    _gap   = Cm(0.3)
    hline(slide, PAD, H - PAD, W - PAD * 2 - _num_w - _gap + Cm(1.412))
    stb(slide, W - PAD - Cm(2.5), H - PAD - Cm(0.2125),
        Cm(2.5), Cm(0.45), f"{page_num} / {total_pages}", 10,
        color=FOOTER_GREY, align=PP_ALIGN.RIGHT)
    return hdr_bot + BODY_PT


def _sec_header(slide, l, t, w, title, dot_color):
    title_h = Cm((SEC_LABEL_PT * 1.35) / 72 * 2.54)
    mid_y   = t + title_h / 2
    oval(slide, l, mid_y - SEC_DOT_D / 2, SEC_DOT_D, SEC_DOT_D, dot_color)
    title_l = l + SEC_DOT_D + Cm(0.20)
    title_w = Cm(6.50)
    stb(slide, title_l, mid_y - Cm(0.22), title_w, Cm(0.44),
        title, SEC_LABEL_PT, bold=True, color=MUTED, wrap=False)
    line_l = title_l + title_w + Cm(0.25) + Cm(0.85) - Cm(2.26) - Cm(0.85) + Cm(0.56)
    hline(slide, line_l, mid_y, w - (line_l - l))
    return t + title_h + SEC_LINE_MB


ICON_BG = RGBColor(0xF0, 0xF2, 0xF5)
_ICON_RATIO = 24 / 26

def _ph(slide, l, t, w, h, color=None, img=None, bg=False):
    if bg:
        bw = w * 2; bh = h * 2
        bl = l - (bw - w) / 2; bt = t - (bh - h) / 2
        rect(slide, bl, bt, bw, bh, ICON_BG)
        iw = w * _ICON_RATIO
        ih = h * _ICON_RATIO
        ox = (w - iw) / 2
        oy = (h - ih) / 2
        slide.shapes.add_picture(img or _PH_IMG, l + ox, t + oy, iw, ih)
    else:
        slide.shapes.add_picture(img or _PH_IMG, l, t, w, h)


def _ph_labeled(slide, l, t, w, h, label, color=None, img=None):
    slide.shapes.add_picture(img or _PH_IMG, l, t, w, h)


def _manager_col(slide, l, t, name, role, photo_img=None):
    ax = l + (AVATAR_COL_W - AVATAR_W) / 2
    _ph_labeled(slide, ax, t, AVATAR_W, AVATAR_H, "Photo", img=photo_img)
    y = t + AVATAR_H + Cm(0.30)
    stb(slide, l, y, AVATAR_COL_W, Cm(1.0), name, 13, bold=True, color=INK,
        align=PP_ALIGN.CENTER)
    y += Cm(1.0) + Cm(0.08)
    role_lines = max(1, (len(role) + 20) // 21)
    role_h = Cm(role_lines * (9 * 1.4 / 72 * 2.54) + 0.05)
    stb(slide, l, y, AVATAR_COL_W, role_h, role, 9, color=MUTED,
        align=PP_ALIGN.CENTER)
    return y + role_h


FLAG_BG_H   = ICON_S * 2
FLAG_BG_PAD = Cm(0.21)
def _phone_block(slide, l, t, w, phones):
    y = t
    for country, number, n_apps in phones:
        mid = y + PHONE_ROW_H / 2
        # Proportional bg width — PIL-measured text + inner padding
        country_w   = _country_text_cm(country)
        flag_bg_w   = FLAG_BG_PAD + FLAG_W + Cm(0.15) + country_w + FLAG_BG_PAD
        rect(slide, l, mid - FLAG_BG_H / 2, flag_bg_w, FLAG_BG_H, ICON_BG)
        flag_img = _FLAGS.get(country, None)
        _ph(slide, l + FLAG_BG_PAD, mid - FLAG_H / 2, FLAG_W, FLAG_H,
            FLAG_CLR if flag_img is None else None, img=flag_img)
        cx = l + FLAG_BG_PAD + FLAG_W + Cm(0.15)
        stb_mid(slide, cx, mid, country_w, country, 9, color=MUTED)
        cx = l + flag_bg_w + Cm(0.10)
        stb_mid(slide, cx, mid, Cm(4.50), number, 11, bold=True, color=INK)
        cx += Cm(4.50) + Cm(0.15)
        for i in range(n_apps):
            icon = _APP_ICONS[i] if i < len(_APP_ICONS) else _PH_IMG
            _ph(slide, cx, mid - APP_S / 2, APP_S, APP_S, img=icon)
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
    _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S, bg=True, img=_ICON_PHONE)
    stb_mid(slide, l + ICON_S + Cm(0.291), mid, LABEL_W,
        "Phone:", LABEL_PT, color=MUTED, caps=True)
    pb_l = l + ICON_S + Cm(0.15) + LABEL_W + LABEL_GAP
    pb_w = w - (pb_l - l)
    y = _phone_block(slide, pb_l, y, pb_w, phones) + Cm(0.20)
    _divider()

    mid = y + ROW_H / 2
    _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S, bg=True, img=_ICON_EMAIL)
    stb_mid(slide, l + ICON_S + Cm(0.291), mid, LABEL_W, "Email:", LABEL_PT, color=MUTED, caps=True)
    stb_mid(slide, val_l, mid, val_w, email, 12, color=INK)
    y += ROW_H
    _divider()

    mid = y + ROW_H / 2
    _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S, bg=True, img=_ICON_LANGUAGE)
    stb_mid(slide, l + ICON_S + Cm(0.291), mid, LABEL_W, "Lang:", LABEL_PT, color=MUTED, caps=True)
    stb_mid(slide, val_l, mid, val_w, languages, 12, color=INK)
    y += ROW_H
    return y


def _company_block(slide, l, t, w, company):
    y = t
    val_l = l + ICON_S + Cm(0.15) + LABEL_W + LABEL_GAP
    val_w = w - (val_l - l)

    def _row(label, value, pt=12, last=False, icon=None):
        nonlocal y
        mid = y + ROW_H / 2
        if icon is not None:
            _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S, bg=True, img=icon)
        else:
            bw = ICON_S * 2; bh = ICON_S * 2
            rect(slide, l - (bw - ICON_S) / 2, mid - bh / 2, bw, bh, ICON_BG)
        stb_mid(slide, l + ICON_S + Cm(0.291), mid, LABEL_W, label, LABEL_PT, color=MUTED, caps=True)
        stb_mid(slide, val_l, mid, val_w, value, pt, color=INK)
        y += ROW_H
        if not last:
            hline(slide, l, y, w)
            y += Cm(0.025) + ROW_AFTER_GAP

    _row("Website:", company["website"],         icon=_ICON_WEB)
    _row("Email:",   company["email"],           icon=_ICON_EMAIL)
    _row("Address:", company["address"], pt=11,  icon=_ICON_LOCATION)
    _row("Maps:",    company["maps_label"], last=True, icon=_ICON_GOOGLEMAPS)

    hline(slide, l, y, w)
    y += Cm(0.025) + ROW_AFTER_GAP

    mid = y + ROW_H / 2
    _ph(slide, l, mid - ICON_S / 2, ICON_S, ICON_S, bg=True, img=_ICON_SOCIALS)
    stb_mid(slide, l + ICON_S + Cm(0.291), mid, LABEL_W, "Socials:", LABEL_PT, color=MUTED, caps=True)

    sub_h     = Cm(0.72)
    sub_y     = y + (ROW_H - 2 * sub_h - Cm(0.12)) / 2
    SUB_LBL_W = Cm(2.10)
    sub_l     = val_l + ICON_S + Cm(0.15)
    _sub_icons = [_ICON_INSTAGRAM, _ICON_YOUTUBE]
    for (sub_label, sub_val), sub_icon in zip(
        (("Instagram:", company["instagram"]), ("YouTube:", company["youtube"])),
        _sub_icons
    ):
        sub_mid = sub_y + sub_h / 2
        _ph(slide, sub_l, sub_mid - ICON_S / 2, ICON_S, ICON_S, bg=True, img=sub_icon)
        lbl_x = sub_l + ICON_S + Cm(0.241)
        stb_mid(slide, lbl_x, sub_mid, SUB_LBL_W, sub_label, 8, bold=True, color=MUTED, caps=True)
        val_x = lbl_x + SUB_LBL_W + Cm(0.10)
        stb_mid(slide, val_x, sub_mid, val_l + val_w - val_x, sub_val, 11, color=INK)
        sub_y += sub_h + Cm(0.12)

    y += ROW_H
    return y


def build_slide13(slide, data):
    cw = W - PAD * 2
    y  = _header(slide, data["page_num"], data["total_pages"])

    y = _sec_header(slide, PAD, y, cw, "MANAGER CONTACTS", BLUE)

    contacts_l = PAD + AVATAR_COL_W + Cm(0.50)
    contacts_w = W - contacts_l - PAD
    block_t    = y

    _manager_col(slide, PAD, block_t, data["manager_name"], data["manager_role"], data.get("manager_photo"))
    contacts_bottom = _contact_rows(
        slide, contacts_l, block_t, contacts_w,
        data["phones"], data["email"], data["languages"],
    )

    avatar_bottom = block_t + AVATAR_H + Cm(0.30) + Cm(1.0) + Cm(0.08) + Cm(0.80)
    y = max(avatar_bottom, contacts_bottom) + SECTION_GAP

    y = _sec_header(slide, PAD, y, cw, "COMPANY CONTACTS", GREEN)
    _company_block(slide, PAD, y, cw, data["company"])
k_t    = y

    _manager_col(slide, PAD, block_t, data["manager_name"], data["manager_role"], data.get("manager_photo"))
    contacts_bottom = _contact_rows(
        slide, contacts_l, block_t, contacts_w,
        data["phones"], data["email"], data["languages"],
    )

    avatar_bottom = block_t + AVATAR_H + Cm(0.30) + Cm(1.0) + Cm(0.08) + Cm(0.80)
    y = max(avatar_bottom, contacts_bottom) + SECTION_GAP

    y = _sec_header(slide, PAD, y, cw, "COMPANY CONTACTS", GREEN)
    _company_block(slide, PAD, y, cw, data["company"])
tom) + SECTION_GAP

    y = _sec_header(slide, PAD, y, cw, "COMPANY CONTACTS", GREEN)
    _company_block(slide, PAD, y, cw, data["company"])
