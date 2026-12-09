import AsyncStorage from "@react-native-async-storage/async-storage";

export type TodayStillMed =
  | { kind: "medicine"; id: number; name: string; timeOfDay: string | null; hasReminder?: boolean }
  | { kind: "count"; count: number };

export type TodayStillSupply = {
  kitId: number;
  name: string;
  label: string;
  status: "due" | "overdue";
};

export type TodayStillVisit = {
  id: number;
  type: string | null;
  date: string | null;
  time: string | null;
};

export type TodayStillSnapshot = {
  userId: string;
  day: string;
  med: TodayStillMed | null;
  supply: TodayStillSupply | null;
  visit: TodayStillVisit | null;
};

const STORAGE_KEY = "flarecare.todayStill.v1";

let memory: TodayStillSnapshot | null = null;
let hydrateUserId: string | null = null;
let hydratePromise: Promise<TodayStillSnapshot | null> | null = null;

export function getTodayStillSnapshot(userId: string): TodayStillSnapshot | null {
  if (memory?.userId !== userId) return null;
  return memory;
}

export async function hydrateTodayStillCache(userId: string): Promise<TodayStillSnapshot | null> {
  if (memory?.userId === userId) return memory;
  if (hydratePromise && hydrateUserId === userId) return hydratePromise;
  hydrateUserId = userId;
  hydratePromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return memory?.userId === userId ? memory : null;
      const parsed = JSON.parse(raw) as TodayStillSnapshot;
      if (parsed?.userId === userId) memory = parsed;
    } catch {
      // ignore corrupt cache
    }
    return memory?.userId === userId ? memory : null;
  })();
  return hydratePromise;
}

export async function saveTodayStillSnapshot(snapshot: TodayStillSnapshot): Promise<void> {
  memory = snapshot;
  hydrateUserId = snapshot.userId;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // non-fatal
  }
}
