import { todayMaterial3 } from "./todayMaterial3";

/**
 * Olive. Surfaces and the accent are olive.
 * The progress hint is the olive pill. Overdue reds stay the existing pair.
 */

/** Primary on the dark page. Light mode uses the olive primary. */
export const SLATE_SAGE_ACCENT_TEXT = "#C8C7AF";
export const SLATE_SAGE_ACCENT_TEXT_LIGHT = "#5E5F48";
/**
 * Edge wash. Flat Material 3 surface, so the page stays one colour.
 */
export const PAGE_EDGE_WASH = {
  lightTop: "#FDF9F3",
  lightTopFade: "#FDF9F3",
  lightBottom: "#FDF9F3",
  darkTop: "#13140D",
  darkBottom: "#13140D",
} as const;

/** Task stripe. Primary olive, light and dark. */
export const SLATE_SAGE_STRIPE = "#C8C7AF";
export const SLATE_SAGE_STRIPE_LIGHT = "#5E5F48";
/** Raised surface behind a light header. */
export const SLATE_SAGE_PALE_OAT = "#E5E2DC";
export const SLATE_SAGE_PROGRESS = "#C8C7AF";
export const SLATE_SAGE_PROGRESS_LIGHT = "#5E5F48";
/** Icon on a primary chip. Dark onPrimary, light onPrimary. */
export const SLATE_SAGE_ON_CHIP = "#30311F";
export const SLATE_SAGE_ON_CHIP_LIGHT = "#FFFFFF";
/** Label on a filled dark control. */
export const SLATE_SAGE_ON_HINT = "#242C2F";
export const SLATE_SAGE_OVERDUE = "#FFB4AB";
export const SLATE_SAGE_OVERDUE_STRIPE = "#AC605B";
export const SLATE_SAGE_OVERDUE_LIGHT = "#BA1A1A";
export const SLATE_SAGE_OVERDUE_STRIPE_LIGHT = "#D66F69";
/** Weather chip on the dark greeting. No stroke. */
export const SLATE_SAGE_WEATHER = "#35352D";
/** Small flame icon on dark. */
export const SLATE_SAGE_FLAME_ICON = "#C8C7AF";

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
 * One olive disc for light and dark, on a card or on the page.
 * The circle is the olive primary. The icon is the colour that already sits on a chip.
 * That pair clears the card and the page, so screens do not swap discs.
 */
export const TILE_CHIP = {
  dark: { circle: "#C8C7AF", icon: "#30311F" },
  light: { circle: "#5E5F48", icon: "#FFFFFF" },
} as const;

export const SLATE_SAGE = {
  bg: "#13140D",
  bgMid: "#13140D",
  bgDeep: "#13140D",
  screen: "#13140D",
  surface: "#35352D",
  surfaceRaised: "#35352D",
  trayRow: "#35352D",
  /** Darker group card. One step above the page, below the main cards. */
  trayCard: "#13140D",
  iconDisc: "#C8C7AF",
  card: "#35352D",
  greetingGlassTop: "#35352D",
  greetingGlassBottom: "#13140D",
  cardGlassTop: "#35352D",
  cardGlassBottom: "#13140D",
  border: todayMaterial3(true).outlineVariant,
  text: "#E7E5D6",
  textSecondary: "#CAC8B9",
  textTertiary: "#B2AFAC",
  accent: SLATE_SAGE_ACCENT_TEXT,
  onAccent: "#30311F",
  medsFillTop: "#35352D",
  medsFillBottom: "#35352D",
  hydrationFillTop: "#35352D",
  hydrationFillBottom: "#35352D",
  success: SLATE_SAGE_ACCENT_TEXT,
  warning: SLATE_SAGE_ACCENT_TEXT,
  error: SLATE_SAGE_OVERDUE,
  navBar: "#35352D",
  progressTrack: "#4C4C44",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  insetHairline: "rgba(255,255,255,0.045)",
  waveOpacity: 0.55,
  captionOpacity: 0.9,
  greetingGlow: "transparent",
  accentGlow: "transparent",
  mascotGlow: "transparent",
  /** Pale well behind Meds/Hydration icons in dark. */
  iconWell: "#C8C7AF",
} as const;

/** Light olive. Page is surface. Cards are surface container highest. */
export const SLATE_SAGE_LIGHT = {
  screen: "#FDF9F3",
  screenMid: "#E5E2DC",
  screenBottom: "#FDF9F3",
  card: "#E5E2DC",
  greeting: "#E5E2DC",
  text: "#1B1B16",
  textSecondary: "#464541",
  muted: "#464541",
  accent: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  medsFillTop: "#E5E2DC",
  medsFillBottom: "#E5E2DC",
  hydrationFillTop: "#E5E2DC",
  hydrationFillBottom: "#E5E2DC",
  border: todayMaterial3(false).outlineVariant,
  navBar: "#E5E2DC",
  progressTrack: "#E5E2DC",
  /** Still-to-do rail. Outline on the olive page. */
  stillTrack: todayMaterial3(false).outlineVariant,
  /** Light group card. Same raised surface as the Meds and Water bar. */
  group: "#E5E2DC",
  weatherChip: "#E5E2DC",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  success: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  warning: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  error: SLATE_SAGE_OVERDUE_LIGHT,
  onCta: "#FFFFFF",
  /** Primary disc behind icons. */
  disc: "#5E5F48",
} as const;
