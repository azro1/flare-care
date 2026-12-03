# FlareCare: new palette + Home (Today) screen spec

Status: design proposal, 1 Dec 2026. Visual only: **no functional, data or navigation changes.**
Target: Expo / React Native, Android first (POCO M3 Pro 5G, 393 × 873 dp, 2.75×). Fonts stay **Fredoka** (headings, numbers) and **Nunito** (body, labels).

Mockups (1080 × 2400 PNG, rendered from HTML/CSS in Chromium with Google Fonts Fredoka/Nunito):
- Direction A, recommended: `home-newpalette-light.png`, `home-newpalette-dark.png`
- Direction B: `home-newpalette-b-light.png`, `home-newpalette-b-dark.png`
- Compare sheet (current | A | B, light row and dark row): `home-newpalette-compare.png`
- Mascot concept sheet: `mascot-concepts.png`; Home with the new mascot (preview only): `home-newpalette-light-newmascot-preview.png`
- Source: `home-newpalette-src/` (`home.html?theme=aLight|aDark|bLight|bDark|oldLight|oldDark`, `render.mjs`, `contrast.py`)

## 1. Direction summary

**A: Ember & Petrol (recommended).** Ember stays the only accent. The cool grey neutrals become a deep petrol ink (`#13262B`) that is used for the text, the tile icon discs and, in light mode, a dark floating nav bar. The canvas warms to porcelain `#F5F2EC`. Petrol is the complementary colour to ember, so ember reads brighter without getting louder, and petrol reads as clinical trust without going hospital blue. Dark mode is the approved deep slate, nudged slightly towards petrol so both themes feel like one family.

**B: Ember & Linen (safer evolution).** A warmer, softer take on Ember & Oat: linen canvas, cocoa text, a deeper oat on the discs, and a white nav. The dark theme is **exactly the approved deep slate**.

The strategy for both, in impeccable/colorize terms: Operate mode. Colour encodes action and state only. Ember is reserved for the active tab, the "still to do" count and the task dot, so the rare accent carries force. Neutrals are tinted from one hue (petrol or cocoa) rather than generic grey. Dark is composed separately, with elevation from a lighter tile top plus a shadow and an inset highlight, not by inverting the light theme.

## 2. Token tables (old → new, with reasons and contrast)

Contrast is WCAG 2.x relative luminance, computed from the hex values (`contrast.py`). Thresholds: body text 4.5:1, large text (≥ 18.66 px bold / 24 px) 3:1, icons and component boundaries 3:1.

### 2a. Direction A, light ("Ember & Petrol")

| Token | Old | New | Why | Contrast (new) |
|---|---|---|---|---|
| screen | #F3F5F4 | **#F5F2EC** | Cool grey read clinical next to warm oat and ember. Warm porcelain carries the warmth the beige edge gradient was faking. | – |
| screen glow | beige top + bottom | apricot `rgba(243,205,168,.55)` top, faint petrol `rgba(31,77,85,.07)` bottom | Keeps the warm sunrise at the top and grounds the dark nav at the bottom. | – |
| card | #FFFFFF | #FFFFFF | Unchanged. | – |
| border | #E3E8E5 | **#E8E1D6** | Warm hairline to match the canvas. A cool grey line on warm paper looked dirty. | decorative |
| text | #1A2226 | **#13262B** | Petrol ink: same weight, slightly deeper, and it ties to the discs and nav. | 15.67 on card, 14.03 on screen |
| textSecondary | #56636A | **#4D5F64** | Darker for more reading comfort, petrol-tinted. | 6.70 card, 5.99 screen |
| muted | #606D74 | **#5F6E72** | Tinted to match. Still passes on the warmer screen. | 5.30 card, 4.75 screen |
| disc (tile icon bg) | #847461 oat | **#1F4D55 petrol** | The oat disc only gave its icon 3.45:1 and was muddy against white. Petrol gives the tiles a confident anchor. | disc vs card 9.33 |
| disc icon | #ECDFD0 | **#F4E7D7** | Warmer cream on petrol. | 7.67 (old 3.45) |
| ember (text/dot) | #B5521B | **#B34A14** | A touch deeper and redder, for more contrast on the warmer canvas. Same hue family. | 4.81 screen, 5.38 card |
| active pill | #B5521B | **#C8591F** | Slightly brighter so the pill separates from the dark petrol nav. | pill vs nav 3.13; white icon 4.28 |
| on pill | #FFFFFF | #FFFFFF | – | 4.28 (icon, needs 3) |
| nav bg | #FFFFFF | **#15333A petrol** | The signature move: a dark floating bar anchors the screen and frames the ember pill. | – |
| nav icon / label | #56636A | **#C9D6D6** | Light mist on petrol. | 8.98 |
| nav active label | #1A2226 bold | **#FFFFFF bold** | – | 13.41 |
| tile shadow | hairline only | hairline + `0 1 2 /5%` + `0 6 16 /6%` petrol-ink shadow | Gentle lift, offset and blur (no halos). | – |

