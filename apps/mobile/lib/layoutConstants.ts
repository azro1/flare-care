import { Dimensions, Platform } from "react-native";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";

/** Horizontal inset for screens, cards, and header controls. */
export const SCREEN_EDGE_PADDING = 16;

/** Padding inside white cards (`trackerCard`, `styles.card`, etc.) — edge of card → content. */
export const CARD_INNER_PADDING = 14;

/** Slightly roomier padding for first-time welcome cards. */
export const WELCOME_CARD_INNER_PADDING = 18;

/** Section welcome cards match the dashboard "Getting Started" card — our largest welcome. */
export const WELCOME_CARD_MIN_HEIGHT = 280;

/**
 * Card-less informational pages (About, What is IBD?, legal) — a soft inset
 * that sits just inside the header controls (chevron / ⋮ at SCREEN_EDGE_PADDING)
 * so body text lines up closely with them instead of floating far inward.
 */
export const INFORMATIONAL_PAGE_HORIZONTAL_PADDING = 18;

/** Horizontal inset for every `LogHistoryList` tray row (inside the grey tray). */
export const TRAY_ROW_PADDING_H = 16;

/** Vertical pad for every `LogHistoryList` tray row. */
export const TRAY_ROW_PADDING_Y = 12;

/**
 * Alias of `TRAY_ROW_PADDING_H` — Account / browse trays.
 * Prefer `TRAY_ROW_PADDING_H` in new code; keep this export so existing call sites stay valid.
 */
export const ACCOUNT_LIST_ROW_PADDING = TRAY_ROW_PADDING_H;

/**
 * Dashboard Today’s activity tray — horizontal matches shared tray default.
 * @deprecated Prefer `ONE_LINE_TRAY_PADDING` for one-line link trays.
 */
export const TODAY_GOALS_ROW_PADDING = TRAY_ROW_PADDING_H;

/** @deprecated Prefer `ONE_LINE_TRAY_SEPARATOR_PAD`. */
export const TODAY_GOALS_ROW_PADDING_Y = 16;

/** @deprecated Use `ONE_LINE_TRAY_PADDING`. */
export const TRAY_IN_CARD_PADDING = 20;

/** @deprecated Use `ONE_LINE_TRAY_SEPARATOR_PAD`. */
export const TRAY_IN_CARD_SEPARATOR_PAD = 20;

/**
 * Outer pad inside the dark tray for **one-line** link lists (`OneLineTrayList` — Account, Legal).
 * Not the Logs two-line tray (`TRAY_ROW_PADDING_*`).
 */
export const ONE_LINE_TRAY_PADDING = TRAY_IN_CARD_PADDING;

/** Space above/below the hairline between one-line tray rows. */
export const ONE_LINE_TRAY_SEPARATOR_PAD = TRAY_IN_CARD_SEPARATOR_PAD;

/** Dashboard Recent Activity — matches `styles.recentActivityFeed` / feed row layout. */
export const RECENT_ACTIVITY_ROW_GAP = 14;
/** Max row height (single-line title + timestamp) — matches original static card. */
export const RECENT_ACTIVITY_ROW_HEIGHT = 42;
/** Rows visible in the feed before scrolling. */
export const RECENT_ACTIVITY_VISIBLE_ROWS = 2;

export function recentActivityFeedMaxHeight(visibleRows = RECENT_ACTIVITY_VISIBLE_ROWS): number {
  return visibleRows * RECENT_ACTIVITY_ROW_HEIGHT + Math.max(visibleRows - 1, 0) * RECENT_ACTIVITY_ROW_GAP;
}

/**
 * Dashboard content above the pill body (greeting, check-in, recent activity, segment row, paddings).
 * Used so short pill tabs keep a stable min height vs news shelf.
 */
export const HOME_DASHBOARD_CHROME_ABOVE_PILL_BODY = 420;

/** Floor for home pill body min height when the window is short. */
export const HOME_PILL_BODY_MIN_HEIGHT_FLOOR = 280;

/** Native `DateTimePicker` time mode — medication reminders, bowel log, etc. */
export const TIME_PICKER_MINUTE_INTERVAL = 5;

/**
 * Floating custom bottom tab bar (MainBottomTabBar).
 * Keep in sync with App.tsx styles — no hard-coded literals at the call site.
 */
export const TAB_BAR = {
  /** Outer bar height (icon + label column). */
  height: 80,
  /** Outer corner radius. Half the 80 bar height, so both ends are fully round. */
  borderRadius: 40,
  /** Inset from left/right screen edges. */
  insetHorizontal: 16,
  /** Gap between the bar and the safe-area bottom inset. */
  insetBottom: 28,
  /** Lucide icon size inside each tab. */
  iconSize: 22,
  /** Active tab disc. Width stays; height is the vertical padding around the icon. */
  activePillWidth: 64,
  activePillHeight: 36,
  /** Tab label font size. */
  labelFontSize: TYPOGRAPHY.type.nav.fontSize,
  /** Gap between icon and label. */
  labelGap: 3,
  /** 1px was the old outline. The bar is fill only. */
  borderWidth: 0,
  padTop: 8,
  padHorizontal: 4,
  padBottom: 7,
  /** Soft drop shadow (iOS + Android elevation). */
  shadowColor: "#000000",
  shadowOpacity: 0.25,
  shadowRadius: 8,
  shadowOffsetY: 4,
  elevation: 3,
} as const;

/** @deprecated Prefer TAB_BAR.height — kept so older imports keep resolving. */
export const BOTTOM_TAB_BAR_BODY_HEIGHT = TAB_BAR.height;

/** Full rendered clearance of MainBottomTabBar (pill + float gap + safe area). */
export function bottomTabBarHeight(bottomInset: number): number {
  return TAB_BAR.height + TAB_BAR.insetBottom + bottomInset;
}

/** Scroll padding so content clears the floating tab bar. */
export function bottomTabBarScrollInset(bottomInset: number): number {
  return bottomTabBarHeight(bottomInset) + SCREEN_EDGE_PADDING;
}

/** Inset for muted placeholder copy inside a `surfaceSubtle` empty tray. */
export const EMPTY_TRAY_PADDING = 14;

/** Space between sibling home tiles: Daily Check-in scroll + More grid. */
export const HOME_TILE_GAP = 12;

/** Lucide size on home feature tiles (My health / My tools grid). */
export const HOME_FEATURE_TILE_ICON_SIZE = 28;

/** Corner radius for home feature tiles. */
export const HOME_FEATURE_TILE_RADIUS = 12;

/** Min height for home feature tiles (My health grid + tools entry). */
export const HOME_FEATURE_TILE_MIN_HEIGHT = 116;

/**
 * Digits optically read larger than letters at muted (13).
 * Use caption (12) for values that contain a number, date, or time.
 */
export function flareTextHasDigit(text: string): boolean {
  return /\d/.test(text);
}

export const FLARE_FONT_SIZE = {
  /** Numbers / dates / times — digits read larger than letters at muted. */
  caption: 12,
  muted: 13,
  body: 14,
  /** Between body and nav — shelf titles, secondary links (e.g. Appointment Summary). */
  subhead: 15,
  navTitle: 16,
  sectionTitle: 18,
  /** Informational scroll pages (e.g. What is IBD?, About) — larger at rest so collapse reads clearly. */
  pageTitle: 22,
} as const;

