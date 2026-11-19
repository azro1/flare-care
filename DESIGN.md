---
name: FlareCare
description: A calm two-mode phone companion. Grey surfaces, one cobalt hint, Slate Sage.
colors:
  hint: "#1E4D8C"
  row-icon: "#4A94D4"
  on-hint: "#FFFFFF"
  ink: "#0B0F12"
  tray-card: "#141A1D"
  tray-row: "#242C30"
  mist: "#EEF2F0"
  sage: "#9AA8A2"
  sage-dim: "#6A7872"
  nav-ink: "#141A1C"
  progress-ink: "#1C2428"
  icon-well: "#FAFBFA"
  field-line-dark: "rgba(160,180,170,0.16)"
  paper: "#F2F5F3"
  paper-mid: "#EAEEEB"
  card-white: "#FFFFFF"
  ink-light: "#0C1612"
  sage-light: "#40504A"
  sage-muted: "#5A6360"
  disc: "#C9D6CF"
  field-line-light: "#E3E8E5"
  progress-paper: "#DDE5E1"
  warning: "#C47D2E"
  error-dark: "#C47878"
  error-light: "#D1433F"
typography:
  display:
    fontFamily: "Outfit, sans-serif"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-1px"
  headline:
    fontFamily: "Outfit, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.35px"
  title:
    fontFamily: "Outfit, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0em"
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
  label:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: "0em"
rounded:
  icon: "8px"
  tray: "12px"
  card: "14px"
  tile: "15px"
  button: "16px"
  greeting: "18px"
  hero: "22px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  card: "14px"
  lg: "16px"
  screen: "17px"
  xl: "22px"
  section: "26px"
components:
  button-primary:
    backgroundColor: "{colors.hint}"
    textColor: "{colors.on-hint}"
    typography: "{typography.title}"
    rounded: "{rounded.button}"
    padding: "0 12px"
    height: "54px"
  card-dark:
    backgroundColor: "{colors.tray-card}"
    textColor: "{colors.mist}"
    rounded: "{rounded.card}"
    padding: "16px"
  card-light:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.card}"
    padding: "16px"
  tray-row-dark:
    backgroundColor: "{colors.tray-row}"
    textColor: "{colors.mist}"
    rounded: "{rounded.tray}"
    padding: "14px"
  tray-row-light:
    backgroundColor: "{colors.paper-mid}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.tray}"
    padding: "14px"
  input-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.mist}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    padding: "10px 12px"
  input-light:
    backgroundColor: "{colors.paper-mid}"
    textColor: "{colors.ink-light}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    padding: "10px 12px"
  chip-selected:
    backgroundColor: "{colors.hint}"
    textColor: "{colors.on-hint}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    padding: "12px 16px"
  nav-bar:
    backgroundColor: "{colors.nav-ink}"
    textColor: "{colors.sage}"
    rounded: "{rounded.button}"
    height: "56px"
---

# Design System: FlareCare

## Overview

**Creative North Star: "Slate Sage"**

The reference is the Today screen as it stands. The page is near-black ink. The greeting, the Meds tile, the Hydration tile, and the Still to do rows are the same soft charcoal. Cobalt is only on “2 left today”, the thin task stripes, the progress, and the Today tab. The flame mascot stays. “Overdue” stays the soft red. Titles are Outfit. Reading text is DM Sans.

Light mode is the same system on pale paper with white cards. Profile and Care outer cards, in dark, use a darker charcoal than Today. Today itself does not.

**Key Characteristics:**

- Two modes, one palette
- Grey steps for depth, plus a soft black shadow
- Cobalt only where something is tappable
- Fill-only cards and list rows
- Outfit for titles, DM Sans for body

## Colors

The page is grey. Cobalt is the tap colour. Sage is the quiet text.

### Primary

- **Cobalt Hint** (`colors.hint`): Fills only. Buttons, task stripes, and the active-tab pill.
- **Cobalt Text** (`#8AAEE8`): Cobalt wording on the dark page, including “2 left today” and the active tab label.
- **Progress** (`#3A6CB6`): The Still to do bar and the five segments on Meds and Hydration.
- **Row Cobalt** (`colors.row-icon`): Icons that sit on the lighter grey rows in dark mode, so they stay readable. Light mode icons stay on the hint.
- **On Hint** (`colors.on-hint`): Label and icon on a filled cobalt control.

### Neutral

- **Ink** (`colors.ink`): Dark page. The screen, and the dark text-field fill.
- **Tray Row** (`colors.tray-row`): The Today cards in the reference photo. Greeting, Meds, Hydration, and Still to do rows.
- **Tray Card** (`colors.tray-card`): The darker outer card on Profile and Care. Not the Today tiles.
- **Mist** (`colors.mist`): Primary text on dark.
- **Sage** (`colors.sage`): Secondary text on dark, and idle tab labels.
- **Sage Dim** (`colors.sage-dim`): Tertiary text on dark.
- **Nav Ink** (`colors.nav-ink`): Dark bottom bar.
- **Paper** (`colors.paper`): Light page.
- **Paper Mid** (`colors.paper-mid`): Light row fill and light text-field fill.
- **Card White** (`colors.card-white`): Light cards and the light bottom bar.
- **Ink on Paper** (`colors.ink-light`): Primary text on light.
- **Sage on Paper** (`colors.sage-light`): Secondary text on light.
- **Muted Sage** (`colors.sage-muted`): Tertiary text on light, and idle light tab labels.
- **Disc** (`colors.disc`): Light icon circles.
- **Icon Well** (`colors.icon-well`): A token only. Today does not paint a white plate behind the bottle art. The bottles sit on the charcoal tile.

