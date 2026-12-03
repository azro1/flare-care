import { supabase, TABLES } from "./supabase";
import { fetchHydrationTarget } from "./hydrationShared";
import { todayYmd } from "./bowelMovementShared";
import type { GreetingScenePeriod } from "./layoutConstants";

export type GreetingTone = "tough" | "good" | "mixed" | "new";

/** How many calendar days of logs to consider when classifying tone. */
const GREETING_LOOKBACK_DAYS = 7;

/** Minimum distinct days with any usable signal before we leave the "new" tone. */
const GREETING_MIN_DATA_DAYS = 2;

/** Wellbeing 1–5: at or below this counts as a tough signal. */
const WELLBEING_TOUGH_MAX = 2;

/** Wellbeing 1–5: at or above this counts as a good signal. */
const WELLBEING_GOOD_MIN = 4;

/** Symptom severity (0–10 scale stored as string/number): at or above = tough. */
const SYMPTOM_SEVERITY_TOUGH_MIN = 6;

/** Symptom severity at or below = good (when a log exists). */
const SYMPTOM_SEVERITY_GOOD_MAX = 4;

/** Hydration glasses below this fraction of HYDRATION_TARGET = tough. */
const HYDRATION_TOUGH_RATIO = 0.5;

const GREETING_LINES_TOUGH = ["Be gentle with yourself today."] as const;

const GREETING_LINES_GOOD = ["You're doing great. Keep it up."] as const;

const GREETING_LINES_MIXED = ["Progress takes time. Keep going."] as const;

const GREETING_LINES_NEW = ["Every day is a fresh start."] as const;

/** Evening or night line when tone is tough or mixed. */
const GREETING_LINE_EVENING_REST = "Today is done. Rest easy.";

type CacheEntry = { day: string; line: string };
const greetingLineCache = new Map<string, CacheEntry>();

