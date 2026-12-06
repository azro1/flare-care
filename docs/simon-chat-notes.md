# Notes moved from chat.md

Moved 5 Dec 2026. This is the only block that sat under Simon’s name in `chat.md`.

## Bowel Log detail screen (light and dark)

1. Inside the information card, the space below the last row (Urgent need to go?), between its value and the card's bottom edge, must be exactly 20dp.
2. In the header, the gap between the edit pencil and the delete bin icons is 17dp (measured between the visible icons), matching the current live screen.

## Fluid Output log (5 Dec 2026)

Fluid Output log matches the Bowel Log card. Type, Date, Time, and Amount are stacked, with a line between each. The card has 20 on the top and sides, and 16 under the last row. Notes sit in that same card. The saved line sits under the card, 20 below it, and reads Logged, then the day and time.

## Food and Drink (5 Dec 2026)

Food and Drink share one detail screen. Both cards match Bowel Log: stacked rows, 20 on the top and sides, 16 under the last row, notes inside the same card, saved line 20 below the card.

Row order, top to bottom: Item, then Amount when there is one (Drink), then Type, Date, and Time. Notes stay last inside the card. Food does not show Amount. The pencil and the bin stay 17 apart.

## Meals step placeholders (5 Dec 2026, look only)

Food Amount box placeholder is exactly “Amount”. No other hint or example in that box. Drink amount box placeholder is exactly “ml”. No other hint in that box.

## Meals step food Amount type (5 Dec 2026, look only)

`MealRow.quantity` is a `string`. Free text. Not a number and not an enum. Chips write the strings Small, Medium, or Large into that same string. On save it is trimmed, HTML is stripped, and it is cut at 200 characters. The meals steps do not validate quantity. It is stored on breakfast, lunch, or dinner as `{ food, quantity, kind: "food" }`. A row with a blank food name is dropped.

## Food Amount keyboard (5 Dec 2026, look only)

The food Amount box sets no `keyboardType`. Typed text is stored as-is. The word “three” is allowed. No numeric parse and no numeric check. The drink amount box on the same step is the one with `keyboardType="number-pad"`, and it keeps digits only.

## Meals step food label (5 Dec 2026)

On the meals step, the food box says Qty. Capital Q, lowercase t-y. Typing keeps digits only, on a number keyboard, and stops at 2 digits (99). Words typed there are dropped. Small, Medium, and Large still write into that same box. The drink box still says ml.

The meals wizard is left as it is. No further edits unless Simon asks.

## Food and Drink log entry (5 Dec 2026)

On Log entry, Portion and Qty sit on one row, the same shape as Date and Time. Portion is on the left (Small, Medium, or Large). Qty is on the right, numbers only, two digits, 99 at most. Both save with the entry. On the Food or Drink page they show under Item when they were filled in. The meals wizard was not changed.

## Food & Drink list hairline (5 Dec 2026)

Between the log rows on Food and on Drink, one hairline. The style is `listRowHairline` in the Food & Drink screen, set once: hairline width and the card-edge colour used on other lists. The last row has no line under it. Row padding, height, and discs are unchanged.

That local line was replaced the same day. The shared line now lives in brown_separator, exported as Brown_separator. The hairline, the 30 inset, and the darker colour are unchanged.

## My IBD Card new version (5 Dec 2026)

My IBD Card opens the new screen. The original file was not changed. History matches Notes for clinicians. Back and the menu are 48. Medicine names were first plain text. Simon then asked for the rounded pills back.

## My IBD Card redesign (5 Dec 2026)

Provisional. Folder: apps/mobile/off-screens/my ibd card. Simon may keep a redesign or leave the live My IBD Card screen as it is. Waiting on the full spec from Grok. Do not treat the folder as committed direction.

## Logged out Sign in label (5 Dec 2026)

The button on You've been logged out says exactly `Sign in`. That string is in App.tsx.

## Putty padlock folder (5 Dec 2026)

Deleted apps/mobile/assets/putty logo/putty padlock. That took the lock screen spec, the light and dark padlock pictures, and the light and dark comparison sheets. Putty logo itself stayed.

