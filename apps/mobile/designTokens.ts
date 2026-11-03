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
  /** 12px - Today still-to-do row */
  taskRow: 12,
  /** 12px - tray/segmented track */
  tray: 12,
  /** 14px - Meds and Hydration cards */
  tile: 14,
  /** 16px - primary button */
  button: 16,
  /** 14px - card */
  card: 14,
  /** 18px - greeting card */
  greeting: 18,
  /** 22px - hero card */
  hero: 22,
  /** 46px - stat ring (circular) */
  ring: 46,
  /** Fully rounded pills, progress, and the bottom nav */
  pill: 999,
} as const;

/** Typography scale. Slate Sage uses Space Grotesk 500/700 and DM Sans 400. */
export const TYPOGRAPHY = {
  fontFamily: {
    /** DM Sans 400 — body and captions */
    regular: 'DMSans_400Regular',
    /** Space Grotesk 500 — labels, buttons, nav */
    medium: 'SpaceGrotesk_500Medium',
    /** Space Grotesk 500. No 600 is loaded. */
    semibold: 'SpaceGrotesk_500Medium',
    /** Space Grotesk 700 — titles */
    bold: 'SpaceGrotesk_700Bold',
    /** Space Grotesk 700. No heavier weight is loaded. */
    extrabold: 'SpaceGrotesk_700Bold',
    /** Space Grotesk 700 — greeting title */
    greeting: 'SpaceGrotesk_700Bold',
    /** Space Grotesk 700 — tile counts */
    display: 'SpaceGrotesk_700Bold',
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
    /** 40px - Today fill-tile count */
    tileValue: 40,
  },
  /** Slate Sage roles: size, line height, letter spacing. */
  type: {
    display: { fontSize: 40, lineHeight: 40, letterSpacing: -1 },
    h1: { fontSize: 24, lineHeight: 26.88, letterSpacing: -0.35 },
    body: { fontSize: 14, lineHeight: 19.6, letterSpacing: 0 },
    label: { fontSize: 12, lineHeight: 16, letterSpacing: 0 },
    overline: { fontSize: 10, lineHeight: 13, letterSpacing: 1.2 },
    nav: { fontSize: 10, lineHeight: 13, letterSpacing: 0 },
    date: { fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
    weather: { fontSize: 11, lineHeight: 14, letterSpacing: 0 },
    denom: { fontSize: 20, lineHeight: 24, letterSpacing: 0 },
    caption: { fontSize: 12, lineHeight: 16, letterSpacing: 0 },
    meta: { fontSize: 13, lineHeight: 16, letterSpacing: 0 },
    time: { fontSize: 12, lineHeight: 16, letterSpacing: 0 },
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
  /** Today fill tile height */
  statTileHeight: 148,
  /** Gap between the two Today fill tiles */
  statTileGap: 10,
  /** Fixed wave height inside a Today fill tile */
  statWaveHeight: 64,
  /** Gap from the greeting card to the fill tiles */
  todayMetricsGap: 18,
  /** Gap from the fill tiles to Still to do */
  todayStillGap: 22,
  /** Still to do progress track */
  stillProgressHeight: 8,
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
