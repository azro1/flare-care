# Care: appointment card spacing (v2)

Mockup: `flarecare-care-appointment-card-48dp-button-24dp-radius-light.png` (1080×2400, 2.75 px/dp, light mode).
Change **only** the appointment card at the top of Care. Leave everything else as it is.

## Changes (4 only)

| Item | Live now | New |
|---|---|---|
| "+ Add questions for your doctor" button height | 40dp (110px) | **48dp (132px)** |
| Gap from bottom of date tile to top of button | 12dp (33px) | **16dp (44px)** |
| Title "Blood Test today" | Fredoka SemiBold (600), about 18sp | **Fredoka SemiBold (600), 20sp** |
| Subtitle "6:30 pm · You've got this!" | Nunito, about 14sp | **Nunito, 15sp** |
| Card corner radius | 16dp (measured) | **24dp** |

## Keep as live

- **Position:** card top stays at y252, card runs x44–1035. No page title.
- **Padding:** 16dp top, 16dp left, 16dp bottom, 16dp right (all as live).
- **Date tile:** 64×72dp (x88–263, y296–493), 12dp corner radius, with TUE / 8 / DEC as live.
- **Tile-to-text gap:** about 16–17dp (measured 16.4dp, tile right edge x264 to title left edge x309).
- **Title-to-subtitle gap:** about 9.5dp (measured 26px between the bottom of the title and the top of the subtitle).
- **Text block:** same left edge as live, and still roughly centred vertically on the date tile.
- **Button:** same width (full width inside the 16dp side padding), same pill shape, same + icon and text, text still centred.

## Card growth

The card grows by 12dp (33px) at the bottom (bottom edge moves from y681 to y714). Move the Appointments / Reports / Supplies card and everything below it in the scroll area down by 33px, so the gap between the two cards stays 61px (22.2dp). The status bar, ⋮ menu and bottom nav don't move.

## Colour tokens (light)

| Token | Hex | Used for |
|---|---|---|
| surface_container_highest | #E9E1DE | Card fill |
| primary | #6F5A4A | Date tile and button fill |
| on_primary | #FFFFFF | Tile text, button icon and text |
| on_surface | #1E1B19 | Title |
| on_surface_variant | #4A4644 | Subtitle |