export const FLARE_LINE_HEIGHT = {
  caption: 16,
  muted: 18,
  body: 20,
  subhead: 21,
  navTitle: 22,
  sectionTitle: 22,
  pageTitle: 27,
} as const;

/** Pair for collapsing titles on informational pages — use via `titlePreset="informational"`. */
export const INFORMATIONAL_PAGE_TITLE = {
  fontSize: 18,
  lineHeight: 23,
} as const;

export const FLARE_FONT_FAMILY = {
  regular: TYPOGRAPHY.fontFamily.regular,
  medium: TYPOGRAPHY.fontFamily.medium,
  semibold: TYPOGRAPHY.fontFamily.semibold,
  bold: TYPOGRAPHY.fontFamily.bold,
  extrabold: TYPOGRAPHY.fontFamily.bold,
  greeting: TYPOGRAPHY.fontFamily.greeting,
} as const;

/** Gap between stacked text lines — list title→subtitle, detail label→value. */
export const STACKED_LINE_GAP = 4;

/**
 * Title→subtitle gap inside `LogHistoryList` trays.
 * `STACKED_LINE_GAP` plus the +1 optical pad Logs browse rows use — do not re-add `marginTop: 1` in screens.
 */
export const LOG_TRAY_SECOND_LINE_GAP = STACKED_LINE_GAP + 1;

/** Confirm / notice modal — title→message. */
export const CONFIRM_MODAL_STACK_GAP = 8;
/** Confirm / notice modal — message→actions. */
export const CONFIRM_MODAL_ACTIONS_GAP = 16;
/** Saved dialog after a wizard log is saved. Material 3 dialog corner. */
export const CONFIRM_MODAL_SAVED_RADIUS = 28;

/** Confirm / notice modal title — shared by every `ConfirmModal`. */
export const CONFIRM_MODAL_TITLE = {
  fontSize: FLARE_FONT_SIZE.sectionTitle,
  fontFamily: FLARE_FONT_FAMILY.bold,
} as const;

/** Confirm / notice modal body — shared by every `ConfirmModal`. */
export const CONFIRM_MODAL_MESSAGE = {
  fontSize: FLARE_FONT_SIZE.subhead,
  lineHeight: FLARE_LINE_HEIGHT.subhead,
  fontFamily: FLARE_FONT_FAMILY.regular,
} as const;

/** Stacked field labels on log detail / review screens (`StackedDetailField`). */
export const DETAIL_FIELD_LABEL = {
  fontSize: FLARE_FONT_SIZE.muted,
  lineHeight: FLARE_LINE_HEIGHT.muted,
  fontFamily: FLARE_FONT_FAMILY.regular,
} as const;

/**
 * Small helper under links / footers (Appointment Summary hint, Account delete hint, etc.).
 * Pair with `textMuted` (or another color) at the call site.
 */
export const FLARE_CAPTION_HINT = {
  fontSize: FLARE_FONT_SIZE.caption,
  lineHeight: FLARE_LINE_HEIGHT.caption,
  fontFamily: FLARE_FONT_FAMILY.regular,
} as const;

/**
 * Underlined Help navigation (Hydration, Reminders, Track Meds → AccountHelp).
 * Pair with `c.text` — not `c.primary` (see DEV_NOTES tappable text rule).
 */
export const HELP_NAV_LINK_LABEL = {
  fontSize: FLARE_FONT_SIZE.navTitle,
  lineHeight: FLARE_LINE_HEIGHT.body,
  fontFamily: FLARE_FONT_FAMILY.regular,
  textDecorationLine: "underline" as const,
};

/** Hit target for `HELP_NAV_LINK_LABEL` — center under content / CTAs. */
export const HELP_NAV_LINK_PRESS = {
  alignSelf: "center" as const,
  paddingVertical: STACKED_LINE_GAP + 2,
};

/**
 * Top margin when a Help link sits under stacked actions (wizard Next / Previous).
 * Clears the last button label without a one-off magic number.
 */
export const HELP_NAV_LINK_BELOW_ACTIONS_MARGIN_TOP =
  CONFIRM_MODAL_ACTIONS_GAP + HOME_TILE_GAP;

/**
 * Secondary text actions next to shelf titles / under lists —
 * See my progress, See all, load more. Medium so they stay readable at small size.
 * Pair with `primary` (or another color) at the call site. Add underline only if the pattern needs it.
 */
export const FLARE_INLINE_ACTION_LINK = {
  fontSize: FLARE_FONT_SIZE.muted,
  lineHeight: FLARE_LINE_HEIGHT.muted,
  fontFamily: FLARE_FONT_FAMILY.medium,
} as const;

/** Tappable navigate row label — Account lists, wizard Edit, chart links. */
export const NAV_ROW_LABEL = {
  fontSize: FLARE_FONT_SIZE.body,
  fontFamily: FLARE_FONT_FAMILY.regular,
} as const;

/** Navigate / disclosure chevrons (`chevron-forward` / `-down` / `-up`). Not header back. */
export const NAV_ROW_CHEVRON_SIZE = FLARE_FONT_SIZE.navTitle;

/**
 * Stack header chrome icons — back, ⋮, ?, edit, delete.
 * One size so the bar doesn’t mix 20 / 22 / 24 weights.
 */
export const HEADER_CHROME_ICON_SIZE = 22;
/** Gap from the overflow icon box's right edge to its dots. The dots sit 10 of 24 units in from the glyph edge. */
export const HEADER_OVERFLOW_DOTS_INSET = Math.round((HEADER_CHROME_ICON_SIZE * 10) / 24);

/** Appointment detail mock. Use a shared token instead when one matches. */
/** Add appointment sheet. Values with no shared token. */
export const APPOINTMENT_SHEET = {
  radius: 28,
  padH: 20,
  handleWidth: 40,
  handleHeight: 5,
  handleRadius: 3,
  closeSize: 34,
  fieldHeight: 50,
  notesHeight: 88,
  labelGap: 7,
  pairGap: 10,
  saveHeight: 54,
  footerBottom: 26,
} as const;

/**
 * Small text links under a block.
 * Size and colour match Track’s History link. The gap under a card matches
 * Your activity. The gap under the daily log pills matches Track’s History link.
 */
export const UNDER_CARD_LINK = {
  fontSize: 15,
  gapFromPills: 24,
  /** Top margin when the words are centred in a 44px box. History and Symptom Logs. Leaves the words at gapToWords. */
  gapFromCard: 24,
  /** Card edge to the top of the words. History “Your activity” and Symptom Logs “load more logs”. */
  gapToWords: 36,
  colorLight: "#5E5F48",
  colorDark: "#C8C7AF",
} as const;

/** Track hub tiles. */
export const TRACK_TILES = {
  gap: 12,
  height: 56,
  radius: 28,
  iconSize: 18,
  disc: 36,
  discInset: 10,
  iconGap: 12,
  dot: 8,
  dotInset: 16,
  sectionGap: 24,
  titleGap: 16,
  historyGap: UNDER_CARD_LINK.gapFromPills,
  historyMinHeight: 44,
} as const;

/** Space under a review circle before the connector line starts. */
export const REVIEW_GROUP_LINE_BELOW_ICON = 6;

/** Review Your Log card spacing, matched to the Symptom Log card measurements. */
export const REVIEW_LOG_CARD = {
  padTop: 17,
  padBottom: 16,
  padH: 15,
  headingToIcon: 15,
  iconGap: 24,
  sectionGap: 29,
  iconToText: 12,
  labelToValue: 9,
} as const;