### 2b. Direction A, dark ("Petrol Slate", based on approved deep slate)

Stated deviation from the approved deep slate: the neutrals shift about 4° towards petrol (screen `#141518` → `#12171A`, tiles `#24262B→#1F2125` → `#222A2E→#1C2327`), so the dark theme matches the petrol of light mode. The structure is kept exactly: 180° tile gradient, inset `rgba(255,255,255,.045)` top highlight, no borders, drop shadows only, radius 20, text ramp. If Simon prefers the approved hexes as they are, use 2d below, which is identical apart from the disc colour.

| Token | Old (Ember & Oat dark) | Approved deep slate | New A dark | Why | Contrast |
|---|---|---|---|---|---|
| screen | #0B0F12 | #141518 | **#12171A** | Deep slate, petrol cast. Pure near-black made the tiles float. | – |
| screen glow | none | none | ember `rgba(194,85,28,.10)` top | A very faint warm dawn at the top. Optional, can be removed. | – |
| tile | #1E262A flat | #24262B → #1F2125 | **#222A2E → #1C2327** | Petrol-tinted deep slate. | – |
| row (task) | #242C2F | – | **#1C2327** + inset | Same surface as the tiles. | – |
| border | (hairline) | none | none | As approved. | – |
| text | #EEF2F4 | #F2F3F5 | #F2F3F5 | As approved. | 14.34 tile, 16.26 screen |
| textSecondary | – | #B6B9C0 | **#B6BDC0** | Petrol tint. | 7.67 tile top, 9.48 screen |
| muted | – | #8E929A | **#8F989C** | Petrol tint. | 4.96 tile top, 5.41 tile bottom, 6.14 screen |
| disc | #847461 | – | **#2B5E66** | Petrol disc, lifted for dark. | icon 5.96 |
| disc icon | #ECDFD0 | #ECDFD0 | **#F4E7D7** | Warmer cream. | 5.96 |
| ember text ("1 left today") | #C25921 | – | **#F08A55** | Old ember failed as small text on dark (4.35 on #0B0F12, 3.47 on #1E262A). Light ember passes. | 7.28 screen, 5.89 tile |
| ember fill (pill, dot) | #C25921 | – | **#C2551C** | Fill only, never small text. | white icon 4.56; dot on row 3.49 |
| nav | dark slate #1E262A | – | **#1B2226** | – | icons/labels #9AA6AA 6.45; active #F2F3F5 14.51 |

### 2c. Direction B, light ("Ember & Linen")

