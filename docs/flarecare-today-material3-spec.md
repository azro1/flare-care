# FlareCare Today (homepage): Material 3 spec for Cursor

**Reference mockups. These two files are the target and the only ones this spec describes:**

| Mode | File |
|---|---|
| Light | `flarecare-today-material3-putty-next-up-quiet-nav-shadow-light.png` |
| Dark | `flarecare-today-material3-putty-next-up-dark.png` |

There is an older light file, `flarecare-today-material3-putty-next-up-light.png`, with a heavy grey shadow under the nav. **It is not the target. Do not match it.**

- Canvas: 1080 × 2400 px (the POCO M3 Pro 5G screen).
- Density: **2.75 px per dp**. dp = px ÷ 2.75, rounded to 0.1.
- How the values were found: every colour and coordinate below was sampled from the pixels of those two PNGs.
- Boxes are written `x0–x1 × y0–y1` in px, inclusive, measured from the top-left of the screen. That makes w = x1 − x0 + 1.
- "Ink box" means the tight box around the visible glyph pixels. It is not the text layout box.
- Where the pixels cannot tell us a value, this spec says **not specified: keep the current app's value**. Do not guess those.

---

## 1. Scope

- **Only the Today tab (homepage) changes.** Track, Care and Profile stay exactly as they are now. That includes their current sage nav styling. Do not touch them until Simon asks.
- **Fonts stay:** Fredoka for titles and Nunito for body text, as the current Today screen uses them. Do not add Roboto, Onest or any other font.
- **Typography does not change.** Every piece of text in the mockups was copied 1:1 (never scaled) from screenshots of the live Today screen. So font family, size, weight, letter-spacing and line-height must stay **exactly as the current Today screen's code**. The ink-box heights in §4 are a check that nothing was resized. They are not a new type scale, and you must not change type tokens to "match" them.
- **The header keeps the date and weather.** They stay on the top row, with the greeting and support line below.
- **The bottom nav keeps its current position, size and shape.** Only its colours change, on this tab.
- **No new features.** Do not add:
  - a Mark as done button, log button, mood, emoji, mascot, flame, chevrons or hero illustration
  - dots or a track/timeline on the to-do items
  - two separate Meds/Water tiles
  - any content in the empty space above the nav
- **Copy:** keep all copy as it is now (§8), including the spelling "Riveroxiban". Do not recolour the logo.
- **No green** anywhere in the Today tab UI. The only green on the mockups is the phone's battery icon in the status bar, which the system draws, not the app.

---

## 2. System: Material 3, Scheme Neutral

- Generator: **Material 3 dynamic colour, `SchemeNeutral`, spec version 2021, contrast 0.0, seed `#9A7B62`.**
- Check: I regenerated the scheme with `materialyoucolor` 3.1.0, `SchemeNeutral(Hct.from_int(0xFF9A7B62), is_dark, 0.0, spec_version='2021')`. All 26 values below matched exactly.
- **Warning:** that library defaults to spec 2025, which gives *different* colours (for example, light primary `#6A5C51`). You must use spec 2021.

### 2.1 Locked tokens (all are generated M3 tokens)

| Token | Light | Dark | Used on this screen? |
|---|---|---|---|
| surface | `#FFF8F5` | `#151311` | yes: page |
| on_surface | `#1E1B19` | `#E8E1DD` | yes |
| on_surface_variant | `#4A4644` | `#CCC5C2` | yes |
| surface_container | `#F4ECE9` | `#221F1D` | **no** (listed for completeness) |
| surface_container_highest | `#E8E1DD` | `#383432` | yes: chip, metrics bar, nav bar |
| primary | `#6F5A4A` | `#DCC2AE` | yes |
| on_primary | `#FFFFFF` | `#3E2D1F` | yes |
| primary_container | `#F9DDC9` | `#564334` | **no** |
| on_primary_container | `#564334` | `#F9DDC9` | **no** |
| outline | `#7B7673` | `#95908D` | **no** (no borders anywhere) |
| outline_variant | `#CCC5C2` | `#4A4644` | yes: metrics divider only |
| error | `#BA1A1A` | `#FFB4AB` | yes: "Overdue" only |
| on_error | `#FFFFFF` | `#690005` | **no** |

