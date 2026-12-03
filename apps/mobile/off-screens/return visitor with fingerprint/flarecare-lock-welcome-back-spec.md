# FlareCare lock — Welcome back (light and dark)

Match `flarecare-lock-welcome-back-light.png` and `flarecare-lock-welcome-back-dark.png`. Source for the mockups is in `/workspace/flarecare-fc-marks/lock/`.

This spec is for this screen pair only. There is no greeting card, tile grid, bottom navigation, mascot, flame, padlock, lock icon, filled disc behind the mark or the fingerprint, “Secure sign-in”, or an iPhone frame. Do not add them.

The mockups are **1080×2400 px at 1 dp = 2.625 px** (about 411.4 × 914.3 dp). That is the same scale as the approved landing mockups. All dp values below use this scale.

The live POCO is **2.75 px/dp**. Do not copy raw pixel coordinates from the PNGs onto that device. Implement the dp layout. On a 1080-wide POCO the screen is about 392.7 × 872.7 dp, not 411.4 × 914.3 dp.

Fonts cannot be proved from a PNG. Titles in the mockups were built in **Fredoka**, body in **Nunito**. Use those. Only the idle state is in the PNGs. Other states, their copy, and the taper rule for helper text are implementation requirements for this screen; they were not drawn.

---

## Layout

Column, full width, no scroll at the default text size.

1. **System status bar.** The mockup draws a 24 dp bar with “11:51” and signal / Wi‑Fi / battery. That is mockup chrome. Do not draw it. Use the real Android status bar. Icons and time: `#1A2226` on light, `#F2F3F5` on dark. Content starts below the status-bar inset.
2. **Brand block**, same vertical place as the approved landing, centred in the space between the status bar and the unlock group:
   - Swell and still mark, centred (see Assets)
   - 16 dp (from the 80 dp mark box, not from the ink)
   - “Welcome back”, centred
   - 24 dp
   - “Unlock to continue.”, centred
3. **Unlock group**, pinned to the bottom of the screen:
   - Fingerprint control, 48 dp, centred horizontally, centred on **142.3 dp** from the bottom of this mockup (PNG centre y 2026.5)
   - Caption “Tap to unlock with fingerprint”, centred. Ink starts **73.9 dp** from the bottom (y 2167–2205)
   - “Sign out” text button, centred. Ink sits **33.1 dp** from the bottom (y 2276–2312)

On this 2400 px mockup the gap from the bottom of the subtitle ink to the top of the fingerprint ink is **343.6 dp** (902 px) light and **343.2 dp** (901 px) dark. Those numbers only hold at this screen height. On a taller or shorter phone the gap grows or shrinks. Keep the structure above; do not hard-code 343 dp.

The measured bottom offsets are close to, not exactly, the live lock bands (caption 73.1 dp from the bottom, Sign out 32.4 dp, fingerprint centre about y 2026). Implement the measured mockup positions above.

The mockup has no navigation bar. If the system navigation or gesture bar would cover “Sign out”, add the system bottom inset so it stays clear. That will sit the unlock group higher than this mockup on those devices.

---

## Components

### Swell and still mark
Asset: `landing/emblem-short-ends-tight.png` (707×298 px, RGBA), the same file as the approved landing. Slot: **80 dp tall**, width from the asset’s aspect ratio, **189.8 dp** (CSS 210.0 × 498.221 px). Centred, in the same position as the landing (visible ink about y 620–821).

Visible ink on the PNG is tighter: light 186.7 × 77.0 dp (x 295–784, y 620–821); dark 186.3 × 76.6 dp (x 295–783, y 620–820). Keep the 80 dp height. Do not add a disc, shadow, flame, padlock or fingerprint on or behind the mark.

Rows 0–859 of both lock mockups are pixel-identical to the matching landing PNGs, including the status bar and this mark.

### Title
- Copy: `Welcome back`
- Fredoka, weight 600 (SemiBold), 28 dp, line-height 1.1, letter-spacing −0.01 em, font-stretch 100%
- Light `#1A2226` (exact pixels are present). Dark `#F2F3F5` (exact pixels are present)
- Centred, full column width

