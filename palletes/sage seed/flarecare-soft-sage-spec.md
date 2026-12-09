# FlareCare Today: sage seed palette, light and dark (9 Dec 2026)

One sage seed, one hue, light and dark built together. This is a **colour-only change** to the Today screen. Layout, copy, fonts and sizes stay exactly as in the current build.

**Target mockups (1080×2400, 2.75 px per dp)**
| Mode | File (in `flarecare-mockups/today-m3/`) |
|---|---|
| Light | `flarecare-today-sage-seed-light.png` |
| Dark | `flarecare-today-sage-seed-dark.png` |
| Both, side by side | `flarecare-today-sage-seed-side-by-side.png` |

The mockups are recolours of the current Today layout. Every hex below was sampled back from the finished PNGs and matches.

---

## 1. Seed and method

- **Seed:** `#4A6350`, which is sage at **hue 157°**, chroma 19. Every colour on the screen uses hue 157° (±3° from rounding to hex).
- **Neutrals** (page, tiles, nav bar, text) are the same hue at chroma 3 to 7, so they read as sage-grey. There is no cream, no brown and no red in them.
- **Tone** is Material 3's lightness scale: 0 is black, 100 is white. Light and dark use the same roles, only the tone changes.
- Values come from Material's HCT colour space (`materialyoucolor` 3.1.0, `Hct.from_hct(157, chroma, tone)`). **Use the hex values below as constants.** Don't regenerate them in the app.

## 2. Role table (one role per job, fixed tone per mode)

| Role | Used for | Light tone | Light hex | Dark tone | Dark hex |
|---|---|---|---|---|---|
| `surface` | Page background | 98 | `#F8FAF5` | 6 | `#111411` |
| `tile` | **Meds/Water tile and bottom nav bar (same role, so they always match)** | 92 | `#E6E9E3` | 20 | `#2C322D` |
| `onSurface` | Greeting, big numbers, "Meds"/"Water", active nav label, menu dots, status bar | 10 | `#191C19` | 93 | `#EBEBE7` |
| `onVariant` | Date, "taken today"/"cups today", inactive nav icons and labels, "/12" and "/8" | 30 | `#424842` | 80 | `#C3C8C1` |
| `slab` | Still to do slab | 40 | `#4B6451` | 31 | `#394E3E` |
| `band` | Hero band behind "Take Paracetamol" | 46 | `#5C7261` | 45 | `#57715D` |
| `accent` | **Icon circles (pill and cup) and the active nav pill (same role)** | 40 | `#4B6451` | 55 | `#6E8A75` |
| `divider` | Line between Meds and Water | 80 | `#C3C8C1` | 32 | `#464D47` |
| `onColour` | Text and icons on `slab`, `band` and `accent` | white | `#FFFFFF` | white | `#FFFFFF` |

**Deliberate bends from stock Material 3** (please keep):
- **Dark slab is deep, with white text.** Stock M3 would give a pale primary with dark text. Simon rejected pale darks, so the slab is tone 31 with white text (9.0:1).
- **Dark band is one clear step lighter** than the slab (tone 45), still with white text.
- **Dark `tile` is tone 20**, between M3's container high (17) and highest (22), so it clearly lifts off the page (tone 6).
- **Dark `accent` is lighter than the band** (tone 55 against 45). This is the lightest it can be while white icons still pass 3:1, and the darkest it can be while the pill still stands out from the nav bar (3.47:1). Because it is that fine a window, don't change it.
- **Light `accent` is the same hex as `slab`.** Light `tile` is tone 92 (M3 container high) rather than 94, so the tile reads a little more.

## 3. Contrast (computed from the hex values, WCAG)

| Pair | Needs | Light | Dark |
|---|---|---|---|
| `onSurface` on `surface` | 4.5 | 16.36 | 15.52 |
| `onVariant` on `surface` | 4.5 | 8.93 | 10.91 |
| `onSurface` on `tile` | 4.5 | 14.02 | 10.97 |
| `onVariant` on `tile` | 4.5 | 7.66 | 7.71 |
| White on `slab` | 4.5 | 6.48 | 9.00 |
| White on `band` (smallest: "Today", "12:15 pm") | 4.5 | 5.20 | 5.35 |
| White icon on `accent` (circles, pill) | 3 | 6.48 | 3.78 |
| `accent` pill against `tile` (nav bar) | 3 | 5.29 | 3.47 |

**Surface steps** (for reading the layers, not for pass/fail):
| Step | Light | Dark |
|---|---|---|
| `tile` against `surface` | 1.17 | 1.41 |
| `band` against `slab` | 1.24 | 1.68 |
| `slab` against `tile` | 5.29 | 1.46 |
| `slab` against `surface` | 6.17 | 2.06 |