- **Tertiary is not used** (the scheme's tertiary would be light `#745943`, dark `#E3C0A5`).
- **No sage and no green.** The old sage colours (`#5C7D68`, `#4E8766`, `#36664C`, landing `#3F6650`) do not appear.
- **Light page is M3 surface `#FFF8F5`.** It is not landing cream `#F5F4EE` and not the old sage wash `#F1F6F2`. The page is a flat colour, with no gradient.

### 2.2 Where each token goes: design choices, not M3 defaults

These are decisions for this screen. Follow them as listed:

| Element | Token | Why |
|---|---|---|
| Page background | surface | Quiet neutral page. |
| Next-up card fill | **primary** (filled) | Not primary_container, which does not stand out enough. This is the screen's one strong colour moment. |
| Next-up card text (day, name, time) | on_primary | |
| Selected nav pill fill | **primary** | Not primary_container, which blends into the bar. |
| House icon inside the selected pill | on_primary | |
| Selected "Today" label under the pill | **on_surface** | The label sits on the nav bar, not inside the pill. on_primary there would be unreadable (white on `#E8E1DD` in light). |
| Unselected nav icons and labels | on_surface_variant | |
| Nav bar, metrics bar, weather chip | surface_container_highest | |
| "2 left today" | primary | |
| "Overdue" | error | |
| "Today" / "Tomorrow" day labels on quiet rows | on_surface_variant | **Not primary.** |
| Times on quiet rows ("5:45 pm") | on_surface_variant | **Not primary.** |
| Item names on quiet rows | on_surface | |
| Meds and Water icon discs | primary, with an on_primary glyph | |
| Big "0", labels "Meds" and "Water" | on_surface |
| "/6" and "/8" | Not a token. Keep the current app's lighter /goal treatment. Sampled colours in §3. | |
| Captions "taken today" and "cups today" | on_surface_variant | |
| Metrics divider | outline_variant | |
| Date, support line | on_surface_variant | |
| Greeting, "Still to do", kebab, weather icon and 10° | on_surface | |

Nothing else on the screen is tinted.

---

## 3. Sampled colours on the mockups

How to read this table:

- **Fill** is a solid surface pixel.
- For text and icons, **core** is the single strongest ink pixel and **common** is the most frequent pixel in the heaviest 10 % of the ink.
- Glyph interiors can sit 1–3 levels off the token because of anti-aliasing in the source screenshots. **Implement the token, not the "common" value.**

### 3.1 Light (`…-quiet-nav-shadow-light.png`)

| Element | Sampled | Token |
|---|---|---|
| Page (anywhere, top to bottom) | `#FFF8F5` | surface |
| Date "Thu 3 Dec" | core `#4A4644`, common `#4C4846` | on_surface_variant |
| Greeting "Good afternoon, Azro" | core `#1E1B19`, common `#201D1B` | on_surface |
| Support "Be gentle with yourself today." | core `#4A4644`, common `#4D4947` | on_surface_variant |
| Weather chip fill | `#E8E1DD` | surface_container_highest |
| Weather cloud icon + "10°" | core `#1E1B19`, common `#1F1C1A` | on_surface |
| Kebab (⋮) | core `#1E1B19`, common `#201D1B` | on_surface |
| "Still to do" | core `#1E1B19`, common `#1F1C1A` | on_surface |
| "2 left today" | core `#6F5A4A`, common `#725D4D` | primary |
| Next-up card fill | `#6F5A4A` | primary |
| Card "Today", "Take Riveroxiban", "5:00 pm" | core `#FFFFFF`, common `#FEFEFD`–`#FEFEFE` | on_primary |
| Crohn's row "Today" | core `#4A4644`, common `#4C4846` | on_surface_variant |
| "Crohn's med kit" | core `#1E1B19`, common `#1F1C1A` | on_surface |
| "Overdue" | core `#BA1A1A`, common `#BB1E1E` | error |
| MRI row "Tomorrow" | core `#4A4644`, common `#4C4846` | on_surface_variant |
| "MRI" | core `#1E1B19`, common `#1F1C1A` | on_surface |
| "5:45 pm" | core `#4A4644`, common `#4C4846` | on_surface_variant |
| Metrics bar fill | `#E8E1DD` | surface_container_highest |
| Metrics divider | `#CCC5C2` | outline_variant |
| Meds disc / Water disc fill | `#6F5A4A` | primary |
| Glyph inside the discs (pill, cup) | core `#FFFFFF` | on_primary |
| Big "0" (both cells) | core `#1E1B19`, common `#1F1C1A` | on_surface |
| "/6", "/8" | core `#585452`, common `#5A5653` | lighter, see note (a) |
| "Meds", "Water" | core `#1E1B19`, common `#1F1C1A` | on_surface |
| "taken today", "cups today" | core `#4A4644`, common `#4C4846` | on_surface_variant |
| Nav bar fill | `#E8E1DD` | surface_container_highest |
| Selected pill fill | `#6F5A4A` | primary |
| House icon in the pill | core `#FFFFFF`, common `#FEFEFE` | on_primary |
| Selected "Today" label | core `#1E1B19`, common `#211E1C` | on_surface |
| Unselected icons (Track, Care, Profile) and their labels | core `#4A4644`, common `#4C4846` | on_surface_variant |
| Status bar time "14:19" | darkest pixel `#383A37`, kept from the phone | phone, see note (b) |
| Battery fill | green, e.g. `#054200` core | **phone system icon, not the app** |

### 3.2 Dark (`…-putty-next-up-dark.png`)

| Element | Sampled | Token |
|---|---|---|
| Page (anywhere, top to bottom) | `#151311` | surface |
| Date | core `#CCC5C2`, common `#CAC3C0` | on_surface_variant |
| Greeting | core `#E8E1DD`, common `#E7E0DC` | on_surface |
| Support | core `#CCC5C2`, common `#CAC3C0` | on_surface_variant |
| Weather chip fill | `#383432` | surface_container_highest |
| Weather rain-cloud icon + "10°" | core `#E8E1DD`, common `#E7E0DC` | on_surface |
| Kebab | core `#E8E1DD`, common `#E7E0DC` | on_surface |
| "Still to do" | core `#E8E1DD`, common `#E7E0DC` | on_surface |
| "2 left today" | core `#DCC2AE`, common `#D5BCA9` | primary |
| Next-up card fill | `#DCC2AE` | primary |
| Card "Today", name, "5:00 pm" | core `#3E2D1F`, common `#3F2E20`–`#402F20` | on_primary |
| "Today" / "Tomorrow" (quiet rows) | core `#CCC5C2`, common `#CAC3C0` | on_surface_variant |
| "Crohn's med kit", "MRI" | core `#E8E1DD`, common `#E7E0DC` | on_surface |
| "Overdue" | core `#FFB4AB`, common `#FCB2A9` | error |
| "5:45 pm" | core `#CCC5C2`, common `#CAC3C0` | on_surface_variant |
| Metrics bar fill | `#383432` | surface_container_highest |
| Metrics bar top highlight (top 3 px rows, y1224–1226) | `#403C3A` | see §5 |
| Metrics divider | `#4A4644` | outline_variant |
| Disc fill | `#DCC2AE` | primary |
| Disc glyph | core `#3E2D1F` | on_primary |
| Big "0" | core `#E8E1DD`, common `#E6DFDB` | on_surface |
| "/6", "/8" | core `#B4AEAB`, common `#B2ACA8` | lighter, see note (a) |
| "Meds", "Water" | core `#E8E1DD`, common `#E7E0DC` | on_surface |
| Captions | core `#CCC5C2`, common `#CAC3C0` | on_surface_variant |
| Nav bar fill | `#383432` | surface_container_highest |
| Selected pill fill | `#DCC2AE` | primary |
| House icon | core `#3E2D1F`, common `#402F20` | on_primary |
| Selected "Today" label | core `#E8E1DD`, common `#E7E0DC` | on_surface |
| Unselected icons and labels | core `#CCC5C2`, common `#CBC4C1`/`#CAC3C0` | on_surface_variant |
| Status bar "14:20" and icons | common `#E7E9E8`, kept from the phone | phone |
| Battery fill | green | **phone system icon, not the app** |

**Note (a), the "/6" and "/8" tone.** In the current app the "/goal" part is drawn lighter than the big number. The mockup keeps that. Sampled:

- light: core `#585452`, common `#5A5653`, on the bar `#E8E1DD`
- dark: core `#B4AEAB`, common `#B2ACA8`, on the bar `#383432`

This is **not a Material 3 token.** Keep the current app's mechanism that draws the `/goal` lighter than the number. Do **not** replace it with on_surface or on_surface_variant. Those do not match these pixels (light on_surface_variant `#4A4644` is darker than the sampled `/6`; dark on_surface_variant `#CCC5C2` is lighter).

**Note (b), the status bar.** The status bar is the phone's, kept as is. The app does not draw it. If the app sets the status-bar appearance, use dark icons on light and light icons on dark, with a transparent bar over surface.

**Sage check on both files:**
- No pixels within ±2 of `#F1F6F2`, `#5C7D68`, `#4E8766`, `#36664C`, `#3F6650`, `#0B100C` or `#141518`.
- No green-biased pixels below y = 100 px.
- The light file has 17 pixels within ±2 of `#F5F4EE`. All of them are anti-aliasing inside the white text on the brown card and the white house glyph. None of them are a cream surface.

---

## 4. Layout, top to bottom (measured)

Content margins are **x 44–1035 px**: 16 dp left and 16 dp right. Content width is 992 px (360.7 dp). Everything aligns to these two edges unless stated.

Positions are the same in light and dark except where a dark value is given. The few 1–5 px differences come from each mode's own source glyphs.

### 4.1 Status bar (phone, unchanged)

| Item | Box (px) | Size |
|---|---|---|
| Time "14:19" / "14:20" | 56–144 (dark 145) × 54–81 | 28 px tall |
| Icons (Bluetooth, signal, Wi-Fi, battery, charge) | 761–1026 × 46–85 | |

The app does not draw this.

### 4.2 Kebab (⋮)

- Box: 1001–1010 × 153–197. That is 10 × 45 px (3.6 × 16.4 dp).
- The three dots sit at y 153–162, 170–180 and 188–197.
- Position is the same as the current app.

### 4.3 Header

Date, greeting and support keep the current Today screen's positions. The live screen has the cloud and 10° sitting on the page, with no filled chip. The filled weather chip is new in this design. Keep the current weather icon and 10°, and put them in the chip.

| Item | Ink box (px) | w × h px | x, y in dp |
|---|---|---|---|
| Date "Thu 3 Dec" | 44–197 × 305–329 (dark 44–202) | 154 × 25 (dark 159 × 25) | 16.0, 110.9 |
| Weather chip (fill) | **857–1035 × 283–349** | **179 × 67** (65.1 × 24.4 dp) | 311.6, 102.9 |
| Weather icon + "10°", light (cloud) | 892–1001 × 300–331 | 110 × 32 | |
| Weather icon + "10°", dark (rain cloud) | 890–1001 × 297–335 | 112 × 39 | |
| Greeting | 46–688 × 369–425 | 643 × 57 (20.7 dp tall) | 16.7, 134.2 |
| Support line (one line) | 48–716 × 458–503 | 669 × 46 | 17.5, 166.5 |

Weather chip details:
- It is a fully rounded pill. Radius is half its height, ≈ 33.5 px (12.2 dp). Its right edge is on the content edge (1035).
- Inner padding, light: 35 px left (12.7 dp) and 34 px right (12.4 dp). Dark: 33 / 34 px.
- The content is centred vertically in the chip.
- No border, no shadow.
- The chip's vertical centre (y ≈ 316) lines up with the date's centre (y ≈ 317).

The current icon-to-text gap inside the weather content is **not specified**; keep the current app's.

### 4.4 Section row: "Still to do" / "2 left today"

- Gap from the support line's ink bottom (503) to the "Still to do" ink top (570): **66 px = 24 dp**.

| Item | Ink box (px) | w × h |
|---|---|---|
| "Still to do" (left) | 45–281 × 570–610 (dark to 611) | 237 × 41 (dark 42) |
| "2 left today" (right, right-aligned to the content edge) | 836–1034 × 573–608 (dark 831–1034) | 199 × 36 (dark 204 × 36) |

Type is as the current app.

### 4.5 Next-up card: the only filled surface

- Gap from the "Still to do" ink bottom to the card top: **33 px = 12 dp** (dark measures 32 px because its ink is 1 px deeper; use 12 dp).

| Property | Value |
|---|---|
| Rect | **44–1035 × 644–899**. That is 992 × 256 px (360.7 × 93.1 dp). |
| Corner radius | **66 px = 24 dp**, all four corners. Edge profile: the first solid row (y 644) runs x 106–973; y 650 runs x 83–996; fully square by about y 700. |
| Fill | primary |
| Border, shadow, elevation | none (M3 filled card, elevation 0) |
| Padding | **55 px = 20 dp** left, top and bottom (ink to edge). |
| Content alignment | All three lines are left-aligned at x = 99 px (44 + 55). Nothing is pushed to the right. |

Content, all on_primary:

| Line | Ink box (px) | w × h | Gap above |
|---|---|---|---|
| Day label "Today" (small) | 99–195 × 699–731 | 97 × 33 | 55 px card padding |
| Name "Take Riveroxiban" | 99–432 (dark 433) × 754–786 | 334 × 33 | **22 px = 8 dp** below the "Today" ink (which includes the "y" descender) |
| Time "5:00 pm" | 99–237 (dark 240) × 809–844 | 139 × 36 | **22 px = 8 dp** below the name ink |

- Bottom padding: 55 px from the "5:00 pm" ink bottom (including the "p" descender) to the card's bottom edge.
- The time sits **under the name**, left-aligned with it. It is not on the right.
- No button, chevron, dot or icon inside the card.
- Card height is driven by content plus padding. It is not a fixed value.

### 4.6 The other still-to-do items: quiet page rows

- No card, no fill, no dot, no track, no line between them.
- Gap from the card's bottom edge to the first row's day-label ink top: **44 px = 16 dp**.

**Crohn's row**

| Item | Ink box (px) | Colour |
|---|---|---|
| "Today" | 44–140 × 944–976 (97 × 33) | on_surface_variant |
| "Crohn's med kit" | 46–353 × 999–1031 (308 × 33), 22 px (8 dp) below the "Today" ink | on_surface |
| "Overdue" | 887–1033 × 1001–1029 (dark 884–1033), right-aligned to the content edge, on the name line (ink top 2 px below the name's ink top) | error |

**MRI row**

- Gap from the "Crohn's med kit" ink bottom to the "Tomorrow" ink top: **33 px = 12 dp**.

| Item | Ink box (px) | Colour |
|---|---|---|
| "Tomorrow" | 44–208 × 1065–1091 (165 × 27, no descender) | on_surface_variant |
| "MRI" | 47–119 × 1120–1152 (73 × 33) | on_surface |
| "5:45 pm" | 895–1033 × 1122–1157 (dark 891–1032), right-aligned, on the name line | on_surface_variant |

- Both rows have the same structure: day-label ink top to name ink top is **55 px (20 dp)** in each row.
- The status or time sits on the right of the name line.
- Item text is left-aligned to the page margin (x ≈ 44). It is *not* indented to match the card text.

### 4.7 Metrics bar: Meds and Water in one surface

- Gap from the MRI row's lowest ink ("5:45 pm" bottom, y 1157) to the bar top: **66 px = 24 dp**.

| Property | Value |
|---|---|
| Rect | **44–1035 × 1224–1565**. That is 992 × 342 px (360.7 × 124.4 dp). |
| Corner radius | **55 px = 20 dp**. Light edge profile: y 1224 solid x 95–984; y 1230 x 74–1005; square by about y 1280. |
| Fill | surface_container_highest |
| Shadow | see §5 |
| Border | **none** |
| Padding | **55 px = 20 dp** on all sides of each cell's content. |
| Cells | Two equal cells with no gap between them. Left cell x 44–537, right cell x 541–1035. |
| Divider | x **538–540** (3 px ≈ 1 dp wide), y 1279–1510 (inset 55 px / 20 dp from the bar's top and bottom), outline_variant. |

Each cell, left / right:

| Item | Left cell (Meds) | Right cell (Water) | Size |
|---|---|---|---|
| Icon disc | 99–197 × 1279–1377 | 596–694 × 1279–1377 | **99 × 99 px = 36 dp** circle |
| Big "0" | 231–293 × 1284–1372 | 728–790 × 1284–1372 | 63 × 89 px |
| "/6" / "/8" | 301–343 × 1345–1385 | 798–840 × 1345–1385 | 43 × 41 px |
| Label "Meds" / "Water" | 99–203 × 1420–1452 | 596–719 × 1420–1452 | 33 px tall |
| Caption "taken today" / "cups today" | 96–301 × 1475–1510 | 596–785 × 1475–1510 | 36 px tall |

Spacing inside each cell:
- **Row 1** is the icon, then the number, on one line.
  - The number starts **33 px (12 dp)** right of the disc. The number's x equals the disc's right edge + 1 + 33.
  - The big "0" is centred vertically on the disc. Both centres are at y ≈ 1328.
  - "/6" or "/8" follows the "0" directly, bottom-aligned as now.
- **Label** ink top is **34 px (≈ 12 dp)** below the "/6" ink bottom.
- **Caption** ink top is **22 px (8 dp)** below the label ink bottom.
- The caption starts 3 px left of the label in the left cell, because that is the source glyphs' own side-bearing. Treat both as left-aligned at the cell's content edge.

No ring, progress bar, chevron or glass fill. The numbers are the same data as now (taken / goal).

### 4.8 Empty page

From below the metrics bar's shadow (light y ≈ 1575, dark y ≈ 1584) to the nav, the page is **plain surface with nothing in it**. Do not fill it.

### 4.9 Bottom nav: same geometry as now, recoloured only

| Property | Value |
|---|---|
| Bar rect | **44–1035 × 2103–2322**. That is 992 × 220 px (360.7 × 80.0 dp). It ends 77 px (28 dp) above the screen bottom. Identical to the current app's source screenshots. |
| Bar corner radius | **55 px = 20 dp** (best fit to the source edge; first solid row y 2103 runs x 95–984). |
| Bar fill | surface_container_highest |
| Selected pill | **88–263 × 2136–2234**. That is 176 × 99 px (64.0 × 36.0 dp), fully rounded (radius 49.5 px = 18 dp). Primary fill. Same position and shape as now. |

| Icon / label | Ink box (px) | w × h |
|---|---|---|
| House icon (selected, in the pill) | 151–201 × 2157–2210 | 51 × 54 |
| Track icon | 391–446 × 2158–2212 | 56 × 55 |
| Care icon | 633–689 × 2162–2210 | 57 × 49 |
| Profile icon | 876–931 × 2158–2212 | 56 × 55 |
| "Today" label (selected) | 129–220 × 2266–2296 (dark 128–221) | 92 × 31 |
| "Track" label | 379–456 × 2266–2290 | |
| "Care" label | 628–693 × 2266–2290 | |
| "Profile" label | 857–950 × 2266–2290 | |

Do not move the nav, resize it, or swap its icons. **Only colours change.**

---

## 5. Shadows (as sampled on the PNGs)

There are no borders anywhere. There are no shadows except these.

### 5.1 Light metrics bar and light nav bar

Both use the same quiet shadow. As drawn, it is about `0 1dp 2dp rgba(30,27,25,0.12)`, the M3 level-1 feel. Sampled on the page `#FFF8F5`:

| Edge | Metrics bar | Nav bar |
|---|---|---|
| Below | y 1566→1574: `#EAE3E0`, `#EDE6E3`, `#F1EAE7`, `#F4EEEB`, `#F8F1EE`, `#FBF4F1`, `#FDF6F3`, `#FEF7F4`, `#FEF8F5`, then `#FFF8F5` from y 1575. About 9 px / 3.3 dp. | y 2323→2331 the same ramp (`#EAE3E0`…`#FEF8F5`); **page is `#FFF8F5` again from y 2332.** |
| Above | y 1221–1223: `#FEF7F4`, `#FDF6F3`, `#FCF5F2` | y 2100–2102, the same three values |
| Sides | about 6 px (x 38–43 left): `#FEF7F4`→`#F3EDEA` | about 6 px (x 38–43 left): `#FEF7F4`→`#F3EDEA` |

There is no heavy grey halo. This is the "quiet-nav-shadow" file.

### 5.2 Dark metrics bar

As drawn, it is about `0 2dp 6dp rgba(0,0,0,0.35)`, plus a 1 dp inset top highlight.

| Edge | Sampled on the page `#151311` |
|---|---|
| Below | y 1566→1583: `#100E0D`, `#100E0D`, `#100F0D`, `#110F0D`, … `#141210`, `#141311`, then `#151311` from y 1584. About 18 px / 6.5 dp. |
| Above | y 1217–1223: `#141311` / `#141210` / `#131110`, 1–2 levels. |
| Sides | x 32–43: `#141211`→`#12100E`. |
| Top inner highlight | rows y 1224–1226 (3 px ≈ 1 dp, following the rounded top) are **`#403C3A`** instead of `#383432`. Drawn as about `inset 0 1dp 0 rgba(255,255,255,0.04)`; the sampled pixel is what matters. |

### 5.3 Dark nav bar

There is **practically no visible shadow.**

| Where | Sampled |
|---|---|
| Below the bar, y 2323–2339 | `#12110F`→`#141210`, at most 3 levels darker than the page |
| Sides | 1 level (`#141210`) |
| Above | no shadow |
| A full-width strip at about y 2040–2102 | 1 level (`#141210` / `#141211`) |

This is invisible on a phone. Do not add a stronger shadow here to "match". If the current dark nav has an elevation shadow, keeping it at that very faint level, or using none, are both faithful to the mockup.

### 5.4 Everything else

The next-up card, the weather chip and the selected pill have **no shadow and no border**.

---

## 6. Icons

- **Keep the current icon assets.** Recolour only. These are the app's existing filled-style icons. Do **not** swap in Lucide or other outline icons, and do not redraw them.
- **Meds and Water:** each icon is a **solid filled circle, 99 px = 36 dp**, in primary, with the current pill / cup glyph inside in on_primary.
  - Glyph area inside the disc: light 104–193 × 1283–1372, dark 104–192 × 1284–1372, for Meds; the same offset for Water.
  - The disc and glyph sizes are the current tile icon's sizes, unscaled.
- **Weather:** the current weather icon at its current size, in on_surface. Light shows the cloud and dark shows the rain cloud only because the two screenshots had different live weather. It is data-driven, as now.
- **Nav icons:** current assets and sizes (boxes in §4.9). Selected is on_primary on a primary pill; unselected is on_surface_variant.
- **Kebab:** current asset, on_surface.
- **Not specified, so keep the current app's values:** icon vector sources, stroke widths and icon point sizes in code. The pixels only confirm their rendered boxes, listed above.

---

## 7. Still to do: behaviour (the only behaviour change)

**Remove the dotted vertical timeline completely.** No dots, no track, no connecting line, no red dot for overdue.

The still-to-do list becomes:

1. **The next item** is shown inside the **filled primary next-up card** (§4.5): its day label ("Today"), its name, and its time *under* the name, left-aligned, all on_primary.
2. **Every other remaining item** is a **quiet page row** (§4.6), not in a card:
   - day label in on_surface_variant
   - name in on_surface underneath
   - on the right of the name line, either the status ("Overdue" in error) or the time (on_surface_variant)
3. **Only one item is ever in the card.** When the item in the card stops being the next one (for example, it is done or its time passes), the card shows whatever is now next. The previous item leaves the card. The remaining items stay as quiet rows below it.
4. "2 left today" keeps its current meaning and data. Only its colour changes, to primary.

**Not specified by the mockups, so keep the current app's logic:**
- The exact rule for which item counts as "next". The mockup puts the 5:00 pm Riveroxiban item in the card, while the overdue Crohn's med kit is a quiet row.
- How many rows show and what happens when there are none.
- What tapping an item does.
- Any animation when the card changes item.
- Pressed, focused or disabled states. None are visible in the mockups, so none are specified.

**Meds and Water do not use this moving highlight.** They are still today's counts (taken / goal: "0/6", "0/8"), with the same data and logic as now, shown in the single metrics bar (§4.7). Only the layout and colours change.

---

## 8. Copy (exactly as on the mockups, unchanged from the current app)

- Thu 3 Dec · 10° (both are live data)
- **Good afternoon, Azro**
- **Be gentle with yourself today.** (one line)
- Still to do · 2 left today
- Today · Take Riveroxiban · 5:00 pm (keep the spelling "Riveroxiban" as the app has it)
- Today · Crohn's med kit · Overdue
- Tomorrow · MRI · 5:45 pm
- 0/6 · Meds · taken today
- 0/8 · Water · cups today
- Nav: Today · Track · Care · Profile

The item names, times, counts, date and weather are live data. The strings around them stay as the current app has them.

---

## 9. Not specified (keep the current app's values; do not invent)

- Font sizes in sp, font weights, letter-spacing and line-heights. Keep the current Today screen's values exactly; the glyph boxes above are only a check.
- Text baselines and layout-box heights. The gaps in this spec are measured **ink to ink**, or ink to the surface edge. If your layout uses line boxes, adjust the spacing values so the rendered ink lands on the px values given.
- Kebab menu contents and behaviour.
- Tap targets, ripple, pressed, hover, focus and disabled states.
- Scrolling behaviour, and what happens with more items than fit.
- Empty, loading and error states.
- Animations and transitions.
- Accessibility labels.
- Status-bar behaviour (the system draws it).
- Behaviour on other screen sizes. This spec is for the 1080 × 2400, 2.75 px/dp phone only.