### Subtitle
- Copy, one line, including the full stop: `Unlock to continue.`
- Nunito, weight 500, 18 dp, line-height 1.45, centred
- Source colour to implement: light `#56636A`, dark `#B6B9C0`
- The PNG is not one flat hex. Light glyph pixels include exact `#56636A` and a darker core `#4B5961`. Dark glyph pixels include exact `#B6B9C0` and a lighter core `#C1C4CB`. Those extra cores are from antialiasing. Do not paint a second colour

### Fingerprint button
- The only primary action. Open fingerprint shape, no disc, no label on the icon itself
- **48 dp** box, centred at x 540, y 2026.5 on this mockup
- Measured ink is **48.0 × 47.6 dp** (126 × 125 px, x 477–602, y 1964–2088). The glyph is not square; implement a 48 dp box
- Light ink `#3F6650` (measured exact). Dark ink `#D7E6DB` (measured exact). Do not use `#D3E5D9`; that hex is not in this mockup
- No halo, no filled sage or white disc

### Caption
- Copy: `Tap to unlock with fingerprint`
- One line at the default size (measured ink 202.7 × 14.9 dp)
- Implement as Nunito, weight 500, **15 dp**, centred. The caption in the mockup was composited from live lettering, not rendered in the lock HTML. Its ink width matches Nunito 500 at about 15.2 dp, which is close to 15 dp, not a second size
- Colour: light `#56636A` (measured exact), dark `#8D9A9E` (measured exact). Same colour as “Sign out”
- Not a separate control; it names the fingerprint button

### Sign out
- Copy: `Sign out`
- A text button, not a filled chip. Nunito, weight 500, 15 dp, centred (this string was rendered at 15 dp in the mockup; ink 56.0 × 14.1 dp)
- Colour: the same as the caption on that mode (`#56636A` light, `#8D9A9E` dark, both measured exact)

There is no other control in the idle mockup.

---

## Typography rule — taper

Every multi-line support or body text on this screen must **taper**: the longest line is on top, and each line below it is shorter. Never the reverse (a short first line over a longer second line).

This applies to the title and subtitle if they wrap, to the caption if it wraps, and to every helper or body string in the failed, fallback, unavailable and Sign out confirm states.

Give the wrapping as explicit line breaks, not as an accidental reflow. At the default size the idle strings are all one line and must stay one line. If system font scaling causes a line to wrap, keep the taper with these breaks (and no other):

```
Welcome
back

Unlock to
continue.

Tap to unlock with
fingerprint
```

Do not break the caption after “unlock”: `Tap to unlock` / `with fingerprint` reverses the taper.

For helper text in the other states, use the recommended breaks in Copy. Under large font scaling:

- Keep those explicit breaks first.
- If any intended line then wraps, re-break the whole string so the visible lines are still strictly longest to shortest.
- Prefer pulling a word down from a line that has become too long, or shortening the wording, rather than leaving a short widow on top of a longer line.
- Measure the rendered width of each line, not the character count, when checking the taper.
- Do not justify or centre-ragged in a way that hides a reverse taper.

---

## Colour tokens to implement

| Token | Light | Dark |
|---|---|---|
| Page | `#F5F4EE` exact | `#141518` exact |
| Status icons and time (system bar only) | `#1A2226` | `#F2F3F5` |
| Title | `#1A2226` exact | `#F2F3F5` |
| Subtitle | `#56636A` | `#B6B9C0` |
| Fingerprint icon | `#3F6650` exact | `#D7E6DB` exact |
| Caption and Sign out | `#56636A` exact | `#8D9A9E` exact |

No other fills, borders, shadows, cards or discs on the idle screen. The PNG title also contains darker light cores (around `#0B1318`) and lighter dark cores (`#FFFFFF`) from antialiasing; implement the source colours above.

---

## Spacing

All figures are from the lock HTML or measured from the PNGs at 2.625 px/dp.

