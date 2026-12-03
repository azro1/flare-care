# FlareCare: Personal details screen (light mode), spec v1

- **Status:** design proposal, 1 Dec 2026. No app code has been changed.
- **Mockup:** `/workspace/flarecare-mockups/personal-details-v1.png` (1080×2400 px = 393×873 dp at 2.75×, POCO M3 Pro 5G). Source: `/workspace/flarecare-mockups/personal-details-src/`.
- **Scope:** one screen, light mode only. It replaces the current Personal Details build.
- **Entry:** tap "Personal details" on Profile (`screens/MeScreen.tsx`). **Exit:** back arrow or the system Back gesture returns to Profile.

## 1. What changes from the current build

| Current build | New design | Why |
|---|---|---|
| Centred title "Personal Details" | Left-aligned M3 small top app bar, "Personal details" | Sentence case matches the Profile row. A left-aligned title is the standard Android pattern. |
| Three-dot menu | Removed | It has no defined purpose here, and Impeccable doesn't allow invented affordances. |
| Summary card with a grey avatar, brown "A", name and email | Avatar only, centred, matching Profile exactly | The card repeated the fields below it. The avatar now matches Profile. |
| Rows with the label on the left and the value on the right | Label stacked above the value, value full width | A long email no longer squashes the label. Values wrap instead of truncating. |
| Pencil icon as a separate small target | Whole row is one 72 dp tap target; pencil is a visual cue | One large target, and no 8 dp spacing problem between tappable things. |

## 2. Tokens (Ember & Oat light, from `apps/mobile/lib/slateSage.ts`)

> The voice relay mentioned cream `#F5F4EE` for the background. That's an older value. This spec uses the current token **`#F3F5F4`**.

| Use | Token / value |
|---|---|
| Screen background | `#F3F5F4` |
| Card surface | `#FFFFFF` |
| Card border, row divider | `#E3E8E5` (1 dp) |
| Title, values, back icon | text `#1A2226` |
| Secondary text (helper text) | textSecondary `#56636A` |
| Field labels | muted `#606D74` |
| Avatar disc | `SLATE_SAGE_STRIPE_LIGHT` `#847461` |
| Avatar initial | `#ECDFD0` |
| Pencil icon, Save button, focused field outline, text cursor | darker oat `#60503E` |
| Pressed row ripple / tint | pale oat `#F6EDE2` |
| Saving progress indicator | ember `#B5521B` |
| Error text, error outline | `#A94743` |

Card shadow: `0 1 2 rgba(26,34,38,0.04)` plus `0 2 8 rgba(26,34,38,0.04)`. In RN use `elevation: 1` on Android, or match whatever the existing white cards use. Keep shadows consistent with the other white cards in the app.

### Measured contrast (WCAG, calculated from the hex values)
- `#1A2226` on `#FFFFFF`: 16.1:1. On `#F3F5F4`: 14.7:1.
- Label `#606D74` on white: 5.3:1 (passes 4.5:1).
- Pencil / Save `#60503E` on white: 7.7:1. White text on `#60503E`: 7.7:1.
- Error `#A94743` on white: 5.7:1.
- Avatar initial `#ECDFD0` on `#847461`: 3.45:1. This passes the 3:1 large-text rule at 28 sp semibold, and the avatar is decorative anyway.
- Border `#E3E8E5` on white is only 1.24:1. That's fine for the decorative card border, but **don't use it as an input outline**. Text field outlines use `#606D74` (unfocused) and `#60503E` (focused), both above 3:1.

## 3. Type

Fonts: Fredoka (title and avatar initial) and Nunito (everything else), from Google Fonts. Use `sp`. Don't use fixed sizes, so system font scaling works.

| Role | Font | Size / line height | Weight | Colour |
|---|---|---|---|---|
| App bar title "Personal details" | Fredoka | 22 / 28 | 600 | `#1A2226` |
| Avatar initial | Fredoka | 28 | 600 | `#ECDFD0` |
| Field label | Nunito | 13 / 18, letter-spacing 0.1 | 600 | `#606D74` |
| Field value | Nunito | 17 / 24 | 600 | `#1A2226` |
| Helper / error text | Nunito | 13 / 18 | 600 | `#56636A` / `#A94743` |
| Buttons | Nunito | 15 / 20 | 700 | see states |

## 4. Layout (dp, 393 dp wide reference)

From the top:

1. **Status bar:** system, edge-to-edge. Apply the top safe-area inset (the mockup uses 36 dp).
2. **Top app bar:** 64 dp high. 4 dp left padding.
   - Back button: 48×48 dp target, 24 dp `arrow_back` icon, centred (icon at x=16).
   - Title starts at x=56 dp, vertically centred.
   - Nothing on the right. No overflow menu.