/** Inner card around one stacked entry on a details list, so the rows do not blur together. */
export const LOG_ENTRY_CARD = {
  /** Inner tray fill. Dark is the olive tray. Light is the plain white card. */
  fillDark: "#24241E",
  fillLight: "#FFFFFF",
  radius: RADIUS.button,
  inset: SPACING.xs,
  cardMarginH: SPACING.sm - SPACING.xxs,
  outerPadBottom: SPACING.sm,
  padV: SPACING.md,
  padH: SPACING.md,
  cardGap: SPACING.lg,
  headingToCard: 11,
  cardToHeading: 32,
} as const;

/** Day chip on the Care appointment card. Padding on every side. Fully rounded. */
export const CARE_DAY_CHIP = {
  padH: SPACING.md,
  padV: 6,
} as const;

/** Care Next appointment card (brown spec, 9 Dec 2026). Inner padding matches Still to do on Today (TODAY_M3_LAYOUT). */
export const CARE_NEXT_CARD = {
  radius: 28,
  titleSize: 19,
  titleLine: 22,
  sectionGap: 10,
  bandRadius: 13,
  bandPadTop: SPACING.lg,
  bandPadBottom: 18,
  bandPadH: SPACING.lg,
  bandHeight: 100,
  whatSize: 13,
  whatLine: 14,
  whatToWhen: 2,
  whenSize: 24,
  whenLine: 36,
  whenToWhere: 4,
  whenToName: 5,
  nameToPlace: SPACING.sm,
  whereSize: 15,
  whereLine: 20,
  pinSize: 14,
  pinGap: 4,
  emptyTitleSize: 22,
  buttonHeight: 44,
  buttonRadius: 22,
  buttonHitSlop: 2,
  buttonIconSize: 14,
  buttonIconStroke: 2,
  buttonGap: 8,
  buttonLabelSize: 15,
  buttonLabelLine: 20,
  /** Light-mode Next appointment card. Outer card is the lighter wash. Inner band is the deeper wash. */
  lightCardGradient: ["#747362", "#666553"] as const,
  lightBandGradient: ["#4D4E3A", "#454533"] as const,
  lightEyebrow: "rgba(255, 255, 255, 0.80)",
  lightWhen: "#FFFFFF",
  lightName: "rgba(255, 255, 255, 0.80)",
  lightPlace: "#DEDAD5",
  placeHitSlop: 10,
} as const;

/** Next visit card on Care. Values with no shared token. */
export const NEXT_VISIT = {
  labelGap: 6,
  labelOpacity: 0.7,
  labelTracking: 0.08,
  placeOpacity: 0.75,
  chipHeight: 32,
} as const;

/** Your Summary and Health Overview. Values with no shared token. */
export const SUMMARY_BRIEF = {
  cardRadius: 20,
  labelGap: 10,
  buttonGap: 10,
  buttonHeight: 52,
  iconSize: 20,
  valueGap: 3,
  chevronSize: 18,
  buttonIcon: 18,
} as const;

export const APPOINTMENT_DETAIL = {
  heroPadding: 20,
  pillPadY: 5,
  pillPadX: 10,
  rowPadX: 10,
  iconBox: 38,
  iconBoxRadius: 11,
  iconSize: 19,
  labelValueGap: 1,
  notesLabelGap: 6,
  notesLineHeight: 22.4,
} as const;

/** Wizard log detail header. Light fill and ink from the Symptom Log spec. */
export const LOG_DETAIL_HEADER = {
  lightFill: "#E5E2DC",
  lightTitle: "#1B1B16",
  lightWhen: "#1B1B16",
} as const;

/** My IBD Card mock. Use a shared token instead when one matches. */
export const MY_IBD_CARD = {
  subtitleGapTop: 6,
  heroPadding: 20,
  heroTitleGapAbove: 6,
  heroTickInset: 18,
  heroBlob: 150,
  heroBlobOffset: -40,
  sectionHeaderGap: 10,
  chipPadY: 7,
  chipPadX: 11,
  bodyLineHeight: 21.75,
  notesBorder: 4,
  tickSize: 20,
  pencilSize: 16,
} as const;
/** Visual width for header edit/delete; keep hitSlop for touch. */
export const HEADER_ACTION_BTN_WIDTH = 34;

/** In-card section title — Account, wizard review (`FlareScreenSectionTitle inCard`). */
export const CARD_SECTION_TITLE = {
  fontSize: FLARE_FONT_SIZE.body,
  fontFamily: FLARE_FONT_FAMILY.bold,
} as const;

/** `styles.dashboardSectionTitle` / `dashboardSectionTitleLeft` spacing. */
export const SECTION_TITLE_MARGIN_TOP = 10;
export const SECTION_TITLE_MARGIN_BOTTOM = 12;
/** Extra air under Today's priorities — tray is taller than other home shelves. */
export const SECTION_TITLE_MARGIN_BOTTOM_PRIORITIES = 16;
/** Gap below in-card section title before card body (Account, wizard review). */
export const CARD_SECTION_INNER_GAP = 12;

/**
 * Home dashboard: vertical gap between sibling cards / tile blocks.
 * Same as a titled shelf (card/tile `marginBottom` 12 + title mt + title mb).
 * When a section has no title, still use this between blocks — never leave only the 12px card margin.
 */
export const DASHBOARD_BLOCK_GAP =
  CARD_SECTION_INNER_GAP + SECTION_TITLE_MARGIN_TOP + SECTION_TITLE_MARGIN_BOTTOM;

/** Shelf stack: previous block already has bottom margin; titled shelves add this before the title. */
export const DASHBOARD_SHELF_AFTER_CARD = 6;

/** Subsection title band — mt + line box + mb (`dashboardSubsectionTitleLeft`). */
export const DASHBOARD_SHELF_TITLE_BLOCK =
  SECTION_TITLE_MARGIN_TOP + FLARE_LINE_HEIGHT.subhead + SECTION_TITLE_MARGIN_BOTTOM;

/**
 * Content → content gap on a titled shelf (prev `HOME_TILE_GAP` mb + after-card + title band).
 * Untitled shelves use an empty spacer of `DASHBOARD_SHELF_TITLE_BLOCK` so the total matches.
 */
export const DASHBOARD_SHELF_CONTENT_GAP =
  HOME_TILE_GAP + DASHBOARD_SHELF_AFTER_CARD + DASHBOARD_SHELF_TITLE_BLOCK;

/** Floating instruction cards — dashboard welcome + future per-screen tips. */
export const INSTRUCTION_CARD_RADIUS = 14;
export const INSTRUCTION_CARD_PADDING_H = 20;
export const INSTRUCTION_CARD_PADDING_TOP = SCREEN_EDGE_PADDING + 2;
export const INSTRUCTION_CARD_PADDING_BOTTOM = 20;
export const INSTRUCTION_CARD_ACCENT_WIDTH = 4;
export const INSTRUCTION_CARD_BORDER_WIDTH = 1.5;
export const INSTRUCTION_CARD_HEADER_GAP = 10;
export const INSTRUCTION_CARD_HEADER_BODY_GAP = 8;
export const INSTRUCTION_CARD_BODY_GAP = CARD_SECTION_INNER_GAP;
export const INSTRUCTION_CARD_ICON_WELL_SIZE = 36;
export const INSTRUCTION_CARD_CLOSE_SIZE = 30;
export const INSTRUCTION_CARD_TITLE_ICON_ALIGN_PAD = 6;
/** Header icon in instruction cards — one size for Ion + MCI. */
export const INSTRUCTION_CARD_ICON_SIZE = 22;
export const INSTRUCTION_CARD_CLOSE_ICON_SIZE = FLARE_FONT_SIZE.body;
/** Top offset when floating over dashboard scroll (`dashboardWelcomeFloat`). */
export const INSTRUCTION_CARD_FLOAT_TOP = SCREEN_EDGE_PADDING;

