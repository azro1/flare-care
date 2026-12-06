# My IBD Card: accessibility fixes (build spec)

**Scope:** fix the four items from the accessibility review and change nothing else. Keep the layout, spacing, copy, fonts (Fredoka for titles, Nunito for body) and the top card exactly as they are now.

**Reference screenshots (the current build, before the fixes):** attach the two live My IBD Card screenshots, light and dark, with this spec.

**Theme tokens used (Material 3 Neutral, already in the app):**

| Token | Light | Dark |
|---|---|---|
| surface | #FFF8F5 | #151311 |
| card (container) | #E8E1DD | #383432 |
| on_surface | #1E1B19 | #E8E1DD |
| on_surface_variant | #4A4644 | #CCC5C2 |
| primary | #6F5A4A | #DCC2AE |
| on_primary | #FFFFFF | #3E2D1F |

Do not add any new colours, borders or shadows.

---

## 1. History card: move it to the standard card colour

**Problem:** primary is used on both the top card (Condition and IBD team) and the History card, so the bottom of the screen is as loud as the top.

**Change:** the History card uses the same styling as the Notes for clinicians card.

- **Background:** `card` (#E8E1DD in light, #383432 in dark).
- **"HISTORY" label:** `on_surface_variant`, the same style as the "NOTES FOR CLINICIANS" label.
- **Body text:** `on_surface`, the same style as the Notes body.
- **Pencil icon:** the same colour and size as the Notes pencil.
- **Unchanged:** size, radius, padding, position, copy and edit behaviour.
- **Primary:** stays on the top card only.

## 2. Med pills: make them display-only, with no fill

**Problem:** the pills are 40dp tall, under Android's 48dp minimum for tap targets. Their `surface` fill sits on the `card` colour at 1.23:1 in light and 1.51:1 in dark, under 3:1, and borders aren't allowed.

**Decision:** the meds list shows information and isn't for tapping. Editing happens only through the "My meds" header pencil. So:

- **Remove the pill background:** no fill, no border.
- **Med names:** plain text, Nunito, the same size and weight as now, in `on_surface`, left-aligned in each cell.
- **Grid:** keep the two-column layout and the same row height (40dp) and gaps (8dp), so the card height doesn't change and nothing below it moves.
- **Taps:** cells must not be pressable. Remove any `onPress` or Pressable wrapper on them. If a med tap currently opens something, say so, and don't remove it without checking first.
- **Screen readers:** read the list as one group, e.g. "My meds: Paracetamol, Calciferol, Loperamide, Codine, Riveroxiban, Omeprazole".
- **Long names:** wrap to two lines at most, then truncate with an ellipsis.

The 48dp tap-target rule then doesn't apply, because the cells aren't tappable. The contrast problem goes away too, because there's no pill shape to see. The text itself is `on_surface` on `card`, which passes.

## 3. Back and menu buttons: 48dp tap areas

- **Back arrow and ⋮ menu:** each sits inside a 48×48dp pressable area, centred on the icon.
- **Icon size:** unchanged.
- **Position:** the title row height and the icons' visual positions must not change. Use `hitSlop` or a 48dp container with negative margins to get there.
- **Accessibility labels:** "Back" and "More options".

## Already passing (no change)

- All text contrast is at least 5.62:1.
- All colours are theme tokens.
- The section pencils are already 48×48dp.

## States

- **Empty meds:** keep the current behaviour.
- **Empty History or Notes:** keep the current behaviour.
- **Light and dark:** both must follow the tokens above.

## Done when

- [ ] History matches the Notes card in both modes, and primary appears only on the top card.
- [ ] The med names show as plain `on_surface` text with no pill fill, the card height is unchanged, and the cells aren't pressable.
- [ ] The back and menu buttons each have a 48×48dp tap area, and nothing has moved visually.
- [ ] Nothing else on the screen has changed.
