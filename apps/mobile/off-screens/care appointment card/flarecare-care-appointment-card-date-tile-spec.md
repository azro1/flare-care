# FlareCare: Care screen appointment card (date tile)

Build the next-appointment card at the top of the Care screen so it reads clearly differently from the empty state. Change only this card. Leave the rest of Care as it is.

## Mockups (put these in the same folder as this spec)
- `flarecare-care-appointment-card-date-tile-filled-light.png`: the card, light mode
- `flarecare-care-appointment-card-date-tile-filled-dark.png`: the card, dark mode
- `flarecare-care-appointment-card-date-tile-filled-vs-empty-light.png`: the empty card above the new card, for comparison only
- `flarecare-care-appointment-card-date-tile-filled-vs-empty-dark.png`: the same comparison in dark mode

The PNGs are for reference only. Don't bundle them as app assets. The card is built from code.

## When to show it
- If there is at least one upcoming appointment, show this card for the next one.
- If there are none, keep the existing "No upcoming appointments" empty card as it is.

## Layout
- The card is full width, with a 16dp margin to the screen edges and the same position as the current card.
- Corner radius is 16dp, with no border and no shadow. Inner padding is 16dp on all sides.
- Height is about 156dp: 16 padding, 72 top row, 12 gap, 40 button, 16 padding.
- **Top row** (vertically centred):
  - The date tile sits on the left.
  - There's a 16dp gap.
  - The text column fills the remaining width.
- **Text column:** the title, then a 4dp gap, then the subtitle.
- **Button row:** 12dp below the top row, full inner width.

## Components
**Date tile**
- 64 × 72dp, radius 12dp, fill `primary`.
- Three centred lines with a 2.5dp gap:
  - weekday (e.g. `MON`) in Nunito Bold 12dp, uppercase, 0.08em letter-spacing, `on_primary`
  - day number (e.g. `7`) in Fredoka SemiBold 26dp, `on_primary`
  - month (e.g. `DEC`) in Nunito Bold 12dp, uppercase, 0.08em letter-spacing, `on_primary`

**Title:** Fredoka SemiBold 18dp, `on_surface`. One line, with an ellipsis if it's too long.

**Subtitle:** Nunito Regular 14dp, `on_surface_variant`. One line.

**Button:**
- 40dp tall, full inner width, radius 20dp (pill), fill `primary`.
- Label is Nunito SemiBold 16dp in `on_primary`, centred, with a small plus icon 8dp before it in the same colour.

## Colour tokens (Material 3 Neutral only)
| Token | Light | Dark |
|---|---|---|
| Card fill (`primary_container`) | #F9DDC9 | #564334 |
| Tile and button fill (`primary`) | #6F5A4A | #DCC2AE |
| Tile and button text (`on_primary`) | #FFFFFF | #3E2D1F |
| Title (`on_surface`) | #1E1B19 | #E8E1DD |
| Subtitle (`on_surface_variant`) | #4A4644 | #CCC5C2 |
| Empty card, unchanged (`surface_container_highest`) | #E8E1DD | #383432 |

Don't add any other colours.

## Copy
- **Title:** `{Appointment type} tomorrow`, as in the mockup: `Blood test tomorrow`. Use `today` when it's today. When it's further away, use the type alone (e.g. `Blood test`), because the tile already shows the date.
- **Subtitle:** `{time} · You've got this`, as in the mockup: `2:30 pm · You've got this`. Use 12-hour lower-case time.
- **Tile:** the appointment date as a three-letter weekday, the day number and a three-letter month.
- **Button:** `Add questions for your doctor`.

## Interactions
- **Button:** opens adding questions for this appointment. If that screen doesn't exist yet, flag it. Don't invent one.
- **Rest of the card:** keep whatever tap behaviour the current appointment card has.
- **Tap targets:** the button is at least 48dp tall in total (40dp visible plus hit slop), and the tile isn't a separate target.

## Accessibility
- Screen reader label for the card: "Blood test, tomorrow, Monday 7 December at 2:30 pm". Spell out the date and don't read the tile letters.
- Mark the plus icon as decorative.
- Support font scaling. The title and subtitle can wrap to two lines at large text sizes, and the card grows in height. Never clip text.
- Every text and fill pair passes WCAG AA, at a 5.5:1 contrast ratio or higher. The lowest is the dark subtitle at 5.5:1.
