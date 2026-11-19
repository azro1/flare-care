# Soft Well Slate — Cursor prompt v2 (PIXEL-LOCK)

**Supersedes** `soft-well-slate-cursor-spec.md` (v1). v1’s well step was wrong: it put the full **694×257** strip into a 73 dp well with `contentFit="contain"`, so the bottle became a tiny glyph in a huge white square. Simon requires the home screen to look **EXACTLY** like Soft Well Slate mockup #2 (`soft-well-slate-poco.png`).

Paste into Cursor. One change per step. After **each** step list every file/line changed, then stop.

Companion files (designer box → copy assets to PC as directed):

| File | Role |
| --- | --- |
| `soft-well-slate-poco.png` | Source of truth mock (1080×2400) |
| `soft-well-slate-annotated.png` | Callouts (mascot still DO NOT CHANGE) |
| `soft-well-slate-tile-check.png` | Mock tile region vs tiles drawn from **this** v2 number set |
| `soft-well-slate-well-zoom-check.png` | Mock well vs check well (3×) |
| `well-icons/meds-well.webp` | **NEW** square crop of meds animation |
| `well-icons/hyd-well.webp` | **NEW** square crop of hyd animation |
| `well-icons/DIFF-PROOF.json` | Crop identity proof (not a rescale) |

Scale: Poco **1080×2400** = **393×873 dp**, **S = 1080/393 ≈ 2.7480916**. Every dp below is `round(px / S)` from the Soft Well mock geometry in `render_dark_v2.py`. **No “keep app tokens”, no judgment calls** — set the listed constants to these values.

---

## What Cursor already did (current broken state — read-only on PC)

Measured from `C:\Users\Simon\Projects\flare-care\apps\mobile` (machine `9eba7dab-…`):

### OK (keep)
- `lib/slateSage.ts` — Soft Well dark hex + `iconWell: "#FAFBFA"` already applied. Light untouched. **Leave colours as they are** unless a hex below differs (it should not).
- `theme.tsx` — `iconWell: SLATE_SAGE.iconWell` on dark / `"transparent"` on light. **Keep.**
- Mascot — still live-app values. **Do not touch.**

### BROKEN (fix in the steps below)
`components/MidnightLagoonWeekHeatTile.tsx` currently:

```ts
const ICON_WELL = 73;
const ICON_WELL_RADIUS = 10;
const ICON_WELL_RIGHT = 10;
const ICON_WELL_BOTTOM = 13;
const ICON_WELL_PAD = 6;
// ...
<Image source={animation /* meds-default-offset / hyd-bottle-offset 694×257 */}
       style={{ width: 61, height: 61 }} contentFit="contain" />
```

That is why wells look empty: contain-fitting a **wide strip** into a square letterboxes the art.

### ALSO WRONG vs mock (pixel-lock)
`designTokens.ts` still has mock-mismatched geometry:

| Token | Current app | Soft Well mock (required) |
| --- | ---: | ---: |
| `SPACING.screen` | 16 | **17** |
| `DIMENSIONS.statTileHeight` | 148 | **146** |
| `DIMENSIONS.statTileGap` | 10 | **12** |
| `RADIUS.tile` | 14 | **15** |
| `TYPOGRAPHY.type.denom.fontSize` | 20 | **17** |
| tile content pad (FillStatTile) | `SPACING.md` 12 / `SPACING.card` 14 | **13** horizontal, label top **15** (see STEP 3) |

---

## HARD RULES

1. **MASCOT — DO NOT CHANGE.** Live app wins. Do not edit `PLAIN_GREETING_CARD.mascotSize|Height|Right|Bottom|Opacity` (64 / 73 / 13 / −11 / 0.95) or the mascot `<Image>` style in `TodayScreen.tsx`. Soft Well mock’s larger flame is illustration-only.
2. **Light mode unchanged.** Dark Soft Well wells only; `!colors.isDark` keeps the existing wave strip path.
3. **Do not recolour** icon pixels (`#363636` outlines stay).
4. **Use the new square webps** from `well-icons/` (copy into `apps/mobile/assets/animations/`). Do **not** contain-fit the 694×257 strips into the well.
5. Change **only** what this v2 lists.

---

## PIXEL-LOCK TABLE (Soft Well mock → dp)

Derived from mock boxes @ 1080×2400:

```
HERO   = (47, 255, 1033, 650)     // 986×395 px
TILE_L = (47, 707, 523, 1107)     // 476×400 px
TILE_R = (557, 707, 1033, 1107)   // gap 34 px
WELL   = 200×200 px, radius 28, right inset 28, bottom inset 36, icon inner pad 16
```

