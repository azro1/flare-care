import AsyncStorage from "@react-native-async-storage/async-storage";
import { FLARE_FEATURE_LUCIDE } from "./flareLucideIcons";
import { supabase, TABLES } from "./supabase";

/** Default daily cup target when they have not set their own. */
export const HYDRATION_TARGET = 6;
export const HYDRATION_TARGET_MIN = 1;
export const HYDRATION_TARGET_MAX = 20;

const hydrationTargetByUserId = new Map<string, number>();

export function clampHydrationTarget(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return HYDRATION_TARGET;
  return Math.min(HYDRATION_TARGET_MAX, Math.max(HYDRATION_TARGET_MIN, Math.round(n)));
}

/** Last known target for this account. 6 until a fetch lands. */
export function getHydrationTargetSnapshot(userId: string): number {
  return hydrationTargetByUserId.get(userId) ?? HYDRATION_TARGET;
}

/** True once this session has loaded their target, not the default 6. */
export function hasHydrationTargetSnapshot(userId: string): boolean {
  return hydrationTargetByUserId.has(userId);
}

export async function fetchHydrationTarget(userId: string): Promise<number> {
  const { data, error } = await supabase
    .from(TABLES.USER_PREFERENCES)
    .select("hydration_target_cups")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return getHydrationTargetSnapshot(userId);
  const target = data ? clampHydrationTarget(data.hydration_target_cups) : HYDRATION_TARGET;
  hydrationTargetByUserId.set(userId, target);
  return target;
}

export async function saveHydrationTarget(userId: string, cups: number): Promise<void> {
  const target = clampHydrationTarget(cups);
  const { error } = await supabase.from(TABLES.USER_PREFERENCES).upsert(
    {
      user_id: userId,
      hydration_target_cups: target,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw error;
  hydrationTargetByUserId.set(userId, target);
}

const hydrationGlassesByUserId = new Map<string, { day: string; glasses: number }>();

/** Cups already loaded for this day, so the ring can paint in place. */
export function getHydrationGlassesSnapshot(userId: string, day: string): number | undefined {
  const hit = hydrationGlassesByUserId.get(userId);
  if (!hit || hit.day !== day) return undefined;
  return hit.glasses;
}

export function setHydrationGlassesSnapshot(userId: string, day: string, glasses: number) {
  hydrationGlassesByUserId.set(userId, { day, glasses });
}

export const HYDRATION_ICON = FLARE_FEATURE_LUCIDE.hydration;
export const HYDRATION_EMPTY_ICON = FLARE_FEATURE_LUCIDE.hydration;

export const HYDRATION_RESET_ACTIVITY_TITLE = "Reset fluid input progress";

export function hydrationResetStorageKey(userId: string, dateIso: string) {
  return `flarecare-hydration-reset-${userId}-${dateIso}`;
}

/** Persist reset activity for dashboard (same key pattern as web localStorage). */
export async function saveHydrationReset(userId: string, dateIso: string) {
  const key = hydrationResetStorageKey(userId, dateIso);
  await AsyncStorage.setItem(key, JSON.stringify({ timestamp: new Date().toISOString() }));
  await cleanupOldHydrationResetKeys(userId, dateIso);
}

export async function loadHydrationResetTimestamp(userId: string, dateIso: string): Promise<number | null> {
  const raw = await AsyncStorage.getItem(hydrationResetStorageKey(userId, dateIso));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { timestamp?: string };
    if (!parsed.timestamp) return null;
    const ts = new Date(parsed.timestamp).getTime();
    return Number.isNaN(ts) ? null : ts;
  } catch {
    return null;
  }
}

async function cleanupOldHydrationResetKeys(userId: string, keepDateIso: string) {
  const keepKey = hydrationResetStorageKey(userId, keepDateIso);
  const allKeys = await AsyncStorage.getAllKeys();
  const prefix = `flarecare-hydration-reset-${userId}-`;
  const stale = allKeys.filter((key) => key.startsWith(prefix) && key !== keepKey);
  if (stale.length) await AsyncStorage.multiRemove(stale);
}
