/**
 * Today homepage only. Material 3 Scheme Neutral, spec 2021, contrast 0.0, seed #9A7B62.
 * Shared with the rest of the app. Appointment highlights use primary. Other cards use surfaceContainerHighest.
 */
export type TodayMaterial3 = {
  surface: string;
  onSurface: string;
  onSurfaceVariant: string;
  surfaceContainerHighest: string;
  primary: string;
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
  onPrimary: "#FFFFFF",
  primaryContainer: "#F9DDC9",
  heroBand: "#86705E",
  onPrimaryError: "#FFB4AB",
  outline: "#7B7673",
  outlineVariant: "#CCC5C2",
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
  onPrimary: "#3E2D1F",
  primaryContainer: "#564334",
  heroBand: "#EDD9C8",
  onPrimaryError: "#BA1A1A",
  outline: "#95908D",
  outlineVariant: "#4A4644",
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
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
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
  /** "Still to do" line bottom to the brown card, 43 px. */
  stillHeadingToCard: 15.6,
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
} as const;