| Step | Source | Value |
|---|---|---|
| Status bar height | HTML / landing, 63.0 px | 24 dp (mockup chrome) |
| Mark box | landing HTML, 210.0 px tall | 80 dp |
| Mark box to title box | lock HTML `h1` margin-top, 42.0 px | 16 dp |
| Title box to subtitle box | lock HTML `p` margin-top, 63.0 px | 24 dp |
| Mark ink to title ink | measured | 22.5 dp light, 22.9 dp dark (do not implement this; it is the ink, not the box gap) |
| Title ink to subtitle ink | measured | 33.9 dp (do not implement this; use the 24 dp box gap) |
| Subtitle ink to fingerprint ink | measured, this height only | 343.6 dp light, 343.2 dp dark (flex) |
| Fingerprint ink to caption ink | measured | 29.7 dp |
| Caption ink to Sign out ink | measured | 26.7 dp |
| Caption ink to bottom | measured | 73.9 dp |
| Sign out ink to bottom | measured | 33.1 dp |

---

## States

Only **idle** is in the mockup. Do not change the idle colours, type or layout to stand in for the others. No new page colour, no error red, no padlock, no disc.

- **Idle.** As drawn: mark, “Welcome back”, “Unlock to continue.”, fingerprint, caption, “Sign out”.
- **Fingerprint pressed.** Same size, shape and colour. Use the platform pressed overlay or opacity only. No new fill, no disc, no scale-down if Reduce motion is on.
- **Biometric prompt open.** Leave this screen in the idle layout behind the system biometric sheet. Do not design a custom prompt, and do not dim or restyle the page.
- **Failed scan.** Keep the fingerprint. Replace the caption with the calm retry message in Copy (tapered). Same type size and colour as the caption. Do not shake the icon if Reduce motion is on.
- **Too many attempts.** Hide or disable the fingerprint. Replace the caption with the fallback message in Copy (tapered). Hand off to the system device PIN or password prompt. On success, go to Home.
- **Biometrics unavailable or not enrolled.** Hide the fingerprint and the usual caption. Show the unavailable helper (tapered) and a “Sign in another way” text button in that place. Keep “Sign out” at the bottom.
- **Sign out confirm.** A platform confirm dialog, or a simple confirm, using existing type and colour tokens. Body text tapers. No new palette.

---

## Interactions

- On opening this screen, auto-prompt the system biometric sheet.
- Tapping the fingerprint re-prompts the system biometric sheet.
- A successful unlock goes to Home.
- System Back exits the app. It must not unlock, and must not go to the landing.
- “Sign out”: show the confirm; on confirm, go to the landing with the back stack reset, so Back from the landing does not return here. On cancel, stay on this screen, idle.
- “Sign in another way” (unavailable state only): recommended destination is the landing sign-in, so the user can authenticate another way. This destination is not in the mockup.

---

## Copy

Idle copy, exactly as drawn:

```
Welcome back
Unlock to continue.
Tap to unlock with fingerprint
Sign out
```

The following is recommended implementation copy for states that were not drawn. It is not in the PNGs. British English. Explicit breaks already taper; keep them.

Failed scan, in the caption place:

```
Couldn’t recognise that.
Try again.
```

Too many attempts, in the caption place:

```
Unlock with your device PIN
or password instead.
```

Biometrics unavailable or not enrolled, in the fingerprint place:

```
Fingerprint isn’t available.
Sign in another way
```

The first line is helper text (caption style and colour). The second line is the text button. If you use one block of helper text plus a separate button label, the helper stays one line at the default size (`Fingerprint isn’t available.`) and the button label is `Sign in another way`. If font scaling forces the helper to wrap, break it as:

```
Fingerprint isn’t
available.
```

Sign out confirm, recommended:

- Title: `Sign out?`
- Body:

```
You’ll need to sign in again
to use FlareCare.
```

- Actions: `Cancel` and `Sign out`

---

## Accessibility (health users)