### Named Rules

**The One Hint Rule.** Cobalt hint is the only accent for controls. Do not introduce a second action colour. Row cobalt is for dark row icons only.

## Typography

**Display Font:** Outfit (sans-serif)
**Body Font:** DM Sans (sans-serif)

**Character:** Outfit carries greetings, screen titles, tile counts, and button labels. DM Sans carries body, captions, row text, and tab labels. The pairing is plain and close, not a display costume.

### Hierarchy

- **Display** (Outfit 600, 40px, line-height 40px): The big count on a Today tile.
- **Headline** (Outfit 600, 24px, line-height 26.88px): Screen titles.
- **Title** (Outfit 600, 16px): Card titles and button labels.
- **Body** (DM Sans 400, 14px, line-height 19.6px): Row text and field text.
- **Label** (DM Sans 400, 12px): Captions, helpers, and the date.

### Named Rules

**The Two Faces Rule.** Titles and buttons are Outfit. Everything you read in a row or a field is DM Sans.

## Layout

Phone only. The screen inset is 17px. Sections on Today sit 26px apart. Cards stack with 14px between them. A tray row pads 14px and leaves 4px of the card’s vertical gap above and below, so the first and last row sit evenly inside the card. The bottom bar is 56px tall, inset 16px from the sides, and floats 28px above the safe area.

## Elevation & Depth

Depth is mostly tonal. Dark goes page, then outer card, then inner row. Light goes paper, then white card, then a mid paper row. Shadows are soft and black. There is no coloured glow.

### Shadow Vocabulary

- **Dark card** (`0 4px 8px rgba(0,0,0,0.20)`, elevation 3): Outer cards in dark.
- **Light card** (`0 8px 20px rgba(0,0,0,0.05)`, elevation 2): Outer cards in light.
- **Bottom bar** (`0 4px 8px rgba(0,0,0,0.25)`, elevation 3): The floating tab bar.

### Named Rules

**The Soft Lift Rule.** A card gets one soft black shadow. Do not add a coloured halo, and do not flatten the outer cards.

## Shapes

Corners are a short scale, not a mix of one-offs. Icon tiles are 8px. Rows and trays are 12px. Cards are 14px. Meds and Hydration tiles are 15px. Buttons, fields, and the bottom bar are 16px. The greeting card is 18px. A hero card is 22px. Pills are fully round.

Cards and tray rows are fill only. Text fields use a 1px line. Answer chips use a 1.5px line. The bottom bar keeps a 1px line.

### Named Rules

**The Fill Rule.** Cards and list rows have no stroke. A new line around them fights the system. Fields, chips, and the bottom bar are the surfaces that still use a line.

## Components

### Buttons

- **Shape:** Gently rounded (16px), 54px tall, 12px side padding. The label is Outfit at 16px.
- **Primary:** Cobalt fill, white label.
- **Pressed:** The row pattern dims to 70% opacity. There is no separate hover colour on the phone.
- **Disabled:** The fill switches to the field line colour and the control does not fire.

### Chips

- **Style:** Answer chips in a log. Unselected matches the text field (page fill in dark, paper mid in light) with a 1.5px line. Selected is cobalt with a white label.
- **State:** Pressed dims to 80% opacity. Disabled dims to 50%.

### Cards / Containers

- **Corner Style:** 14px.
- **Background:** Tray card in dark, white in light.
- **Shadow Strategy:** Soft lift, see Elevation.
- **Border:** None.
- **Internal Padding:** 16px when the card pads itself. A card of rows often pads 8px vertically and 12px horizontally, and the rows bring their own 14px.

### Inputs / Fields

- **Style:** 16px corners, 10px by 12px padding, DM Sans 14px. Dark fill is the page ink with a faint sage line. Light fill is paper mid with the light field line.
- **Focus:** The phone field keeps its line. There is no extra glow.
- **Error:** Dark error is the dusty rose. Light error is the red. Light warning, where a warning is not the hint, is the amber.

### Navigation

- **Style:** A floating bar, 56px tall, 16px corners, no outline, soft shadow. Dark fill matches the Today cards. Light fill is white.
- **Labels:** DM Sans at 10px. Idle labels are secondary text. The active tab is a cobalt pill behind the icon, with the icon in `#DCE7F8` and the dark-mode label in `#8AAEE8`.

### Today tiles

- **Shape:** 15px corners. Meds and Hydration use the Harbour Teal tile colours from `grok_bot_mockups`. A solid pill bottle or water drop sits in a tinted circle, level with the tile name. No progress bar and no bottle picture.
- **The rest of Today** stays on the current slate: greeting, Still to do, task rows, and the tab bar.

## Do's and Don'ts

### Do:

- **Do** keep light and dark as one Slate Sage system.
- **Do** take spacing, radius, and type from the shared scales.
- **Do** leave the bottom bar at 56px, with no outline.
- **Do** use row cobalt only for icons on dark rows.

### Don't:

- **Don't** replace Slate Sage with another palette.
- **Don't** add a stroke to cards or tray rows.
- **Don't** put decorative blobs or a coloured header shape on Today.
- **Don't** add a second accent beside the cobalt hint.
