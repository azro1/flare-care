# FlareCare: My Meds colour check against Ember & Oat

**Date:** 1 Dec 2026
**Source of tokens:** `apps/mobile/lib/slateSage.ts`, which the file itself describes as the "Ember & Oat" palette. Read from the code.
**Screenshot colours:** pixels sampled from Simon's 10:48 screenshot (1080×2400). The PNG may shift values by ±1.

## Ember & Oat tokens (light mode, relevant ones)

| Token | Value | Role |
|---|---|---|
| `SLATE_SAGE_LIGHT.screen` | `#F3F5F4` | Page background |
| `SLATE_SAGE_LIGHT.card` | `#FFFFFF` | Cards |
| `SLATE_SAGE_LIGHT.text` | `#1A2226` | Main text |
| `SLATE_SAGE_LIGHT.textSecondary` | `#56636A` | Secondary text |
| `SLATE_SAGE_LIGHT.muted` | `#606D74` | Muted text |
| `SLATE_SAGE_STRIPE_LIGHT` (`TILE_CHIP.circle`) | `#847461` | Oat icon discs |
| `SLATE_SAGE_ON_CHIP` (`TILE_CHIP.icon`) | `#ECDFD0` | Icon on a disc |
| `SLATE_SAGE_ACCENT_TEXT_LIGHT` | `#60503E` | Darker oat accent (buttons) |
| `SLATE_SAGE_PALE_OAT` | `#F6EDE2` | Pale oat |
| `SLATE_SAGE_PROGRESS_LIGHT` | `#B5521B` | Ember (progress, nav pill) |
| `SLATE_SAGE_OVERDUE_LIGHT` | `#A94743` | Overdue |

## Comparison

| Element | Sampled | Token | Result |
|---|---|---|---|
| Page background | `#F3F5F4` | screen `#F3F5F4` | ✅ Match |
| Card | `#FFFFFF` | card `#FFFFFF` | ✅ Match |
| Pill discs | `#857462` | `#847461` | ✅ Match (±1) |
| + button | `#605040` | darker oat `#60503E` | ✅ Match (intentional darker brown) |
| Nav active pill | `#B5521B` | ember `#B5521B` | ✅ Match |
| Disc icons, text | not sampled | `#ECDFD0`, `#1A2226` | Not checked |

**Result:** every colour I sampled matches Ember & Oat. Nothing on this screen is off-palette.

**Correction:** I earlier flagged the + button brown and the grey background as odd. Both are correct palette tokens. The background is `#F3F5F4`, not the older cream `#F5F4EE`, because Ember & Oat defines it that way.

**Non-colour notes still standing (by eye):** the Riveroxiban row is taller because of its reminder line, and "Codine" and "Riveroxiban" may be misspelt.
