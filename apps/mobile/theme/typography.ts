/**
 * Shared type roles. Fredoka for titles. Nunito for body text.
 * Screens reference these by name. Numbers, doses and times never use Fredoka.
 */
export const type = {
  screenTitle: { fontFamily: "Fredoka_600SemiBold", fontSize: 24, lineHeight: 30 },
  greeting: { fontFamily: "Fredoka_600SemiBold", fontSize: 24, lineHeight: 30 },
  sectionHeading: { fontFamily: "Fredoka_600SemiBold", fontSize: 18, lineHeight: 24 },
  body: { fontFamily: "Nunito_400Regular", fontSize: 16, lineHeight: 24 },
  row: { fontFamily: "Nunito_500Medium", fontSize: 16, lineHeight: 22 },
  button: { fontFamily: "Nunito_600SemiBold", fontSize: 15, lineHeight: 20 },
  meta: { fontFamily: "Nunito_500Medium", fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: "Nunito_400Regular", fontSize: 13, lineHeight: 18 },
  navLabel: { fontFamily: "Nunito_500Medium", fontSize: 12, lineHeight: 16 },
  navLabelActive: { fontFamily: "Nunito_700Bold", fontSize: 12, lineHeight: 16 },
  /** History activity total. Numbers stay on Nunito, never Fredoka. */
  statNumber: { fontFamily: "Nunito_700Bold", fontSize: 44, lineHeight: 48 },
} as const;
