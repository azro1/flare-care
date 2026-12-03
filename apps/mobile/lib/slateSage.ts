/**
 * Soft Sage. Surfaces and the accent are sage.
 * The progress hint is the sage pill. Overdue reds stay the existing pair.
 */

/** Sage text on the dark page. Light mode uses the darker sage. */
export const SLATE_SAGE_ACCENT_TEXT = "#D3E5D8";
export const SLATE_SAGE_ACCENT_TEXT_LIGHT = "#3F6650";
/**
 * Edge wash on Today and Care. Light top fades from `lightTop` to `lightTopFade`.
 * The bottom values are the footer edge. Dark top fades into the page.
 */
export const PAGE_EDGE_WASH = {
  lightTop: "#E7EFE8",
  lightTopFade: "#EEF3EF",
  lightBottom: "#EAF0EB",
  darkTop: "#101813",
  darkBottom: "#111914",
} as const;

/** Task stripe. The progress bar is the sage hint, not this. */
export const SLATE_SAGE_STRIPE = "#B5CABC";
export const SLATE_SAGE_STRIPE_LIGHT = "#5C7D68";
/** Pale sage for the light Care header. Discs stay the stripe light. */
export const SLATE_SAGE_PALE_OAT = "#EEF5EF";
export const SLATE_SAGE_PROGRESS = "#4E8766";
export const SLATE_SAGE_PROGRESS_LIGHT = "#36664C";
/** Icon on a sage chip or the Today pill. */
export const SLATE_SAGE_ON_CHIP = "#E8F1EA";
export const SLATE_SAGE_ON_CHIP_LIGHT = "#3F6650";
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
 * One sage disc for light and dark, on a card or on the page.
 * The circle is the light sage stripe. The icon is the cream that already sits on a chip.
 * That pair clears the card and the page, so screens do not swap discs.
 */
export const TILE_CHIP = {
  dark: { circle: SLATE_SAGE_STRIPE_LIGHT, icon: SLATE_SAGE_ON_CHIP },
  light: { circle: SLATE_SAGE_STRIPE_LIGHT, icon: SLATE_SAGE_ON_CHIP },
} as const;

export const SLATE_SAGE = {
  bg: "#0B100D",
  bgMid: "#0B100D",
  bgDeep: "#0B100D",
  screen: "#0B100D",
  surface: "#1A231E",
  surfaceRaised: "#212B25",
  trayRow: "#212B25",
  /** Darker group card. One step above the page, below the main cards. */
  trayCard: "#171F1B",
  iconDisc: "#5C7D68",
  card: "#1A231E",
  greetingGlassTop: "#212B25",
  greetingGlassBottom: "#171F1B",
  cardGlassTop: "#1A231E",
  cardGlassBottom: "#171F1B",
  border: "rgba(181,202,188,0.16)",
  text: "#EEF2F4",
  textSecondary: "#A9B4BA",
  textTertiary: "#8E9AA1",
  accent: SLATE_SAGE_ACCENT_TEXT,
  onAccent: SLATE_SAGE_ON_HINT,
  medsFillTop: "#212B25",
  medsFillBottom: "#171F1B",
  hydrationFillTop: "#212B25",
  hydrationFillBottom: "#171F1B",
  success: SLATE_SAGE_ACCENT_TEXT,
  warning: SLATE_SAGE_ACCENT_TEXT,
  error: SLATE_SAGE_OVERDUE,
  navBar: "#212B25",
  progressTrack: "#171F1B",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  insetHairline: "rgba(255,255,255,0.045)",
  waveOpacity: 0.55,
  captionOpacity: 0.9,
  greetingGlow: "transparent",
  accentGlow: "transparent",
  mascotGlow: "transparent",
  /** Pale well behind Meds/Hydration icons in dark. */
  iconWell: "#F1F6F2",
} as const;

/** Light Slate Sage, sampled from the light Poco screenshot. Locked with the dark palette. */
export const SLATE_SAGE_LIGHT = {
  screen: "#F2F6F2",
  screenMid: "#ECF2ED",
  screenBottom: "#EAF0EB",
  card: "#FFFFFF",
  greeting: "#FFFFFF",
  text: "#1A2226",
  textSecondary: "#56636A",
  muted: "#606D74",
  accent: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  medsFillTop: "#FFFFFF",
  medsFillBottom: "#F1F6F2",
  hydrationFillTop: "#FFFFFF",
  hydrationFillBottom: "#F1F6F2",
  border: "#DCE6DE",
  navBar: "#FFFFFF",
  progressTrack: "#DCE6DE",
  /** Still-to-do rail. One step under progressTrack so it reads on the light page. */
  stillTrack: "#DCE6DE",
  /** Light group card. Page sits behind it; white cards sit above it. */
  group: "#ECF2ED",
  weatherChip: "#EEF5EF",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  success: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  warning: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  error: SLATE_SAGE_OVERDUE_LIGHT,
  onCta: "#FFFFFF",
  /** Neutral disc behind icons. */
  disc: "#5C7D68",
} as const;
