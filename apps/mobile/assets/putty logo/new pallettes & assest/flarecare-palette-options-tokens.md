# FlareCare Today: 3 new palette options (9 Dec 2026)

Each palette is the current brown Material 3 system with the hue moved in HCT (Material's colour space), keeping every token's tone (lightness) and chroma. So light and dark keep the same contrast and the same calm, muted feel as brown; only the hue changes. Neutrals keep a light tint of the new hue.

| Palette | HCT hue | Feel |
|---|---|---|
| **Dusky Indigo** | 265° | Calm slate blue-grey, steady and trustworthy |
| **Dusty Plum** | 330° | Soft muted mauve, gentle and warm |
| **Rosewood Clay** | 18° | Dusty rosewood/clay with a rosy warmth, clearly redder than brown (brown sits at 60°) |

Source: brown gradient-band Today mockups `flarecare-mockups/brown/flarecare-today-brown-gradient-band-{light,dark}.png`. Layout, text and icons are pixel-identical; only colours changed. The status bar battery keeps its original yellow.

Band overlay is unchanged: light `rgba(255,255,255,0.12)`, dark `rgba(255,255,255,0.40)`.

## Dusky Indigo (hue 265°)

| Token | Used for | Light | Dark |
|---|---|---|---|
| `page` | Page background | #FCF8F9 | #141314 |
| `heroTop` | "Still to do" card gradient, top | #626876 | #CCCFDD |
| `heroBottom` | "Still to do" card gradient, bottom | #444855 | #AFB5C5 |
| `heroBandTop` | Inner band (behind "Take Rivaroxaban"), top | #707480 | #DEDEE5 |
| `heroBandBottom` | Inner band, bottom | #686C77 | #DADAE2 |
| `heroText` | Text on card and band | #FFFFFF | #2B303D |
| `primary` | Primary: icon circles, active nav pill, active nav label | #585E6C | #C1C6D5 |
| `onPrimary` | onPrimary: icon glyphs in circles and pill | #FFFFFF | #2B303D |
| `surfaceContainerHighest` | Meds/Water tile and bottom nav bar | #E4E2E3 | #353436 |
| `onSurface` | Greeting, big numbers, "Meds"/"Water", menu dots | #1C1A1D | #E7E3E6 |
| `onSurfaceVariant` | Date, weather, "taken today"/"cups today", inactive nav icons and labels | #464547 | #CBC7C9 |
| `statsDivider` | Divider between Meds and Water (sampled line) | #C8C6C8 | #474648 |
| `heroDivider` | Pn/MRI hairline in card (sampled line) | #C2BFC2 | #404552 |

Contrast (WCAG, computed from the sampled hex values):

| Pair | Needs | Light | Dark |
|---|---|---|---|
| hero text / gradient top | 4.5:1 | 5.58:1 | 8.50:1 |
| hero text / gradient bottom | 4.5:1 | 9.11:1 | 6.43:1 |
| hero text / band top | 4.5:1 | 4.67:1 | 9.85:1 |
| hero text / band bottom | 4.5:1 | 5.25:1 | 9.48:1 |
| onSurface / page | 4.5:1 | 16.41:1 | 14.59:1 |
| onSurface / tile | 4.5:1 | 13.41:1 | 9.75:1 |
| onSurfaceVariant / page | 4.5:1 | 9.05:1 | 11.08:1 |
| onSurfaceVariant / tile | 4.5:1 | 7.39:1 | 7.40:1 |
| icon glyph / primary circle | 4.5:1 | 6.50:1 | 7.73:1 |
| primary circle / tile | 3:1 | 5.04:1 | 7.26:1 |
| stats divider / tile (decorative hairline) | n/a | 1.32:1 | 1.32:1 |

## Dusty Plum (hue 330°)

| Token | Used for | Light | Dark |
|---|---|---|---|
| `page` | Page background | #FEF8F9 | #151313 |
| `heroTop` | "Still to do" card gradient, top | #736471 | #DDCAD7 |
| `heroBottom` | "Still to do" card gradient, bottom | #524450 | #C3AFBF |
| `heroBandTop` | Inner band (behind "Take Rivaroxaban"), top | #7E717C | #E8DBE2 |
| `heroBandBottom` | Inner band, bottom | #756973 | #E4D7DE |
| `heroText` | Text on card and band | #FFFFFF | #392C38 |
| `primary` | Primary: icon circles, active nav pill, active nav label | #695967 | #D3C1D0 |
| `onPrimary` | onPrimary: icon glyphs in circles and pill | #FFFFFF | #392C38 |
| `surfaceContainerHighest` | Meds/Water tile and bottom nav bar | #E7E1E3 | #373435 |
| `onSurface` | Greeting, big numbers, "Meds"/"Water", menu dots | #1D1A1C | #EBE2E3 |
| `onSurfaceVariant` | Date, weather, "taken today"/"cups today", inactive nav icons and labels | #484546 | #CDC6C7 |
| `statsDivider` | Divider between Meds and Water (sampled line) | #CBC5C7 | #494647 |
| `heroDivider` | Pn/MRI hairline in card (sampled line) | #C6BEC0 | #4F414D |

Contrast (WCAG, computed from the sampled hex values):

| Pair | Needs | Light | Dark |
|---|---|---|---|
| hero text / gradient top | 4.5:1 | 5.54:1 | 8.49:1 |
| hero text / gradient bottom | 4.5:1 | 9.12:1 | 6.41:1 |
| hero text / band top | 4.5:1 | 4.63:1 | 9.84:1 |
| hero text / band bottom | 4.5:1 | 5.22:1 | 9.47:1 |
| onSurface / page | 4.5:1 | 16.44:1 | 14.56:1 |
| onSurface / tile | 4.5:1 | 13.38:1 | 9.69:1 |
| onSurfaceVariant / page | 4.5:1 | 9.03:1 | 11.02:1 |
| onSurfaceVariant / tile | 4.5:1 | 7.35:1 | 7.33:1 |
| icon glyph / primary circle | 4.5:1 | 6.51:1 | 7.73:1 |
| primary circle / tile | 3:1 | 5.05:1 | 7.22:1 |
| stats divider / tile (decorative hairline) | n/a | 1.32:1 | 1.32:1 |

## Rosewood Clay (hue 18°)

| Token | Used for | Light | Dark |
|---|---|---|---|
| `page` | Page background | #FFF8F7 | #151311 |
| `heroTop` | "Still to do" card gradient, top | #7C6263 | #E6C9C7 |
| `heroBottom` | "Still to do" card gradient, bottom | #594342 | #CEADAC |
| `heroBandTop` | Inner band (behind "Take Rivaroxaban"), top | #866F6F | #EDDBD9 |
| `heroBandBottom` | Inner band, bottom | #7C6767 | #EAD6D4 |
| `heroText` | Text on card and band | #FFFFFF | #402B2B |
| `primary` | Primary: icon circles, active nav pill, active nav label | #715857 | #DEBFBF |
| `onPrimary` | onPrimary: icon glyphs in circles and pill | #FFFFFF | #402B2B |
| `surfaceContainerHighest` | Meds/Water tile and bottom nav bar | #E9E1E1 | #393433 |
| `onSurface` | Greeting, big numbers, "Meds"/"Water", menu dots | #201919 | #ECE2DF |
| `onSurfaceVariant` | Date, weather, "taken today"/"cups today", inactive nav icons and labels | #4A4544 | #CEC6C6 |
| `statsDivider` | Divider between Meds and Water (sampled line) | #CDC5C5 | #4B4645 |
| `heroDivider` | Pn/MRI hairline in card (sampled line) | #C7BEBD | #56403F |

Contrast (WCAG, computed from the sampled hex values):

| Pair | Needs | Light | Dark |
|---|---|---|---|
| hero text / gradient top | 4.5:1 | 5.55:1 | 8.47:1 |
| hero text / gradient bottom | 4.5:1 | 9.11:1 | 6.38:1 |
| hero text / band top | 4.5:1 | 4.65:1 | 9.84:1 |
| hero text / band bottom | 4.5:1 | 5.26:1 | 9.43:1 |
| onSurface / page | 4.5:1 | 16.49:1 | 14.57:1 |
| onSurface / tile | 4.5:1 | 13.44:1 | 9.64:1 |
| onSurfaceVariant / page | 4.5:1 | 9.00:1 | 11.05:1 |
| onSurfaceVariant / tile | 4.5:1 | 7.33:1 | 7.31:1 |
| icon glyph / primary circle | 4.5:1 | 6.49:1 | 7.70:1 |
| primary circle / tile | 3:1 | 5.04:1 | 7.19:1 |
| stats divider / tile (decorative hairline) | n/a | 1.32:1 | 1.32:1 |

## Notes

- Every text pair passes 4.5:1 in all three palettes, including hero text on both ends of the gradient and on the band. The lowest is the hero text on the light band: 4.67 (Indigo), 4.63 (Plum), 4.65 (Clay), the same as brown (4.64).
- Icon circles and nav pill against the tile: 5.04–5.05:1 light, 7.19–7.26:1 dark.
- The Meds/Water divider is a subtle hairline at 1.32:1, exactly as in the brown mockup. It is decorative.
- Values above are sampled from the finished PNGs. The brown mockup's page is #FFF8F5 / #141311 and its tile #E9E1DE / #383431, which differ by 1 from some listed tokens (#151311, #E8E1DD, #383432).
- Mockups: `flarecare-today-palette-<name>-{light,dark,side-by-side}.png`, overview `flarecare-today-palettes-overview.png`.
