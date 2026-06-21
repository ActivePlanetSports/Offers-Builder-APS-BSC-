"""
slide02.py — Page 2 · Terms & Prices
Аналог design/02.html, рендер в PPTX.
"""

from pptx.util import Cm, Pt
from pptx.enum.text import PP_ALIGN

from tokens import (
    W, H, PAD,
    GREEN, BLUE, INK, MUTED,
    BG_GREEN_LIGHT, BG_BLUE_LIGHT, DIVIDER,
)
from shapes import rect, hline, vline
from text   import tb, run, stb, bullets
from frame  import light_frame


def build_slide02(slide, data):
    """
    data = {
        "total_pages": "13",
        "nights": 4, "dates": "09.06 – 13.06", "year": "2026",
        "athletes": 18, "coaches": 3,
        "price_cards": [{"label": "Single Room", "price": 195},
                        {"label": "Double Room", "price": 165}],
        "price_notes": ["Tourist tax — 3 euro per person / per day",
                        "Check-in fee — 3 euro, above 18 y.o."],
        "support_text": "24/7 online support and an on-site coordinator",
        "accommodation": [...],
        "meal_plan": [...],
    }
    """
    cw = W - PAD * 2
    y = light_frame(slide, "Terms & Prices", 2, data["total_pages"]) + Cm(0.4)

    # ────────────────────────────────────────────────────────────────
    # 1. DURATION / GROUP
    # ────────────────────────────────────────────────────────────────
    col_w = (cw - Cm(0.4)) / 2   # с зазором под vertical divider

    LABEL_PT = 10                # caps-label
    VALUE_PT = 20                # крупное значение (как в PDF)
    META_GAP = Cm(0.6)           # между label и value

    # labels
    stb(slide, PAD, y, col_w, Cm(0.5),
        "Duration", LABEL_PT, bold=True, color=MUTED, caps=True)
    stb(slide, PAD + col_w + Cm(0.4), y, col_w, Cm(0.5),
        "Group", LABEL_PT, bold=True, color=MUTED, caps=True)

    # vertical divider между колонками — высотой как обе строки value
    meta_block_h = META_GAP + Cm(VALUE_PT * 2.2 / 72 * 2.54)  # 2 строки value
    vline(slide, PAD + col_w + Cm(0.2), y, meta_block_h)

    # values — каждая колонка: 2 строки в одном textbox
    yv = y + META_GAP
    line_h = Cm(VALUE_PT * 1.4 / 72 * 2.54)  # высота одной строки

    def two_lines(x_left, top, w, lines):
        box = tb(slide, x_left, top, w, line_h * 2 + Cm(0.1))
        tf = box.text_frame
        tf.word_wrap = False
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
        for i, ln in enumerate(lines):
            para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            run(para, ln, VALUE_PT, bold=True, color=INK)

    two_lines(PAD, yv, col_w,
              [f"{data['nights']} nights",
               f"{data['dates']} / {data['year']}"])
    two_lines(PAD + col_w + Cm(0.4), yv, col_w,
              [f"{data['athletes']} Athletes",
               f"{data['coaches']} Coaches"])

    # hline под Duration/Group
    y_meta_end = yv + line_h * 2 + Cm(0.4)
    hline(slide, PAD, y_meta_end, cw)
    y = y_meta_end + Cm(0.6)

    # ────────────────────────────────────────────────────────────────
    # 2. PRICE — label + cards + notes
    # ────────────────────────────────────────────────────────────────
    stb(slide, PAD, y, Cm(4), Cm(0.5),
        "Price", LABEL_PT, bold=True, color=MUTED, caps=True)
    y += Cm(0.7)

    cards = data["price_cards"]
    n = len(cards)
    gap = Cm(0.4)
    card_w = (cw - gap * (n - 1)) / n
    card_h = Cm(3.5)

    for i, card in enumerate(cards):
        cx = PAD + i * (card_w + gap)
        # фон карты (плоский, без скругления)
        rect(slide, cx, y, card_w, card_h, BG_GREEN_LIGHT)
        # левая зелёная полоса 3pt ≈ Cm(0.1)
        rect(slide, cx, y, Cm(0.1), card_h, GREEN)

        # label "SINGLE ROOM"
        stb(slide, cx + Cm(0.5), y + Cm(0.35),
            card_w - Cm(0.6), Cm(0.5),
            card["label"], card.get("label_size", data.get("card_label_size", 11)), bold=True, color=GREEN, caps=True)

        # € + цена
        amt_box = tb(slide, cx + Cm(0.5), y + Cm(1.0),
                     card_w - Cm(0.6), Cm(1.6))
        tf = amt_box.text_frame
        tf.word_wrap = False
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
        para = tf.paragraphs[0]
        run(para, "€", 18, color=MUTED)
        run(para, " ", 18, color=MUTED)
        run(para, str(card["price"]), data.get("card_price_size", 38), bold=True, color=INK)

        # "per person / per day"
        stb(slide, cx + Cm(0.5), y + Cm(2.55),
            card_w - Cm(0.6), Cm(0.5),
            "per person / per day", data.get("card_unit_size", 11), color=MUTED)

    y += card_h + Cm(0.35)

    # notes (2 строки)
    notes_box = tb(slide, PAD, y, cw, Cm(1.1))
    tf = notes_box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(0)
    for i, note in enumerate(data["price_notes"]):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        run(para, note, 12, color=MUTED)
    y += Cm(1.25)

    # ────────────────────────────────────────────────────────────────
    # 3. SUPPORT — синяя полоса + светло-синий фон
    # ────────────────────────────────────────────────────────────────
    sup_h = Cm(0.95)
    rect(slide, PAD, y, cw, sup_h, BG_BLUE_LIGHT)
    rect(slide, PAD, y, Cm(0.1), sup_h, BLUE)
    stb(slide, PAD + Cm(0.5), y + Cm(0.22),
        cw - Cm(0.7), Cm(0.6),
        data["support_text"], 12, color=INK)
    y += sup_h + Cm(0.55)

    # ────────────────────────────────────────────────────────────────
    # 4. ACCOMMODATION / MEAL PLAN — две колонки
    # ────────────────────────────────────────────────────────────────
    col_gap = Cm(0.8)
    col_w2 = (cw - col_gap) / 2

    for ci, (title, items) in enumerate(
        [("Accommodation", data["accommodation"]),
         ("Meal Plan",     data["meal_plan"])]
    ):
        cx = PAD + ci * (col_w2 + col_gap)
        # label
        stb(slide, cx, y, col_w2, Cm(0.5),
            title, LABEL_PT, bold=True, color=MUTED, caps=True)
        # hline под label
        hline(slide, cx, y + Cm(0.55), col_w2)

        by = y + Cm(0.75)
        bullets(slide, cx, by, col_w2, items,
                size=12, chars_per_line=36,
                line_height_pct=150)
