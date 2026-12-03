# FlareCare landing — new / unregistered visitors (no fingerprint)

Light and dark. Match `flarecare-landing-swell-still-short-ends-light.png` and `flarecare-landing-swell-still-short-ends-dark.png`.

This spec is for this screen pair only. Do not add a fingerprint, biometric unlock, “Tap to unlock”, bottom navigation, the tangerine active pill, or Ember coral/teal. Those are not on this screen.

Reference device is the POCO M3 Pro 5G: **1080×2400 px, 1 dp = 2.625 px** (about 411.4 × 914.3 dp). Values below in dp are the layout that produced the mockups. Pixel positions at the end are what the PNGs actually measure, for checking, not a second layout.

Fonts cannot be proved from a PNG. The mockups were built in **Fredoka** and **Nunito**. Use those.

---

## Layout

Column, full width, no scroll at the default text size.

1. **System status bar.** The mockup draws a 24 dp bar with “11:51” and signal/Wi‑Fi/battery. That is mockup chrome. Do not draw it. Use the real Android status bar. Icons and time: `#1A2226` on light, `#F2F3F5` on dark. Content starts below the status-bar inset.
2. **Brand block**, centred in the space between the status bar and the action group. This is what creates the large gap. Do not replace that gap with a fixed spacer.
   - Logo (external asset, see Assets), centred
   - 16 dp
   - “FlareCare”, centred
   - 24 dp
   - Tagline, two lines, centred
   - The brand block itself has 32 dp padding under the tagline, inside the centred area
3. **Action group**, pinned to the bottom, 24 dp from the left and right edges:
   - Continue with email
   - 14 dp
   - Continue with Google
   - 30 dp (14 dp flex gap + 16 dp above the terms)
   - Terms line, two lines, centred
   - 8 dp under the terms, plus the 24 dp screen-bottom padding (32 dp from the last line box to the bottom of the mockup)

On this 2400 px mockup the gap from the bottom of the tagline ink to the top of the email button is **249.5 dp (655 px)**. That number only holds at this screen height. On a taller or shorter phone the gap grows or shrinks. Keep the structure above; do not hard-code 249.5 dp.

The mockup has no navigation bar. If the system navigation or gesture bar would cover the terms, add the system bottom inset so they stay clear. That will sit the buttons higher than this mockup on those devices.

---

## Components, copy, type, colour

### Logo
Simon will supply the new logo asset separately. Treat it as an **external asset**. Do not embed, copy or generate a mark to ship.

Slot in the mockup: **80 dp tall**, width follows the asset’s aspect ratio, centred. The mockup’s own mark box is 189.8 dp wide (80 × 707/298). Visible ink on the PNG is tighter, about 77 × 187 dp. Keep the 80 dp height. Do not add a disc, shadow, flame or fingerprint behind or on the logo.

### Title
- Copy: `FlareCare`
- Fredoka, weight 600 (SemiBold), 36 dp, line-height 1.1, letter-spacing −0.01 em
- Light `#1A2226` (measured exact). Dark `#F2F3F5` (measured exact)
- Centred, full column width. No max-width constraint that would wrap it

### Tagline
- Copy, two lines exactly:
  ```
  Your Health. Your IBD.
  Your Control.
  ```
- Nunito, weight 500, 18 dp, line-height 1.45, centred
- Source colour to implement: light `#56636A`, dark `#B6B9C0`
- The PNG is not one flat hex. Light glyph pixels include exact `#56636A` and `#4B5961`. Dark glyph pixels include exact `#B6B9C0` and `#B2B5BC`. Those extra cores are from antialiasing. Do not paint a second colour

### Continue with email
- Copy: `Continue with email`
- Fill `#3F6650` in both modes (measured exact in the button interior)
- Label and envelope icon `#FFFFFF` in both modes (measured exact)
- Height 56 dp, corner radius 16 dp, width = column (screen minus 24 dp each side)
- No border, no shadow
- Nunito, weight 600, 17 dp
- Envelope: 22 dp icon, viewBox 0 0 24 24, stroke width 2, round caps and joins, white. Rounded rect from (2.5, 4.5) size 19×15, corner radius 3, plus a V flap. Same drawing in both modes
- Icon 22 dp, then 12 dp, then the label. The icon+label group is centred on the button

