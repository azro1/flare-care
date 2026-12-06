# FlareCare: Your activity screen fixes

Mockups: `flarecare-your-activity-outlined-fields-no-chart-box-light.png` and `flarecare-your-activity-outlined-fields-no-chart-box-dark.png` (1080x2400, 2.75 px/dp).

Scope: four fixes only. Keep everything else on the screen as it is now: the header, the back arrow, the big "13", "entries · 2 weeks", the bar data, the dates, the bottom nav, card sizes and card padding.

## Colours (M3 Neutral tokens already in the theme)

| Token | Light | Dark |
|---|---|---|
| Page (surface) | #FFF8F5 | #151311 (the live app samples #141311; keep whatever the theme already uses) |
| Card (surface_container_highest) | #E8E1DD | #383432 (live sample #383431) |
| Text (on_surface) | #1E1B19 | #E8E1DD |
| Secondary text (on_surface_variant) | #4A4644 | #CCC5C2 |
| Bars (primary) | #6F5A4A | #DCC2AE |
| Field border and empty-day dashes (outline) | #7B7673 | #95908D |
| Chart baseline (outline_variant) | #CCC5C2 | #4A4644 |

Don't add any other colours.

## Fix 1: Show and Period dropdowns

- Remove the fill. Both fields are currently the page colour, so they look like holes in the card. Make the background transparent so the card shows through.
- Add a 1dp border in `outline`.
- Keep everything else: 40dp height, fully rounded pill, 16dp inset from the card edges, the label on the left ("Show", "Period"), the value plus chevron on the right ("All", "2 weeks"), the text styles and the tap behaviour.
- The whole field is the tap target, at least 48dp tall including spacing. Accessibility label, for example: "Show, All. Double tap to change."

## Fix 2: Entries per day chart

- Remove the grey chart box (#4A4643). The bars and dashes sit directly on the card.
- Add a 1dp baseline in `outline_variant` along the bottom of the bars, the full width of the chart.
- Bars stay `primary`, fully rounded, with the same widths, positions and heights.
- Empty days keep their short dashes in the same positions, but the dash colour changes from page-black to `outline`, so they don't look like holes on the card.
- The date labels (23/11/26 and 06/12/26) are unchanged.

## Fix 3: Today section title

- Remove the peach legend square before "Today".
- "Today" becomes a plain section title in exactly the same style as "Entries per day": same font, size, weight and colour. Nunito, not Fredoka. Fredoka is only for page titles and the stat numbers.
- Note: the mockup renders "Today" slightly heavier than "Entries per day". Follow this text and match them exactly.

## Fix 4: Today stats in one row

- Put the three stats in one row of three equal-width columns instead of stacking them: 1 Symptoms, 0 Wellbeing, 4 Medications.
- Each column is left-aligned, with the number on top and the label 4dp below it.
- Number: Fredoka SemiBold 22dp, 28dp line height, `on_surface`. This matches the current number style.
- Label: Nunito Regular 14dp, 20dp line height, `on_surface_variant`.
- Card padding: 20dp top and bottom, 16dp left and right. 16dp between the "Today" title and the row.
- The card shrinks to fit. Nothing sits behind the bottom nav any more.
- Accessibility: read each column as one item, for example "1 symptom logged today".

## States

These weren't mocked up. Use existing components only.

- **Empty** (0 entries): "0" and "entries · 2 weeks" as normal. Every day shows a dash, and the stats show 0.
- **Loading:** keep the layout and show the existing loading indicator. Don't move the cards.
- **Error:** keep the layout and use the app's existing error message pattern. Don't add a new component.

## Interactions

- Show and Period open their existing pickers. Changing either one updates the total, the chart and the dates. "Today" stats don't depend on Period.
- There is no tap action on the bars or the stats.

## Accessibility

- The text colours above meet the WCAG AA contrast minimum on the card in both modes.
- Chart: give it one summary label, for example "Entries per day, 23 November to 6 December, 13 entries".
- Respect the system font size. The stat columns may wrap labels, but the row stays one row.
