/**
 * Rosewood Clay, hue 18, from the 9 Dec palette list.
 * Shared with the rest of the app. Icon discs, the nav pill and buttons use primary. Other cards use surfaceContainerHighest.
 * The white band overlay is unchanged.
 */
export type TodayMaterial3 = {
  surface: string;
  onSurface: string;
  onSurfaceVariant: string;
  surfaceContainerHighest: string;
  primary: string;
  /** Still to do card. Deeper than primary in dark so white text reads. Not an M3 token. */
  slab: string;
  /** Top-to-bottom fill over the slab. Null keeps the slab flat. Not an M3 token. */
  slabGradient: readonly [string, string] | null;
  /** Text and icons on the Still to do card and its band. Not an M3 token. */
  onSlab: string;
  /** Button on the brown card (Care Next appointment): fill, label and icon, pressed overlay. */
  slabButton: string;
  onSlabButton: string;
  slabButtonPressed: string;
  onPrimary: string;
  primaryContainer: string;
  /** Lifted band behind the first Still to do task, on the primary card. Not an M3 token. */
  heroBand: string;
  /** Overdue word on the primary card. The other mode's error, so it reads on that fill. Not an M3 token. */
  onPrimaryError: string;
  outline: string;
  outlineVariant: string;
  error: string;
  /** Lighter than the big count. Not an M3 token. Sampled /goal ink. */
  goal: string;
  /** Dark metrics bar top inner highlight. Light mode has none. */
  metricsTopHighlight: string | null;
  navShadow: {
    shadowColor: string;
    shadowOpacity: number;
    shadowRadius: number;
    shadowOffset: { width: number; height: number };
    elevation: number;
  };
  metricsShadow: {
    shadowColor: string;
    shadowOpacity: number;
    shadowRadius: number;
    shadowOffset: { width: number; height: number };
    elevation: number;
  };
};