/**
 * Trends hub — logging entry counts over time (`TrendsScreen` / `TrendsLoggingGraph`).
 * Chart geometry + hero type live here so screens don’t invent one-offs.
 */
export const TRENDS_HERO_VALUE = {
  fontSize: 40,
  lineHeight: 46,
  letterSpacing: -0.5,
} as const;
export const TRENDS_HERO_MIN_HEIGHT = 72;
export const TRENDS_BLOCK_GAP = 18;

/** History activity card only. Trends keeps the constants above. */
export const HISTORY_ACTIVITY_CARD_PAD = 20;
export const HISTORY_FILTER_ROW_HEIGHT = 40;
export const HISTORY_FILTER_RADIUS = 16;
export const HISTORY_FILTER_GAP = 8;
export const HISTORY_FILTER_PAD_LEFT = 16;
export const HISTORY_FILTER_PAD_RIGHT = 12;
export const HISTORY_FILTER_VALUE_GAP = 6;
export const HISTORY_FILTER_CHEVRON = 18;
export const HISTORY_HERO_CAPTION_GAP = 4;
export const HISTORY_FILTERS_GAP = 16;
export const HISTORY_CHART_TITLE_GAP = 20;
export const HISTORY_CHART_PLOT_GAP = 12;
export const HISTORY_CHART_HEIGHT = 112;
export const HISTORY_COLUMN_GAP = 6;
export const HISTORY_COLUMN_RADIUS = 6;
export const HISTORY_BAR_LABEL_GAP = 4;
export const HISTORY_AXIS_GAP = 8;
export const TRENDS_CHART_HEIGHT = 168;
/** Headroom above max bars inside the SVG — keep small; Y max rarely fills full height. */
export const TRENDS_CHART_PAD_TOP = 4;
export const TRENDS_CHART_PAD_BOTTOM = 4;
export const TRENDS_CHART_TRAY_PAD_H = SCREEN_EDGE_PADDING;
/** Tight top inset — equal side pad looked like a dead white band above the bars. */
export const TRENDS_CHART_TRAY_PAD_TOP = STACKED_LINE_GAP * 2;
export const TRENDS_CHART_TRAY_PAD_BOTTOM = CARD_INNER_PADDING - 2;
/** Inset tray radius (controls + chart) — slightly tighter than white card. */
export const TRENDS_INSET_TRAY_RADIUS = INSTRUCTION_CARD_RADIUS - 2;
export const TRENDS_CONTROL_ROW_PAD_Y = TRAY_ROW_PADDING_Y + 1;
export const TRENDS_CONTROL_ROW_PAD_H = TRAY_ROW_PADDING_H - 2;
export const TRENDS_CONTROL_VALUE_GAP = STACKED_LINE_GAP + 2;
export const TRENDS_CHART_BLOCK_GAP = STACKED_LINE_GAP * 2;
export const TRENDS_EMPTY_COPY_PAD_H = EMPTY_TRAY_PADDING + 6;
export const TRENDS_AXIS_LABEL = {
  fontSize: FLARE_FONT_SIZE.caption - 1,
  lineHeight: FLARE_LINE_HEIGHT.caption - 2,
} as const;
export const TRENDS_BAR_GAP_COMFORT = 3;
export const TRENDS_BAR_GAP_TIGHT = 2;
export const TRENDS_BAR_GAP_DENSE = 1;
export const TRENDS_BAR_MIN_WIDTH = 1.5;
export const TRENDS_BAR_MIN_HEIGHT = 3;
export const TRENDS_BAR_EMPTY_HEIGHT = 2;
export const TRENDS_BAR_RADIUS_MAX = 4;
export const TRENDS_BAR_FILL_OPACITY = 0.88;
export const TRENDS_BAR_EMPTY_OPACITY = 0.55;
/** Day-count thresholds for bar gap density. */
export const TRENDS_BAR_DENSE_DAY_COUNT = 60;
export const TRENDS_BAR_TIGHT_DAY_COUNT = 28;

/**
 * Inline info callout (soft primary wash + i) — trial vs header `?`.
 * Spacing mirrors NHS tip trays; colours stay Flarecare tokens.
 */
export const INFO_CALLOUT_RADIUS = INSTRUCTION_CARD_RADIUS - 2;
export const INFO_CALLOUT_PAD_H = CARD_INNER_PADDING;
export const INFO_CALLOUT_PAD_V = CARD_SECTION_INNER_GAP;
export const INFO_CALLOUT_GAP = INSTRUCTION_CARD_HEADER_GAP;
export const INFO_CALLOUT_ICON_SIZE = INSTRUCTION_CARD_ICON_SIZE;
/** Soft brand wash behind the tray (hex alpha on `c.primary`). */
export const INFO_CALLOUT_WASH_ALPHA = "1A";
export const INFO_CALLOUT_MARGIN_BOTTOM = CARD_SECTION_INNER_GAP;

/** Shared absolute overlay — dashboard welcome + wizard step-0 instruction cards. */
export const INSTRUCTION_CARD_FLOAT_STYLE = {
  position: "absolute" as const,
  top: INSTRUCTION_CARD_FLOAT_TOP,
  left: SCREEN_EDGE_PADDING,
  right: SCREEN_EDGE_PADDING,
  zIndex: 20,
};

/** Full-screen dim behind instruction cards — never add elevation (Android → solid black). */
export const INSTRUCTION_CARD_SCRIM_STYLE = {
  position: "absolute" as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 19,
} as const;

export const INSTRUCTION_CARD_TITLE = {
  fontSize: FLARE_FONT_SIZE.sectionTitle,
  lineHeight: FLARE_LINE_HEIGHT.sectionTitle,
  fontFamily: FLARE_FONT_FAMILY.bold,
} as const;

export const INSTRUCTION_CARD_BODY = {
  fontSize: FLARE_FONT_SIZE.body,
  lineHeight: 22,
  letterSpacing: 0.2,
  fontFamily: FLARE_FONT_FAMILY.medium,
} as const;

/** Native stack nav row height (below status bar). */
export const NAV_HEADER_BAR_HEIGHT = Platform.select({ ios: 44, default: 56 }) ?? 56;

/** Smallest tap target on Android. */
export const MIN_TAP_TARGET = 48;

/** My Meds dose tick and the "Took one" pill. Both keep a full tap target. */
export const MED_DOSE = {
  tickHit: MIN_TAP_TARGET,
  tickIcon: 26,
  pillHeight: 32,
  pillPadH: SPACING.md,
  moveMs: 220,
  switchWidth: 48,
  switchHeight: 28,
  switchThumb: 24,
} as const;

/** Stable window height for first-frame layout math (wizard landing, logout success align). */
export const APP_WINDOW_HEIGHT = Dimensions.get("window").height;

