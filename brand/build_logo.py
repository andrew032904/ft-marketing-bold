#!/usr/bin/env python3
"""
Nordman Property Management — brand mark generator.

Produces resolution-independent SVG artwork (all type converted to outlines, so
nothing depends on a font being installed) plus high-resolution PNG exports.

Run:  python3 brand/build_logo.py
"""

import math
import os
import shutil
import subprocess
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.misc.transform import Transform

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_PATH = os.path.join(HERE, "fonts", "Montserrat.ttf")
SVG_DIR = os.path.join(HERE, "svg")
PNG_DIR = os.path.join(HERE, "png")

# ---------------------------------------------------------------- palette ---
NAVY = "#0F1D2D"
GOLD = "#D4AF37"
GOLD_DEEP = "#B8941F"
GRAY = "#6B7280"
MIST = "#F5F5F5"
PAPER = "#FBFAF8"
WHITE = "#FFFFFF"

PALETTE = [
    (NAVY, "#0F1D2D", "Nordman Navy"),
    (GOLD, "#D4AF37", "Signature Gold"),
    (GRAY, "#6B7280", "Slate Gray"),
    (MIST, "#F5F5F5", "Mist"),
]

# ------------------------------------------------------------------ type ---
_font_cache = {}


def font_at(weight):
    """Return (glyphSet, cmap, hmtx, upem) for Montserrat instanced at `weight`."""
    if weight not in _font_cache:
        base = TTFont(FONT_PATH)
        inst = instancer.instantiateVariableFont(base, {"wght": weight}, inplace=True)
        _font_cache[weight] = (
            inst.getGlyphSet(),
            inst.getBestCmap(),
            inst["hmtx"],
            inst["head"].unitsPerEm,
        )
    return _font_cache[weight]


def glyph_path(ch, weight, size):
    """SVG path data for one character, baseline at y=0, origin at x=0, y down."""
    glyphs, cmap, hmtx, upem = font_at(weight)
    name = cmap.get(ord(ch))
    if name is None:
        return "", 0.0
    scale = size / upem
    pen = SVGPathPen(glyphs)
    tpen = TransformPen(pen, Transform(scale, 0, 0, -scale, 0, 0))
    glyphs[name].draw(tpen)
    adv = hmtx[name][0] * scale
    return pen.getCommands(), adv


def text_width(text, weight, size, tracking=0.0):
    """Advance width of `text` including letter-spacing (tracking is in em)."""
    total = 0.0
    space = tracking * size
    for ch in text:
        _, adv = glyph_path(ch, weight, size)
        total += adv + space
    return total - space if text else 0.0


def cap_height(weight, size):
    return 0.70 * size  # Montserrat cap height ~700/1000


def fit_size(text, weight, tracking, target_w):
    """Point size at which `text` sets to exactly `target_w`."""
    unit = text_width(text, weight, 1000.0, tracking)
    return target_w * 1000.0 / unit


def text_paths(text, weight, size, tracking=0.0, x=0.0, y=0.0, anchor="start"):
    """Return an SVG <path> d-string for a run of text converted to outlines."""
    w = text_width(text, weight, size, tracking)
    if anchor == "middle":
        x -= w / 2.0
    elif anchor == "end":
        x -= w
    space = tracking * size
    parts = []
    cursor = x
    for ch in text:
        d, adv = glyph_path(ch, weight, size)
        if d.strip():
            parts.append(
                '<path d="%s" transform="translate(%.4f %.4f)"/>' % (d, cursor, y)
            )
        cursor += adv + space
    return "".join(parts), w


def text_group(text, weight, size, tracking, x, y, fill, anchor="start"):
    d, w = text_paths(text, weight, size, tracking, x, y, anchor)
    return '<g fill="%s">%s</g>' % (fill, d), w


def arc_text(text, weight, size, tracking, cx, cy, radius, center_deg, direction, fill):
    """Set text on a circular baseline.

    direction = +1  -> runs clockwise (use for the top of the badge)
    direction = -1  -> runs counter-clockwise, glyphs flipped upright
                       (use for the bottom of the badge)
    """
    total = text_width(text, weight, size, tracking)
    total_ang = total / radius  # radians
    start = math.radians(center_deg) - direction * total_ang / 2.0
    space = tracking * size
    out = []
    cursor = 0.0
    for ch in text:
        d, adv = glyph_path(ch, weight, size)
        mid = cursor + adv / 2.0
        theta = start + direction * (mid / radius)
        px = cx + radius * math.sin(theta)
        py = cy - radius * math.cos(theta)
        rot = math.degrees(theta) + (0 if direction > 0 else 180)
        if d.strip():
            out.append(
                '<g transform="translate(%.4f %.4f) rotate(%.4f) translate(%.4f 0)">'
                '<path d="%s"/></g>' % (px, py, rot, -adv / 2.0, d)
            )
        cursor += adv + space
    return '<g fill="%s">%s</g>' % (fill, "".join(out))