| Token | Old | New | Why | Contrast |
|---|---|---|---|---|
| screen | #F3F5F4 | **#F4EFE7** | Linen: warmth without going yellow. | – |
| card | #FFFFFF | **#FFFDF9** | Barely warm white, so the cards don't glare on linen. | – |
| border | #E3E8E5 | **#E9E0D4** | Warm hairline. | decorative |
| text | #1A2226 | **#241C17** | Warm cocoa ink. | 16.49 card, 14.64 screen |
| textSecondary | #56636A | **#5E524A** | Warm. | 7.43 card, 6.60 screen |
| muted | #606D74 | **#6B5F56** | Warm. | 6.09 card, 5.40 screen |
| disc | #847461 | **#6E5A45** | A deeper oat, so the icon passes comfortably. | icon 5.56 (old 3.45) |
| disc icon | #ECDFD0 | **#F6EBDD** | – | 5.56 |
| ember | #B5521B | **#AE4A15** | Deeper for the linen. | 4.84 screen, 5.45 card; white on pill 5.54 |
| nav | #FFFFFF | **#FFFDF9** + #E9E0D4 hairline | – | icons/labels #5E524A 7.43; active #241C17 |

### 2d. Direction B, dark (approved deep slate, unchanged)

screen **#141518**; tiles **#24262B → #1F2125** at 180° with inset `rgba(255,255,255,.045)`, no borders, drop shadow `0 6 18 rgba(0,0,0,.35)`; text **#F2F3F5 / #B6B9C0 / #8E929A**; icons **#ECDFD0** family (`#F1E4D3` on disc **#6B5B49**); ember text **#EE8550**, pill **#C2551C**; nav **#202227** (icons/labels #A3A7AE).
Contrast: text 13.64 on tile top, 16.44 on screen; secondary 7.71 / 9.29; muted 4.85 on tile top, 5.17 on tile bottom, 5.85 on screen; ember text 7.05 on screen, 5.84 tile top, 6.22 tile bottom; disc icon 5.21; nav labels 6.59; active 14.33; white on pill 4.56.

### 2e. Old tokens: failures found

- Dark ember `#C25921` as small text ("1 left today"): **4.35** on #0B0F12 and **3.47** on #1E262A. Fails 4.5. Fixed in both new directions.
- Oat disc icon `#ECDFD0` on `#847461`: **3.45**. Passes the 3:1 icon minimum, but it was the weakest pair on screen. Raised to 5.2–7.7.
- Old light pairs pass: text 14.74, secondary 5.66 on screen, muted 4.87 on screen, ember 4.58 on screen.
- Old dark secondary/muted were not supplied. The mockup assumes #AEB8BD / #9AA5AB (7.61 / 6.11 on #1E262A).

