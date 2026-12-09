import { todayMaterial3 } from "./todayMaterial3";

/**
 * Soft Sage. Surfaces and the accent are sage.
 * The progress hint is the sage pill. Overdue reds stay the existing pair.
 */

/** Primary on the dark page. Light mode uses the brown primary. */
export const SLATE_SAGE_ACCENT_TEXT = "#DCC2AE";
export const SLATE_SAGE_ACCENT_TEXT_LIGHT = "#6F5A4A";
/**
 * Edge wash. Flat Material 3 surface, so the page stays putty.
 */
export const PAGE_EDGE_WASH = {
  lightTop: "#FFF8F5",
  lightTopFade: "#FFF8F5",
  lightBottom: "#FFF8F5",
  darkTop: "#151311",
  darkBottom: "#151311",
} as const;

/** Task stripe. Primary brown, light and dark. */
export const SLATE_SAGE_STRIPE = "#DCC2AE";
export const SLATE_SAGE_STRIPE_LIGHT = "#6F5A4A";
/** Raised surface behind a light header. */
export const SLATE_SAGE_PALE_OAT = "#E8E1DD";
export const SLATE_SAGE_PROGRESS = "#DCC2AE";
export const SLATE_SAGE_PROGRESS_LIGHT = "#6F5A4A";
/** Icon on a primary chip. Dark onPrimary, light onPrimary. */
export const SLATE_SAGE_ON_CHIP = "#3E2D1F";
export const SLATE_SAGE_ON_CHIP_LIGHT = "#FFFFFF";
/** Label on a filled dark control. */
export const SLATE_SAGE_ON_HINT = "#242C2F";
export const SLATE_SAGE_OVERDUE = "#FFB4AB";
export const SLATE_SAGE_OVERDUE_STRIPE = "#AC605B";
export const SLATE_SAGE_OVERDUE_LIGHT = "#BA1A1A";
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
  dark: { circle: "#DCC2AE", icon: "#3E2D1F" },
  light: { circle: "#6F5A4A", icon: "#FFFFFF" },
} as const;

export const SLATE_SAGE = {
  bg: "#151311",
  bgMid: "#151311",
  bgDeep: "#151311",
  screen: "#151311",
  surface: "#383432",
  surfaceRaised: "#383432",
  trayRow: "#383432",
  /** Darker group card. One step above the page, below the main cards. */
  trayCard: "#151311",
  iconDisc: "#DCC2AE",
  card: "#383432",
  greetingGlassTop: "#383432",
  greetingGlassBottom: "#151311",
  cardGlassTop: "#383432",
  cardGlassBottom: "#151311",
  border: todayMaterial3(true).outlineVariant,
  text: "#E8E1DD",
  textSecondary: "#CCC5C2",
  textTertiary: "#B4AEAB",
  accent: SLATE_SAGE_ACCENT_TEXT,
  onAccent: "#3E2D1F",
  medsFillTop: "#383432",
  medsFillBottom: "#383432",
  hydrationFillTop: "#383432",
  hydrationFillBottom: "#383432",
  success: SLATE_SAGE_ACCENT_TEXT,
  warning: SLATE_SAGE_ACCENT_TEXT,
  error: SLATE_SAGE_OVERDUE,
  navBar: "#383432",
  progressTrack: "#4A4644",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  insetHairline: "rgba(255,255,255,0.045)",
  waveOpacity: 0.55,
  captionOpacity: 0.9,
  greetingGlow: "transparent",
  accentGlow: "transparent",
  mascotGlow: "transparent",
  /** Pale well behind Meds/Hydration icons in dark. */
  iconWell: "#DCC2AE",
} as const;

/** Light putty. Page is surface. Cards are surface container highest. */
export const SLATE_SAGE_LIGHT = {
  screen: "#FFF8F5",
  screenMid: "#E8E1DD",
  screenBottom: "#FFF8F5",
  card: "#E8E1DD",
  greeting: "#E8E1DD",
  text: "#1E1B19",
  textSecondary: "#4A4644",
  muted: "#4A4644",
  accent: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  medsFillTop: "#E8E1DD",
  medsFillBottom: "#E8E1DD",
  hydrationFillTop: "#E8E1DD",
  hydrationFillBottom: "#E8E1DD",
  border: todayMaterial3(false).outlineVariant,
  navBar: "#E8E1DD",
  progressTrack: "#E8E1DD",
  /** Still-to-do rail. Outline on the putty page. */
  stillTrack: todayMaterial3(false).outlineVariant,
  /** Light group card. Same raised surface as the Meds and Water bar. */
  group: "#E8E1DD",
  weatherChip: "#E8E1DD",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  success: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  warning: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  error: SLATE_SAGE_OVERDUE_LIGHT,
  onCta: "#FFFFFF",
  /** Primary disc behind icons. */
  disc: "#6F5A4A",
} as const;
