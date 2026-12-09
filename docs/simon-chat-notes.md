# Notes moved from chat.md

Moved 5 Dec 2026. This is the only block that sat under Simon’s name in `chat.md`.

## Care empty landing (8 Dec 2026)

With nothing coming up, Care held a blank line, then swapped in the full No upcoming appointments card, and Appointments grew a second line at the same time. The card is now reserved from the first paint, hidden until the check finishes. Appointments keeps that second line’s height while it waits.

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

## Still to do medicines (8 Dec 2026)

The notes file does not say how a medicine is chosen. Its only Still to do rule is about a visit:

“Still to do keeps one visit: the earliest dated today or tomorrow. A visit today drops once its start time is earlier than now.”

The feature list is the one that describes medicines:

“Shows the next untaken medicine that still has a time ahead today. If every time has passed, it shows the earliest. If none have a time, it shows how many meds are not taken, for example 3 meds not taken, and that row opens My meds. As needed stays off.”

That line says “a time”. It does not say dose time, alarm, or reminder. Reminders are a separate line: “Phone alert at the time set on a medicine.”

The Today spec says the choice of the next item is not specified, and to keep the current logic.

## Still to do alarm icon (8 Dec 2026)

Simon is testing when the bell shows. He said “Turn off the daily reminder” while trying it. No reminder setting was changed. The icon is for a medicine whose reminder has already rung and that is still not taken. Visibility rules are not final.

## Commit 2c7342c removed (7 Dec 2026)

2c7342c was removed from this PC and from GitHub. The branch ends on cfba5c2 locally and on the remote. No new commit was made. Author date and committer date of cfba5c2 are both Sun Dec 6 18:43:04 2026 +0000. No Monday 7 December commit is on the branch. 2c7342c is only in the reflog. No separate laptop commit was missing from the tip.

## Development install (8 Dec 2026)

Android development build finished: https://expo.dev/accounts/azro/projects/flare-care-mobile/builds/3a44ad24-4fef-42e0-842a-69e853c762b3. Based on cfba5c2. It needs the dev server. The crash after the logo is a version split: the phone build has the SVG library 15.15.4, which sends topSvgLayout. This PC’s running copy is still 15.12.1, which does not know that event. No code was changed for that.

## Profile list circles (8 Dec 2026)

On Profile, Personal details, Information, Security, Legal, and Help use the same brown circles as Appointments, Reports, and Supplies on Care. Light icons on the brown. In dark mode the circles are the sand, with dark icons. The name card, the links card, and Log out were left as they were.

## Care appointment card spec applied (8 Dec 2026)

The appointment card on Care: button 48 tall, gap under the date block 16, title 20, subtitle 15, corners 24. Padding, the date block, the colours, and the Appointments card were left as they were.

## Care appointment card grey again (8 Dec 2026)

The appointment card on Care is the normal grey again. The date block and Add questions for your doctor are the brown of the icon circles, with light writing. In dark mode those two are the sand, with dark writing. The name and the line under it are on the grey. Appointments, Reports, and Supplies were left as they were.

## Care appointment card (8 Dec 2026)

The appointment card at the top of Care uses the same brown as the first Still to do card on Today. The date block and Add questions for your doctor swapped to the light colour with brown writing. The name and the line under it are light. In dark mode the card is the sand, and the date block and the button are the dark brown. Appointments, Reports, and Supplies were left as they were.

## Card gaps (8 Dec 2026)

Today, Still to do to Meds and Water: 27.6, the top margin on Meds and Water. Profile, name card to the links card: 32, the bottom margin on the name card. They do not match.

## Profile top card (8 Dec 2026)

Profile has two cards. The top card holds the letter circle and the name. The links card under it is unchanged. Log out stays under that. The gap under the top card is 32.

## Today top spec (8 Dec 2026)

Support line gone. Weather chip gone. Date is back above the greeting in the old style. Greeting stays put. One grey card wraps Still to do, the count, the brown card, and the rows. Grey matches Meds and Water: light #E8E1DD, dark #383432. Corners 20, inset 20, same shadow as Meds and Water. Gaps: greeting to card 28.7, Still to do to brown card 15.6, brown card to first row 19.3, last row to card bottom 20, card to Meds and Water 27.6. Brown card stays brown, corners 24. Rows have no fill and no lines. “3 left today” uses the softer colour. Type sizes unchanged. Nothing to do and taps unchanged.

## Today date kept (8 Dec 2026)

The date is back above the greeting on Today, in the same style as before. The weather chip and the support line stay off. Still to do stays on the one grey card. Meds and Water are unchanged.

## Splash image commit (8 Dec 2026)

Commit 3c9844e, message “fix: swap splash image to new HD 732x580 asset”. The sharp picture is flarecare-launch.png, 732 by 580, and the splash setting points at it with the on-screen width still 183. Not pushed. Splash checks passed 3 of 3 and were not in that commit.

## Splash sharpness (8 Dec 2026)

The splash picture on screen stays the same size. The old file was 183 by 145 and lived only in the plain drawable folder, so a 1080p phone stretched it. The sharp replacement is 732 by 580 and now uses the same filename, flarecare-launch.png, in the putty logo folder. The splash setting already points at that file and the size number stays 183. A new install is required before the phone shows it.

## Titled splash removed (8 Dec 2026)

The second splash was the logo plus the word FlareCare, held for about two seconds after the first splash, and again after sign-in. That screen is removed. The first splash stays: the logo only, no title. The splash settings, launch theme, and logo picture were left as they are. They did not contain the title.

## Open items from the 8–9 Dec 2026 call (saved when chat.md was cleared)

- Unfinished request left in chat.md: make the Care cards the normal card colour and the buttons the normal icon-button colour. The sentence was cut off and the request was never done.
- Overdue on the brown Still to do card uses #FFB4AB in light mode and #BA1A1A in dark mode, because the lighter red vanishes on the beige dark-mode card. Simon may want the lighter red in both modes.
- Fredoka is only loaded at 600. Adding Fredoka Bold would let the Still to do band name go back to 700.
- The Log out? box buttons are now 17. Check that "Stay signed in" still fits on one line.
- The Log out link on Account is still 16 medium. It's not matched to the 17 landing size.
- Impeccable's DESIGN.md is out of date (old fonts and palette). /impeccable doctor flags it.
