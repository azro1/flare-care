# FlareCare: Deep slate dark mode spec

**Status:** Approved by Simon on 1 Dec 2026 as the dark mode direction. It's taken from the option A Track screen mockup.
**Current build:** The app still uses the **Ember & Oat** theme. Deep slate replaces it for **dark mode only**.
**Scope:** Colour and surface styling only. Don't change any functionality, content or behaviour, and don't change light mode (see the open question below).

---

## Colours (dark mode)

| Token | Value |
|---|---|
| Screen background | `#141518` |
| Tile / card fill | linear gradient 180°, `#24262B` (top) → `#1F2125` (bottom) |
| Tile top highlight | inset `0 1px 0 rgba(255,255,255,0.045)` |
| Tile border | **None** |
| Tile drop shadow | **Proposed, not yet confirmed:** offset `0, 2`, blur `8`, spread `0`, `rgba(0,0,0,0.35)`; Android elevation ≈ 3 |
| Icons | `#ECDFD0` cream line icons, no background well |
| Unread dot | 8px, `#FF7A6B` |
| Headings and labels | `#F2F3F5` |
| Secondary text (History link, kebab menu) | `#B6B9C0` |
| Muted text (inactive nav) | `#8E929A` |
| Bottom nav active pill | `#E0764C`, icon `#1F2125` |

## Typography

| Element | Font |
|---|---|
| Section headings | Fredoka 600, 20 |
| Tile labels | Nunito 400, 15 |
| History link | Nunito 500, 15 |

## Track screen layout

- Screen side padding: 16
- Section heading: 12 below, 24 between sections
- Grid: 2 columns, 14 gap
- Tiles: 90 high, radius 20, padding 12 top, left and right, 10 bottom
- Icon slot: 38×38, then 8 gap, then the label
- Unread dot: 11 from the top, 12 from the right
- History link: centred, 28 above

**Check-ins**
| Left | Right |
|---|---|
| Symptoms (dot) | Wellbeing |
| Medications | |

**Daily logs**
| Left | Right |
|---|---|
| Fluid in (dot) | Food & drink |
| Weight | Fluid out |
| Bowel | |

## Check
In dark mode, Track's screen is `#141518`. The tiles show the `#24262B` → `#1F2125` gradient with no border and a soft shadow, the icons are cream, and light mode is unchanged.

---

## Open question for Simon
Should **light mode** stay on Ember & Oat, or move away from it to match deep slate?