function ymdDaysAgo(daysAgo: number, fromYmd: string = todayYmd()): string {
  const [y, m, d] = fromYmd.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - daysAgo);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function dayOfYearLocal(d: Date = new Date()): number {
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function pickLine(pool: readonly string[], salt: number): string {
  if (pool.length === 0) return GREETING_LINES_NEW[0];
  return pool[Math.abs(salt) % pool.length]!;
}

function safeNumber(value: unknown): number | null {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function listHasMissedMeds(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  return value.some((item) => {
    if (!item || typeof item !== "object") return false;
    const med = (item as { medication?: unknown }).medication;
    return typeof med === "string" && med.trim().length > 0;
  });
}

function classifyTone(input: {
  wellbeingDays: Set<string>;
  tough: number;
  good: number;
}): GreetingTone {
  const dataDays = input.wellbeingDays.size;
  if (dataDays < GREETING_MIN_DATA_DAYS && input.tough + input.good < GREETING_MIN_DATA_DAYS) {
    return "new";
  }
  if (input.tough === 0 && input.good === 0) return "new";
  if (input.tough > input.good * 1.25) return "tough";
  if (input.good > input.tough * 1.25) return "good";
  if (input.tough === 0 && input.good > 0) return "good";
  if (input.good === 0 && input.tough > 0) return "tough";
  return "mixed";
}

function linesForTone(tone: GreetingTone, period: GreetingScenePeriod): readonly string[] {
  const isEveningish = period === "evening" || period === "night";
  if ((tone === "tough" || tone === "mixed") && isEveningish) {
    return [GREETING_LINE_EVENING_REST];
  }
  if (tone === "tough") return GREETING_LINES_TOUGH;
  if (tone === "good") return GREETING_LINES_GOOD;
  if (tone === "mixed") return GREETING_LINES_MIXED;
  return GREETING_LINES_NEW;
}

/**
 * Dynamic greeting subtitle for the Today scene card.
 * Classifies the last week of wellbeing / symptoms / missed meds / hydration
 * into tough | good | mixed | new, then picks a line deterministically by day-of-year.
 * Never names a log type or the user; any error or sparse data → "new".
 */
export async function getGreetingLine(userId: string, period: GreetingScenePeriod): Promise<string> {
  const day = todayYmd();
  const cached = greetingLineCache.get(userId);
  if (cached && cached.day === day) return cached.line;

  const fallback = pickLine(GREETING_LINES_NEW, dayOfYearLocal());
  const sinceYmd = ymdDaysAgo(GREETING_LOOKBACK_DAYS - 1, day);
  const sinceIso = `${sinceYmd}T00:00:00`;

  try {
    const [wellbeingRes, symptomsRes, medsRes, hydrationRes] = await Promise.all([
      supabase
        .from(TABLES.DAILY_WELLBEING)
        .select("date,mood,energy,sleep_quality")
        .eq("user_id", userId)
        .gte("date", sinceYmd)
        .lte("date", day),
      supabase
        .from(TABLES.LOG_SYMPTOMS)
        .select("severity,created_at")
        .eq("user_id", userId)
        .gte("created_at", sinceIso),
      supabase
        .from(TABLES.LOG_MEDICATIONS)
        .select("missed_medications_list,created_at")
        .eq("user_id", userId)
        .gte("created_at", sinceIso),
      supabase
        .from(TABLES.DAILY_HYDRATION)
        .select("date,glasses")
        .eq("user_id", userId)
        .gte("date", sinceYmd)
        .lte("date", day),
    ]);

    if (wellbeingRes.error || symptomsRes.error || medsRes.error || hydrationRes.error) {
      greetingLineCache.set(userId, { day, line: fallback });
      return fallback;
    }

    let tough = 0;
    let good = 0;
    const signalDays = new Set<string>();

    for (const row of wellbeingRes.data ?? []) {
      const date = typeof row.date === "string" ? row.date : null;
      if (date) signalDays.add(date);
      const mood = safeNumber(row.mood);
      const energy = safeNumber(row.energy);
      const sleep = safeNumber(row.sleep_quality);
      for (const v of [mood, energy, sleep]) {
        if (v == null) continue;
        if (v <= WELLBEING_TOUGH_MAX) tough += 1;
        else if (v >= WELLBEING_GOOD_MIN) good += 1;
      }
    }

    for (const row of symptomsRes.data ?? []) {
      const created = typeof row.created_at === "string" ? row.created_at.slice(0, 10) : null;
      if (created) signalDays.add(created);
      const severity = safeNumber(row.severity);
      if (severity == null) continue;
      if (severity >= SYMPTOM_SEVERITY_TOUGH_MIN) tough += 1;
      else if (severity <= SYMPTOM_SEVERITY_GOOD_MAX) good += 1;
    }

    for (const row of medsRes.data ?? []) {
      const created = typeof row.created_at === "string" ? row.created_at.slice(0, 10) : null;
      if (created) signalDays.add(created);
      if (listHasMissedMeds(row.missed_medications_list)) tough += 1;
      else good += 1;
    }

    const hydrationTarget = await fetchHydrationTarget(userId);
    const hydrationToughMax = hydrationTarget * HYDRATION_TOUGH_RATIO;
    for (const row of hydrationRes.data ?? []) {
      const date = typeof row.date === "string" ? row.date : null;
      if (date) signalDays.add(date);
      const glasses = safeNumber(row.glasses);
      if (glasses == null) continue;
      if (glasses < hydrationToughMax) tough += 1;
      else if (glasses >= hydrationTarget) good += 1;
    }

    const tone = classifyTone({ wellbeingDays: signalDays, tough, good });
    const pool = linesForTone(tone, period);
    const line = pickLine(pool, dayOfYearLocal());
    greetingLineCache.set(userId, { day, line });
    return line;
  } catch {
    greetingLineCache.set(userId, { day, line: fallback });
    return fallback;
  }
}

/** Last line for today, if this session already worked it out. */
export function peekGreetingLine(userId: string): string | null {
  const cached = greetingLineCache.get(userId);
  if (!cached || cached.day !== todayYmd()) return null;
  return cached.line;
}

/** Which tone a greeting line belongs to (used to pick the mascot face). Evening rest line counts as tough. */
export function greetingToneForLine(line: string): GreetingTone {
  if ((GREETING_LINES_TOUGH as readonly string[]).includes(line) || line === GREETING_LINE_EVENING_REST) return "tough";
  if ((GREETING_LINES_GOOD as readonly string[]).includes(line)) return "good";
  if ((GREETING_LINES_MIXED as readonly string[]).includes(line)) return "mixed";
  return "new";
}
