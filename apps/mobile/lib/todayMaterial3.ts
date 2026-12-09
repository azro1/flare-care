/**
 * Brown palette from commit 3c9844e (8 Dec 2026). Still to do gradient and band per Simon's spec, 9 Dec.
 * Shared with the rest of the app. Icon discs, the nav pill and buttons use primary. Other cards use surfaceContainerHighest.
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
  surface: "#FFF8F5",
  onSurface: "#1E1B19",
  onSurfaceVariant: "#4A4644",
  surfaceContainerHighest: "#E8E1DD",
  primary: "#6F5A4A",
  slab: "#6F5A4A",
  slabGradient: ["#7A6454", "#574536"],
  onSlab: "#FFFFFF",
  slabButton: "#FFF8F5",
  onSlabButton: "#6F5A4A",
  slabButtonPressed: "rgba(111,90,74,0.12)",
  onPrimary: "#FFFFFF",
  primaryContainer: "#F9DDC9",
  heroBand: "rgba(255,255,255,0.12)",
  onPrimaryError: "#FFB4AB",
  outline: "#7B7673",
  outlineVariant: "#CDC5C2",
  error: "#BA1A1A",
  goal: "#585452",
  metricsTopHighlight: null,
  navShadow: {
    shadowColor: "#1E1B19",
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  metricsShadow: {
    shadowColor: "#1E1B19",
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
};

const DARK: TodayMaterial3 = {
  surface: "#151311",
  onSurface: "#E8E1DD",
  onSurfaceVariant: "#CCC5C2",
  surfaceContainerHighest: "#383432",
  primary: "#DCC2AE",
  slab: "#DCC2AE",
  slabGradient: ["#E3CBB8", "#CBB09B"],
  onSlab: "#3E2D1F",
  slabButton: "#3E2D1F",
  onSlabButton: "#EDD9C8",
  slabButtonPressed: "rgba(237,217,200,0.16)",
  onPrimary: "#3E2D1F",
  primaryContainer: "#564334",
  heroBand: "rgba(255,255,255,0.40)",
  onPrimaryError: "#BA1A1A",
  outline: "#95908D",
  outlineVariant: "#554941",
  error: "#FFB4AB",
  goal: "#B4AEAB",
  metricsTopHighlight: "#403C3A",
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