3. **Content:** 16 dp horizontal margins, 8 dp top padding.
4. **Avatar block:** 8 dp top padding, 24 dp bottom padding.
   - 64×64 dp circle, radius 32, centred horizontally.
   - In the mockup the avatar's top is at y=116 dp.
   - Same component and values as Profile. Ideally share one `Avatar` component between both screens.
5. **Fields card:** full width (361 dp), radius 20, 1 dp border `#E3E8E5`, white. Top at y=204 dp in the mockup.
   - **Row:** min height 72 dp. Padding 12 top and bottom, 16 left, 4 right. It grows when the value wraps.
     - Text column (flex 1): label, then 2 dp gap, then value.
     - Trailing 48×48 dp slot with a 22 dp `edit` (pencil, outlined) icon in `#60503E`.
   - **Divider:** 1 dp `#E3E8E5` between rows, inset 16 dp on both sides.
   - Row order: **Full name**, **Email**.
6. Empty space below. **No bottom nav** (this is a sub-screen). Apply the bottom inset for the gesture bar.

Measured in the rendered mockup (DOM boxes in dp):
- Card: x16, y204, 361×146.
- Each row: 72 high.
- Email value: 287 dp wide, single line, no overflow (`scrollWidth` = `clientWidth` = 287).
- Pencil slots: 48×48.

## 5. Components

- **Top app bar:** M3 small top app bar, built with existing app primitives. The back button calls `navigation.goBack()`. The system Back gesture must do the same; don't intercept it unless there are unsaved edits (see §6).
- **Avatar:** shared with Profile: 64 dp, `#847461` disc, `#ECDFD0` initial taken from the first letter of the full name, uppercased. If the name is empty, show a 28 dp person icon in `#ECDFD0` instead.
- **Field row (`DetailRow`):** a pressable with `label`, `value` and `onPress`.
  - Ripple and pressed colour: `#F6EDE2` (pale oat). Use `android_ripple={{ color: '#F6EDE2' }}`.
  - The pencil is part of the row, not its own button.
- **Inline editor (`DetailField`):** replaces the row in place while editing.
  - Outlined text field: radius 12, outline 1 dp `#606D74`, focused 2 dp `#60503E`. The label floats above the field.
  - Under it, a right-aligned button pair: **Cancel** (text button, `#60503E`) and **Save** (filled, `#60503E` background, white text, radius 20, height 40 dp inside a 48 dp target, with 8 dp between the buttons).

## 6. States

| State | Behaviour |
|---|---|
| **Default** | As in the mockup. Values come from the user's account. |
| **Pressed** | Pale oat `#F6EDE2` ripple across the row. |
| **Editing** | Only one row edits at a time. Tapping a row turns it into the inline editor, focuses the field and opens the keyboard. Use the IME inset so the field and buttons stay above the keyboard; scroll if needed. Save stays disabled until the value has changed and is valid. Keyboard: Full name uses `autoCapitalize="words"` and `textContentType="name"`. Email uses `keyboardType="email-address"`, `autoCapitalize="none"`, `autoComplete="email"`. The return key submits (Save). |
| **Saving** | The field and Cancel are disabled. Save shows a 16 dp ember `#B5521B` circular progress indicator in place of its label, keeps its width, and has `accessibilityState={{ busy: true }}`. |
| **Saved** | The row returns to default with the new value. A snackbar says "Name updated" or "Email updated", with no action, for about 4 s. It's announced to screen readers. |
| **Error (validation)** | 2 dp outline `#A94743` and an error message under the field in `#A94743`, with a 16 dp error icon. Save stays disabled. Copy is in §7. |
| **Error (save failed)** | The field keeps the user's typed value. Message under the field: "Couldn't save. Check your connection and try again." Save is re-enabled. |
| **Unsaved edits + Back** | Confirm with a Material dialog: "Discard changes?" with **Keep editing** and **Discard**. This is the only dialog on the screen. |
| **Long values** | Values never truncate. They wrap onto as many lines as needed, breaking an email anywhere it has to (`overflow-wrap: anywhere`; in RN, a plain `Text` with no `numberOfLines`), and the row grows. The pencil stays vertically centred. Checked in the mockup: `azro1.development@gmail.com` fits on one line at 17 sp. At larger font scales it wraps rather than clipping. |
| **Loading (first open)** | If the data isn't ready yet, show the card with two skeleton bars per row (`#E3E8E5`, radius 6). Don't show a centred spinner. |
| **Empty value** | Show the label with the value "Add your name" in `#56636A`. The row behaves the same way. |