### Continue with Google
- Copy: `Continue with Google`
- Height 56 dp, corner radius 16 dp, same width as email
- Nunito, weight 600, 17 dp
- Official four-colour G, 22 dp, then 12 dp, then the label. Group centred. G colours on the PNG include `#EA4335`, `#4285F4`, `#FBBC05`, `#34A853`
- **Light:** solid `#1A1A1A` (measured exact in the interior), label `#FFFFFF` (measured exact). The mockup also sets a 1 px border of `#1A1A1A`, which does not show on that fill. No shadow
- **Dark:** background `linear-gradient(180deg, #24262B 0%, #1F2125 100%)`. Interior pixels measure `#24262B` near the top and `#1F2125` near the bottom. Label source colour `#F2F3F5` (not white). Exact `#F2F3F5` and exact `#FFFFFF` both appear in the rasterised label; implement `#F2F3F5`
- **Dark edge, do not claim these match:** the mockup CSS also has `border: 1px solid #2C2F36` and `box-shadow: inset 0 1px 0 rgba(255,255,255,0.045)`. Keep those in the build, because that is how the mockup was made. The PNG does **not** match them exactly. The top of the button reads `#2E3137` and `#2B2C31`. The theoretical inset on `#24262B` would be about `#2E3035`. The side edge around mid-height reads `#2A2D33`, not `#2C2F36`

### Terms
- Copy, two lines exactly:
  ```
  By continuing you agree to our
  Terms of Service and Privacy Policy.
  ```
- Body: Nunito, weight 500, 12.5 dp, line-height 1.5, centred
- `Terms of Service` and `Privacy Policy` are links: Nunito, weight 600, no underline
- Body source colour: light `#56636A`, dark `#8E929A`
- Link source colour: light `#3F6650`, dark `#698774`
- PNG glyph pixels also include, from antialiasing, light body `#4D5B63`, dark body `#9498A0`, dark links `#6C8B77`. Implement the source colours above, not those extra cores
- “and” and the full stop stay in the body colour

There is no other control on this screen.

---

## States

Only the default state is in the mockup.

- **Pressed:** keep the same size, radius, type and layout. Do not change the fill hex. Use the platform pressed overlay / opacity only. No new colour
- **Disabled / loading / error:** not designed in these mockups. Do not add extra buttons, a spinner treatment, or a colour change to the resting screen to stand in for them
- **Focused** (keyboard / D-pad): a visible focus ring is fine. Do not restyle the resting fill to show it

## Interactions

- Continue with email: the app’s existing email continue / sign-in flow
- Continue with Google: the app’s existing Google sign-in flow
- Terms of Service: the app’s existing Terms of Service screen
- Privacy Policy: the app’s existing Privacy Policy screen

This spec does not change those destinations. Both buttons stay on screen. Neither is a fingerprint control.

## Accessibility (health users)

- Both buttons are 56 dp tall, above Android’s 48 dp minimum. Keep the whole button tappable, not only the label
- Link text as drawn is shorter than 48 dp. Keep the look, but give each link at least a 48 dp tap target (hit slop), without changing the visible layout
- Contrast, source colours on the page, both at least AA:

| Pair | Ratio |
|---|---|
| Title light `#1A2226` on `#F5F4EE` | 14.65 AAA |
| Title dark `#F2F3F5` on `#141518` | 16.44 AAA |
| Tagline light `#56636A` | 5.62 AA |
| Tagline light `#4B5961` (also in the PNG) | 6.57 AA |
| Tagline dark `#B6B9C0` | 9.29 AAA |
| Tagline dark `#B2B5BC` (also in the PNG) | 8.89 AAA |
| Email label white on `#3F6650` | 6.51 AA |
| Light Google white on `#1A1A1A` | 17.40 AAA |
| Dark Google `#F2F3F5` on `#24262B` / `#1F2125` | 13.64 / 14.52 AAA |
| Terms body light `#56636A` | 5.62 AA |
| Terms body light `#4D5B63` (also in the PNG) | 6.37 AA |
| Terms link light `#3F6650` | 5.90 AA |
| Terms body dark `#8E929A` | 5.85 AA |
| Terms body dark `#9498A0` (also in the PNG) | 6.31 AA |
| Terms link dark `#698774` (implement this) | 4.62 AA |
| Terms link dark `#6C8B77` (also in the PNG) | 4.87 AA |