/** Floating + on tracker hub screens (Bowel, My Meds, Weight, Appointments). */
export const TRACKER_THUMB_FAB_SIZE = 56;

const TRACKER_THUMB_FAB_LIFT_RATIO = 0.05;

/** Bottom offset from screen edge — safe-area lip or tab bar + thumb lift. */
export function trackerThumbFabBottom(
  bottomInset: number,
  options?: { windowHeight?: number; tabBarClearance?: number },
): number {
  const windowHeight = options?.windowHeight ?? APP_WINDOW_HEIGHT;
  const lift = Math.round(windowHeight * TRACKER_THUMB_FAB_LIFT_RATIO);
  const tabBarClearance = options?.tabBarClearance ?? 0;
  if (tabBarClearance > 0) {
    return tabBarClearance + lift;
  }
  return Math.max(bottomInset, 12) + lift;
}

export function trackerThumbFabInsetRight(rightInset: number): number {
  return Math.max(rightInset, SCREEN_EDGE_PADDING) + SCREEN_EDGE_PADDING * 3;
}

/** Scroll content padding so list/tip clears the thumb FAB. */
export function trackerThumbFabScrollPadding(fabBottom: number): number {
  return fabBottom + TRACKER_THUMB_FAB_SIZE + SCREEN_EDGE_PADDING + 4;
}

/** Screen edge → full-width CTA — same inset as in-wizard / form primary buttons. */
export const FULL_WIDTH_CTA_EDGE_PADDING = 16;

/**
 * Extra side inset on landing CTAs (sign-in, logout/delete, wizard Start now).
 * Applied inside `FULL_WIDTH_CTA_EDGE_PADDING` so those surfaces match when sliding.
 */
export const LANDING_CTA_SIDE_PAD = 10;

/** Landing button label, and Sign in on the logged-out screen. */
export const LANDING_BUTTON_LABEL_SIZE = 17;

/**
 * App questionnaire step chrome — Symptoms / Meds / Wellbeing wizard steps only.
 * Supply order setup uses `SUPPLIES_SETUP_STEP_*` (frozen separately).
 */
export const QUESTIONNAIRE_STEP_SCROLL = {
  paddingHorizontal: 16,
  paddingTop: 12,
} as const;

export const QUESTIONNAIRE_STEP_SCROLL_BOTTOM = 48;

export const QUESTIONNAIRE_STEP_TITLE = {
  fontFamily: FLARE_FONT_FAMILY.bold,
  fontSize: 20,
  lineHeight: 28,
  marginBottom: 24,
} as const;

/** Option / radio stacks under a step title. */
export const QUESTIONNAIRE_STEP_OPTION_LIST = {
  gap: 14,
  marginTop: 0,
} as const;

export const QUESTIONNAIRE_STEP_RADIO_ROW = {
  flexDirection: "row" as const,
  alignItems: "center" as const,
  gap: 10,
};

/** Primary + secondary CTA stack at the bottom of a step. */
export const QUESTIONNAIRE_STEP_FOOTER = {
  marginTop: 24,
  gap: 10,
} as const;

/**
 * Supply order setup (`MedicalSuppliesSetupScreen`) — locked to pre–wizard-tighten
 * spacing (before `QUESTIONNAIRE_STEP_*` unify). Literals on purpose so wizard
 * token tweaks never move this flow again.
 */
export const SUPPLIES_SETUP_STEP_SCROLL = {
  paddingHorizontal: 18,
  paddingTop: 16,
} as const;

/** Was `COLLAPSING_TITLE_CONTENT_GAP` (16) + informational page pad (18). */
export const SUPPLIES_SETUP_STEP_SCROLL_BOTTOM = 34;

export const SUPPLIES_SETUP_STEP_TITLE = {
  fontFamily: FLARE_FONT_FAMILY.bold,
  fontSize: 20,
  marginBottom: 12,
} as const;

export const SUPPLIES_SETUP_STEP_SUPPORT = {
  fontSize: FLARE_FONT_SIZE.subhead,
  fontFamily: FLARE_FONT_FAMILY.regular,
  lineHeight: FLARE_LINE_HEIGHT.subhead,
  marginBottom: 16,
} as const;

export const SUPPLIES_SETUP_STEP_BLOCK_GAP = 12;

export const SUPPLIES_SETUP_STEP_OPTION_LIST = {
  gap: 14,
  marginTop: 8,
} as const;

/** Title → first radio (= title marginBottom + option list marginTop). Keep button stack in sync. */
export const SUPPLIES_SETUP_STEP_TITLE_TO_OPTIONS =
  SUPPLIES_SETUP_STEP_TITLE.marginBottom + SUPPLIES_SETUP_STEP_OPTION_LIST.marginTop;

export const SUPPLIES_SETUP_STEP_RADIO_ROW = {
  flexDirection: "row" as const,
  alignItems: "center" as const,
  gap: 10,
};

export const SUPPLIES_SETUP_STEP_FOOTER = {
  marginTop: 12,
  gap: 12,
} as const;

export const SUPPLIES_SETUP_PICKER_PILL_GAP = 8;

/** Wizard step-0 `ScrollView` top inset — keep in sync with wizard screens. */
export const WIZARD_LANDING_SCROLL_TOP_PADDING = 16;

/** Below safe area on full-screen surfaces: stack header + wizard scroll top pad. */
export const WIZARD_LANDING_BELOW_SAFE_TOP = NAV_HEADER_BAR_HEIGHT + WIZARD_LANDING_SCROLL_TOP_PADDING;

/** Wizard step-0 `styles.landing` vertical padding — keep in sync with wizard screens. */
export const WIZARD_LANDING_BLOCK_PADDING_TOP = 8;
export const WIZARD_LANDING_BLOCK_PADDING_BOTTOM = 32;

/** Wizard step-0 landing block `minHeight` — keep in sync with wizard screens. */
export function wizardLandingMinHeight(windowHeight = APP_WINDOW_HEIGHT): number {
  return Math.max(windowHeight * 0.58, 420);
}

/** Collapsing page title (`CollapsingTitleScrollScreen`). */
/** Same gap as the tab screens: 16 under the header (`SPACING.lg`). */
export const COLLAPSING_TITLE_GAP_BELOW_HEADER = SPACING.lg;
/** Gap below the large title before body text (at rest + scroll clearance while title animates up). */
export const COLLAPSING_TITLE_CONTENT_GAP = 16;
export const COLLAPSING_TITLE_SCROLL_DISTANCE = 80;

export const COLLAPSING_TITLE_BLOCK_HEIGHT =
  FLARE_LINE_HEIGHT.sectionTitle + COLLAPSING_TITLE_CONTENT_GAP;

/** Default collapse scale when expanded title uses `sectionTitle`. */
export const COLLAPSING_TITLE_COLLAPSED_SCALE =
  FLARE_FONT_SIZE.navTitle / FLARE_FONT_SIZE.sectionTitle;

export function collapsingTitleCollapsedScale(expandedFontSize: number) {
  return FLARE_FONT_SIZE.navTitle / expandedFontSize;
}

