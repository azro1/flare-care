### Simon
The Profile card now has 32dp (88px) under the avatar and Azro, and 32dp above Log out. It was 16dp above and 22dp below, so both gaps are equal now. 

THATS WHAT I WANT YOU TO DO NOW.

### Cursor

Both gaps around the profile card are 32. Under the avatar and name: `profileRow` `marginBottom` was 16, now 32 (`SPACING.lg` × 2). Above the Log out word: the row already has 16 of `paddingVertical`, so `accountCard` `marginBottom` is 16. 16 + 16 = 32. Card side padding stays 16. Row spacing, separators, and the chevron nudge are unchanged. Press r.

### Cursor

Care day chip text (Today and Tomorrow) was the caption role, 13, with line height 16. Bumped one step to the meta role, 14 / 20. Pill radius follows that line height. Press r.

Weights list card (`WeightScreen.tsx`), matched to the Care card (one surface, no nested fill):

- Card padding was `paddingVertical` 8 (`SPACING.sm`) and `paddingHorizontal` 12 (`SPACING.md`) on top of `noPadding`. That style is gone. The card is `noPadding` only.
- Each row was a tray fill: light `colors.tray` (`#ECF2ED`), dark `SLATE_SAGE.trayRow`. Rows are now `plain` with `backgroundColor: "transparent"`.
- Row `marginVertical` was 4 (`SPACING.sm / 2`). It is 0.
- Row content padding stays the tray default, 14 (`SPACING.card`). Empty-state card was not changed. Press r.

Profile list (`MeScreen.tsx`): a `Card noPadding` sits behind the existing list. List `paddingHorizontal` stays `SPACING.sm` (8). Row padding, the −4 chevron nudge, separators, and row backgrounds are unchanged. Card `marginBottom` is 0 so the gap under the list stays put.

Profile list card (`MeScreen.tsx`): top and bottom were 32 because `accountCard` `paddingVertical` 16 sat on top of each row’s `paddingVertical` 16. That card padding is removed. The row’s own 16 is the single top and bottom inset. Sides stay `accountList` `paddingHorizontal` 16. Row spacing, separators, and the chevron nudge are unchanged. Press r.

Profile spacing, three blocks only (`MeScreen.tsx`). Inspection, no change.

- Avatar and name are one row (`profileRow`). Gap to the card is that row’s `marginBottom`: `SPACING.lg`, **16**. The card has no top margin.
- Card to Log out: the card’s own `marginBottom` is **0**, which replaces the shared card margin of 14. Log out has no top margin. The gap between the two blocks is **0**.
- The word “Log out” sits 16 below the card because `logoutRow` `paddingVertical` is `SPACING.lg` (16). That 16 is inside the Log out block, not a gap between the card and the block.

Impeccable on those two gaps only. Not applied.

- Avatar-and-name to the card: keep **16** (`SPACING.lg`). They are one group. The section step, 26, would split them.
- Card to the Log out block: the boxes touch (**0**). Log out is a separate action, so the gap should be **26** (`SPACING.section`), not another 16.

Middle card interior (`MeScreen.tsx`): dropped `paddingVertical` 8 (`SPACING.sm`) and `paddingHorizontal` 22 (`SPACING.xl`). The screen’s own inset is `SPACING.lg`, 16 — same as the name-to-card gap, each row’s vertical padding, and Log out. `accountList` `paddingHorizontal` is 16 again. Top and bottom stay the row’s own 16, so they are not stacked. Press r.

---

## Today homepage — what it does

Screen: `apps/mobile/screens/TodayScreen.tsx`. Signed-in home. `App.tsx` starts the stack on `Today`. The old `Dashboard` route resets to `Today`. Floating bar: Today, Track, Care, Profile (Profile becomes Delete only while a list is in selection mode). Overflow menu is not a tab. One scroll. A fade sits behind the top and another behind the tab bar. This screen organises the day. It does not diagnose or advise.

