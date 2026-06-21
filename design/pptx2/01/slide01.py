"""
slide01.py — Page 01 · Cover (тёмный фон, фото на весь слайд).
Три варианта: football / swimming / athletics — отличаются фото и текстами.

Структура:
  1. Фото на весь слайд
  2. Градиентный оверлей (тёмный сверху + тёмный снизу, прозрачный в середине)
  3. Шапка: белый логотип слева + контакты справа
  4. Низ: offer-label / h-main (Playfair Display) / h-creds / h-pills / page-num

Флаг — заглушка (прямоугольник), менеджер заменит вручную в Google Slides.

v1 (2026-05-23).
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from lxml import etree
from pptx.util import Cm, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.oxml.ns import qn

from tokens import W, H, PAD, NAVY, ORANGE, BLUE, WHITE, IMG
from tokens import LOGO_HS, LOGO_WS
from tokens import img as img_path

# Slovenia flag (rectangular PNG, 160×107px, from flag-icons)
_FLAG_SI = img_path("svg-icons/flags/flag-si.png")

# Белые PNG-иконки для тёмного фона (стр 01)
_ICON_EMAIL = img_path("svg-icons/contact/icon-email-white.png")
_ICON_WEB   = img_path("svg-icons/contact/icon-web-white.png")
_ICON_PHONE = img_path("svg-icons/contact/icon-phone-white.png")
from shapes import hline
from text  import stb, tb, run

# ── цвета обложки ─────────────────────────────────────────────────────────────
WHITE_58  = (255, 255, 255, 148)   # rgba white 58%  — контакты
WHITE_50  = (255, 255, 255, 128)   # rgba white 50%  — h-cred
WHITE_22  = (255, 255, 255,  56)   # rgba white 22%  — pg-num, pill-sub
WHITE_10  = (255, 255, 255,  26)   # rgba white 10%  — pill border / bottom-line
WHITE_08  = (255, 255, 255,  20)   # rgba white 8%   — pill fill

LOGO_DARK = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "logo-dark.png")

# ── logo size — +15% vs tokens default (Cm(1.2) / Cm(1.2*703/154)) ───────────
LOGO_HS_01 = Cm(1.2 * 1.15)               # = Cm(1.38)
LOGO_WS_01 = Cm(1.2 * 1.15 * 703 / 154)   # = Cm(6.30)

# ── layout-параметры ──────────────────────────────────────────────────────────
PAD44      = Cm(1.55)     # 44px padding (совпадает с PAD)
LOGO_Y     = Cm(1.55)     # 44px от верха — совпадает с PAD44

# bottom section — считаем снизу вверх (в см от верха):
PG_Y       = H - Cm(0.85)           # строка "1 / 13"
LINE_Y     = H - Cm(0.80)           # горизонтальная линия (=PG_Y приблизительно)
PILLS_BOT  = H - Cm(3.80)           # низ пилюль — отступ как в HTML (bottom-bar margin-top 44px)
PILLS_H    = Cm(1.7)                 # высота пилюли
PILLS_TOP  = PILLS_BOT - PILLS_H
CREDS_BOT  = PILLS_TOP - Cm(0.85)   # margin-bottom 24px
CREDS_H    = Cm(1.0)
CREDS_TOP  = CREDS_BOT - CREDS_H
HMAIN_BOT  = CREDS_TOP - Cm(0.64)   # margin-bottom 18px
HMAIN_H    = Cm(9.0)                 # 46pt × 4 строки (wrap) × 1.15 ≈ 7.5cm + буфер
HMAIN_TOP  = HMAIN_BOT - HMAIN_H
LABEL_BOT  = HMAIN_TOP - Cm(0.50)   # margin-bottom 14px
LABEL_H    = Cm(0.60)
LABEL_TOP  = LABEL_BOT - LABEL_H


# ─── helpers ─────────────────────────────────────────────────────────────────

def _add_bg_photo(slide, photo_path):
    """Фото на весь слайд (самый нижний элемент)."""
    pic = slide.shapes.add_picture(photo_path, 0, 0, W, H)
    # Перемещаем в самый низ спискаspTree
    sp_tree = slide.shapes._spTree
    sp_tree.remove(pic._element)
    sp_tree.insert(2, pic._element)


def _add_gradient_overlay(slide):
    """Градиентный прямоугольник: тёмный сверху + тёмный снизу, прозрачный в середине.
    Имитирует CSS двойного linear-gradient обложки."""
    from pptx.util import Emu
    sp = slide.shapes.add_shape(
        1,  # MSO_SHAPE_TYPE.RECTANGLE
        0, 0, W, H
    )
    sp.line.fill.background()   # без рамки

    # Заменяем fill на gradFill через XML
    spPr = sp._element.spPr
    # Убираем стандартный fill
    for old in spPr.findall(qn('a:solidFill')) + spPr.findall(qn('a:gradFill')):
        spPr.remove(old)
    # Убираем p:style (тени)
    style_el = sp._element.find(qn('p:style'))
    if style_el is not None:
        sp._element.remove(style_el)

    # Строим gradFill: угол 90° = сверху вниз = ang 5400000
    # Stops (позиции 0..100000):
    # 0  → NAVY 82%  (top-bar затемнение)
    # 18 → NAVY 40%
    # 36 → прозрачный (самое светлое место фото)
    # 42 → NAVY 20%  (начало нижнего затемнения — уровень offer-label)
    # 57 → NAVY 88%
    # 100→ NAVY 100%
    NS = 'http://schemas.openxmlformats.org/drawingml/2006/main'
    stops = [
        (0,      0x06, 0x0E, 0x16, 82),
        (18000,  0x06, 0x0E, 0x16, 40),
        (36000,  0x06, 0x0E, 0x16,  0),
        (38000,  0x06, 0x0E, 0x16, 20),
        (53000,  0x06, 0x0E, 0x16, 88),
        (100000, 0x06, 0x0E, 0x16,100),
    ]
    gsLst = etree.SubElement(spPr, qn('a:gradFill'))
    gs_list_el = etree.SubElement(gsLst, qn('a:gsLst'))
    for pos, r, g, b, alpha_pct in stops:
        gs = etree.SubElement(gs_list_el, qn('a:gs'), pos=str(pos))
        clr = etree.SubElement(gs, qn('a:srgbClr'), val=f'{r:02X}{g:02X}{b:02X}')
        etree.SubElement(clr, qn('a:alpha'), val=str(int(alpha_pct * 1000)))
    etree.SubElement(gsLst, qn('a:lin'), ang='5400000', scaled='0')
    # Убираем effectLst тени
    spPr_eff = spPr.find(qn('a:effectLst'))
    if spPr_eff is None:
        etree.SubElement(spPr, qn('a:effectLst'))


def _stb_white(slide, x, y, w, h, text, size, bold=False, alpha_pct=100,
               align=PP_ALIGN.LEFT, caps=False):
    """stb с белым текстом (непрозрачным или полупрозрачным через alpha)."""
    tb_shape = stb(slide, x, y, w, h, text, size,
                   bold=bold, color=WHITE, align=align, caps=caps)
    if alpha_pct < 100:
        # Задаём прозрачность через XML a:alpha на цвет
        for para in tb_shape.text_frame.paragraphs:
            for r in para.runs:
                solidFill = r._r.find('.//' + qn('a:solidFill'))
                if solidFill is not None:
                    srgb = solidFill.find(qn('a:srgbClr'))
                    if srgb is not None:
                        etree.SubElement(srgb, qn('a:alpha'),
                                         val=str(int(alpha_pct * 1000)))
    return tb_shape


def _add_contacts(slide, email, website, phone):
    """Контакты справа вверху — три строки с иконками-заглушками справа."""
    ICON_S   = Cm(0.42)    # размер иконки
    ICON_GAP = Cm(0.18)    # зазор между текстом и иконкой
    row_h = Cm(0.55)
    gap   = Cm(0.28)

    # Иконка прижата к правому краю; текст — левее на ICON_S + ICON_GAP
    icon_x = W - PAD44 - ICON_S
    text_x = W - PAD44 - ICON_S - ICON_GAP - Cm(6.50)
    text_w = Cm(6.50)

    rows  = [email, website, phone]
    icons = [_ICON_EMAIL, _ICON_WEB, _ICON_PHONE]
    y0 = LOGO_Y + Cm(0.05)

    for i, (text, icon) in enumerate(zip(rows, icons)):
        y = y0 + i * (row_h + gap)

        # Текст
        _stb_white(slide, text_x, y, text_w, row_h, text, 11,
                   alpha_pct=58, align=PP_ALIGN.RIGHT)

        # Реальная белая PNG-иконка
        icon_y = y + (row_h - ICON_S) / 2
        slide.shapes.add_picture(icon, icon_x, icon_y, ICON_S, ICON_S)


def _add_offer_label(slide, label_text):
    """Строчка над заголовком: 'Football Camps in Zreče, Slovenia' + флаг-заглушка."""
    # Текст
    _stb_white(slide, PAD44, LABEL_TOP, W - PAD44*2 - Cm(1.5), LABEL_H,
               label_text, 11, caps=True, alpha_pct=100)
    # Флаг-заглушка — картинка правее текста (заменяемая в Google Slides)
    flag_w = Cm(0.64)
    flag_x = PAD44 + Cm(len(label_text) * 0.27) + Cm(0.25)
    # Задаём только ширину — pptx вычислит высоту из реального соотношения PNG (160×107)
    flag_h = Cm(0.43)  # 1:1 with flags template (slideflags.py FLAG_H)
    pic = slide.shapes.add_picture(_FLAG_SI, flag_x, LABEL_TOP, flag_w, flag_h)
    pic.top = int(LABEL_TOP + (LABEL_H - flag_h) / 2)


def _add_h_main(slide, line1_parts, line2_parts):
    """Заголовок Playfair Display 46pt с цветными словами.
    line_parts = [(text, color_or_None), ...]  — None = белый."""
    from pptx.util import Pt
    shape = slide.shapes.add_textbox(PAD44, HMAIN_TOP, W - PAD44*2, HMAIN_H)
    tf = shape.text_frame
    tf.word_wrap = True

    # Обнуляем внутренние отступы textbox — весь HMAIN_H доступен для текста
    bodyPr = tf._txBody.find(qn('a:bodyPr'))
    if bodyPr is not None:
        bodyPr.set('lIns', '0')
        bodyPr.set('rIns', '0')
        bodyPr.set('tIns', '0')
        bodyPr.set('bIns', '0')

    def _add_line(parts, first=False):
        para = tf.paragraphs[0] if first else tf.add_paragraph()
        para.space_before = Pt(0)
        para.space_after  = Pt(0)
        # line-spacing 115% — как в CSS .h-main { line-height: 1.15 }
        pPr = para._p.get_or_add_pPr()
        lnSpc = etree.SubElement(pPr, qn('a:lnSpc'))
        spcPct = etree.SubElement(lnSpc, qn('a:spcPct'))
        spcPct.set('val', '115000')
        for text, color in parts:
            r = para.add_run()
            r.text = text
            r.font.name = 'Playfair Display'
            r.font.size = Pt(46)
            r.font.bold = True
            if isinstance(color, tuple): color = RGBColor(*color)
            r.font.color.rgb = color if color else WHITE

    _add_line(line1_parts, first=True)
    _add_line(line2_parts)


def _add_h_creds(slide, cred1, cred2):
    """Два кредит-лейбла с маленькой горизонтальной чертой слева."""
    row_h = Cm(0.48)
    gap   = Cm(0.21)
    dash_w = Cm(0.50)
    dash_gap = Cm(0.21)
    text_x = PAD44 + dash_w + dash_gap
    text_w = W - text_x - PAD44

    for i, cred in enumerate([cred1, cred2]):
        y = CREDS_TOP + i * (row_h + gap)
        # тире
        dash = slide.shapes.add_shape(1, PAD44, y + row_h/2 - Cm(0.02),
                                      dash_w, Cm(0.035))
        dash.fill.solid()
        dash.fill.fore_color.rgb = WHITE
        dash.line.fill.background()
        fe = dash._element if hasattr(dash, 'shape') else dash._element
        st = fe.find(qn('p:style'))
        if st is not None:
            fe.remove(st)
        spPr_e = fe.spPr
        etree.SubElement(spPr_e, qn('a:effectLst'))
        # затемняем тире
        _apply_alpha_to_shape(dash, 30)
        # текст
        _stb_white(slide, text_x, y, text_w, row_h, cred, 10, alpha_pct=50)


def _apply_alpha_to_shape(shape, alpha_pct):
    """Задаёт прозрачность solidFill прямоугольника через XML."""
    sp_el = shape._element if hasattr(shape, 'shape') else shape._element
    spPr = sp_el.spPr
    sf = spPr.find(qn('a:solidFill'))
    if sf is not None:
        srgb = sf.find(qn('a:srgbClr'))
        if srgb is not None:
            etree.SubElement(srgb, qn('a:alpha'), val=str(int(alpha_pct * 1000)))


def _add_pills(slide, pills):
    """pills = [(val, sub), ...] — 4 пилюли в ряд.
    Каждая: прозрачный фон, белая рамка 10%, pill-val 13pt white, pill-sub 10pt white 40%."""
    n = len(pills)
    gap = Cm(0.28)
    pill_w = (W - PAD44*2 - gap*(n-1)) / n
    pill_h = PILLS_H
    radius_xml = '1600000'  # ~25pt скругление (в EMU 1/60000 degree — на самом деле это для prstGeom)

    for i, (val, sub) in enumerate(pills):
        x = PAD44 + i * (pill_w + gap)
        y = PILLS_TOP

        # Рисуем скруглённый прямоугольник
        from pptx.util import Emu
        sp = slide.shapes.add_shape(
            5,  # ROUNDED_RECTANGLE
            x, y, pill_w, pill_h
        )
        sp.fill.solid()
        sp.fill.fore_color.rgb = WHITE
        # Делаем fill прозрачным на 92% (остаётся 8%)
        sp_el = sp._element if hasattr(sp, 'shape') else sp._element
        st = sp_el.find(qn('p:style'))
        if st is not None:
            sp_el.remove(st)
        spPr = sp_el.spPr
        sf = spPr.find(qn('a:solidFill'))
        if sf is not None:
            srgb = sf.find(qn('a:srgbClr'))
            if srgb is None:
                srgb = sf.find(qn('a:sysClr'))
            if srgb is not None:
                srgb.tag = qn('a:srgbClr')
                srgb.attrib.clear()
                srgb.attrib['val'] = 'FFFFFF'
                etree.SubElement(srgb, qn('a:alpha'), val='8000')  # 8%
        etree.SubElement(spPr, qn('a:effectLst'))

        # Рамка белая 10%
        sp.line.color.rgb = WHITE
        sp.line.width = Pt(0.75)
        ln = spPr.find(qn('a:ln'))
        if ln is not None:
            sf_ln = ln.find(qn('a:solidFill'))
            if sf_ln is not None:
                srgb_ln = sf_ln.find(qn('a:srgbClr'))
                if srgb_ln is not None:
                    etree.SubElement(srgb_ln, qn('a:alpha'), val='10000')  # 10%

        # Текст внутри пилюли
        inner_pad = Cm(0.35)
        val_h = Cm(0.55)
        sub_h = Cm(0.38)
        total_text_h = val_h + sub_h + Cm(0.05)
        text_y = y + (pill_h - total_text_h) / 2

        # val
        _stb_white(slide, x + inner_pad, text_y, pill_w - inner_pad*2, val_h,
                   val, 11, bold=True, alpha_pct=100, align=PP_ALIGN.CENTER)
        # sub
        _stb_white(slide, x + inner_pad, text_y + val_h + Cm(0.05),
                   pill_w - inner_pad*2, sub_h,
                   sub, 9, alpha_pct=40, align=PP_ALIGN.CENTER)


def _add_bottom_bar(slide, page_num, total_pages):
    """Горизонтальная линия + номер страницы.
    Повторяет решение стр 13: hline() из shapes.py, линия до номера."""
    NUM_W  = Cm(2.5)
    GAP    = Cm(0.3)
    line_y = H - PAD44   # нижний padding, как H - PAD на стр 13

    # Линия через hline() — как стр 13/frame.py; + Cm(1.412) чтобы линия заходила под зону номера
    hline(slide, PAD44, line_y, W - PAD44*2 - NUM_W - GAP + Cm(1.412), WHITE, alpha=8)

    # Номер страницы — правее линии, как стр 13
    _stb_white(slide, W - PAD44 - NUM_W, line_y - Cm(0.2125),
               NUM_W, Cm(0.45), f"{page_num} / {total_pages}",
               10, alpha_pct=22, align=PP_ALIGN.RIGHT)



def build_slide01(slide, data):
    """data = {
        'page_num': '1', 'total_pages': '13',
        'photo': 'p01-cover/...',
        'offer_label': '...',
        'h_main_line1/2': [...],
        'h_cred1/2': '...',
        'pills': [...],
        'email': '...', 'website': '...', 'phone': '...',
    }"""
    # 1. Фото фон
    photo_path = os.path.normpath(os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        '..', 'img', data['photo']
    ))
    _add_bg_photo(slide, photo_path)

    # 2. Градиентный оверлей
    _add_gradient_overlay(slide)

    # 3. Логотип (белый / dark-версия)
    slide.shapes.add_picture(LOGO_DARK, PAD44, LOGO_Y, LOGO_WS_01, LOGO_HS_01)

    # 4. Контакты справа
    _add_contacts(slide, data['email'], data['website'], data['phone'])

    # 5. Offer label + флаг-заглушка
    _add_offer_label(slide, data['offer_label'])

    # 6. Главный заголовок
    _add_h_main(slide, data['h_main_line1'], data['h_main_line2'])

    # 7. Кредиты
    _add_h_creds(slide, data['h_cred1'], data['h_cred2'])

    # 8. Пилюли
    _add_pills(slide, data['pills'])

    # 9. Линия + номер страницы
    _add_bottom_bar(slide, data['page_num'], data['total_pages'])