- Fingerprint visual box is 48.0 × 47.6 dp. Give it a touch target of **at least 48 × 48 dp** (hit slop on the short axis is enough). The whole target is tappable, not only the ink.
- “Sign out” ink is 56.0 × 14.1 dp. Keep the look, but give it at least a 48 dp tap target (hit slop), without changing the visible layout. The same applies to “Sign in another way”.
- TalkBack: the fingerprint button’s name is **“Unlock with fingerprint”**. Role: button. Hide the visible caption from the screen reader so it is not read twice. “Sign out” is named “Sign out”, role button. The mark is decorative (empty alt / hidden) because “Welcome back” is beside it. “Welcome back” and “Unlock to continue.” are the heading and supporting text.
- Contrast, source colours on the page, both at least AA:

| Pair | Ratio |
|---|---|
| Title light `#1A2226` on `#F5F4EE` | 14.65 AAA |
| Title dark `#F2F3F5` on `#141518` | 16.44 AAA |
| Subtitle / caption / Sign out light `#56636A` | 5.62 AA |
| Subtitle light `#4B5961` (also in the PNG) | 6.57 AA |
| Subtitle dark `#B6B9C0` | 9.29 AAA |
| Subtitle dark `#C1C4CB` (also in the PNG) | 10.46 AAA |
| Fingerprint light `#3F6650` on `#F5F4EE` | 5.90 AA |
| Fingerprint dark `#D7E6DB` on `#141518` | 14.11 AAA |
| Caption / Sign out dark `#8D9A9E` on `#141518` | 6.30 AA |

- Weakest pair on this screen is the light subtitle, caption and Sign out at 5.62:1. Still AA. Do not darken them to “improve” the mockup.
- Respect system font scaling. Keep touch targets at least 48 dp; do not shrink the fingerprint below that target. Let the title, subtitle, caption and helper text wrap, always with the taper rule above. The flex gap may shrink. If the brand block would meet the unlock group, shrink that gap first, then allow the screen to scroll rather than overlap. This spec does not define a separate compact layout.
- Reduce motion: no motion is in the mockup. Do not add a pulse, shake or other decorative animation on this screen. The system biometric sheet is exempt. Pressed feedback may use a platform opacity overlay.

---

## Assets

| Asset | Notes |
|---|---|
| Swell and still mark | `landing/emblem-short-ends-tight.png`, 707×298 px. Place it in the 80 dp-tall centred slot, width 189.8 dp from its aspect ratio |
| Fingerprint icon | Open fingerprint shape, 48 dp, no disc. Light `#3F6650`, dark `#D7E6DB`. The mockup icon was upscaled from a smaller live crop, so prefer a clean 48 dp vector of the same shape rather than shipping the softened raster |
| Fonts | Fredoka (title, 600), Nunito (subtitle, caption, Sign out, and all helper text) |

Do not add a flame, padlock, lock icon, disc, mascot, or bottom navigation asset.

---

## PNG check, 1080×2400, y from the top of the image

These are measured ink boxes at 2.625 px/dp. Use them to check a screenshot. Do not rebuild the layout from these y values on a different screen height; the gap between the subtitle and the fingerprint is flex.

| Element | Light | Dark |
|---|---|---|
| Page | `#F5F4EE` exact at the corner and beside the content | `#141518` exact at the corner and beside the content |
| Mock status ink | y 14–48; rows 0–859 identical to the landing | same y; rows 0–859 identical to the landing |
| Mark visible ink | y 620–821, x 295–784 | y 620–820, x 295–783 |
| Title ink | y 881–937, x 307–773, source `#1A2226` | y 881–937, x 307–773, source `#F2F3F5` |
| Subtitle ink | y 1027–1061, x 339–741, source `#56636A` | y 1027–1062, x 338–741, source `#B6B9C0` (1 px taller; close, not a second size) |
| Fingerprint ink | y 1964–2088, x 477–602, 48.0 × 47.6 dp, centre (540, 2026.5), `#3F6650` exact | same box, `#D7E6DB` exact |
| Caption ink | y 2167–2205, x 274–805, `#56636A` exact | same box, `#8D9A9E` exact |
| Sign out ink | y 2276–2312, x 466–612, `#56636A` exact | same box, `#8D9A9E` exact |

Both mockups share this layout. Light and dark differ in colour only.