Non-text notes: the dark discs (#2B5E66, #6B5B49) are low-contrast against their tiles (2.0–2.3). They are decorative containers; the icon on them is what carries meaning and it passes. Active tab state is never colour-only: it uses a pill, a white icon and a bold label.

## 3. Implementation tokens (drop-in for `apps/mobile/lib/slateSage.ts`)

Add the chosen direction as a new palette next to Ember & Oat rather than editing it in place, so it's easy to roll back.

```ts
export const emberPetrol = {
  light: { screen:'#F5F2EC', glowTop:'rgba(243,205,168,0.55)', glowBottom:'rgba(31,77,85,0.07)',
    card:'#FFFFFF', border:'#E8E1D6', text:'#13262B', textSecondary:'#4D5F64', muted:'#5F6E72',
    disc:'#1F4D55', discIcon:'#F4E7D7', ember:'#B34A14', pill:'#C8591F', onPill:'#FFFFFF',
    nav:'#15333A', navIcon:'#C9D6D6', navActive:'#FFFFFF', statusBar:'dark' },
  dark: { screen:'#12171A', glowTop:'rgba(194,85,28,0.10)', tileTop:'#222A2E', tileBottom:'#1C2327',
    tileInset:'rgba(255,255,255,0.045)', text:'#F2F3F5', textSecondary:'#B6BDC0', muted:'#8F989C',
    disc:'#2B5E66', discIcon:'#F4E7D7', emberText:'#F08A55', ember:'#C2551C', pill:'#C2551C', onPill:'#FFFFFF',
    nav:'#1B2226', navIcon:'#9AA6AA', navActive:'#F2F3F5', statusBar:'light' },
};
export const emberLinen = {
  light: { screen:'#F4EFE7', card:'#FFFDF9', border:'#E9E0D4', text:'#241C17', textSecondary:'#5E524A',
    muted:'#6B5F56', disc:'#6E5A45', discIcon:'#F6EBDD', ember:'#AE4A15', pill:'#AE4A15', onPill:'#FFFFFF',
    nav:'#FFFDF9', navIcon:'#5E524A', navActive:'#241C17' },
  dark: { screen:'#141518', tileTop:'#24262B', tileBottom:'#1F2125', tileInset:'rgba(255,255,255,0.045)',
    text:'#F2F3F5', textSecondary:'#B6B9C0', muted:'#8E929A', disc:'#6B5B49', discIcon:'#F1E4D3',
    emberText:'#EE8550', ember:'#C2551C', pill:'#C2551C', onPill:'#FFFFFF', nav:'#202227', navIcon:'#A3A7AE', navActive:'#F2F3F5' },
};
```
Rule: in dark mode, **any ember text uses `emberText`**; `ember` is for fills and dots only.

## 4. Home layout (dp, 393 wide)

| Element | Spec |
|---|---|
| Side margins | 20 |
| Status bar | system, edge-to-edge; icons dark on light, light on dark |
| Overflow menu | three-dot icon 22, 48×48 touch target, top 34, right 8; colour textSecondary |
| Date | "Tue 1 Dec", Nunito 600 13/18, muted, top ≈ 76 |
| Greeting | "Good morning, Azro", Fredoka 600 28/34, tracking −0.01em, text; 4 below date |
| Mascot | 48 wide × up to 56 tall, right-aligned on the greeting row, vertically centred; soft drop shadow `0 3 4 rgba(0,0,0,.12)` |
| Welcome line | "Welcome. We're here whenever you need us.", Nunito 500 15/22, textSecondary, 6 below |
| Tiles | top 212; two columns, gap 12 (each ≈ 170.5 × 150); radius 20; padding 16 |
| Tile label | "Meds" / "Water", Nunito 700 15/20, text, top-left |
| Tile disc | 40 circle, top 12 / right 12; outline icon 22, stroke 2 (pill / cup) |
| Tile number | Fredoka 600 44/44, tabular; "/6" "/4" Fredoka 500 18, muted; baseline block 38 from bottom |
| Tile caption | "taken today" / "cups today", Nunito 600 13/18, textSecondary, 16 from bottom |
| Section header | top 390: "Still to do" Nunito 700 18/24 text; right "1 left today" Nunito 700 13, ember (emberText in dark) |
| Task row | top 426, height 68, radius 18, padding 0 16, gap 14: ember dot 10; "Today" Nunito 600 12 muted above "Take Riveroxiban" Nunito 700 16 text; "5:00 pm" Nunito 700 14 textSecondary right |
| Bottom nav | floating, left/right 16, bottom 28 (above gesture bar), height 72, radius 24; four equal tabs |
| Tab | icon 22 outline stroke 2 inside 60 × 32 pill (radius 16); label Nunito 600 12/16 below, gap 4 |
| Active tab | pill filled (pill), icon onPill; label 800 weight, navActive |

Elevation: light tiles get hairline + soft shadow; the light nav (A) gets `0 10 24 rgba(21,51,58,.28), 0 2 6 rgba(21,51,58,.18)`. Dark tiles: no border, `0 6 18 rgba(0,0,0,.35)` + inset highlight. Dark nav: `0 10 28 rgba(0,0,0,.55)`.

## 5. Components

- **StatTile** (Meds, Water): label, disc + icon, number/goal, caption. Props: `label`, `icon`, `value`, `goal`, `caption`, `state`.
- **IconDisc**: 40 dp circle, `disc` background, `discIcon` stroke.
- **SectionHeader**: title + optional right meta (ember).
- **TaskRow**: dot, small kicker ("Today"), title, time. Whole row is the touch target (≥ 48 dp; it's 68).
- **FloatingTabBar**: 4 tabs, active pill. Material 3 navigation bar behaviour (bottom, 3–5 destinations); system Back is unchanged.
- **Mascot**: image slot, 48 dp, pose chosen by state (see 6). Uses the existing flame asset today.

## 6. States (visual only; same data and logic as now)

| State | Treatment |
|---|---|
| Default | As mockups. |
| Still to do empty | Header meta reads "All done" in textSecondary (not ember). Row replaced by a card at the same height: "Nothing left today" in Nunito 600 15 textSecondary. Uses existing copy if the app already has some; don't invent new messaging beyond this. Mascot may use the "goal hit" pose. |
| All done | Same as empty, plus the task dot turns into a filled check in petrol (A) / oat (B). No confetti. |
| Overdue | The row's dot and time use the overdue colour: light **#A94743** (5.72 on white, 5.63 on #FFFDF9), dark **#DC9790** (6.73 on #1C2327, 6.81 on #1F2125). Header meta stays ember. The time is prefixed with an overdue icon, so the state is never colour-only. The mascot may use the "gentle nudge" pose. |
| Goal hit (tile) | When value ≥ goal, the tile number stays text colour, the "/goal" turns ember (emberText in dark) and the disc gets a 2 dp ember ring. A small check sits beside the caption. No layout change. |
| Pressed | Tiles and row: scale 0.98, 120 ms, standard easing; Android ripple in `rgba(ember, .12)`. |
| Focus (keyboard / switch access) | 2 dp ember outline, 2 dp offset, radius +2. |
| Reduce motion | No scale; opacity change only. |
| Font scale 1.3 | Greeting may wrap to two lines; the mascot stays top-aligned. Tile numbers must not clip (tile grows in height). |

## 7. Copy (unchanged)
"Tue 1 Dec" · "Good morning, Azro" · "Welcome. We're here whenever you need us." · "Meds" "0" "/6" "taken today" · "Water" "3" "/4" "cups today" · "Still to do" · "1 left today" · "Today" · "Take Riveroxiban" · "5:00 pm" · tabs "Today", "Track", "Care", "Profile". British English throughout.

## 8. Interactions
No functional changes. Every tap target and destination stays exactly as it is today. Only colour, elevation, the pill tint and the nav surface change.

## 9. Assets
- Fonts: Fredoka (500, 600), Nunito (500, 600, 700, 800) via `@expo-google-fonts`, already in the app.
- Icons: outline, 22 dp, stroke 2, from the app's existing icon set (mockup paths are Lucide-style: pill, cup, home, activity, heart, user, more-vertical).
- Mascot: **existing flame** (`flame-thin-good.png` from Simon's PC set, trimmed). See 10.
- Mockup sources: `/workspace/flarecare-mockups/home-newpalette-src/` on the box.

## 10. Mascot

The current flame is kept in the Home mockups.

A new concept was explored: a slim flame named "Ember", AI-generated raster with a hero and four poses (Hello, Goal hit, Gentle nudge, Resting); see `mascot-concepts.png`. It is slimmer, nothing is clipped, and it suits the calmer palette. It is **not clearly stronger yet**, for three reasons:
1. At 48 dp its small face reads weaker than the current flame's open arms and heart.
2. The four poses drifted from the hero: they're wider and have little feet.
3. The source renders are about 1 K resolution, not production art.

Next step if Simon likes the direction: one consistency pass on the poses, then a side-by-side on a device. `home-newpalette-light-newmascot-preview.png` shows it on Home.

## 11. Locked decision: Personal Details

Personal Details has **no avatar card**. It has just one card with the two editable rows, **Full name** and **Email**, each with its label above the value so a long email never squashes. Title "Personal details" (sentence case). See `docs/flarecare-personal-details-spec.md`. When the new palette lands, that screen takes the same tokens: screen, card, border, text ramp, and ember for the edit affordance.
