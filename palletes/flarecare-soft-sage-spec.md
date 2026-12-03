# FlareCare build spec: swap Ember & Oat for Soft Sage

**File:** `apps/mobile/lib/slateSage.ts`. Colour values only. Do not change token names, structure, layout or logic. Before replacing each value, check the current value matches the one listed; stop and report any that don't.

## Shared accents
| Token | Role | Current | New sage |
|---|---|---|---|
| SLATE_SAGE_ACCENT_TEXT_LIGHT | Button and accent (light) | #60503E | #3F6650 |
| SLATE_SAGE_ON_CHIP_LIGHT | Icon on chip (light) | #60503E | #3F6650 |
| SLATE_SAGE_ON_CHIP | Cream icon on discs and pill | #ECDFD0 | #E8F1EA |
| SLATE_SAGE_STRIPE_LIGHT | Disc circle (via TILE_CHIP) | #847461 | #5C7D68 |
| SLATE_SAGE_STRIPE | Stripe (dark) | #CBBBA8 | #B5CABC |
| SLATE_SAGE_ACCENT_TEXT | Oat accent text (dark) | #E7D8C7 | #D3E5D8 |
| SLATE_SAGE_PALE_OAT | Care header | #F6EDE2 | #EEF5EF |
| SLATE_SAGE_PROGRESS_LIGHT | Hint and active nav pill (light) | #B5521B | #36664C |
| SLATE_SAGE_PROGRESS | Hint and active nav pill (dark) | #C25921 | #4E8766 |

Make sure the active nav pill reads from the PROGRESS tokens. If it uses its own value, set it to #36664C (light) and #4E8766 (dark).

## Light mode: SLATE_SAGE_LIGHT
| Key | Current | New sage |
|---|---|---|
| screen | #F3F5F4 | #F2F6F2 |
| screenMid | #E9EEEA | #ECF2ED |
| screenBottom | #F3F5F4 | #EAF0EB |
| medsFill, hydrationFill | #FFFFFF -> #E9EDEC | #FFFFFF -> #F1F6F2 |
| border | #E3E8E5 | #DCE6DE |
| card, greeting, navBar | #FFFFFF | no change |

## Dark mode: SLATE_SAGE
| Key | Current | New sage |
|---|---|---|
| bg, bgMid, bgDeep, screen | #0B0F12 | #0B100D |
| card | #1E262A | #1A231E |
| medsFill, hydrationFill | #242C2F -> #1A2024 | #212B25 -> #171F1B |
| navBar | #242C2F | #212B25 |

Dark tiles and nav bar: no border, only a drop shadow plus the existing rgba(255,255,255,0.04) inset highlight.

## Top and bottom page shades
No token in slateSage.ts. The light-mode beige edge tint is about #CCBDAA at the top and #E6E3DC at the bottom. Find where it is defined on the Home and Care screens and replace:
- Light: top #E7EFE8 fading to #EEF3EF, bottom #EAF0EB.
- Dark: top #101813, bottom #111914.

## Do not change
- Text colours. Light: text #1A2226, textSecondary #56636A, muted #606D74. Dark: text #EEF2F4, textSecondary #A9B4BA, textTertiary #8E9AA1.
- Fonts: Fredoka and Nunito stay.
- Overdue reds, CARE_EMPHASIS (#DA3800), SLATE_SAGE_FLAME_ICON (#C25921), mascot assets.

## Leave as they are for now (not designed yet)
Dark: surface, surfaceRaised, trayRow, trayCard, iconDisc, greetingGlass, cardGlass, progressTrack, border. Light: progressTrack, stillTrack, group, weatherChip, disc.

## Check when done
Text is AA on every new surface (muted at least 4.55); white label on the #3F6650 button is 6.51.
