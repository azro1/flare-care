/**
 * Shared type roles. Outfit for titles. Ubuntu Sans for everything else.
 * Screens reference these by name. Numbers, doses and times never use Outfit.
 */
export const type = {
  screenTitle: { fontFamily: "Outfit_600SemiBold", fontSize: 24, lineHeight: 30 },
  greeting: { fontFamily: "Outfit_600SemiBold", fontSize: 26, lineHeight: 32 },
  sectionHeading: { fontFamily: "Outfit_600SemiBold", fontSize: 18, lineHeight: 24 },
  body: { fontFamily: "UbuntuSans_400Regular", fontSize: 16, lineHeight: 24 },
  row: { fontFamily: "UbuntuSans_500Medium", fontSize: 16, lineHeight: 22 },
  button: { fontFamily: "UbuntuSans_600SemiBold", fontSize: 15, lineHeight: 20 },
  meta: { fontFamily: "UbuntuSans_500Medium", fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: "UbuntuSans_400Regular", fontSize: 13, lineHeight: 18 },
  navLabel: { fontFamily: "UbuntuSans_500Medium", fontSize: 12, lineHeight: 16 },
  navLabelActive: { fontFamily: "UbuntuSans_700Bold", fontSize: 12, lineHeight: 16 },
  /** History activity total. Numbers stay on Ubuntu, never Outfit. */
  statNumber: { fontFamily: "UbuntuSans_700Bold", fontSize: 44, lineHeight: 48 },
} as const;
