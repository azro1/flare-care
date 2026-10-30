import { Dimensions, Platform } from "react-native";

/** Horizontal inset for screens, cards, and header controls. */
export const SCREEN_EDGE_PADDING = 12;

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
  /** Outer pill height (icon + label column). */
  height: 64,
  /** Inset from left/right screen edges. */
  insetHorizontal: 20,
  /** Gap between pill bottom and the safe-area bottom inset. */
  insetBottom: 28,
  /** Lucide icon size inside each tab. */
  iconSize: 22,
  /** Tab label font size. */
  labelFontSize: 10,
  /** 1px border around the floating pill. */
  borderWidth: 1,
  /** Soft drop shadow (iOS + Android elevation). */
  shadowColor: "#000000",
  shadowOpacity: 0.4,
  shadowRadius: 16,
  shadowOffsetY: 8,
  elevation: 12,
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
  regular: "Onest_400Regular",
  medium: "Onest_500Medium",
  semibold: "Onest_600SemiBold",
  bold: "Onest_700Bold",
  extrabold: "Onest_700Bold",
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
  fontSize: FLARE_FONT_SIZE.body,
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

/** Track hub tiles. Values with no shared token. */
export const TRACK_TILES = {
  gap: 10,
  height: 68,
  iconBox: 34,
  dot: 7,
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
export const COLLAPSING_TITLE_GAP_BELOW_HEADER = 12;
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
  height: 168,
  /** Match current Today hero corner (TodayScreen used 24 over RADIUS.hero). */
  borderRadius: 24,
  borderWidth: 1,
  /** Matches designTokens SPACING.screen / mockup padding. */
  padding: 18,
  /** Matches current Today hero bottom spacing (SPACING.screen). */
  marginBottom: 18,
  /** Local-hour inclusive bounds. Night wraps past midnight (21-4). */
  morningStartHour: 5,
  morningEndHour: 11,
  afternoonStartHour: 12,
  afternoonEndHour: 16,
  eveningStartHour: 17,
  eveningEndHour: 20,
  nightStartHour: 21,
  greetingFontSize: 24,
  greetingLineHeight: 28,
  greetingLetterSpacingRatio: -0.03,
  lineFontSize: 14,
  lineLineHeight: 20,
  lineMaxWidthRatio: 0.92,
  metaOpacity: 0.8,
  lineOpacity: 0.8,
  greetingToLineGap: 6,
  textShadowOffsetX: 0,
  textShadowOffsetY: 2,
  textShadowRadius: 14,
  /** LinearGradient stop for mid scrim (0-1). */
  scrimLocationMid: 0.45,
  scrimLocationEnd: 1,
  scrimLocationStart: 0,
  scrimStartX: 0,
  scrimStartY: 1,
  scrimEndX: 1,
  scrimEndY: 0,
  /** Full loop duration for blob/orb/star motion (ms). */
  loopDurationMs: 9000,
  /** How often to re-check local hour for period changes (ms). */
  periodCheckIntervalMs: 30000,
  blobOpacity: 0.95,
  sheenTopOpacity: 0.055,
  sheenFadeRatio: 0.28,
  vignetteOpacity: 0.35,
  orbRingBorderWidth: 1.5,
  orbRingOpacity: 0.55,
  orbCoreHighlightX: 0.35,
  orbCoreHighlightY: 0.32,
  flareHeight: 2,
  crescentOpacity: 0.55,
  washAccentPrimary: { cx: 0.8, cy: 0.75, rx: 0.55, ry: 0.45, opacity: 0.32 },
  washAccentSecondary: { cx: 0.18, cy: 0.22, rx: 0.45, ry: 0.5, opacity: 0.22 },
  washAccentTertiary: { cx: 0.45, cy: 0.35, rx: 0.35, ry: 0.3, opacity: 0.1 },
  blobs: {
    morning: [
      { width: 240, height: 200, leftRatio: 0.52, topRatio: 0.48, focusX: 0.45, focusY: 0.55, coreOpacity: 0.8, midOpacity: 0.4, ampX: 14, ampY: 10, scaleAmp: 0.07, phase: 0 },
      { width: 190, height: 160, leftRatio: 0.68, topRatio: 0.55, focusX: 0.5, focusY: 0.4, coreOpacity: 0.4, midOpacity: 0.15, ampX: 18, ampY: 12, scaleAmp: 0.09, phase: 1.1 },
      { width: 180, height: 180, leftRatio: -0.08, topRatio: -0.05, focusX: 0.5, focusY: 0.5, coreOpacity: 0.38, midOpacity: 0.12, ampX: 14, ampY: 16, scaleAmp: 0.1, phase: 2.2 },
      { width: 150, height: 110, leftRatio: 0.3, topRatio: 0.05, focusX: 0.5, focusY: 0.5, coreOpacity: 0.2, midOpacity: 0.08, ampX: 10, ampY: 8, scaleAmp: 0.09, phase: 0.7 },
    ],
    afternoon: [
      { width: 220, height: 220, leftRatio: 0.58, topRatio: -0.08, focusX: 0.4, focusY: 0.4, coreOpacity: 0.85, midOpacity: 0.45, ampX: 18, ampY: 14, scaleAmp: 0.08, phase: 0 },
      { width: 180, height: 160, leftRatio: 0.72, topRatio: 0.42, focusX: 0.5, focusY: 0.4, coreOpacity: 0.55, midOpacity: 0.2, ampX: 22, ampY: 16, scaleAmp: 0.1, phase: 1.1 },
      { width: 160, height: 160, leftRatio: -0.05, topRatio: 0.55, focusX: 0.5, focusY: 0.5, coreOpacity: 0.28, midOpacity: 0.08, ampX: 16, ampY: 20, scaleAmp: 0.12, phase: 2.2 },
      { width: 140, height: 100, leftRatio: 0.28, topRatio: -0.1, focusX: 0.5, focusY: 0.5, coreOpacity: 0.22, midOpacity: 0.08, ampX: 12, ampY: 10, scaleAmp: 0.1, phase: 0.7 },
    ],
    evening: [
      { width: 230, height: 210, leftRatio: 0.55, topRatio: 0.35, focusX: 0.4, focusY: 0.45, coreOpacity: 0.85, midOpacity: 0.4, ampX: 16, ampY: 12, scaleAmp: 0.08, phase: 0 },
      { width: 180, height: 150, leftRatio: 0.7, topRatio: 0.55, focusX: 0.5, focusY: 0.4, coreOpacity: 0.5, midOpacity: 0.18, ampX: 20, ampY: 14, scaleAmp: 0.1, phase: 1.1 },
      { width: 170, height: 170, leftRatio: -0.06, topRatio: 0.05, focusX: 0.5, focusY: 0.5, coreOpacity: 0.35, midOpacity: 0.1, ampX: 14, ampY: 18, scaleAmp: 0.11, phase: 2.2 },
      { width: 140, height: 100, leftRatio: 0.35, topRatio: -0.08, focusX: 0.5, focusY: 0.5, coreOpacity: 0.22, midOpacity: 0.08, ampX: 11, ampY: 9, scaleAmp: 0.1, phase: 0.7 },
    ],
    night: [
      { width: 210, height: 210, leftRatio: 0.6, topRatio: -0.1, focusX: 0.4, focusY: 0.4, coreOpacity: 0.75, midOpacity: 0.35, ampX: 16, ampY: 12, scaleAmp: 0.09, phase: 0 },
      { width: 170, height: 150, leftRatio: 0.74, topRatio: 0.48, focusX: 0.5, focusY: 0.4, coreOpacity: 0.45, midOpacity: 0.15, ampX: 20, ampY: 14, scaleAmp: 0.1, phase: 1.1 },
      { width: 170, height: 170, leftRatio: -0.08, topRatio: 0.5, focusX: 0.5, focusY: 0.5, coreOpacity: 0.14, midOpacity: 0.05, ampX: 14, ampY: 18, scaleAmp: 0.11, phase: 2.2 },
      { width: 130, height: 100, leftRatio: 0.22, topRatio: -0.12, focusX: 0.5, focusY: 0.5, coreOpacity: 0.18, midOpacity: 0.06, ampX: 10, ampY: 9, scaleAmp: 0.1, phase: 0.7 },
    ],
  },
  orb: {
    morning: {
      anchor: "bottom" as const,
      right: 36,
      edge: 18,
      wrapWidth: 110,
      wrapHeight: 90,
      coreSize: 48,
      coreBottomOffset: 22,
      glowWidth: 140,
      glowHeight: 100,
      ringSize: 72,
      riseAmp: 8,
      sink: false,
      pulseAmp: 0.055,
      glowPulseAmp: 0.12,
      glowOpacityMin: 0.85,
      glowOpacityMax: 1,
      ringRotateDeg: 35,
      showFlare: true,
      flareWidth: 150,
      flareOpacityMin: 0.35,
      flareOpacityMax: 0.65,
      showCrescent: false,
      crescentSize: 40,
      crescentOffsetRight: 4,
      crescentOffsetTop: 4,
    },
    afternoon: {
      anchor: "top" as const,
      right: 28,
      edge: 38,
      wrapWidth: 96,
      wrapHeight: 96,
      coreSize: 52,
      coreBottomOffset: 0,
      glowWidth: 120,
      glowHeight: 120,
      ringSize: 78,
      riseAmp: 10,
      sink: false,
      pulseAmp: 0.06,
      glowPulseAmp: 0.12,
      glowOpacityMin: 0.85,
      glowOpacityMax: 1,
      ringRotateDeg: 40,
      showFlare: true,
      flareWidth: 160,
      flareOpacityMin: 0.35,
      flareOpacityMax: 0.7,
      showCrescent: false,
      crescentSize: 40,
      crescentOffsetRight: 4,
      crescentOffsetTop: 4,
    },
    evening: {
      anchor: "top" as const,
      right: 30,
      edge: 58,
      wrapWidth: 100,
      wrapHeight: 100,
      coreSize: 50,
      coreBottomOffset: 0,
      glowWidth: 130,
      glowHeight: 120,
      ringSize: 78,
      riseAmp: 9,
      sink: true,
      pulseAmp: 0.055,
      glowPulseAmp: 0.13,
      glowOpacityMin: 0.82,
      glowOpacityMax: 1,
      ringRotateDeg: -28,
      showFlare: true,
      flareWidth: 160,
      flareOpacityMin: 0.35,
      flareOpacityMax: 0.7,
      showCrescent: false,
      crescentSize: 40,
      crescentOffsetRight: 4,
      crescentOffsetTop: 4,
    },
    night: {
      anchor: "top" as const,
      right: 30,
      edge: 36,
      wrapWidth: 96,
      wrapHeight: 96,
      coreSize: 48,
      coreBottomOffset: 0,
      glowWidth: 118,
      glowHeight: 118,
      ringSize: 76,
      riseAmp: 9,
      sink: false,
      pulseAmp: 0.055,
      glowPulseAmp: 0.14,
      glowOpacityMin: 0.8,
      glowOpacityMax: 1,
      ringRotateDeg: -30,
      showFlare: false,
      flareWidth: 0,
      flareOpacityMin: 0,
      flareOpacityMax: 0,
      showCrescent: true,
      crescentSize: 40,
      crescentOffsetRight: -2,
      crescentOffsetTop: -2,
    },
  },
  stars: {
    size: 2,
    largeSize: 3,
    largeEvery: 5,
    baseOpacityMin: 0.25,
    baseOpacitySpan: 0.45,
    evening: [
      [0.1, 0.14], [0.22, 0.28], [0.38, 0.1], [0.52, 0.22], [0.08, 0.48],
      [0.18, 0.7], [0.45, 0.55], [0.62, 0.12], [0.75, 0.08], [0.88, 0.2],
      [0.92, 0.45], [0.7, 0.35], [0.3, 0.4], [0.05, 0.32],
    ] as const,
    night: [
      [0.08, 0.18], [0.18, 0.42], [0.28, 0.12], [0.42, 0.28], [0.55, 0.08],
      [0.12, 0.68], [0.35, 0.55], [0.48, 0.72], [0.62, 0.48], [0.7, 0.18],
      [0.78, 0.62], [0.85, 0.38], [0.22, 0.88], [0.4, 0.4], [0.58, 0.9],
      [0.9, 0.78], [0.05, 0.5], [0.95, 0.12], [0.15, 0.3], [0.33, 0.75],
      [0.68, 0.85], [0.82, 0.22], [0.45, 0.15], [0.75, 0.55],
    ] as const,
  },
  particles: {
    size: 3,
    softSize: 5,
    softEvery: 3,
    ampXMin: 4,
    ampXSpan: 9,
    ampYMin: 5,
    ampYSpan: 12,
    opacityMin: 0.22,
    opacitySpan: 0.45,
    countByPeriod: { morning: 12, afternoon: 14, evening: 12, night: 10 },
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
