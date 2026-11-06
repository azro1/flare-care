/**
 * FlareCare’s locked palette. Dark Slate Sage, measured from the Poco mock.
 * Do not replace this file with another theme unless Simon asks.
 */

/** One hint for both modes. Buttons, bars, links, nav, and every other accent read this. */
export const SLATE_SAGE_HINT = "#1E4D8C";
/** Icons on the lighter tray rows. Brighter than the hint so they read on that grey. */
export const SLATE_SAGE_ROW_ICON = "#4A94D4";
/** Label and icon on a filled hint. */
export const SLATE_SAGE_ON_HINT = "#FFFFFF";

export const SLATE_SAGE = {
  bg: "#0B0F12",
  bgMid: "#0B0F12",
  bgDeep: "#0B0F12",
  screen: "#0B0F12",
  surface: "#1A2226",
  surfaceRaised: "#242C30",
  trayRow: "#242C30",
  /** Dark fill for the Profile and Care cards that hold the inner rows. */
  trayCard: "#141A1D",
  iconDisc: "#242C30",
  card: "#1E262A",
  greetingGlassTop: "#242C30",
  greetingGlassBottom: "#1A2226",
  cardGlassTop: "#1E262A",
  cardGlassBottom: "#1A2226",
  border: "rgba(160,180,170,0.16)",
  text: "#EEF2F0",
  textSecondary: "#9AA8A2",
  textTertiary: "#6A7872",
  accent: SLATE_SAGE_HINT,
  onAccent: SLATE_SAGE_ON_HINT,
  medsFillTop: "#6A9070",
  medsFillBottom: "#243028",
  hydrationFillTop: "#5A9088",
  hydrationFillBottom: "#1C3030",
  success: SLATE_SAGE_HINT,
  warning: SLATE_SAGE_HINT,
  error: "#C47878",
  navBar: "#141A1C",
  progressTrack: "#1C2428",
  weatherBg: "rgba(30,77,140,0.08)",
  weatherBorder: "rgba(30,77,140,0.18)",
  insetHairline: "rgba(255,255,255,0.04)",
  waveOpacity: 0.55,
  captionOpacity: 0.9,
  greetingGlow: "transparent",
  accentGlow: "transparent",
  mascotGlow: "transparent",
  /** Near-white mint well behind Meds/Hydration icons in dark Soft Well. */
  iconWell: "#FAFBFA",
} as const;

/** Light Slate Sage, sampled from the light Poco screenshot. Locked with the dark palette. */
export const SLATE_SAGE_LIGHT = {
  screen: "#F2F5F3",
  screenMid: "#EAEEEB",
  screenBottom: "#E7EBE8",
  card: "#FFFFFF",
  greeting: "#FFFFFF",
  text: "#0C1612",
  textSecondary: "#40504A",
  muted: "#5A6360",
  accent: SLATE_SAGE_HINT,
  medsFillTop: "#AFD0B9",
  medsFillBottom: "#E0EEE5",
  hydrationFillTop: "#A8CCC8",
  hydrationFillBottom: "#DDE1DE",
  border: "#E3E8E5",
  navBar: "#FFFFFF",
  progressTrack: "#DDE5E1",
  weatherBg: "#EAF1ED",
  weatherBorder: "#D5E5DC",
  success: SLATE_SAGE_HINT,
  warning: "#C47D2E",
  error: "#D1433F",
  onCta: SLATE_SAGE_ON_HINT,
  /** Icon circles. Dark matches the page. Light is a clearer sage so the disc reads on the page and on white cards. */
  disc: "#C9D6CF",
} as const;
