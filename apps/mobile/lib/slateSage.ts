import { todayMaterial3 } from "./todayMaterial3";

/**
 * Rosewood Clay. Surfaces and the accent are clay.
 * The progress hint is the clay pill. Overdue reds stay the existing pair.
 */

/** Primary on the dark page. Light mode uses the clay primary. */
export const SLATE_SAGE_ACCENT_TEXT = "#DEBFBF";
export const SLATE_SAGE_ACCENT_TEXT_LIGHT = "#715857";
/**
 * Edge wash. Flat Material 3 surface, so the page stays one colour.
 */
export const PAGE_EDGE_WASH = {
  lightTop: "#FFF8F7",
  lightTopFade: "#FFF8F7",
  lightBottom: "#FFF8F7",
  darkTop: "#151311",
  darkBottom: "#151311",
} as const;

/** Task stripe. Primary clay, light and dark. */
export const SLATE_SAGE_STRIPE = "#DEBFBF";
export const SLATE_SAGE_STRIPE_LIGHT = "#715857";
/** Raised surface behind a light header. */
export const SLATE_SAGE_PALE_OAT = "#E9E1E1";
export const SLATE_SAGE_PROGRESS = "#DEBFBF";
export const SLATE_SAGE_PROGRESS_LIGHT = "#715857";
/** Icon on a primary chip. Dark onPrimary, light onPrimary. */
export const SLATE_SAGE_ON_CHIP = "#402B2B";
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
 * One clay disc for light and dark, on a card or on the page.
 * The circle is the clay primary. The icon is the colour that already sits on a chip.
 * That pair clears the card and the page, so screens do not swap discs.
 */
export const TILE_CHIP = {
  dark: { circle: "#DEBFBF", icon: "#402B2B" },
  light: { circle: "#715857", icon: "#FFFFFF" },
} as const;

export const SLATE_SAGE = {
  bg: "#151311",
  bgMid: "#151311",
  bgDeep: "#151311",
  screen: "#151311",
  surface: "#393433",
  surfaceRaised: "#393433",
  trayRow: "#393433",
  /** Darker group card. One step above the page, below the main cards. */
  trayCard: "#151311",
  iconDisc: "#DEBFBF",
  card: "#393433",
  greetingGlassTop: "#393433",
  greetingGlassBottom: "#151311",
  cardGlassTop: "#393433",
  cardGlassBottom: "#151311",
  border: todayMaterial3(true).outlineVariant,
  text: "#ECE2DF",
  textSecondary: "#CEC6C6",
  textTertiary: "#B4AEAD",
  accent: SLATE_SAGE_ACCENT_TEXT,
  onAccent: "#402B2B",
  medsFillTop: "#393433",
  medsFillBottom: "#393433",
  hydrationFillTop: "#393433",
  hydrationFillBottom: "#393433",
  success: SLATE_SAGE_ACCENT_TEXT,
  warning: SLATE_SAGE_ACCENT_TEXT,
  error: SLATE_SAGE_OVERDUE,
  navBar: "#393433",
  progressTrack: "#4B4645",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  insetHairline: "rgba(255,255,255,0.045)",
  waveOpacity: 0.55,
  captionOpacity: 0.9,
  greetingGlow: "transparent",
  accentGlow: "transparent",
  mascotGlow: "transparent",
  /** Pale well behind Meds/Hydration icons in dark. */
  iconWell: "#DEBFBF",
} as const;

/** Light clay. Page is surface. Cards are surface container highest. */
export const SLATE_SAGE_LIGHT = {
  screen: "#FFF8F7",
  screenMid: "#E9E1E1",
  screenBottom: "#FFF8F7",
  card: "#E9E1E1",
  greeting: "#E9E1E1",
  text: "#201919",
  textSecondary: "#4A4544",
  muted: "#4A4544",
  accent: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  medsFillTop: "#E9E1E1",
  medsFillBottom: "#E9E1E1",
  hydrationFillTop: "#E9E1E1",
  hydrationFillBottom: "#E9E1E1",
  border: todayMaterial3(false).outlineVariant,
  navBar: "#E9E1E1",
  progressTrack: "#E9E1E1",
  /** Still-to-do rail. Outline on the putty page. */
  stillTrack: todayMaterial3(false).outlineVariant,
  /** Light group card. Same raised surface as the Meds and Water bar. */
  group: "#E9E1E1",
  weatherChip: "#E9E1E1",
  weatherBg: "transparent",
  weatherBorder: "transparent",
  success: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  warning: SLATE_SAGE_ACCENT_TEXT_LIGHT,
  error: SLATE_SAGE_OVERDUE_LIGHT,
  onCta: "#FFFFFF",
  /** Primary disc behind icons. */
  disc: "#715857",
} as const;