All text passes 4.5:1 and all icons and the nav pill pass 3:1, in both modes. The `divider` is decorative, so it has no contrast target.

## 4. Layout (unchanged from the current build)

Top to bottom, as in the mockups. Pixel values are measured from the 1080×2400 mockup, dp = px ÷ 2.75.

1. **Status bar** (system icons, recoloured to `onSurface`) and the **three-dot menu** on the right.
2. **Date line** "Wed 9 Dec", then **greeting** "Good night, Azro" (Fredoka).
3. **Still to do slab:** x 44–1035 (16dp side margins), y 470–1111 (about 233dp tall).
   - Title row: "Still to do" on the left, a chevron on the right.
   - **Hero band** inside it: y 639–870 (about 84dp tall), about 20dp in from the slab's left and right edges, rounded on all four corners. Inside: "Today" (small), "Take Paracetamol" (large, bold), and "12:15 pm" on the right of the same line as the name.
   - Below the band: a small "Today", then "Pn" on the left and "Overdue" on the right of one row. No separators between rows.
4. **Meds/Water tile:** x 44–1035, y 1188–1606 (about 152dp tall). One tile, two halves with a `divider` between them. Each half: icon circle and big number ("0" with a smaller "/12" or "/8") on one line, then "Meds" or "Water", then "taken today" or "cups today".
5. **Empty space** down to the nav. Nothing is added there.
6. **Bottom nav bar:** y 2103–2329 (about 82dp tall), same width and shape as the tile. Four items: Today, Track, Care, Profile.

> **Check against the code, don't copy my numbers.** The hero band inset measures about 20dp in the mockup, but an earlier hero-band spec said 12dp. I can't see the code, so **keep whatever the current build uses.** All sizes, radii, fonts, weights and spacing stay as in the build.

## 5. Components and colours

| Component | Fill / colour |
|---|---|
| Page | `surface`, flat, no gradient |
| Still to do slab | `slab`; "Still to do", chevron, "Today", "Pn", "Overdue" in `onColour` |
| Hero band | `band`; "Today", "Take Paracetamol", "12:15 pm" in `onColour` |
| Meds/Water tile | `tile`; numbers, "Meds", "Water" in `onSurface`; "/12", "/8", "taken today", "cups today" in `onVariant` |
| Icon circles | `accent`; glyph in `onColour` |
| Divider | `divider` |
| Bottom nav bar | `tile` (**the same value as the Meds/Water tile**) |
| Active nav pill | `accent` (**the same value as the icon circles**); house icon in `onColour` |
| Active label "Today" | `onSurface`, bold |
| Inactive icons and labels | `onVariant` |

- **"Overdue" is `onColour` (white), not red.** That is what the mockups show. If you want a warning colour, it must reach 4.5:1 on the slab in both modes, so ask me first.
- **Shadows.** Light mode keeps the current soft shadow under the tile and nav bar. Dark mode has none, because the lighter `tile` does the lifting.
- **One rule:** never use a different green for the tile, the nav bar or the circles. If a new element needs a fill, pick it from the table above.

## 6. States

Only the default state is mocked. Keep the current build's behaviour for everything else, with these colour rules:

- **Still to do collapsed** (not mocked): slab stays `slab`, shows only the title row with the chevron pointing down. The band and rows are hidden.
- **Pressed or hovered** (only where the build already has one): a state layer of 10% (pressed) or 8% (hovered) in the foreground colour on top of the fill. No new colours.
- **Focus:** keep the current focus ring. It must be at least 3:1 against what it sits on.
- **Nav selected / not selected:** only the selected item gets the `accent` pill. The others have no fill.
- **Empty or all done:** not designed here. Use only roles from the table.

## 7. Copy (unchanged, verbatim)

Wed 9 Dec · Good night, Azro · Still to do · Today · Take Paracetamol · 12:15 pm · Today · Pn · Overdue · 0 /12 · Meds · taken today · 0 /8 · Water · cups today · Today · Track · Care · Profile

Where a text block has more than one line, keep the existing taper rule: longest line first.

## 8. Interactions (unchanged)

- The **Still to do dropdown** (chevron) expands and collapses as it does now. Keep the current tap area.
- The **three-dot menu**, **nav items** and **tile** behave as they do now.
- Both modes follow the phone's light or dark setting. If dark mode is removed from the app, ship the light column only.

## 9. Assets

- **No new assets.** The pill, cup, home, Track, Care and Profile glyphs are the current ones, just recoloured by the tokens above.
- Fonts: Fredoka for titles, Nunito for body text. Unchanged.
- Don't use the old palettes' colours (brown, cream, terracotta, slate, rose) anywhere on this screen.

## 10. Out of scope

Track, Care and Profile are not touched until you say. Apply the same roles to them later.
