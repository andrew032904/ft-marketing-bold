# Nordman Property Management — Brand Assets

Vector rebuild of the Nordman identity. Everything here is generated from
`build_logo.py`, so the artwork is reproducible and stays consistent across
formats.

## What changed vs. the original artwork

The source was a raster mockup (1240 px JPEG). It could not be scaled, printed,
or recoloured, and it carried a handful of defects. This rebuild fixes them:

- **Resolution** — true vector. Every file scales from a 16 px favicon to a
  building sign with no loss. PNG exports go to 4096 px.
- **Spelling** — the circular seal read `PROPERTY MAINAGMENT`. Corrected.
- **Typography** — real Montserrat outlines replace the AI-rendered letterforms,
  so glyph shapes, stroke weights, and letter-spacing are consistent. Type is
  converted to paths, so no font needs to be installed to open the files.
- **Geometry** — the skyline, gable, window, and chimney are drawn on a single
  grid with uniform gaps (6 units) and slot widths (6 units), instead of
  hand-varying pixel shapes.
- **Optical sizing** — the descriptor and tagline are auto-fitted to fixed
  fractions of the wordmark width (79.5% and 60.5%), so the lockup stays in
  proportion at any size.
- **Reversibility** — tower windows are knocked out with `fill-rule="evenodd"`
  rather than painted white, so the mark works on navy, photography, or any
  other background without a white halo.

## Files

### Lockups (`svg/`)

| File | Use |
| --- | --- |
| `nordman-logo-primary.svg` | Stacked lockup. The default. |
| `nordman-logo-primary-reversed.svg` | Stacked lockup on navy. |
| `nordman-logo-horizontal.svg` | Wide lockup — headers, letterhead, email signature. |
| `nordman-logo-horizontal-reversed.svg` | Wide lockup on navy. |
| `nordman-logo-mono-navy.svg` | Single-colour navy. Faxes, engraving, embroidery, one-colour print. |
| `nordman-badge.svg` | Circular seal. Stamps, stickers, social avatars. |
| `nordman-icon.svg` / `-reversed` | Mark in a keyline square. |
| `nordman-mark.svg` / `-reversed` | Mark only, no container. |
| `nordman-mark-small.svg` | Mark with the window slots removed — use below ~48 px. |
| `nordman-favicon.svg` | Rounded navy tile. Favicon, app icon. |
| `nordman-brand-sheet.svg` | One-page identity sheet. |

### Raster exports (`png/`)

Transparent background except the reversed and favicon files. Largest export is
`nordman-logo-primary@4096.png`. Regenerate at any size with the build script.

## Colour

| Swatch | Hex | RGB | Use |
| --- | --- | --- | --- |
| Nordman Navy | `#0F1D2D` | 15, 29, 45 | Primary. Wordmark, mark, backgrounds. |
| Signature Gold | `#D4AF37` | 212, 175, 55 | Accent. Never more than ~15% of a layout. |
| Slate Gray | `#6B7280` | 107, 114, 128 | Body copy, secondary UI. |
| Mist | `#F5F5F5` | 245, 245, 245 | Section backgrounds. |

## Usage rules

- **Clear space** — leave a margin equal to the cap height of `NORDMAN` on all
  four sides. The SVG viewBoxes already include this padding.
- **Minimum size** — primary lockup: 140 px / 40 mm wide. Below that, switch to
  the horizontal lockup; below 48 px, use `nordman-mark-small.svg`.
- **Backgrounds** — use the reversed files on navy or on imagery. Do not place
  the light lockup on a mid-tone.
- **Don't** recolour the gold, stretch the lockup non-proportionally, add
  effects, or re-typeset the wordmark — use the supplied files.

## Typeface

Montserrat (Google Fonts, SIL Open Font License 1.1). Licence text is in
`fonts/OFL-Montserrat.txt`. Weights used: 600 for `NORDMAN`, 500 for the
descriptor and tagline.

## Rebuilding

```bash
pip install fonttools cairosvg
python3 brand/build_logo.py
```

Writes `brand/svg/` and `brand/png/`. Design constants (palette, tower
positions, roof geometry, tracking) sit at the top of `build_logo.py`.