# ------------------------------------------------------------------ mark ---
# The mark is drawn in a 360 x 270 design grid.
#   towers   : y 16 .. 252   (bottoms hidden behind the gable)
#   gable    : apex (180,118), eaves at x=14 / x=346, ground line y=252
# Content bounds are x 14..346, y 16..252  ->  332 x 236
MARK_X0, MARK_Y0 = 22.0, 14.0
MARK_W, MARK_H = 316.0, 232.0

APEX = (180.0, 112.0)
EAVE_L, EAVE_R = 22.0, 338.0
EAVE_Y, GROUND_Y = 232.0, 246.0

TOWERS = [
    # x, width, top, accent?
    (76.0, 52.0, 96.0, False),
    (134.0, 44.0, 52.0, True),
    (184.0, 56.0, 14.0, False),
    (246.0, 40.0, 78.0, False),
]

TOWER_BOTTOM = 246.0
SLOT_W = 6.0
SLOT_STEP = 14.0
SLOT_INSET = 8.0


def _rect(x, y, w, h):
    return "M%.2f %.2fH%.2fV%.2fH%.2fZ" % (x, y, x + w, y + h, x)


def _tower_slots(x, w, top):
    """Window slots knocked out of a tower (even-odd holes -> works on any bg)."""
    slots = []
    usable = w - 2 * SLOT_INSET
    n = max(1, int((usable + (SLOT_STEP - SLOT_W)) // SLOT_STEP))
    span = n * SLOT_W + (n - 1) * (SLOT_STEP - SLOT_W)
    sx = x + (w - span) / 2.0
    for i in range(n):
        gx = sx + i * SLOT_STEP
        slots.append(_rect(gx, top + 18.0, SLOT_W, 200.0 - top - 18.0))
    return slots


def mark(dark=NAVY, accent=GOLD, accent_deep=None, detail=True):
    """Return SVG elements for the mark in its own 360x270 grid.

    `detail=False` drops the tower window slots — use it below ~48 px, where
    the 6-unit slots would otherwise close up into mush.
    """
    accent_deep = accent_deep or accent

    solid, holes, gold_solid, gold_holes = [], [], [], []
    for x, w, top, is_accent in TOWERS:
        body = _rect(x, top, w, TOWER_BOTTOM - top)
        slots = _tower_slots(x, w, top) if detail else []
        if is_accent:
            gold_solid.append(body)
            gold_holes.extend(slots)
        else:
            solid.append(body)
            holes.extend(slots)

    # Gable: apex -> right eave -> down -> ground -> up -> back along left slope.
    gable = (
        "M%.2f %.2f L%.2f %.2f L%.2f %.2f L%.2f %.2f L%.2f %.2f Z"
        % (
            APEX[0], APEX[1],
            EAVE_R, EAVE_Y,
            EAVE_R, GROUND_Y,
            EAVE_L, GROUND_Y,
            EAVE_L, EAVE_Y,
        )
    )
    chimney = _rect(292.0, 150.0, 28.0, 72.0)

    # Four-pane window on the gable face.
    win = []
    s, gap = 23.0, 6.0
    wx0, wy0 = 180.0 - (2 * s + gap) / 2.0, 160.0
    for r in range(2):
        for c in range(2):
            win.append(_rect(wx0 + c * (s + gap), wy0 + r * (s + gap), s, s))

    parts = [
        '<path fill="%s" fill-rule="evenodd" d="%s"/>'
        % (dark, "".join(solid + holes)),
        '<path fill="%s" fill-rule="evenodd" d="%s"/>'
        % (accent, "".join(gold_solid + gold_holes)),
        '<path fill="%s" d="%s %s"/>' % (dark, gable, chimney),
        '<path fill="%s" d="%s"/>' % (accent_deep, "".join(win)),
    ]
    return "".join(parts)


def mark_group(x, y, height, dark=NAVY, accent=GOLD, accent_deep=None, detail=True):
    """Place the mark with its top-left at (x, y), scaled to `height`."""
    s = height / MARK_H
    return (
        '<g transform="translate(%.4f %.4f) scale(%.6f) translate(%.4f %.4f)">%s</g>'
        % (x, y, s, -MARK_X0, -MARK_Y0, mark(dark, accent, accent_deep, detail))
    )


def mark_width(height):
    return MARK_W * height / MARK_H


# --------------------------------------------------------------- helpers ---
def svg(width, height, body, bg=None):
    back = ""
    if bg:
        back = '<rect width="%.2f" height="%.2f" fill="%s"/>' % (width, height, bg)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" '
        'viewBox="0 0 %.2f %.2f" width="%.2f" height="%.2f" '
        'role="img" aria-label="Nordman Property Management">'
        "%s%s</svg>" % (width, height, width, height, back, body)
    )


def rule(x1, y, x2, color, thickness):
    return '<rect x="%.3f" y="%.3f" width="%.3f" height="%.3f" fill="%s"/>' % (
        x1, y - thickness / 2.0, x2 - x1, thickness, color
    )


# --------------------------------------------------------------- lockups ---
NAME = "NORDMAN"
DESCRIPTOR = "PROPERTY MANAGEMENT"
TAGLINE = "MANAGE.  MAINTAIN.  MAXIMIZE."


def primary_lockup(dark=NAVY, accent=GOLD, muted=None, bg=None, pad=90.0):
    """Stacked lockup: mark over wordmark, descriptor, tagline."""
    muted = muted or dark

    name_size = 176.0
    name_track = 0.155
    desc_track = 0.30
    tag_track = 0.22

    name_w = text_width(NAME, 600, name_size, name_track)
    desc_size = fit_size(DESCRIPTOR, 500, desc_track, name_w * 0.795)
    tag_size = fit_size(TAGLINE, 500, tag_track, name_w * 0.605)
    desc_w = name_w * 0.795

    content_w = name_w
    cx = pad + content_w / 2.0

    mh = name_w * 0.245
    mw = mark_width(mh)

    y = pad
    body = [mark_group(cx - mw / 2.0, y, mh, dark, accent)]
    y += mh + 52.0

    # Baseline rule under the mark: gold shoulders, navy centre.
    r_x1, r_x2 = cx - content_w / 2.0, cx + content_w / 2.0
    seg = content_w * 0.19
    body.append(rule(r_x1, y, r_x1 + seg, accent, 7.0))
    body.append(rule(r_x1 + seg, y, r_x2 - seg, dark, 7.0))
    body.append(rule(r_x2 - seg, y, r_x2, accent, 7.0))
    y += 40.0 + cap_height(600, name_size)

    g, _ = text_group(NAME, 600, name_size, name_track, cx, y, dark, "middle")
    body.append(g)
    y += 74.0

    # Descriptor flanked by hairlines.
    dy = y + cap_height(500, desc_size) / 2.0
    g, _ = text_group(DESCRIPTOR, 500, desc_size, desc_track,
                      cx, y + cap_height(500, desc_size), accent, "middle")
    body.append(g)
    line_gap = 30.0
    body.append(rule(r_x1, dy, cx - desc_w / 2.0 - line_gap, accent, 4.5))
    body.append(rule(cx + desc_w / 2.0 + line_gap, dy, r_x2, accent, 4.5))
    y += cap_height(500, desc_size) + 62.0

    g, _ = text_group(TAGLINE, 500, tag_size, tag_track,
                      cx, y + cap_height(500, tag_size), muted, "middle")
    body.append(g)
    y += cap_height(500, tag_size)

    return svg(content_w + pad * 2, y + pad, "".join(body), bg)


def horizontal_lockup(dark=NAVY, accent=GOLD, muted=None, bg=None, pad=70.0):
    """Mark in a keyline square, divider rule, then stacked type."""
    muted = muted or dark

    name_size = 116.0
    name_track = 0.155
    desc_track = 0.295
    tag_track = 0.215

    name_w = text_width(NAME, 600, name_size, name_track)
    desc_size = fit_size(DESCRIPTOR, 500, desc_track, name_w)
    tag_size = fit_size(TAGLINE, 500, tag_track, name_w * 0.735)
    type_w = name_w

    # Type block height
    block_h = cap_height(600, name_size) + 40.0 + cap_height(500, desc_size) + 38.0 + cap_height(500, tag_size)

    box = block_h + 62.0
    stroke = 7.0
    gap_a, gap_b = 46.0, 46.0

    total_w = box + gap_a + stroke + gap_b + type_w
    total_h = box

    x = pad
    body = [
        '<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" fill="none" '
        'stroke="%s" stroke-width="%.2f"/>'
        % (x + stroke / 2, pad + stroke / 2, box - stroke, box - stroke, dark, stroke)
    ]
    mh = box * 0.615
    mw = mark_width(mh)
    body.append(mark_group(x + (box - mw) / 2.0, pad + (box - mh) / 2.0, mh, dark, accent))

    x += box + gap_a
    body.append(
        '<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" fill="%s"/>'
        % (x, pad + box * 0.06, stroke, box * 0.88, dark)
    )
    x += stroke + gap_b

    y = pad + (box - block_h) / 2.0
    g, _ = text_group(NAME, 600, name_size, name_track, x, y + cap_height(600, name_size), dark)
    body.append(g)
    y += cap_height(600, name_size) + 40.0

    g, _ = text_group(DESCRIPTOR, 500, desc_size, desc_track, x, y + cap_height(500, desc_size), accent)
    body.append(g)
    y += cap_height(500, desc_size) + 20.0
    body.append(rule(x, y, x + type_w, accent, 3.0))
    y += 18.0

    g, _ = text_group(TAGLINE, 500, tag_size, tag_track, x, y + cap_height(500, tag_size), muted)
    body.append(g)

    return svg(total_w + pad * 2, total_h + pad * 2, "".join(body), bg)


def badge(disc=NAVY, ring=GOLD, ink=WHITE, accent=GOLD, bg=None):
    """Circular seal — the version that carried the 'MAINAGMENT' typo, redrawn."""
    size = 900.0
    c = size / 2.0
    body = [
        '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (c, c, 440.0, disc),
        '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="%s" stroke-width="7"/>'
        % (c, c, 430.0, ring),
        '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="%s" stroke-width="3"/>'
        % (c, c, 408.0, ring),
    ]

    body.append(arc_text(NAME, 600, 88.0, 0.11, c, c, 322.0, 0.0, 1, ink))
    body.append(arc_text(DESCRIPTOR, 500, 50.0, 0.20, c, c, 344.0, 180.0, -1, ink))

    # Separator diamonds where the two arcs meet.
    for ang in (90.0, 270.0):
        t = math.radians(ang)
        px, py = c + 386.0 * math.sin(t), c - 386.0 * math.cos(t)
        body.append(
            '<path fill="%s" d="M%.2f %.2f l12 12 l-12 12 l-12 -12 Z"/>'
            % (ring, px, py - 12)
        )

    mh = 250.0
    mw = mark_width(mh)
    body.append(mark_group(c - mw / 2.0, 218.0, mh, ink, accent, accent))

    g, _ = text_group("EST.", 600, 38.0, 0.10, c - 302.0, c + 6.0, accent, "middle")
    body.append(g)
    g, _ = text_group("2024", 600, 38.0, 0.10, c + 302.0, c + 6.0, accent, "middle")
    body.append(g)

    y = 560.0
    for i, line in enumerate(("MANAGE.", "MAINTAIN.", "MAXIMIZE.")):
        g, _ = text_group(line, 500, 40.0, 0.18, c, y, ink, "middle")
        body.append(g)
        if i < 2:
            body.append(
                '<path fill="%s" d="M%.2f %.2f l5 5 l-5 5 l-5 -5 Z"/>'
                % (accent, c, y + 12.0)
            )
        y += 52.0

    return svg(size, size, "".join(body), bg)


def icon_tile(dark=NAVY, accent=GOLD, bg=None, keyline=True, detail=True):
    size = 512.0
    stroke = 14.0
    body = []
    if keyline:
        body.append(
            '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="18" fill="none" '
            'stroke="%s" stroke-width="%.1f"/>'
            % (stroke, stroke, size - 2 * stroke, size - 2 * stroke, dark, stroke)
        )
        mh = size * 0.52
    else:
        mh = size * 0.72
    mw = mark_width(mh)
    body.append(mark_group((size - mw) / 2.0, (size - mh) / 2.0, mh, dark, accent, detail=detail))
    return svg(size, size, "".join(body), bg)


def favicon(disc=NAVY, dark=WHITE, accent=GOLD):
    size = 512.0
    body = ['<rect width="512" height="512" rx="104" fill="%s"/>' % disc]
    mh = 214.0
    mw = mark_width(mh)
    body.append(
        mark_group((size - mw) / 2.0, (size - mh) / 2.0 + 4.0, mh, dark, accent, detail=False)
    )
    return svg(size, size, "".join(body))


# --------------------------------------------------- supporting iconography ---
def feature_icon(kind, color, accent):
    """Simple 100x100 line icons used on the brand sheet."""
    sw = 6.5
    st = 'fill="none" stroke="%s" stroke-width="%.1f" stroke-linecap="round" stroke-linejoin="round"' % (color, sw)
    if kind == "home":
        return (
            '<path %s d="M14 46 L50 17 L86 46"/>'
            '<path %s d="M24 41 V83 H76 V41"/>'
            '<path fill="%s" d="M42 60h16v23H42z"/>' % (st, st, accent)
        )
    if kind == "tools":
        return (
            '<path %s d="M63 16a17 17 0 0 0-19 25L20 65a8 8 0 0 0 11 11l24-24a17 17 0 0 0 25-19L69 46 55 32z"/>'
            '<path %s d="M24 20l14 14"/>'
            '<path %s d="M62 62l22 22"/>' % (st, st, st)
        )
    if kind == "growth":
        return (
            '<path %s d="M16 84h68"/>'
            '<path fill="%s" d="M24 58h12v20H24z"/>'
            '<path fill="%s" d="M44 46h12v32H44z"/>'
            '<path fill="%s" d="M64 34h12v44H64z"/>'
            '<path %s d="M28 40 L48 26 L62 34 L84 14"/>'
            '<path %s d="M70 14h14v14"/>' % (st, color, color, accent, st, st)
        )
    if kind == "shield":
        return (
            '<path %s d="M50 14 L84 27v22c0 20-14 32-34 39-20-7-34-19-34-39V27z"/>'
            '<path fill="none" stroke="%s" stroke-width="%.1f" stroke-linecap="round" '
            'stroke-linejoin="round" d="M36 51l10 11 19-21"/>' % (st, accent, sw)
        )
    raise ValueError(kind)


FEATURES = [
    ("home", "RELIABLE", "MANAGEMENT"),
    ("tools", "QUALITY", "MAINTENANCE"),
    ("growth", "STRONGER", "INVESTMENTS"),
    ("shield", "TRUSTED", "PARTNER"),
]


def brand_sheet():
    """One-page identity sheet: primary lockup, seal, horizontal lockup, palette."""
    W, H = 2400.0, 2560.0
    body = ['<rect width="%.0f" height="%.0f" fill="%s"/>' % (W, H, PAPER)]

    # ---- upper panel: primary lockup -------------------------------------
    top_h = 1180.0
    cx = W / 2.0

    name_size = 210.0
    name_track = 0.155
    desc_track = 0.30
    tag_track = 0.22
    content_w = text_width(NAME, 600, name_size, name_track)
    desc_size = fit_size(DESCRIPTOR, 500, desc_track, content_w * 0.795)
    tag_size = fit_size(TAGLINE, 500, tag_track, content_w * 0.605)

    y = 150.0
    mh = 350.0
    mw = mark_width(mh)
    body.append(mark_group(cx - mw / 2.0, y, mh, NAVY, GOLD))
    y += mh + 52.0

    r_x1, r_x2 = cx - content_w / 2.0, cx + content_w / 2.0
    seg = content_w * 0.19
    body.append(rule(r_x1, y, r_x1 + seg, GOLD, 8.0))
    body.append(rule(r_x1 + seg, y, r_x2 - seg, NAVY, 8.0))
    body.append(rule(r_x2 - seg, y, r_x2, GOLD, 8.0))
    y += 46.0 + cap_height(600, name_size)

    g, _ = text_group(NAME, 600, name_size, name_track, cx, y, NAVY, "middle")
    body.append(g)
    y += 86.0

    desc_w = text_width(DESCRIPTOR, 500, desc_size, desc_track)
    dy = y + cap_height(500, desc_size) / 2.0
    g, _ = text_group(DESCRIPTOR, 500, desc_size, desc_track,
                      cx, y + cap_height(500, desc_size), GOLD, "middle")
    body.append(g)
    body.append(rule(r_x1, dy, cx - desc_w / 2.0 - 36.0, GOLD, 5.0))
    body.append(rule(cx + desc_w / 2.0 + 36.0, dy, r_x2, GOLD, 5.0))
    y += cap_height(500, desc_size) + 72.0

    g, _ = text_group(TAGLINE, 500, tag_size, tag_track,
                      cx, y + cap_height(500, tag_size), NAVY, "middle")
    body.append(g)

    # ---- lower left: seal on navy ----------------------------------------
    panel_y = top_h
    panel_h = 1000.0
    left_w = 1060.0
    body.append(
        '<rect x="0" y="%.0f" width="%.0f" height="%.0f" fill="%s"/>'
        % (panel_y, left_w, panel_h, NAVY)
    )
    seal = badge(disc=NAVY, ring=GOLD, ink=WHITE, accent=GOLD)
    seal_inner = seal.split(">", 1)[1].rsplit("</svg>", 1)[0]
    s = 860.0 / 900.0
    body.append(
        '<g transform="translate(%.2f %.2f) scale(%.5f)">%s</g>'
        % ((left_w - 860.0) / 2.0, panel_y + (panel_h - 860.0) / 2.0, s, seal_inner)
    )

    # ---- lower right: horizontal lockup + features -----------------------
    right_x = left_w
    right_w = W - left_w
    body.append(
        '<rect x="%.0f" y="%.0f" width="%.0f" height="%.0f" fill="%s"/>'
        % (right_x, panel_y, right_w, panel_h, MIST)
    )

    hx = right_x + 90.0
    hy = panel_y + 120.0
    box = 290.0
    stroke = 9.0
    body.append(
        '<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" fill="none" '
        'stroke="%s" stroke-width="%.2f"/>'
        % (hx + stroke / 2, hy + stroke / 2, box - stroke, box - stroke, NAVY, stroke)
    )
    mh2 = box * 0.60
    mw2 = mark_width(mh2)
    body.append(mark_group(hx + (box - mw2) / 2.0, hy + (box - mh2) / 2.0, mh2, NAVY, GOLD))

    dx = hx + box + 66.0
    body.append('<rect x="%.2f" y="%.2f" width="8" height="%.2f" fill="%s"/>'
                % (dx, hy + 16.0, box - 32.0, NAVY))

    tx = dx + 8.0 + 66.0
    ns, nt = 108.0, 0.155
    ds, dt = 37.0, 0.295
    ts, tt = 25.0, 0.215
    tw = max(text_width(NAME, 600, ns, nt), text_width(DESCRIPTOR, 500, ds, dt),
             text_width(TAGLINE, 500, ts, tt))
    blk = cap_height(600, ns) + 36.0 + cap_height(500, ds) + 36.0 + cap_height(500, ts)
    ty = hy + (box - blk) / 2.0
    g, _ = text_group(NAME, 600, ns, nt, tx, ty + cap_height(600, ns), NAVY)
    body.append(g)
    ty += cap_height(600, ns) + 36.0
    g, _ = text_group(DESCRIPTOR, 500, ds, dt, tx, ty + cap_height(500, ds), GOLD)
    body.append(g)
    ty += cap_height(500, ds) + 18.0
    body.append(rule(tx, ty, tx + tw, GOLD, 3.0))
    ty += 18.0
    g, _ = text_group(TAGLINE, 500, ts, tt, tx, ty + cap_height(500, ts), NAVY)
    body.append(g)

    # feature row
    fy = panel_y + 600.0
    body.append(rule(right_x + 90.0, fy - 60.0, W - 90.0, "#D9D9D6", 2.0))
    cell_w = (right_w - 180.0) / 4.0
    for i, (kind, l1, l2) in enumerate(FEATURES):
        ccx = right_x + 90.0 + cell_w * (i + 0.5)
        color = GOLD if i in (0, 2) else NAVY
        acc = NAVY if i in (0, 2) else GOLD
        body.append(
            '<g transform="translate(%.2f %.2f) scale(1.16)">%s</g>'
            % (ccx - 58.0, fy, feature_icon(kind, color, acc))
        )
        g, _ = text_group(l1, 600, 27.0, 0.10, ccx, fy + 178.0, NAVY, "middle")
        body.append(g)
        g, _ = text_group(l2, 600, 27.0, 0.10, ccx, fy + 214.0, NAVY, "middle")
        body.append(g)
        if i < 3:
            body.append(
                '<rect x="%.2f" y="%.2f" width="2" height="150" fill="#D9D9D6"/>'
                % (right_x + 90.0 + cell_w * (i + 1), fy - 6.0)
            )

    # ---- palette strip ----------------------------------------------------
    py = panel_y + panel_h + 74.0
    sw_w, sw_h, gapx = 380.0, 92.0, 46.0
    total = 4 * sw_w + 3 * gapx
    sx = (W - total) / 2.0
    for i, (hexv, label, name) in enumerate(PALETTE):
        x = sx + i * (sw_w + gapx)
        body.append(
            '<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" fill="%s" '
            'stroke="#E2E1DD" stroke-width="1.5"/>' % (x, py, sw_w, sw_h, hexv)
        )
        g, _ = text_group(label, 600, 30.0, 0.10, x + sw_w / 2.0, py + sw_h + 52.0, NAVY, "middle")
        body.append(g)
        g, _ = text_group(name.upper(), 500, 22.0, 0.16, x + sw_w / 2.0, py + sw_h + 92.0, GRAY, "middle")
        body.append(g)

    return svg(W, H, "".join(body))


# ------------------------------------------------------------------ build ---
def write(name, content):
    path = os.path.join(SVG_DIR, name)
    with open(path, "w") as fh:
        fh.write(content)
    return path


def rasterize(svg_name, png_name, width):
    import cairosvg

    cairosvg.svg2png(
        url=os.path.join(SVG_DIR, svg_name),
        write_to=os.path.join(PNG_DIR, png_name),
        output_width=width,
    )


def main():
    for d in (SVG_DIR, PNG_DIR):
        os.makedirs(d, exist_ok=True)

    files = {
        "nordman-logo-primary.svg": primary_lockup(),
        "nordman-logo-primary-reversed.svg": primary_lockup(
            dark=WHITE, accent=GOLD, muted="#C7CDD4", bg=NAVY),
        "nordman-logo-horizontal.svg": horizontal_lockup(),
        "nordman-logo-horizontal-reversed.svg": horizontal_lockup(
            dark=WHITE, accent=GOLD, muted="#C7CDD4", bg=NAVY),
        "nordman-logo-mono-navy.svg": primary_lockup(dark=NAVY, accent=NAVY, muted=NAVY),
        "nordman-badge.svg": badge(),
        "nordman-icon.svg": icon_tile(),
        "nordman-icon-reversed.svg": icon_tile(dark=WHITE, accent=GOLD, bg=NAVY),
        "nordman-mark.svg": icon_tile(keyline=False),
        "nordman-mark-reversed.svg": icon_tile(dark=WHITE, accent=GOLD, keyline=False),
        "nordman-mark-small.svg": icon_tile(keyline=False, detail=False),
        "nordman-favicon.svg": favicon(),
        "nordman-brand-sheet.svg": brand_sheet(),
    }
    for name, content in files.items():
        write(name, content)
        print("svg  ", name)

    exports = [
        ("nordman-logo-primary.svg", "nordman-logo-primary@4096.png", 4096),
        ("nordman-logo-primary.svg", "nordman-logo-primary@2048.png", 2048),
        ("nordman-logo-primary-reversed.svg", "nordman-logo-primary-reversed@2048.png", 2048),
        ("nordman-logo-horizontal.svg", "nordman-logo-horizontal@4096.png", 4096),
        ("nordman-logo-horizontal-reversed.svg", "nordman-logo-horizontal-reversed@2048.png", 2048),
        ("nordman-badge.svg", "nordman-badge@2048.png", 2048),
        ("nordman-icon.svg", "nordman-icon@1024.png", 1024),
        ("nordman-mark.svg", "nordman-mark@2048.png", 2048),
        ("nordman-mark-reversed.svg", "nordman-mark-reversed@1024.png", 1024),
        ("nordman-favicon.svg", "nordman-favicon@512.png", 512),
        ("nordman-favicon.svg", "nordman-favicon@180.png", 180),
        ("nordman-favicon.svg", "nordman-favicon@32.png", 32),
        ("nordman-brand-sheet.svg", "nordman-brand-sheet@3000.png", 3000),
    ]
    for src, dst, w in exports:
        rasterize(src, dst, w)
        print("png  ", dst, "%dpx" % w)


if __name__ == "__main__":
    main()