| Element | Mock px | **Required dp** |
| --- | ---: | ---: |
| Screen horizontal pad | 47 | **17** |
| Hero size | 986×395 | **359×144** |
| Hero radius | 48 | **18** (`RADIUS.greeting` already 18 — keep) |
| Tile size | 476×400 | **173×146** |
| Tile gap | 34 | **12** |
| Tile radius | 40 | **15** |
| Metrics gap (hero→tiles) | 707−650=57 | **21** → set `DIMENSIONS.todayMetricsGap` **21** |
| Icon well size | 200 | **73** |
| Icon well radius | 28 | **10** |
| Well `right` | 28 | **10** |
| Well `bottom` | 36 | **13** |
| Icon inner pad | 16 | **6** |
| **Icon Image box** | 168 | **61** (= 73 − 2×6) |
| Text left inset in tile | 36 | **13** |
| Label top inset | 40 | **15** |
| Numeral top from tile top | 150 | **55** |
| Caption offset from tile bottom | 48 | **17** |
| Label font | 34 | **12** (`TYPOGRAPHY.type.label` already 12) |
| Numeral font | 110 | **40** (`type.display` already 40 / Outfit) |
| Denom font | 48 | **17** |
| Caption font | 32 | **12** (`type.caption` already 12) |
| Still header gap under tiles | 58 | **21** (`todayStillGap` → **21**) |
| Task row height | 122 | **44** |
| Task radius | 32 | **12** (`RADIUS.taskRow` already 12) |
| Nav height | 147 | **53** |
| Nav radius | 44 | **16** |
| Colours | — | already Soft Well in `slateSage.ts` (keep) |
| iconWell fill | `#FAFBFA` | keep |
| Well border | 1px ≈ `rgba(0,0,0,0.06)` | keep |

**Mascot row intentionally omitted** — do not pixel-lock mascot to the mock.

---

## STEP 1 — Copy square well webps into the app

Simon will place these on the PC (from the designer box):

```
/workspace/flarecare-theme/dark-v2/well-icons/meds-well.webp  →  apps/mobile/assets/animations/meds-well.webp
/workspace/flarecare-theme/dark-v2/well-icons/hyd-well.webp   →  apps/mobile/assets/animations/hyd-well.webp
```

**Proof they are crops, not rescales:** `well-icons/DIFF-PROOF.json`

- Meds: source union `(486,27)–(679,234)` → square origin `(475,23)` side **215**; 65 frames; `mismatches: 0`; frame0 reload pixel-identical to source crop.
- Hyd: source union `(540,8)–(641,220)` → square origin `(480,4)` side **220**; 19 frames; same proof.

Do not regenerate or recompress. Do not replace with the 694×257 strips.

List files added. Stop.

---

## STEP 2 — Pixel-lock tokens (`designTokens.ts`)

Set exactly:

```ts
// SPACING
screen: 17,

// RADIUS
tile: 15,

// TYPOGRAPHY.type.denom
denom: { fontSize: 17, lineHeight: 20, letterSpacing: 0 },

// DIMENSIONS
statTileHeight: 146,
statTileGap: 12,
todayMetricsGap: 21,
todayStillGap: 21,
```

Do not change fonts (Outfit / DM Sans). Do not change light-only behaviour.

List files/lines. Stop.

---

## STEP 3 — Fix `FillStatTile` (the actual visual bug)

File: `apps/mobile/components/MidnightLagoonWeekHeatTile.tsx`

### 3a — Replace animation requires for dark wells

```ts
const MEDS_WAVE = require("../assets/animations/meds-default-offset.webp");
const HYDRATION_WAVE = require("../assets/animations/hyd-bottle-offset.webp");
const MEDS_WELL = require("../assets/animations/meds-well.webp");
const HYDRATION_WELL = require("../assets/animations/hyd-well.webp");
```

- Light / wave path: keep `MEDS_WAVE` / `HYDRATION_WAVE` with existing `contentFit="cover"` + `artBoxRight` logic.
- Dark well path: use `MEDS_WELL` / `HYDRATION_WELL` only.

### 3b — Well + icon constants (replace the broken block)

```ts
/** Soft Well Slate — PIXEL-LOCK from soft-well-slate-poco.png (S=1080/393). */
const ICON_WELL = 73;           // 200 px
const ICON_WELL_RADIUS = 10;    // 28 px
const ICON_WELL_RIGHT = 10;     // 28 px
const ICON_WELL_BOTTOM = 13;    // 36 px
const ICON_WELL_PAD = 6;        // 16 px
const ICON_WELL_ICON = 61;      // 168 px = 73 - 2*6  ← MUST be 61, not "flex"
const ICON_WELL_BORDER = "rgba(0,0,0,0.06)";
```

