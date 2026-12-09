# FlareCare Today: grey card around Still to do (light + dark)

Approved mockup: `flarecare-today-greeting-no-support-no-weather-light-grey-card.png` (1080 × 2400 px, 2.75 px/dp). Build script: `today-m3/build-notes/build_today_grey_card.py`.
All spacing in this spec is measured from Simon's screenshot (pixel-identical to this mockup); nothing is estimated. All boxes below are `x0–x1 × y0–y1` in px, inclusive, measured on that mockup by pixel sampling. dp = px ÷ 2.75.

**Match the mockup pixel for pixel. Leave everything else on Today untouched.** No new features, no new data, no new screens. Keep the existing behaviour of every element (taps, counts, data).

## Not in this version
- **No support line.** "Be gentle with yourself today." is gone.
- **No weather chip/pill.** Nothing replaces it.
- **No date ("Tue 8 Dec").** Remove it. The greeting stays exactly where it is (x 46, top y 348). Nothing moves up into the space.

## 1. What changes (only these)
1. **Support line removed.** "Be gentle with yourself today." is cut, not replaced.
2. **Weather chip and date removed.** "Tue 8 Dec" and the chip are both gone. Nothing moves into their place; every other element keeps its position.
3. **One grey card** wraps the whole Still to do section: the "Still to do" heading, "3 left today", the brown Paracetamol card, and the Crohn's med kit and Blood Test rows (with their "Today" labels). The content inside keeps its own layout.

Unchanged: status bar, ⋮ menu, greeting, nav bar.

## 2. Tokens (M3 Neutral)
| Token | Light | Dark |
|---|---|---|
| surface (page) | `#FFF8F5` | `#151311` |
| surface_container_highest (grey card, tracking card, nav bar) | `#E9E1DE` (mockup pixel value; token table says `#E8E1DD`) | `#383432` |
| primary (brown Paracetamol card, icon discs, nav pill) | `#6F5A4A` | `#DCC2AE` |
| on_primary | `#FFFFFF` | `#3E2D1F` |
| on_surface (greeting, row names) | `#1E1B19` | `#E8E1DD` |
| on_surface_variant ("Today" labels, times) | `#4A4644` | `#CCC5C2` |
| outline_variant (tracking card divider) | `#CCC5C2` | `#4A4644` |
| error ("Overdue") | `#BA1A1A` | `#FFB4AB` |

Fonts: **Fredoka** for titles (greeting, "Still to do"), **Nunito** for everything else. Do not change any type size or weight.

Sampled core text colours in the mockup (light): greeting `#1C1B17`, "Still to do" `#6F5846`, "3 left today" `#6C594A`, slab text `#FFFFFF`, "Today" labels `#494641`, row names `#1C1B17`, "Overdue" `#8C2D2B`, "2:30 pm" `#494542`. Antialiasing makes cores a little off the token; use the tokens above.

## 3. Layout (light; same positions in dark)
| Element | Box (px) | Notes |
|---|---|---|
| ~~Date "Tue 8 Dec"~~ | ~~44–193 × 272–296~~ | **removed**, leave the area empty |
| Greeting "Good morning, Azro" | 46–637 × 348–410 | unchanged |
| **Grey card** | **44–1035 × 489–1361** | 992 × 873 px (360.7 × 317.5 dp) |
| "Still to do" | 95–341 × 540–588 | inside grey card, left |
| "3 left today" | 779–980 × 546–588 | inside grey card, right |
| Brown Paracetamol card | 99–980 × 632–973 | 882 × 342 px |
| – "Today" | 154–250 × 698–730 | |
| – "Take Paracetamol" | 154–504 × 794–826 | |
| – "12:15 pm" | 158–318 × 876–911 | |
| Row 1 "Today" label | 98–195 × 1027–1062 | |
| Row 1 "Crohn's med kit" | 101–407 × 1099–1137 | |
| Row 1 "Overdue" | 830–981 × 1099–1138 | right-aligned to x 981 |
| Row 2 "Today" label | 99–195 × 1195–1227 | |
| Row 2 "Blood Test" | 102–313 × 1267–1302 | |
| Row 2 "2:30 pm" | 839–978 × 1270–1306 | right-aligned to x 978 |
| **Tracking card (Meds / Water)** | **44–1035 × 1438–1851** | moved up 110 px from live y 1328 |
| Nav bar | 44–1035 × 2103–2322 | fixed, unchanged |

### Spacing
| Gap | px | dp |
|---|---|---|
| Greeting ink bottom (410) → grey card top (489) | **79** | **28.7** |
| Grey card top (489) → "Still to do" ink top (540) | 51 | 18.5 |
| "Still to do" ink bottom (588) → brown card top (632) | 43 | 15.6 |
| Brown card bottom (973) → row 1 "Today" ink top (1027) | 53 | 19.3 |
| Last row ink bottom (1306) → grey card bottom (1361) | 55 | 20 |
| Grey card bottom (1361) → tracking card top (1438) | **76** | **27.6** |

Horizontal: content edges are x 44 and x 1035 (16 dp page margins). Inside the grey card everything is inset a further **55 px (20 dp)**: content runs x 99–980. So the brown card, the heading and the rows all start at x 99 and the right-hand values end at x 980/981.

## 4. Still to do area (new)
One grey card, first under the greeting, holding in order:
1. Header row: "Still to do" (Fredoka, `primary`) left, "3 left today" (Nunito, `on_surface_variant`) right.
2. Brown Paracetamol card (the next item): "Today" label, "Take Paracetamol", "12:15 pm" in `on_primary`.
3. Plain rows for the other items: small "Today" label, name left, status or time right ("Overdue" in `error`, "2:30 pm" in `on_surface_variant`). No dividers, no fills.
Spacing and boxes are in §3; card styling is in §5.

## 5. Components
- **Grey card:** fill `surface_container_highest` (`#E9E1DE`). Corner radius **55 px = 20 dp**, the same as the tracking card. Shadow: the same as the tracking card. Straight below the bottom edge it reads `[215,207,204]`, `[227,219,216]`, `[235,228,225]`, `[245,237,234]`, `[251,243,240]`; one pixel above the top edge it reads `[251,243,240]`. Padding 55 px (20 dp) on all sides.
- **Brown Paracetamol card:** unchanged fill `primary`, radius **66 px = 24 dp**, unchanged content and text positions relative to the card. It is only narrower and inset (x 99–980 instead of x 44–1035).
- **Rows (Crohn's med kit, Blood Test):** sit directly on the grey card, no fill of their own, no dividers. Each keeps its small "Today" label above the name, as in live.
- **Tracking card:** unchanged content, moved up as a whole.

## 6. Copy
"Good morning, Azro" · "Still to do" · "3 left today" · "Today" · "Take Paracetamol" · "12:15 pm" · "Today" · "Crohn's med kit" · "Overdue" · "Today" · "Blood Test" · "2:30 pm". Use the live data; the mockup only shows one example.

## 7. States
- Fewer items: keep the grey card's padding; do not add placeholders.
- Nothing to do: keep whatever empty behaviour exists today. Do not invent new copy.
- Dark mode: same layout, dark tokens from §2.

## 8. Interactions
Every tap keeps its existing behaviour. Do not add or change any.

## 9. Assets
No new assets. Reuse the existing icons, status bar and nav.

## 10. Accessibility
Contrast on the grey card (`#E9E1DE`): row names ≈ 13:1, "Today" labels and times ≈ 7:1, "Overdue" ≈ 5:1. Slab text on brown ≈ 6.5:1. Tap targets stay as they are.
