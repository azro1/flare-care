# Bowel Log detail screen – spec

Matches the mockups `flarecare-bowel-log-detail-redesign-20dp-card-padding-light.png` and `flarecare-bowel-log-detail-redesign-20dp-card-padding-dark.png` (1080×2400, 2.75 px per dp). Style only. Keep the existing data, logic and actions.

## Header (unchanged)
- Back arrow on the left, title "Bowel Log" in the centre (Fredoka), edit pencil and delete bin on the right, all exactly as they are now.
- Header icons use on_surface.
- The gap between the edit pencil and the delete bin icons is 17dp (measured between the visible icons), the same as the current live screen. Same in light and dark.

## Layout
- Screen side margin: 16dp left and right.
- Remove the "Added: …" line from above the card (it moves to the footer, see below).
- The card's top edge sits 36dp below the bottom of the header icons, the same as the Information and Personal details screens.

## Card
- Background: card colour (light #E8E1DD, dark #383432).
- Corner radius: 20dp. Padding: 20dp on all sides. No border, no shadow.
- Top and bottom: the card's 20dp padding is the only space above the first row's label and below the last row's value. Do not add the row's extra centring space there (see Row).
- The space below the last row (Urgent need to go?), between its value and the card's bottom edge, must be exactly 20dp. Same in light and dark.
- Six rows in this order, each with a divider between them (no divider above the first row or below the last):
  1. Date – e.g. "Thu 3 Dec 2026"
  2. Time – e.g. "12:00"
  3. Bristol type – e.g. "Type 2, Lumpy sausage"
  4. Blood visible? – "Yes" / "No"
  5. Pain or straining? – "Yes" / "No"
  6. Urgent need to go? – "Yes" / "No"

## Row
- Rows 2 to 5: minimum height 72dp, content vertically centred.
- Row 1 (Date): no extra space above the label, so the label starts right at the card's 20dp top padding. Keep the extra space below it, so its divider sits where a 72dp row's would.
- Row 6 (Urgent need to go?): no extra space below the value, so the value ends right at the card's 20dp bottom padding. Keep the extra space above it.
- Label on top: Nunito 13sp, line height 18, weight 600, colour on_surface_variant.
- Value underneath, 4dp below the label: Nunito 17sp, line height 24, weight 600, colour on_surface.
- Values are plain text. No icons, badges or colours for Yes/No.
- Rows are not tappable.

## Divider
- 1dp, colour outline_variant (light #CCC5C2, dark #4A4644).
- Runs the full width inside the card padding, so both ends line up with the text.

## Footer
- Under the card, 12dp below it, left-aligned with the card edge.
- Copy: "Logged Sat 5 Dec at 15:13" (format: day name, date, short month, "at", 24h time).
- Nunito 13sp, line height 18, weight 600, colour on_surface_variant.

## Colours (theme tokens only)
| Token | Light | Dark |
|---|---|---|
| surface (page) | #FFF8F5 | #151311 |
| card | #E8E1DD | #383432 |
| on_surface (values, title, icons) | #1E1B19 | #E8E1DD |
| on_surface_variant (labels, footer) | #4A4644 | #CCC5C2 |
| outline_variant (dividers) | #CCC5C2 | #4A4644 |

## Fonts
- Title: Fredoka. All other text: Nunito.