**Email change dependency:** I don't know how auth handles an email change. It may need a confirmation link or re-authentication. Cursor should check the existing auth flow. If confirmation is needed, the success copy becomes "Check {new email} to confirm the change", and the row keeps showing the old email until it's confirmed. Don't invent a flow that the backend doesn't support.

## 7. Copy (British English, sentence case)

- Title: **Personal details**
- Labels: **Full name**, **Email**
- Buttons: **Cancel**, **Save**
- Snackbars: **Name updated**, **Email updated**
- Errors:
  - Empty name: "Enter your name"
  - Invalid email: "Enter an email address like name@example.com"
  - Save failed: "Couldn't save. Check your connection and try again."
- Discard dialog: title "Discard changes?", buttons "Keep editing" / "Discard"
- Empty name placeholder: "Add your name"

## 8. Accessibility

- **Title:** `accessibilityRole="header"` on the app bar title. This matches the header fix already recommended for Profile.
- **Back:** `accessibilityRole="button"`, `accessibilityLabel="Back"`, 48×48 dp.
- **Avatar:** decorative, so `accessible={false}` / `importantForAccessibility="no-hide-descendants"`.
- **Rows:** each row is one focusable element.
  - `accessibilityRole="button"`
  - `accessibilityLabel="Full name, Azro"`
  - `accessibilityHint="Double tap to edit"`
  - The pencil icon is hidden from accessibility.
- **Touch targets:** every target is at least 48×48 dp. Rows are 72 dp high and full width. The Cancel and Save targets are 48 dp high with 8 dp between them.
- **Editor:** the text field's `accessibilityLabel` is the field label. Error messages are announced with `accessibilityLiveRegion="polite"` and linked to the field.
- **Font scaling:** all text is in sp. Test at 1.3× and 2.0× font scale. Rows must grow and must never clip.
- **Contrast:** all text passes 4.5:1, measured in §2.
- **Motion:** row-to-editor change uses a 200 ms fade with height expand. With "Remove animations" on, it switches instantly.

## 9. Assets

- **Icons:** Material Symbols (Outlined), 24 dp grid. Use `arrow_back` (24 dp, `#1A2226`) and `edit` (22 dp, `#60503E`). For the error icon use `error` at 16 dp, `#A94743`. If the app already uses an icon set (e.g. `@expo/vector-icons` MaterialIcons), use the same glyphs from it.
- **Fonts:** Fredoka and Nunito, already in the app.
- No images or illustrations.

## 10. Proposals: not decided, not in the mockup

These are optional suggestions only. They're not in the mockup and shouldn't be built unless Simon approves them.

1. **Preferred name** ("What should we call you?"). It would be used in greetings, while Full name stays for records. Same row pattern.
2. **Date of birth.** Useful context for an IBD record, but it's sensitive. It would only be worth adding if a feature actually uses it. It would use the Material date picker and display as "14 March 1994".
3. **Helper line under Email**, e.g. "Used to sign in". Only add it if it's true for FlareCare's auth.

## 11. Impeccable rationale

- **Mode: Operate.** This is a settings-type task screen. Impeccable says familiarity is a feature here: standard M3 top app bar, standard list rows and inline text fields. The brand shows only through type (Fredoka title), palette (oat avatar and accents) and calm spacing.
- **Removed duplication.** The old summary card repeated the fields, the kind of card-as-scaffold Impeccable refuses. Nested or repeated cards are always wrong.
- **No invented affordances.** The three-dot menu had no job, so it's gone. No FAB, because editing is per field.
- **Android rules (reference/android.md):** 48 dp minimum targets with 8 dp spacing, system Back works, edge-to-edge insets including the IME, snackbars for transient feedback, and dialogs only for a decision that must interrupt (discarding edits).
- **Restrained colour.** Accent colours only mark actions and states: oat for edit and Save, ember for progress, red for errors.
- **Process note:** Impeccable's setup wants a PRODUCT.md interview (`init`) before new surfaces. I ran this as a delegated task with no way to ask Simon questions, so I worked from the brief and the existing Ember & Oat tokens instead. Its mechanical detector (`impeccable detect`) found no issues in the mockup HTML.

## 12. Verification notes

- **Verified:**
  - PNG is exactly 1080×2400 px.
  - Fredoka and Nunito loaded (`document.fonts` reported both as "loaded").
  - Pixel samples match tokens: screen `#F3F5F4`, card `#FFFFFF`, avatar `#847461`, divider `#E3E8E5`.
  - Email renders on one line with no overflow.
  - Contrast ratios calculated from the hex values.
- **Judged by eye:** overall balance and the amount of empty space below the card. The calm, open bottom half is intentional.
- **Not verified:** how it looks on a real device. The mockup is a browser render, not an emulator capture. Also unknown: how the backend handles email changes.
