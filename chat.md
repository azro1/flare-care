In apps/mobile/lib/slateSage.ts, dark mode (SLATE_SAGE): the Home Meds/Water tiles and the bottom nav bar still render flat #242C2F. Find which token they actually use (likely surfaceRaised and/or trayRow, both #242C2F) and change only those dark values: surfaceRaised #242C2F to #212B25, trayRow #242C2F to #212B25. Make the Meds/Water tiles render the 180deg gradient #212B25 (top) to #171F1B (bottom), and the nav bar #212B25. Do not change text colours, fonts, light mode or anything else. Report which tokens and components you changed.
### Cursor

Nothing to do and No upcoming appointments are both 20 now (`TYPOGRAPHY.fontSize.stat`), with line height 26. Other section headings stay 18. Press r.