- Weakest pair is the dark Terms/Privacy link. Source `#698774` is 4.62:1. Still AA for this 12.5 dp text. Do not darken or lighten it to “improve” the mockup
- 12.5 dp terms is the smallest type on the screen. It is what the mockup uses. Do not enlarge it in this spec
- Respect system font scaling. Keep buttons at least 48 dp. Let the tagline and terms wrap. The large gap may shrink. This spec does not define a separate compact layout if the brand block would meet the buttons
- Screen reader: the visible “FlareCare”, tagline, button labels and link text are the names. Logo is decorative (`accessibilityElementsHidden` / empty alt) because the name is beside it, matching the mockup. Do not add a fingerprint hint
- No motion in the mockup. Do not add animation to this screen
- Links are told apart by the words and by weight 600, not by colour alone

---

## Colour tokens to implement

| Token | Light | Dark |
|---|---|---|
| Page | `#F5F4EE` exact | `#141518` exact |
| Title | `#1A2226` exact | `#F2F3F5` exact |
| Tagline | `#56636A` | `#B6B9C0` |
| Email fill | `#3F6650` exact | `#3F6650` exact |
| Email label and envelope | `#FFFFFF` exact | `#FFFFFF` exact |
| Google fill | `#1A1A1A` exact | 180° `#24262B` → `#1F2125` |
| Google label | `#FFFFFF` exact | `#F2F3F5` |
| Google border | `#1A1A1A` (1 px, not visible) | `#2C2F36` (1 px; PNG edge reads `#2A2D33`) |
| Google top highlight | none | `inset 0 1px 0 rgba(255,255,255,0.045)` (PNG top reads `#2E3137` / `#2B2C31`, not the theoretical `#2E3035`) |
| Terms body | `#56636A` | `#8E929A` |
| Terms / Privacy links | `#3F6650` | `#698774` |

No other fills, borders or shadows on this screen.

---

## Assets

| Asset | Notes |
|---|---|
| Logo | **External. Simon will supply it.** Do not embed the mockup mark. Place whatever he supplies in the 80 dp-tall centred slot, width from its aspect ratio |
| Envelope icon | 22 dp, white stroke on `#3F6650`, as specified. Can be an inline vector |
| Google G | 22 dp, official four-colour G. Can be an inline vector |
| Fonts | Fredoka (title, 600), Nunito (everything else) |

Do not add the fingerprint icon, a flame, a tangerine pill, or an Ember coral/teal asset.

---

## PNG check, 1080×2400, y from the top of the image

These are measured ink/fill boxes. Use them to check a screenshot. Do not rebuild the layout from these y values; the brand block is flex-centred.

| Element | Light | Dark |
|---|---|---|
| Page | `#F5F4EE` at the corner and beside the content | `#141518` at the corner and beside the content |
| Mock status ink | y 15–47 | y 15–47 |
| Mark visible ink | y 620–821, x 295–784 | y 620–820, x 295–784 |
| Title ink | y 886–956, x 334–749, `#1A2226` | y 886–956, x 334–749, `#F2F3F5` |
| Tagline line 1 ink | y 1050–1084 | y 1050–1084 |
| Tagline line 2 ink | y 1119–1153 | y 1119–1153 |
| Email button | y 1808–1954 (56.0 dp), x 63–1016, fill `#3F6650` | same y and x, fill `#3F6650` |
| Envelope ink | about x 295–344, y 1862–1900, white | same |
| Email label ink | y 1862–1900, white; “C” from x 384, text to x 787 | same |
| Google button | CSS box with email+14 dp; solid `#1A1A1A` at x 200 from y 1994–2135; AA on the outer edge | Interior `#24262B` from y 1994, `#1F2125` still at y 2135; top edge `#2E3137` / `#2B2C31`; mid side `#2A2D33` |
| G icon colour ink | x 273–329, y 2036–2093 (about 22 dp) | same |
| Google label ink | y 2048–2087, x 366–803, white | y 2048–2087, x 366–803, `#F2F3F5` source |
| Terms line 1 ink | y 2229–2258, x 316–766 | same |
| Terms line 2 ink | y 2278–2302, x 273–805 | same |
| Gap, tagline ink to email | 249.5 dp | 249.5 dp |
| Gap, email to Google | 14 dp | 14 dp |

Both mockups share this layout. Light and dark differ in colour only, plus the dark Google gradient, border and inset.
