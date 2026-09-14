"""
slide03.py — Page 3 · Training & Transfers
Аналог design/03.html.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from pptx.util import Cm

from tokens import W, H, PAD
from text   import bullets
from frame  import light_frame
from blocks import sec_label, blue_block, price_card_compact


def build_slide03(slide, data):
    """
    data = {
        "total_pages": "13",
        "training_main": "...",
        "training_note": "...",
        "services": [str x 6],
        "additional": [
            {"label": "Snack", "price": "7", "note": "per person / per day"},
            {"label": "Friendly Game", "price": "1 200", "note": "..."},
        ],
        "transfer_main": "...",
        "transfer_note": "...",
    }
    """
    cw = W - PAD * 2
    y = light_frame(slide, "Training & Transfers", 3, data["total_pages"]) + Cm(0.3)

    # ── 1. Training Sessions ────────────────────────────────────────
    y = sec_label(slide, PAD, y, cw, "Training Sessions")
    y = blue_block(slide, PAD, y, cw,
                   data["training_main"],
                   data["training_note"])
    y += Cm(0.9)

    # ── 2. Services Included ────────────────────────────────────────
    y = sec_label(slide, PAD, y, cw, "Services Included")
    col_w = (cw - Cm(0.5)) / 2
    left_items  = [t for i, t in enumerate(data["services"]) if i % 2 == 0]
    right_items = [t for i, t in enumerate(data["services"]) if i % 2 != 0]
    _, hl = bullets(slide, PAD,                   y, col_w, left_items,
                    size=12, chars_per_line=38, line_height_pct=150)
    _, hr = bullets(slide, PAD + col_w + Cm(0.5), y, col_w, right_items,
                    size=12, chars_per_line=38, line_height_pct=150)
    y += max(hl, hr) + Cm(0.9)

    # ── 3. Additional Services ──────────────────────────────────────
    y = sec_label(slide, PAD, y, cw, "Additional Services")
    cards = data["additional"]
    n = len(cards)
    gap = Cm(0.4)
    card_w = (cw - gap * (n - 1)) / n
    card_h = Cm(3.1)
    for i, card in enumerate(cards):
        cx = PAD + i * (card_w + gap)
        price_card_compact(slide, cx, y, card_w, card_h,
                           card["label"], card["price"], card["note"])
    y += card_h + Cm(0.9)

    # ── 4. Transfer ─────────────────────────────────────────────────
    y = sec_label(slide, PAD, y, cw, "Transfer")
    blue_block(slide, PAD, y, cw,
               data["transfer_main"],
               data["transfer_note"])