### 3c — Dark well JSX (replace current dark branch)

```tsx
{colors.isDark && (label === "Meds" || label === "Hydration") ? (
  <View
    pointerEvents="none"
    style={[
      styles.iconWell,
      { backgroundColor: colors.iconWell /* #FAFBFA */ },
    ]}
  >
    <Image
      source={label === "Meds" ? MEDS_WELL : HYDRATION_WELL}
      style={styles.iconWellImage}
      contentFit="contain"
      autoplay
    />
  </View>
) : null}
```

```ts
iconWell: {
  position: "absolute",
  width: ICON_WELL,
  height: ICON_WELL,
  right: ICON_WELL_RIGHT,
  bottom: ICON_WELL_BOTTOM,
  borderRadius: ICON_WELL_RADIUS,
  borderWidth: 1,
  borderColor: ICON_WELL_BORDER,
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
},
iconWellImage: {
  width: ICON_WELL_ICON,   // 61
  height: ICON_WELL_ICON,  // 61
},
```

**Critical:** `contentFit="contain"` is correct **only** because `meds-well.webp` / `hyd-well.webp` are already **square**. Never point this Image at `*-offset.webp` (694×257).

### 3d — Tile padding / numeral position (pixel-lock)

Update `styles.container` / caption / label so text matches mock:

```ts
container: {
  flex: 1,
  borderWidth: 1,
  paddingTop: 15,          // was SPACING.md (12) — mock label top 15
  paddingHorizontal: 13,   // was SPACING.card (14) — mock text left 13
  overflow: "hidden",
},
label: { marginBottom: 6 },
caption: {
  position: "absolute",
  left: 13,
  bottom: 17,              // mock caption from bottom
},
```

Numeral uses existing `TYPOGRAPHY.type.display` (40 / Outfit). Ensure the value row sits with the well: with `paddingTop: 15` + label 12 + marginBottom 6, the numeral naturally lands near mock y≈55 from tile top — **do not** add a spacer that pushes it down. If after STEP 3 the numeral is >2 dp off vs `soft-well-slate-poco.png`, set an explicit `marginTop` on `valueRow` so the **top of the numeral** is **55 dp** from the tile top edge (mock `150 px`).

`styles.shadow.height` must use `DIMENSIONS.statTileHeight` (**146** after STEP 2).

Light path: unchanged wave code (`!colors.isDark`).

List files/lines. Stop.

---

## STEP 4 — Today row uses new gap/pad (no freestyle)

`screens/TodayScreen.tsx` — `styles.statRings` already uses `DIMENSIONS.statTileGap` + `todayMetricsGap` / `todayStillGap`. After STEP 2 those tokens are mock-locked; **do not** hardcode other gaps.

`scrollContent.paddingHorizontal` uses `SPACING.screen` → becomes **17**.

Greeting / weather / still-to-do / nav: colours already Soft Well. **Do not** move the mascot.

List files/lines (or “tokens flowed through”). Stop.

---

## STEP 5 — Verify against Soft Well #2

Compare device Today (dark) to `soft-well-slate-poco.png` and `soft-well-slate-tile-check.png`:

- [ ] Tile **173×146**, gap **12**, radius **15**, screen pad **17**
- [ ] Well **73×73**, r **10**, right **10**, bottom **13**, fill `#FAFBFA`
- [ ] Icon **fills** the well (≈61 dp box) — bottle nearly edge-to-edge with ~6 dp pad — **not** a tiny glyph
- [ ] Uses `meds-well.webp` / `hyd-well.webp`, not the 694×257 strips
- [ ] Numeral Outfit 40 left; denom 17; caption bottom 17
- [ ] **Mascot identical** to pre-change app (64×73, right 13, bottom −11, opacity 0.95)
- [ ] Light Today still uses wave strips

If the icon is still tiny, you are still loading `*-offset.webp` into the well — fix the require.

---

## Why v1 failed (do not repeat)

| v1 instruction | Result |
| --- | --- |
| “place existing `meds-default-offset.webp` in well with contain + 6 dp pad” | Strip aspect ≈ 2.7:1 → contain → icon ~22 dp tall in a 73 dp white plate |
| “keep `statTileHeight` 148 / gap 10” | Diverged from Soft Well mock |

v2 supplies **pre-squared crops** + **mock dp for every tile number**.

---

## Explicit exclusions

- Mascot position / size / styling / assets / glow  
- Light palette + light wave `FillStatTile` path  
- Icon outline recolour  
- Regenerating or “optimising” `meds-well.webp` / `hyd-well.webp`  
- Other screens beyond shared Soft Well tokens  