export function collapsingTitleBlockHeight(expandedLineHeight: number) {
  return expandedLineHeight + COLLAPSING_TITLE_CONTENT_GAP;
}
/** Today greeting scene card (time-of-day animated hero). */
export const GREETING_SCENE = {
  /** Restored committed Today hero height (bf8c119 / HEAD: 168). */
  height: 168,
  /** Mockup border-radius 24. */
  borderRadius: 24,
  /** No outline (user request 2026-10-31). */
  borderWidth: 0,
  /** Content padding — mockup `18px 20px 20px`. */
  paddingTop: 18,
  paddingHorizontal: 20,
  paddingBottom: 20,
  /** Bottom inset for title + supportive line (matches paddingHorizontal). */
  copyBottomInset: 20,
  /** Matches SPACING.screen / Today hero bottom spacing. */
  marginBottom: 18,
  /** Local-hour inclusive bounds. Night wraps past midnight (21–4). */
  morningStartHour: 5,
  morningEndHour: 11,
  afternoonStartHour: 12,
  afternoonEndHour: 16,
  eveningStartHour: 17,
  eveningEndHour: 20,
  nightStartHour: 21,
  /** Mockup greeting 22/26. */
  greetingFontSize: 22,
  greetingLineHeight: 26,
  greetingLetterSpacingRatio: -0.03,
  greetingMaxWidth: 210,
  lineFontSize: 13,
  lineLineHeight: 18,
  lineLetterSpacingRatio: -0.01,
  lineMaxWidth: 200,
  greetingToLineGap: 8,
  dateFontSize: 11,
  dateLetterSpacingRatio: 0.16,
  tempFontSize: 13,
  textShadowOffsetX: 0,
  textShadowOffsetY: 2,
  textShadowRadius: 14,
  /** Night-light uses a tighter text shadow (mockup). */
  textShadowOffsetYNightLight: 1,
  textShadowRadiusNightLight: 6,
  /** Left text-legibility fade width as fraction of card width. */
  textFadeWidthRatio: 0.62,
  textFadeStopOffsets: [0, 0.45, 0.78, 1] as const,
  /** Top sheen fade. */
  sheenFadeRatio: 0.26,
  /**
   * Edge fade into page background (SVG overlays).
   * Matches CSS mask: transparent→mid@2px→solid@5px (night-light: 1.5/4).
   */
  edgeFade: {
    width: 5,
    midPx: 2,
    midOpacity: 0.45,
    nightLightWidth: 4,
    nightLightMidPx: 1.5,
    nightLightMidOpacity: 0.55,
  },
  /** Full art/scene loop (ms). */
  loopDurationMs: 4000,
  /** How often to re-check local hour for period changes (ms). */
  periodCheckIntervalMs: 30000,
  /** Sky wash linear direction per period (SVG 0–1). 165deg / 155deg from mockup. */
  skyWash: {
    morning: { x1: 0.37, y1: 0.02, x2: 0.63, y2: 0.98 },
    afternoon: { x1: 0.29, y1: 0.05, x2: 0.71, y2: 0.95 },
    evening: { x1: 0.37, y1: 0.02, x2: 0.63, y2: 0.98 },
    night: { x1: 0.37, y1: 0.02, x2: 0.63, y2: 0.98 },
  },
  /** Shared art placement: right-side weather illustration. Afternoon = morning. */
  art: {
    morning: { width: 240, height: 210, right: -10, top: 0, viewBoxW: 240, viewBoxH: 210 },
    afternoon: { width: 240, height: 210, right: -10, top: 0, viewBoxW: 240, viewBoxH: 210 },
    evening: { width: 235, height: 215, right: -8, top: -4, viewBoxW: 235, viewBoxH: 215 },
    night: { width: 230, height: 220, right: -6, top: -8, viewBoxW: 230, viewBoxH: 220 },
  },
  /** Soft sky accent ellipses (cx/cy/rx/ry as fractions). Opacities live in palette (mode-specific). */
  skyAccents: {
    morning: [
      { cx: 0.7, cy: 0.12, rx: 0.6, ry: 0.64 },
      { cx: 0.22, cy: 0.88, rx: 0.56, ry: 0.6 },
    ],
    afternoon: [
      { cx: 0.72, cy: 0.7, rx: 0.55, ry: 0.7 },
      { cx: 0.12, cy: 0.85, rx: 0.44, ry: 0.52 },
    ],
    evening: [
      { cx: 0.75, cy: 0.8, rx: 0.55, ry: 0.6 },
      { cx: 0.15, cy: 0.2, rx: 0.4, ry: 0.5 },
    ],
    night: [
      { cx: 0.82, cy: 0.3, rx: 0.55, ry: 0.7 },
      { cx: 0.7, cy: 0.75, rx: 0.45, ry: 0.55 },
      { cx: 0.15, cy: 0.85, rx: 0.4, ry: 0.45 },
    ],
  },
  /** Extra pad around celestial Svg so glow is not clipped. */
  celestialViewPad: 4,
  dawnStopOpacities: [0, 0.14, 0] as const,
  dawnStopOffsets: [0, 0.4, 1] as const,
  /** Celestial body (sun/moon) in art viewBox coords — soft mockup. */
  celestial: {
    morning: {
      cx: 155,
      cy: 118,
      glowOuterR: 68,
      glowInnerR: 44,
      bodyHighlightCx: 0.38,
      bodyHighlightCy: 0.3,
      specHighlightCx: 0.4,
      specHighlightCy: 0.35,
      specStopOpacities: [0.88, 0.26, 0] as const,
      bodyR: 34,
      specCx: 143,
      specCy: 104,
      specRx: 12,
      specRy: 9,
      sparkCx: 138,
      sparkCy: 99,
      sparkRx: 4.5,
      sparkRy: 3,
      pulseAmp: 0.03,
      riseAmp: 2.5,
      dawnCx: 0,
      dawnCy: 0,
      dawnRx: 0,
      dawnRy: 0,
      showDawn: false,
      showUnderside: false,
      showGlow: false,
      undersideCx: 0,
      undersideCy: 0,
      undersideRx: 0,
      undersideRy: 0,
      undersideOpacity: 0,
      isMoon: false,
      moonCutCx: 0,
      moonCutCy: 0,
      moonCutR: 0,
      craters: [] as readonly { cx: number; cy: number; r: number }[],
    },
    afternoon: {
      // Same size/position as morning; pale yellow body from palette; no glow/underside.
      cx: 155,
      cy: 118,
      glowOuterR: 68,
      glowInnerR: 44,
      bodyHighlightCx: 0.38,
      bodyHighlightCy: 0.3,
      specHighlightCx: 0.4,
      specHighlightCy: 0.35,
      specStopOpacities: [0.88, 0.26, 0] as const,
      bodyR: 34,
      specCx: 143,
      specCy: 104,
      specRx: 12,
      specRy: 9,
      sparkCx: 138,
      sparkCy: 99,
      sparkRx: 4.5,
      sparkRy: 3,
      pulseAmp: 0.03,
      riseAmp: 2.5,
      dawnCx: 0,
      dawnCy: 0,
      dawnRx: 0,
      dawnRy: 0,
      showDawn: false,
      showUnderside: false,
      showGlow: false,
      undersideCx: 0,
      undersideCy: 0,
      undersideRx: 0,
      undersideRy: 0,
      undersideOpacity: 0,
      isMoon: false,
      moonCutCx: 0,
      moonCutCy: 0,
      moonCutR: 0,
      craters: [] as readonly { cx: number; cy: number; r: number }[],
    },
    evening: {
      cx: 145,
      cy: 105,
      glowOuterR: 64,
      glowInnerR: 42,
      bodyHighlightCx: 0.4,
      bodyHighlightCy: 0.35,
      specHighlightCx: 0.4,
      specHighlightCy: 0.35,
      specStopOpacities: [0.88, 0.26, 0] as const,
      bodyR: 34,
      specCx: 133,
      specCy: 92,
      specRx: 11,
      specRy: 8,
      sparkCx: 128,
      sparkCy: 87,
      sparkRx: 3.5,
      sparkRy: 2.5,
      pulseAmp: 0.032,
      riseAmp: 2.2,
      dawnCx: 0,
      dawnCy: 0,
      dawnRx: 0,
      dawnRy: 0,
      showDawn: false,
      showUnderside: false,
      showGlow: false,
      undersideCx: 0,
      undersideCy: 0,
      undersideRx: 0,
      undersideRy: 0,
      undersideOpacity: 0,
      isMoon: false,
      moonCutCx: 0,
      moonCutCy: 0,
      moonCutR: 0,
      craters: [] as readonly { cx: number; cy: number; r: number }[],
    },
    night: {
      // Full round moon — soft disc + gentle glow + subtle craters (no crescent).
      cx: 150,
      cy: 78,
      glowOuterR: 58,
      glowInnerR: 40,
      bodyHighlightCx: 0.38,
      bodyHighlightCy: 0.32,
      specHighlightCx: 0.4,
      specHighlightCy: 0.35,
      specStopOpacities: [0.88, 0.26, 0] as const,
      bodyR: 34,
      specCx: 138,
      specCy: 64,
      specRx: 10,
      specRy: 8,
      sparkCx: 134,
      sparkCy: 58,
      sparkRx: 3.5,
      sparkRy: 2.5,
      pulseAmp: 0.025,
      riseAmp: 2.5,
      dawnCx: 0,
      dawnCy: 0,
      dawnRx: 0,
      dawnRy: 0,
      showDawn: false,
      showUnderside: false,
      showGlow: true,
      undersideCx: 0,
      undersideCy: 0,
      undersideRx: 0,
      undersideRy: 0,
      undersideOpacity: 0,
      isMoon: true,
      moonCutCx: 0,
      moonCutCy: 0,
      moonCutR: 0,
      craters: [
        { cx: 142, cy: 88, r: 3.5 },
        { cx: 152, cy: 72, r: 2.2 },
        { cx: 136, cy: 78, r: 1.8 },
        { cx: 158, cy: 90, r: 1.5 },
        { cx: 145, cy: 68, r: 1.2 },
      ] as const,
    },
  },
  /** Extra pad so drifting cloud Svg fully clears card edges. */
  cloudBBoxPad: 4,
  /** Continuous L→R drift: start fully off left, end fully off right. */
  cloudDrift: {
    edgePad: 16,
    defaultBobDurationMs: 6000,
    shadeOpacity: 0.42,
    bodyGradMidOffset: 0.4,
  },
  /**
   * Mid / lower clouds pass behind the centred title + supportive line.
   * Keep quieter than top clouds so text stays readable.
   */
  cloudBehindTextOpacity: 0.55,
  /** Clouds layer sits under card content (title / date / temp). */
  cloudsZIndex: 1,
  /**
   * Top/bottom clouds hang past the card edge (window-into-sky).
   * Fraction of cloud height cropped by the card; y values use ~this.
   */
  cloudEdgeCropFraction: 0.4,
  /**
   * Unit cumulus silhouettes (path data in local viewBox coords).
   */
  cloudShapes: {
    cumulusA: {
      width: 100,
      height: 52,
      body:
        "M14 38 C8 36 2 30 2 24 C0 18 6 14 14 12 C12 4 22 -2 34 2 C42 -4 58 -2 66 6 C76 2 90 8 94 16 C102 18 104 28 98 34 C94 40 84 44 72 42 C60 46 48 44 38 42 C28 46 18 42 14 38 Z",
      shade:
        "M16 40 C28 46 48 44 60 42 C72 44 86 42 94 36 C90 40 78 44 66 42 C52 46 36 44 24 42 C18 44 14 42 16 40 Z",
    },
    cumulusB: {
      width: 88,
      height: 48,
      body:
        "M12 34 C6 32 1 27 1 22 C-1 16 5 12 12 11 C10 4 18 -1 28 2 C35 -3 48 -2 55 4 C64 1 76 6 80 13 C88 14 91 23 86 29 C82 35 72 38 62 36 C52 40 40 38 30 36 C22 40 14 38 12 34 Z",
      shade:
        "M14 36 C24 40 40 38 52 36 C64 38 78 36 84 30 C78 36 66 38 54 36 C40 40 26 38 16 36 C14 38 12 36 14 36 Z",
    },
    cumulusC: {
      width: 72,
      height: 42,
      body:
        "M10 30 C5 28 1 24 1 20 C-1 14 4 10 10 9 C8 3 15 -1 23 1 C29 -2 40 -1 44 4 C51 1 60 5 63 11 C69 12 72 19 68 24 C64 29 56 32 48 30 C40 34 30 32 22 30 C16 33 11 32 10 30 Z",
      shade:
        "M12 32 C20 35 32 33 42 31 C52 33 62 31 66 26 C60 30 50 32 40 31 C28 34 18 33 12 30 C10 32 10 32 12 32 Z",
    },
  },
  /**
   * Drifting clouds per period — spread across full card height
   * (top, upper-middle, lower-middle, near-bottom). Top/bottom y hang
   * past the card by ~cloudEdgeCropFraction (window-into-sky); card clips.
   * Mid/lower use cloudBehindTextOpacity so title stays readable.
   * Afternoon mirrors morning.
   */
  clouds: {
    morning: [
      {
        shape: "cumulusB" as const,
        scale: 0.82,
        opacity: 0.88,
        durationMs: 30000,
        startDelayMs: 5000,
        bobAmpY: 1.5,
        bobDurationMs: 5500,
        y: -19,
        staticT: 0.74,
      },
      {
        shape: "cumulusA" as const,
        scale: 1.12,
        opacity: 0.7,
        durationMs: 40000,
        startDelayMs: 0,
        bobAmpY: 2,
        bobDurationMs: 7000,
        y: 44,
        staticT: 0.55,
      },
      {
        shape: "cumulusC" as const,
        scale: 0.7,
        opacity: 0.55,
        durationMs: 48000,
        startDelayMs: 14000,
        bobAmpY: 1.2,
        bobDurationMs: 8000,
        y: 88,
        staticT: 0.38,
      },
      {
        shape: "cumulusB" as const,
        scale: 0.95,
        opacity: 0.7,
        durationMs: 36000,
        startDelayMs: 22000,
        bobAmpY: 1,
        bobDurationMs: 6500,
        y: 136,
        staticT: 0.62,
      },
    ],
    afternoon: [
      {
        shape: "cumulusB" as const,
        scale: 0.82,
        opacity: 0.88,
        durationMs: 30000,
        startDelayMs: 5000,
        bobAmpY: 1.5,
        bobDurationMs: 5500,
        y: -19,
        staticT: 0.74,
      },
      {
        shape: "cumulusA" as const,
        scale: 1.12,
        opacity: 0.7,
        durationMs: 40000,
        startDelayMs: 0,
        bobAmpY: 2,
        bobDurationMs: 7000,
        y: 44,
        staticT: 0.55,
      },
      {
        shape: "cumulusC" as const,
        scale: 0.7,
        opacity: 0.55,
        durationMs: 48000,
        startDelayMs: 14000,
        bobAmpY: 1.2,
        bobDurationMs: 8000,
        y: 88,
        staticT: 0.38,
      },
      {
        shape: "cumulusB" as const,
        scale: 0.95,
        opacity: 0.7,
        durationMs: 36000,
        startDelayMs: 22000,
        bobAmpY: 1,
        bobDurationMs: 6500,
        y: 136,
        staticT: 0.62,
      },
    ],
    evening: [
      {
        shape: "cumulusB" as const,
        scale: 0.78,
        opacity: 0.86,
        durationMs: 32000,
        startDelayMs: 6000,
        bobAmpY: 1.2,
        bobDurationMs: 6000,
        y: -18,
        staticT: 0.7,
      },
      {
        shape: "cumulusA" as const,
        scale: 1.15,
        opacity: 0.68,
        durationMs: 42000,
        startDelayMs: 0,
        bobAmpY: 1.8,
        bobDurationMs: 7000,
        y: 40,
        staticT: 0.52,
      },
      {
        shape: "cumulusC" as const,
        scale: 0.65,
        opacity: 0.5,
        durationMs: 50000,
        startDelayMs: 16000,
        bobAmpY: 1,
        bobDurationMs: 8000,
        y: 86,
        staticT: 0.36,
      },
      {
        shape: "cumulusB" as const,
        scale: 0.88,
        opacity: 0.68,
        durationMs: 38000,
        startDelayMs: 24000,
        bobAmpY: 1.1,
        bobDurationMs: 6500,
        y: 138,
        staticT: 0.6,
      },
    ],
    night: [
      {
        shape: "cumulusC" as const,
        scale: 0.72,
        opacity: 0.58,
        durationMs: 36000,
        startDelayMs: 8000,
        bobAmpY: 1,
        bobDurationMs: 6000,
        y: -15,
        staticT: 0.68,
      },
      {
        shape: "cumulusB" as const,
        scale: 1.0,
        opacity: 0.55,
        durationMs: 44000,
        startDelayMs: 0,
        bobAmpY: 1.5,
        bobDurationMs: 7500,
        y: 46,
        staticT: 0.48,
      },
      {
        shape: "cumulusA" as const,
        scale: 0.85,
        opacity: 0.5,
        durationMs: 52000,
        startDelayMs: 18000,
        bobAmpY: 1.2,
        bobDurationMs: 8000,
        y: 91,
        staticT: 0.34,
      },
      {
        shape: "cumulusC" as const,
        scale: 0.78,
        opacity: 0.45,
        durationMs: 40000,
        startDelayMs: 28000,
        bobAmpY: 1,
        bobDurationMs: 7000,
        y: 143,
        staticT: 0.58,
      },
    ],
  },
  /** Stars in art viewBox coords (evening/night) — opacities from soft mockup. */
  stars: {
    minRenderSize: 1.5,
    evening: [
      { cx: 188, cy: 28, r: 1.4, baseOpacity: 0.75, fill: "star" as const },
      { cx: 210, cy: 48, r: 1.1, baseOpacity: 0.6, fill: "starWarm" as const },
      { cx: 168, cy: 18, r: 0.9, baseOpacity: 0.5, fill: "star" as const },
      { cx: 220, cy: 72, r: 1.2, baseOpacity: 0.65, fill: "star" as const },
      { cx: 200, cy: 95, r: 0.8, baseOpacity: 0.45, fill: "starWarm" as const },
      { cx: 175, cy: 55, r: 0.7, baseOpacity: 0.4, fill: "star" as const },
    ],
    night: [
      { cx: 100, cy: 32, r: 1.3, baseOpacity: 0.85, fill: "star" as const },
      { cx: 125, cy: 22, r: 0.9, baseOpacity: 0.65, fill: "starCool" as const },
      { cx: 175, cy: 34, r: 1.5, baseOpacity: 0.9, fill: "star" as const },
      { cx: 205, cy: 48, r: 1.1, baseOpacity: 0.7, fill: "starCool" as const },
      { cx: 215, cy: 78, r: 0.8, baseOpacity: 0.55, fill: "star" as const },
      { cx: 195, cy: 110, r: 1.0, baseOpacity: 0.6, fill: "starCool" as const },
      { cx: 110, cy: 55, r: 0.7, baseOpacity: 0.45, fill: "star" as const },
      { cx: 88, cy: 48, r: 1.0, baseOpacity: 0.7, fill: "star" as const },
      { cx: 170, cy: 18, r: 0.6, baseOpacity: 0.5, fill: "starWarm" as const },
      { cx: 220, cy: 100, r: 0.9, baseOpacity: 0.6, fill: "star" as const },
      { cx: 130, cy: 48, r: 0.55, baseOpacity: 0.4, fill: "star" as const },
    ],
    sparkle: { cx: 118, cy: 32, arm: 4, strokeWidth: 0.7, baseOpacity: 0.7 },
    eveningTwinkleFloor: 0.45,
    eveningTwinkleSpan: 0.55,
    nightTwinkleFloor: 0.35,
    nightTwinkleSpan: 0.65,
    sparkleTwinkleFloor: 0.35,
    sparkleTwinkleSpan: 0.55,
  },
} as const;