const LIGHT: TodayMaterial3 = {
  surface: "#FFF8F7",
  onSurface: "#201919",
  onSurfaceVariant: "#4A4544",
  surfaceContainerHighest: "#E9E1E1",
  primary: "#715857",
  slab: "#715857",
  slabGradient: ["#7C6263", "#594342"],
  onSlab: "#FFFFFF",
  slabButton: "#FFF8F7",
  onSlabButton: "#715857",
  slabButtonPressed: "rgba(113,88,87,0.12)",
  onPrimary: "#FFFFFF",
  primaryContainer: "#FBDBDA",
  heroBand: "rgba(255,255,255,0.12)",
  onPrimaryError: "#FFB4AB",
  outline: "#7B7675",
  outlineVariant: "#CDC5C5",
  error: "#BA1A1A",
  goal: "#585453",
  metricsTopHighlight: null,
  navShadow: {
    shadowColor: "#201919",
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  metricsShadow: {
    shadowColor: "#201919",
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
};

const DARK: TodayMaterial3 = {
  surface: "#151311",
  onSurface: "#ECE2DF",
  onSurfaceVariant: "#CEC6C6",
  surfaceContainerHighest: "#393433",
  primary: "#DEBFBF",
  slab: "#DEBFBF",
  slabGradient: ["#E6C9C7", "#CEADAC"],
  onSlab: "#402B2B",
  slabButton: "#402B2B",
  onSlabButton: "#F0D7D6",
  slabButtonPressed: "rgba(240,215,214,0.16)",
  onPrimary: "#402B2B",
  primaryContainer: "#584141",
  heroBand: "rgba(255,255,255,0.40)",
  onPrimaryError: "#BA1A1A",
  outline: "#96908F",
  outlineVariant: "#564848",
  error: "#FFB4AB",
  goal: "#B4AEAD",
  metricsTopHighlight: "#403C3C",
  navShadow: {
    shadowColor: "#000000",
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  metricsShadow: {
    shadowColor: "#000000",
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
};

export function todayMaterial3(isDark: boolean): TodayMaterial3 {
  return isDark ? DARK : LIGHT;
}

/** dp values measured on the 2.75× mockups. */
export const TODAY_M3_LAYOUT = {
  /** Weather chip height, 67 px. */
  weatherChipHeight: 24.4,
  /** Half the chip height. */
  weatherChipRadius: 12.2,
  weatherChipPadH: 12.5,
  /** Support ink to "Still to do", and last row to the metrics bar. */
  sectionGap: 24,
  /** Date row kept empty so the greeting does not move up. */
  dateRowMinHeight: 24,
  /** Greeting line bottom to the Still to do card, 79 px. */
  greetingToStillCard: 28.7,
  /** Still to do card bottom to the Meds and Water card, 76 px. */
  stillCardToMetrics: 27.6,
  /**
   * "Still to do" letters to the band: 16dp visible. Outfit 18/26 leaves about 6.3dp below the
   * baseline (0.26em descent plus half the extra line height), so the margin is 16 minus that.
   */
  stillHeadingToCard: 9.7,
  /** Brown card bottom to the first quiet row, 53 px. */
  cardToQuietRow: 19.3,
  /** "Still to do" to the next-up card, and between quiet rows. */
  rowGap: 12,
  /** Card bottom to the first quiet row. */
  afterCard: 16,
  /** Card and metrics content inset, 55 px. */
  cardPad: 20,
  /** Next-up card radius, 66 px. */
  nextRadius: 24,
  /** Metrics bar radius, 55 px. */
  metricsRadius: 20,
  /** Icon disc, 99 px. */
  disc: 36,
  /** Disc to the big number. */
  discGap: 12,
  /** Name or label step, 8 dp. */
  textGap: 8,
  /** Still to do when line to its task name. */
  whenGap: 8,
  /** Big line inside the band (Still to do, Care next appointment). */
  bandTitleSize: 22,
  bandTitleLineHeight: 30,
  /** Section heading on the brown card. */
  slabHeadingSize: 17,
  slabHeadingLineHeight: 26,
} as const;

/** Still to do card, single band. Light fills are the spec overlays. Dark fills are the readable equivalents. */
export const STILL_TO_DO_CARD = {
  /** Light-mode Still to do today. Outer card is the lighter wash. Inner band is the deeper wash. */
  lightCardGradient: ["#937C7D", "#826B6C"] as const,
  lightBandGradient: ["#5F494A", "#523E3F"] as const,
  lightKicker: "rgba(255, 255, 255, 0.80)",
  bandLight: "rgba(255,255,255,0.14)",
  bandDark: "#E8E1DD",
  bandTextDark: "#3E2D1F",
  pillLight: "rgba(255,255,255,0.18)",
  dividerLight: "rgba(255,255,255,0.25)",
  badgeLight: "#523E3F",
  /** Dark card and band are already light, so the overlay is the dark ink, not white. */
  pillDark: "rgba(64,43,43,0.14)",
  dividerDark: "rgba(64,43,43,0.28)",
  badgeDark: "rgba(64,43,43,0.12)",
  pillRadius: 17,
  pillPadH: 12,
  pillPadV: 8,
  badgeRadius: 14,
  bandRadius: 13,
  cardPadH: 15,
  cardPadTop: 24,
  cardPadBottom: 25,
  titleSize: 16,
  titleLine: 22,
  titleInset: 4,
  titleToBand: 13,
  bandPadTop: 15,
  bandPadBottom: 21,
  bandPadH: 16,
  labelToName: 6,
  leadNameGap: 14,
  rowGap: 18,
  bandToDivider: 14,
  dividerToBelow: 13,
  belowLabelGap: 8,
  kickerSize: 11,
  kickerLine: 14,
  quietKickerSize: 10,
  quietKickerLine: 13,
  quietNameSize: 15,
  quietNameLine: 20,
  pillTextSize: 13,
  pillTextLine: 18,
  belowTimeSize: 11,
  belowTimeLine: 14,
  badgeTextSize: 12,
  badgeTextLine: 13,
  badgePadH: 12,
  badgePadV: 8,
  labelOpacity: 0.86,
  belowTimeOpacity: 0.95,
} as const;
