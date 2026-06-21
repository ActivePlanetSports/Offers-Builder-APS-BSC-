"""
blocks.py — высокоуровневые переиспользуемые блоки.
Использует tokens + shapes + text.
"""

from pptx.util import Cm, Pt
from pptx.enum.text import PP_ALIGN

from tokens import GREEN, BLUE, INK, MUTED, BG_GREEN_LIGHT, BG_BLUE_LIGHT
from shapes import rect, hline
from text   import tb, stb, run


# ── секционный лейбл: caps MUTED + hline под ──────────────────────────────
def sec_label(slide, l, t, w, text, size=10, gap=Cm(0.55)):
    """SECTION LABEL caps MUTED + hline под. Возвращает y после блока."""
    stb(slide, l, t, w, Cm(0.5),
        text, size, bold=True, color=MUTED, caps=True)
    hline(slide, l, t + Cm(0.55), w)
    return t + gap + Cm(0.15)


# ── синяя плашка: левая полоса BLUE + фон BG_BLUE_LIGHT + main + note ────
def blue_block(slide, l, t, w, main, note=None,
               main_size=13, note_size=12, pad_x=Cm(0.5)):
    """
    Плашка как .transfer-block / .support-v2 в HTML.
    Возвращает y после блока.
    """
    # высота: 1 строка main + опц. note (тоже учитываем wrap)
    main_lines = max(1, len(main) // 60 + 1)
    main_h_cm = main_size * 1.55 / 72 * 2.54 * main_lines

    if note:
        note_lines = max(1, len(note) // 65 + 1)
        note_h_cm = note_size * 1.55 / 72 * 2.54 * note_lines
        total_h = Cm(main_h_cm + note_h_cm + 0.45)
    else:
        total_h = Cm(main_h_cm + 0.4)

    # фон
    rect(slide, l, t, w, total_h, BG_BLUE_LIGHT)
    # левая синяя полоса
    rect(slide, l, t, Cm(0.1), total_h, BLUE)

    # main text (bold INK)
    main_box = tb(slide, l + pad_x, t + Cm(0.2),
                  w - pad_x - Cm(0.3),
                  Cm(main_h_cm + 0.2))
    tf = main_box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    run(tf.paragraphs[0], main, main_size, bold=True, color=INK)

    # note (под main, MUTED)
    if note:
        note_y = t + Cm(main_h_cm + 0.25)
        note_box = tb(slide, l + pad_x, note_y,
                      w - pad_x - Cm(0.3),
                      Cm(note_h_cm + 0.2))
        tf2 = note_box.text_frame
        tf2.word_wrap = True
        tf2.margin_left = tf2.margin_right = tf2.margin_top = tf2.margin_bottom = Pt(0)
        run(tf2.paragraphs[0], note, note_size, color=MUTED)

    return t + total_h + Cm(0.4)


# ── компактная price-карта: label + €price + note ────────────────────────
def price_card_compact(slide, l, t, w, h, label, price, note,
                       label_size=12, price_size=22, note_size=11):
    """Карта как .price-row .price-card в HTML стр 3."""
    rect(slide, l, t, w, h, BG_GREEN_LIGHT)
    rect(slide, l, t, Cm(0.1), h, GREEN)

    pad = Cm(0.45)
    inner_w = w - pad - Cm(0.3)

    # label "SNACK" caps GREEN
    stb(slide, l + pad, t + Cm(0.25), inner_w, Cm(0.5),
        label, label_size, bold=True, color=GREEN, caps=True)

    # € + цена
    amt_box = tb(slide, l + pad, t + Cm(0.85), inner_w, Cm(1.0))
    tf = amt_box.text_frame
    tf.word_wrap = False
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    para = tf.paragraphs[0]
    run(para, "€", int(price_size * 0.6), color=MUTED)
    run(para, " " + str(price), price_size, bold=True, color=INK)

    # note (под ценой, MUTED, может переноситься)
    note_box = tb(slide, l + pad, t + Cm(1.85), inner_w, h - Cm(2.0))
    tf2 = note_box.text_frame
    tf2.word_wrap = True
    tf2.margin_left = tf2.margin_right = tf2.margin_top = tf2.margin_bottom = Pt(0)
    run(tf2.paragraphs[0], note, note_size, color=MUTED)