export type GreetingScenePeriod = "morning" | "afternoon" | "evening" | "night";

/** Resolve local hour to a greeting scene period using GREETING_SCENE bounds. */
export function greetingPeriodForHour(hour: number): GreetingScenePeriod {
  const g = GREETING_SCENE;
  if (hour >= g.morningStartHour && hour <= g.morningEndHour) return "morning";
  if (hour >= g.afternoonStartHour && hour <= g.afternoonEndHour) return "afternoon";
  if (hour >= g.eveningStartHour && hour <= g.eveningEndHour) return "evening";
  return "night";
}

/**
 * Plain greeting card on Today.
 * Content-sized. The flame sits inside the bottom-right corner.
 */
export const PLAIN_GREETING_CARD = {
  borderRadius: RADIUS.greeting,
  borderWidth: 0,
  paddingTop: 20,
  paddingHorizontal: 20,
  paddingBottom: 20,
  marginBottom: 0,
  dateFontSize: 12,
  dateLetterSpacingRatio: 0.06,
  dateMarginBottom: 4,
  greetingFontSize: 24,
  greetingLineHeight: 27,
  greetingLetterSpacingRatio: -0.03,
  greetingMarginBottom: 10,
  lineFontSize: 14,
  lineLineHeight: 20,
  weatherIconSize: 16,
  weatherTempFontSize: 11,
  /** Original top inset, before the date moved down. */
  weatherTop: 16,
  /** Right of the greeting. The card clips the base. No glow. */
  mascotSize: 45,
  mascotHeight: 52,
  mascotRight: 18,
  mascotBottom: 4,
  mascotOpacity: 0.95,
  wrapPaddingTop: 0,
} as const;

/** Empty Care header. 1.5× the Today greeting flame, on the right of the title. */
export const CARE_HEADER_MASCOT = {
  size: PLAIN_GREETING_CARD.mascotSize * 1.5,
  height: PLAIN_GREETING_CARD.mascotHeight * 1.5,
  opacity: PLAIN_GREETING_CARD.mascotOpacity,
} as const;
