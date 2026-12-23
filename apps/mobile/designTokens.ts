/**
 * Midnight Lagoon Design System Tokens
 * 
 * Central design tokens for spacing, radii, typography, and shadows.
 * All components must reference these tokens instead of hardcoded values.
 */

/** Spacing scale (in px) */
export const SPACING = {
  /** 2px - minimal gap */
  xxs: 2,
  /** 4px - tiny gap */
  xs: 4,
  /** 8px - small gap, tray row gap */
  sm: 8,
  /** 12px - tray padding, tile padding */
  md: 12,
  /** 14px - tray row padding. Card gap between Today tiles is DIMENSIONS.statTileGap. */
  card: 14,
  /** 16px - card padding, section label margin top */
  lg: 16,
  /** 16px - screen side inset */
  screen: 16,
  /** 26px - gap between Today sections */
  section: 26,
  /** 22px - large spacing */
  xl: 22,
  /** 26px - icon tile size */
  iconTile: 26,
} as const;

/** Border radius scale (in px) */
export const RADIUS = {
  /** 8px - icon tile corner */
  iconTile: 8,
  /** 10px - hero card action buttons and Today task rows */
  heroButton: 10,
  /** 16px - Today still-to-do row */
  taskRow: 16,
  /** 12px - tray/segmented track */
  tray: 12,
  /** 20px - Meds and Hydration cards */
  tile: 20,
  /** 16px - primary button */
  button: 16,
  /** 20px - card */
  card: 20,
  /** 24px - Questions slide-up sheet top corners */
  sheet: 24,
  /** 20px - greeting card and the bottom nav */
  greeting: 20,
  nav: 20,
  /** 22px - hero card */
  hero: 22,
  /** 46px - stat ring (circular) */
  ring: 46,
  /** Fully rounded pills, progress, and the bottom nav */
  pill: 999,
} as const;

/**
 * Titles and the greeting are Fredoka 600.
 * Body text is Nunito 400. Other weights stay Nunito.
 * On Android each weight is its own family name.
 */
const BODY_FONT = "Nunito_400Regular";
const BODY_MEDIUM = "Nunito_500Medium";
const BODY_SEMIBOLD = "Nunito_600SemiBold";
const COUNT_FONT = "Nunito_700Bold";
const TITLE_FONT = "Fredoka_600SemiBold";
const HEADING_FONT = "Fredoka_600SemiBold";

/** 0.15 tracking on 12–14sp text in dark mode only. */
export function smallTextTracking(isDark: boolean, fontSize: number): number {
  return isDark && fontSize >= 12 && fontSize <= 14 ? 0.15 : 0;
}

/** Typography scale. Reading text is Nunito. Titles are Fredoka. */
export const TYPOGRAPHY = {
  fontFamily: {
    /** Body, captions, times */
    regular: BODY_FONT,
    /** Row titles, tile names, idle tab labels */
    medium: BODY_MEDIUM,
    /** Buttons, chips, the goal figure */
    semibold: BODY_SEMIBOLD,
    /** Greeting and headings */
    bold: HEADING_FONT,
    extrabold: HEADING_FONT,
    greeting: HEADING_FONT,
    /** Big counts only. Never a heading. */
    display: COUNT_FONT,
    /** Bold button label, only where asked. */
    buttonBold: COUNT_FONT,
    /** Still to do task names. */
    heroTitle: TITLE_FONT,
  },
  fontSize: {
    /** 12px - subtext, helper text */
    xs: 12,
    /** 13px - body */
    sm: 13,
    /** 14px - tray row text, tile text */
    md: 14,
    /** 16px - card titles */
    cardTitle: 16,
    /** 17px - buttons */
    button: 17,
    /** 19px - hero card title */
    heroTitle: 19,
    /** 20px - stat ring value, appointment card title */
    stat: 20,
    /** 24px - screen title */
    screenTitle: 24,
    /** 44px - Today fill-tile count */
    tileValue: 44,
  },
  /** Slate Sage roles: size, line height, letter spacing. */
  type: {
    display: { fontSize: 40, lineHeight: 40, letterSpacing: -1 },
    h1: { fontSize: 24, lineHeight: 26.88, letterSpacing: -0.35 },
    body: { fontSize: 14, lineHeight: 19.6, letterSpacing: 0 },
    label: { fontSize: 12, lineHeight: 16, letterSpacing: 0 },
    overline: { fontSize: 10, lineHeight: 13, letterSpacing: 1.2 },
    nav: { fontSize: 12, lineHeight: 16, letterSpacing: 0 },
    date: { fontSize: 14, lineHeight: 20, letterSpacing: 0 },
    weather: { fontSize: 13, lineHeight: 18, letterSpacing: 0 },
    denom: { fontSize: 18, lineHeight: 22, letterSpacing: 0 },
    caption: { fontSize: 13, lineHeight: 18, letterSpacing: 0 },
    meta: { fontSize: 14, lineHeight: 20, letterSpacing: 0 },
    time: { fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  },
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  letterSpacing: {
    /** 0.06em for section labels */
    section: 0.06,
  },
} as const;

/** Component-specific dimensions */
export const DIMENSIONS = {
  /** Icon tile size (26x26px) */
  iconTile: 26,
  /** Stat ring outer size (46x46px) */
  ringOuter: 46,
  /** Stat ring inner size (34x34px) */
  ringInner: 34,
  /** Primary button height (56px) */
  buttonHeight: 56,
  /** Mood face size (52x52px) */
  moodFace: 52,
  /** Today fill tile height. Measured from butter-home-dark.png. */
  statTileHeight: 156,
  /** Gap between the two Today fill tiles */
  statTileGap: 16,
  /** Fixed wave height inside a Today fill tile */
  statWaveHeight: 64,
  /** Gap from the greeting card to the fill tiles */
  todayMetricsGap: 24,
  /** Gap from the fill tiles to Still to do. The heading then sits 12 above the bar. */
  todayStillGap: 24,
  /** Still to do track. 8dp, radius 4. */
  stillProgressHeight: 8,
  stillProgressRadius: 4,
} as const;

/** Shadows - currently minimal/none in Midnight Lagoon design */
export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
} as const;

/** Opacity values for derived colors */
export const OPACITY = {
  /** Primary color at 22% for icon tile backgrounds */
  iconTile: 0.22,
  /** White at 16% for hero card mood faces */
  heroMood: 0.16,
  /** White at 18% for hero card action buttons */
  heroButton: 0.18,
} as const;