## App is locked padlock (5 Dec 2026)

On App is locked, the top circle is the flat padlock again, the same size and ink as the fingerprint. The shaded picture is gone. The fingerprint was left as it was.

## App is locked wash (5 Dec 2026)

The wash stopped short of the right edge because it was drawn inside the side margin and pinned to the left, so the missing strip sat on the right. The separator was left as it is.

## Save skipped (6 Dec 2026)

The save was not committed. Approval was skipped. The test medicine name was already gone. My meds still has the one-third pill cap.

## My meds pills (6 Dec 2026)

Fill is #F4ECE9 in light and #221F1D in dark. The one-pixel outline was removed, then the shadow. The one-third width cap and the writing stayed.

## Save e63839f (6 Dec 2026)

Saved the My meds pills, the lock screen, the shared line, and the log cards. Cursor rules and chat notes were left out. Nothing was pushed.

## Personal details and Legal lines (6 Dec 2026)

The line sat inside the row and stretched the card. It is back along the bottom edge. Tests: 5 passed, exit 0. Saved as 20f30a7.

## Care support lines (6 Dec 2026)

The lines under Appointments, Reports, and Supplies are 13. They were 12. Other lists that use the same small line are still 12.

## Supplies overdue word (6 Dec 2026)

On Care, under Supplies, only the word Overdue is the error red at medium weight. Light is #BA1A1A. Dark is #FFB4AB. The kit name stays the usual support colour. Simon confirmed the red looks right in both modes.

## Track disc gap (6 Dec 2026)

My Meds leaves 12 between the disc and the writing. Track was 8. It is now 12. The status dot was not moved. Long labels still cut off on one line.

## Your activity spec (6 Dec 2026)

The folder is a fix for the existing Your activity screen, not a new onboarding screen. The Today card under it was left as it is. The top card: Show and Period have no fill and a 1 point outline (#7B7673 light, #95908D dark). The grey chart box is gone. A 1 point line sits under the bars (#CCC5C2 light, #4A4644 dark). Empty days use the outline colour. Picker choices were briefly the brown #6F5A4A / #DCC2AE. Saved as a63a490, including the new folders. Not pushed.

## Care card title weight (6 Dec 2026)

Appointments, Reports, and Supplies were font weight 600. The appointment name at the top has no font weight set. Its face is Fredoka 600. The greeting at the top of Today is Fredoka 600 SemiBold, not bold 700. No group meeting title was found. Appointments, Reports, and Supplies were briefly switched to Nunito Medium 500 to match Meds and Water, put back to Fredoka 600, then set to Nunito Medium 500, size 16, again. Loaded faces: Nunito 400, 500, 600, 700. Fredoka 600 only.

## Supplies page title (6 Dec 2026)

The Supplies title stays on the page, not in the header bar. It is raised so it sits level with Blood Test on Care. The writing size and face were left as they were. The list under it was left where it was.

Send request on Supplies now matches History on Track: Nunito SemiBold 600, size 15, line height 20. Light #6F5A4A, dark #DCC2AE. It had been Nunito Regular 400 at the same size and colour.

Supply crate names on Supplies are Nunito Medium, weight 500, size 16. They were size 14. The due line was left as it is.

Inside a crate, item icons sit in the same 36 circle as Appointments and My Meds. Light #6F5A4A / white icon. Dark #DCC2AE / #3E2D1F icon. The item list card is 8 above and below and 2 on the sides. Each row is 56 tall, circle 10 from the left.

Tomorrow on Care is an outline. It was a solid brown pill. The line and the word are the brown primary, #6F5A4A light and #DCC2AE dark. Today uses the same chip.

## Add a supply size (6 Dec 2026)

Add a supply on Today now matches Add appointment on Care. Label is size 16. Height is at least 48. Padding stays 12 on every side. The words were left as Add a supply.

## Still to do visit (6 Dec 2026)

Still to do keeps one visit: the earliest dated today or tomorrow. A visit today drops once its start time is earlier than now. Care’s next card skips any visit whose start time has already passed.
