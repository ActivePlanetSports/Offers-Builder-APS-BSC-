"""
slide00.py — Template slide: header + footer only, no content.
Use as a starting point for new pages.
"""

from frame import light_frame


def build_slide00(slide, data):
    """
    data = {
        "section":     "Page Title",
        "page_num":    0,
        "total_pages": "13",
    }
    """
    light_frame(
        slide,
        section=data.get("section", "Page Title"),
        pg=data.get("page_num", 0),
        total=data.get("total_pages", "13"),
    )