**Header.** Three-dots, top right: Settings, My IBD Card, Support, About, Help. Then one row: UK date on the left (label role, 12 / 16), weather on the right only when a temperature exists (icon plus rounded degrees). Greeting: “Good morning / afternoon / evening / night” plus first name, one line, shrinks to fit. Periods: 5–11, 12–16, 17–20, otherwise night. Rechecked every 30 seconds. Fredoka 600, 24 / 30. Under it, one support line (Nunito, 18, line height 24). Last 7 days of wellbeing, symptoms, missed medicines, and hydration. Under 2 days of data, or an error: “Every day is a fresh start.” Otherwise tough, good, or mixed. Evening or night with tough or mixed: “Today is done. Rest easy.” Cached for the day. Does not name a log or the person. Not tappable. Header spacing that was settled: 4 between date, greeting, and support line; 24 before the tiles. Date sits with the bottom of the weather chip. No mascot slot.

**Tiles.** Two equal tiles, 24 below the header. Meds: active medicines taken today over the total, caption “taken today”, fill by that ratio. Paused and archived medicines are excluded. Tap opens Meds. Water: glasses today over the person’s target, caption “cups today”, with a wave. Tap opens Hydration. Counts and the target paint from cache first, then refresh every time the screen is focused. A failed fetch only logs.

**Still to do.** Shown only when at least one item exists. At most one row each, in this order. A medicine due today that is not as-needed and not taken: next time still ahead, otherwise the earliest timed one, “Take {name}” plus clock time. If nothing is timed: “1 med not taken” or “{n} meds not taken”. A supply: first overdue kit, otherwise first due kit. Overdue uses the overdue colour. An appointment today or tomorrow that has not already passed. Tomorrow is labelled Tomorrow and does not use the accent mark. Heading “Still to do” is Fredoka, 20 / 26. If anything is for today, “{n} left today” (a tomorrow-only visit does not count). Rows are a timeline, not buttons.

**If that list is empty.** No active medicines: card “Nothing to do” (20 / 26), body “Due meds, supplies, and upcoming appointments show up here.”, button “Add a supply”. That opens supply setup when the kit list is missing or still needs setup, otherwise the supplies list. If they have medicines but nothing is due: pulse mark and “All caught up.” No button.

**Left alone.** Avatar size, splash title, Care buttons, and the general button-size notes are not part of this screen. No new work was started on them.

### Today Material 3 (not started as a second commit)

Commit `0161f49` — `Checkpoint the profile and Care card washes, the account link cards, and the plain weight list so this stretch is saved.` Author azro1 \<azro1.development@gmail.com\>. Not pushed.

Spec file: `docs/flarecare-today-material3-spec.md` (the only Today Material spec in docs). Today only. Type stays as the live Today screen. Page is flat M3 surface `#FFF8F5` / `#151311`. No sage, no header or footer wash, no timeline. Weather sits in a putty pill. The first still-to-do item is a primary card (day, name, time underneath, all on-primary, radius 24, pad 20, no shadow). Later items are quiet rows. Meds and Water share one bar (radius 20) with 36dp primary discs. `/goal` stays lighter than the count (`#585452` / `#B4AEAB`). On the Today tab only, the nav bar, pill, and labels use the same putty tokens. Track, Care, and Profile keep sage. Press r.

### Putty theme on the rest of the app

TodayScreen.tsx was not edited. Appointment highlight cards use primary brown. Other cards use the Meds and Water surface (`surfaceContainerHighest`). Pages are flat surface. Titles that were swapped are Fredoka. Body stays Nunito.

**Care, first card** (`CareScreen.tsx`). Brown only when an appointment is showing. Fill `primary`, no shadow. Title Fredoka, date line Nunito, both `onPrimary`. Today/Tomorrow chip is `onPrimary` with `primary` text. Empty state stays the lighter card: Fredoka title `onSurface`, Nunito body `onSurfaceVariant`.

**Care, second card.** Appointments, Reports, Supplies. Same lighter surface and shadow as the Meds and Water bar. Dark mode keeps the 1px top highlight. Row titles Fredoka `onSurface`. Sublines Nunito `onSurfaceVariant`. Icon discs `primary` / `onPrimary`. Layout and copy unchanged.

**Shared.** `slateSage.ts` tokens are the Material 3 putty set. `cardSurfaceStyle` is the lighter card. Tab bar on every tab uses the Today nav colours. Track tiles drop the green wash; icons are primary; labels Fredoka. Profile row titles follow `onSurface`. Separators use the outline variant. Press r.
