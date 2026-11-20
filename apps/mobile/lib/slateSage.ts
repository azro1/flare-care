/**
 * Ember & Oat preview. Surfaces stay Butter. The accent is oat.
 * Ember is the progress bar only. Overdue reds stay the existing pair.
 */

/** Oat text on the dark page. Light mode uses the darker oat. */
export const SLATE_SAGE_ACCENT_TEXT = "#E7D8C7";
export const SLATE_SAGE_ACCENT_TEXT_LIGHT = "#60503E";
/** Task stripe. The progress bar is ember, not this. */
export const SLATE_SAGE_STRIPE = "#CBBBA8";
export const SLATE_SAGE_STRIPE_LIGHT = "#847461";
/** Pale oat for the light Care header. Discs stay the stripe light. */
export const SLATE_SAGE_PALE_OAT = "#F6EDE2";
export const SLATE_SAGE_PROGRESS = "#C25921";
export const SLATE_SAGE_PROGRESS_LIGHT = "#B5521B";
/** Icon on an espresso chip or the Today pill. */
export const SLATE_SAGE_ON_CHIP = "#ECDFD0";
export const SLATE_SAGE_ON_CHIP_LIGHT = "#60503E";
/** Label on a filled dark control. */
export const SLATE_SAGE_ON_HINT = "#242C2F";
export const SLATE_SAGE_OVERDUE = "#DC9790";
export const SLATE_SAGE_OVERDUE_STRIPE = "#AC605B";
export const SLATE_SAGE_OVERDUE_LIGHT = "#A94743";
export const SLATE_SAGE_OVERDUE_STRIPE_LIGHT = "#D66F69";
/** Weather chip on the dark greeting. No stroke. */
export const SLATE_SAGE_WEATHER = "#313A3E";
/** Small flame icon on dark. The mascot PNG stays #B5521B. */
export const SLATE_SAGE_FLAME_ICON = "#C25921";

/**
 * Care emphasis. Orange is the Tomorrow chip.
 * Icon discs use TILE_CHIP, on a card or on the page.
 */
export const CARE_EMPHASIS = {
  fill: "#DA3800",
  onFill: "#FFFFFF",
  title: "#EEF2F5",
} as const;

/**
 * One oat disc for light and dark, on a card or on the page.
 * The circle is the light oat stripe. The icon is the oat that already sits on a chip.
 * That pair clears the card and the page, so screens do not swap discs.
 */
export const TILE_CHIP = {
  dark: { circle: SLATE_SAGE_STRIPE_LIGHT, icon: SLATE_SAGE_ON_CHIP },
  light: { circle: SLATE_SAGE_STRIPE_LIGHT, icon: SLATE_SAGE_ON_CHIP },
} as const;

export const SLATE_SAGE = {
  bg: "#0B0F12",
  bgMid: "#0B0F12",
  bgDeep: "#0B0F12",
  screen: "#0B0F12",
  surface: "#1A2226",
  surfaceRaised: "#242C2F",
  trayRow: "#242C2F",
  /** Darker group card. One step above the page, below the main cards. */
  trayCard: "#1A2024",
  iconDisc: "#242C30",
  card: "#1E262A",
  greetingGlassTop: "#242C30",
  greetingGlassBottom: "#1A2226",
  cardGlassTop: "#1E262A",
  cardGlassBottom: "#1A2226",
  border: "rgba(160,180,170,0.16)",
  text: "#EEF2F4",
  textSecondary: "#A9B4BA",
  textTertiary: "#8E9AA1",
  accent: SLATE_SAGE_ACCENT_TEXT,
  onAccent: SLATE_SAGE_ON_HINT,
  medsFillTop: "#242C2F",
  medsFillBottom: "#1A2024",
  hydrationFillTop: "#242C2F",
  hydrationFillBottom: "#1A2024",
  success: SLATE_SAGE_ACCENT_TEXT,
  warning: SLATE_SAGE_ACCENT_TEXT,
  error: SLATE_SAGE_OVERDUE,
  navBar: "#242C2F",
  progressTrack: "#1C2427",
  weatherBg: "transparent",
  weatherBorder: "transparent",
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
  screen: "#F3F5F4",
  screenMid: "#E9EEEA",
  screenBottom: "#F3F5F4",
  card: "#FFFFFF",
  greeting: "#FFFFFF",
  text: "#1A2226",
  textSecondary: "#56636A",
  muted: "#606D74",
  accent: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  medsFillTop: "#FFFFFF",
  medsFillBottom: "#E9EDEC",
  hydrationFillTop: "#FFFFFF",
  hydrationFillBottom: "#E9EDEC",
  border: "#E3E8E5",
  navBar: "#FFFFFF",
  progressTrack: "#E2E7E6",
  /** Still-to-do rail. One step under progressTrack so it reads on the light page. */
  stillTrack: "#D6DCDA",
  /** Light group card. Page sits behind it; white cards sit above it. */
  group: "#E9EDEC",
  weatherChip: "#EDF0EF",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  success: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  warning: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  error: SLATE_SAGE_OVERDUE_LIGHT,
  onCta: "#FFFFFF",
  /** Neutral disc behind icons. */
  disc: "#D6DCDA",
} as const;
