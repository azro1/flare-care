/**
 * Midnight Lagoon font family constants for use throughout the app.
 * Onest weights used across the app.
 */
export const MIDNIGHT_LAGOON_FONTS = {
  regular: 'Onest_400Regular',
  medium: 'Onest_500Medium',
  semibold: 'Onest_600SemiBold',
  bold: 'Onest_700Bold',
} as const;

/** Backward compatibility - use these in existing code that references FLARE_FONT_FAMILY */
export const FLARE_FONT_FAMILY = {
  regular: MIDNIGHT_LAGOON_FONTS.regular,
  medium: MIDNIGHT_LAGOON_FONTS.medium,
  semibold: MIDNIGHT_LAGOON_FONTS.semibold,
  bold: MIDNIGHT_LAGOON_FONTS.bold,
} as const;
