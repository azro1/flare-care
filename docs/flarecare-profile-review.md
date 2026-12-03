# FlareCare: Profile screen review (old vs new)

**Date:** 1 Dec 2026
**Sources:** Simon's screenshots, Profile in light mode. *Old* is from 9:01 and *new* is from 10:36.
**Method:** Every observation is **judged by eye**. The image files couldn't be opened on the design machine, so no pixels or colours were measured. This is a design review against the FlareCare principles. Impeccable's own scripts were **not** run.

---

## What each screen shows

Both screens are the same except for the heading:

- **Background:** a pale, cool off-white or grey.
- **Top right:** a kebab (three-dot) menu.
- **Profile heading:** the **old** screen has a bold "Profile" title at the top left. The **new** screen doesn't.
- **Identity row:** a circular avatar (muted brown with a cream "A") and the name "Azro" in bold.
- **Menu:** five plain text rows with right chevrons: Personal details, Information, Security, Legal, Help. They have no cards, dividers or icons, and are evenly spaced (about 64 apart).
- **Log out:** a centred plain text link below the menu.
- **Bottom nav:** a floating white bar with a soft shadow. Profile is active, shown with a burnt orange pill and a white icon. The others are Today, Track and Care.

**The only difference:** the new screen removes the "Profile" heading, so the avatar, menu and Log out sit about 60 higher.

---

## Review against the FlareCare principles

| Principle | Old (with heading) | New (no heading) |
|---|---|---|
| Calm | Calm and uncluttered | Calm and uncluttered |
| Trustworthy / orientation | The screen names itself, as Track's "Check-ins" heading does | Relies on the nav pill and the name to say where you are |
| Consistency with other tabs | Matches tabs that have a title | Out of step if Today, Track and Care keep top headings |
| Accessibility | A heading gives screen readers a clear landmark | No heading landmark unless one is added off-screen |
| Use of space | Lots of empty space below Log out anyway | Moves content up, but the space wasn't needed |

## Points that apply to both

1. **Background:** the screen looks like a cool pale grey rather than the locked cream `#F5F4EE`. That's by eye only, so it needs checking in code.
2. **Fonts:** the headings and rows look like a geometric sans, not obviously Fredoka and Nunito. That's also by eye and needs checking.
3. **Rows:** plain text rows with no cards or dividers are calm, but there's little to show what's tappable apart from the chevrons. An icon per row in the existing brown disc style (`#F6EDE2` with a `#60503E` icon) would help people scan it on a foggy day.
4. **Log out** sits close to Help and looks like the other rows. A little more space above it, or a subtle destructive tint, would stop it being tapped by mistake.

## Decision (approved by Simon, 1 Dec 2026)

**The new version, without the "Profile" heading, is approved.**
Simon's reasoning: having both "Profile" and the name as titles looks off. The name with the brown avatar is cleaner, and it already says whose page this is.
My earlier recommendation to keep the heading is withdrawn. Points 1 and 2 above (background and fonts) still need checking in code.

---

## Impeccable critique: new Profile screen (10:36 screenshot)

**Method:** This is Impeccable's critique run as a native Android screen review: the design review only, with heuristic scoring. Its detector doesn't apply to native screens. Everything is judged by eye from the screenshot, with no pixel measurements and no project context file loaded. The score snapshot wasn't saved.

**Headline verdict:** **Good, 26/36 (72%).** Removing the "Profile" title **improves** the layout. The name and avatar now act as the page's identity, and it matches Track, which opens straight onto its first section with no screen title.

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | The nav pill clearly marks Profile |
| 2 | Match with the real world | 3 | "Information" is vague (information about what?) |
| 3 | User control and freedom | 3 | Clear chevrons, simple back paths |
| 4 | Consistency and standards | 3 | Matches Track without a title; rows have no icons, unlike Track's tiles |
| 5 | Error prevention | 2 | Log out is a plain link close to Help, so it's easy to tap by mistake |
| 6 | Recognition rather than recall | 3 | Text-only rows are slower to scan on a foggy day |
| 7 | Flexibility and efficiency | 3 | Fine for a short settings list |
| 8 | Aesthetic and minimalist design | 3 | Calm and clean, but the lower half is empty |
| 9 | Error recovery | n/a | No error states visible |
| 10 | Help and documentation | 3 | A Help entry is present |

**Strengths**
- Calm and quiet. One accent (the nav pill), nothing shouting.
- A clear identity row: the avatar and name read straight away as "this is you".
- Generous, even row spacing (about 64) gives large tap targets.

**Priority issues**
- **P1 Log out:** give it more space above (about 32) and/or a soft destructive tint, and confirm a "Log out?" dialog exists.
- **P1 "Information" label:** rename it to say what's inside (for example "About FlareCare" or "Health info"). This is a copy change, so it needs your sign-off.
- **P2 Row icons:** add a small icon per row in the brown disc style (`#F6EDE2` with a `#60503E` icon) to help scanning and tie the rows to Track.
- **P2 Background:** it looks like cool grey rather than the locked cream `#F5F4EE` (by eye). Check it in code.
- **P2 Fonts:** the name and rows don't obviously look like Fredoka and Nunito (by eye). Check them in code.

**Contrast (by eye):** the dark text on the pale background and the cream "A" on the brown avatar both look comfortably readable. I didn't measure them.

Questions skipped: this review was requested on a voice call, so follow-ups go back to Simon in chat.

---

## Impeccable response to Simon's verdict

**Simon's position:** removing the "Profile" heading makes the page cleaner and better, because two titles ("Profile" and "Azro") stacked together clash and look off. The name with the brown avatar is enough.

**Response: agreed.** The argument holds on hierarchy and cleanliness.
- **Hierarchy:** two bold titles one above the other compete for first place, so neither leads. With one, the name and avatar are clearly the top of the page.
- **Orientation isn't lost:** the active Profile pill in the nav already says where you are, and an avatar with a name is the universal sign for "your profile". The word "Profile" only repeated that.
- **Consistency:** Track also opens without a screen title, so this brings Profile into line.

**One condition (accessibility, not visual):** screen readers lose the "Profile" heading. Mark the name row as the screen's header (`accessibilityRole="header"`, label "Profile, Azro") so the landmark survives without being seen.

### Chosen approach: make the visible name the header
React Native has no `h1`. Its equivalent is `accessibilityRole="header"`, which TalkBack announces as "heading". In `apps/mobile/screens/MeScreen.tsx` the visible name is the `<Text style={[styles.profileName, …]}>` at line 57, and it currently has no role. Add `accessibilityRole="header"` to that same Text. It's not hidden and nothing about how it looks changes. TalkBack will then read "Azro, heading". Not yet implemented; this is for Cursor.
