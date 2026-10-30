import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppointmentRow } from "./appointmentShared";

export type CareCardNext = Pick<
  AppointmentRow,
  "id" | "date" | "time" | "type" | "location" | "reminder_minutes_before"
>;

export type CareCardSnapshot = {
  userId: string;
  next: CareCardNext | null;
  upcoming: number;
  questions: number;
};

const STORAGE_KEY = "flarecare.careCard.v1";

let memory: CareCardSnapshot | null = null;
let hydrateUserId: string | null = null;
let hydratePromise: Promise<CareCardSnapshot | null> | null = null;

export function getCareCardSnapshot(userId: string): CareCardSnapshot | null {
  if (memory?.userId !== userId) return null;
  return memory;
}

export async function hydrateCareCardCache(userId: string): Promise<CareCardSnapshot | null> {
  if (memory?.userId === userId) return memory;
  if (hydratePromise && hydrateUserId === userId) return hydratePromise;
  hydrateUserId = userId;
  hydratePromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return memory?.userId === userId ? memory : null;
      const parsed = JSON.parse(raw) as CareCardSnapshot;
      if (parsed?.userId === userId) memory = parsed;
    } catch {
      // ignore corrupt cache
    }
    return memory?.userId === userId ? memory : null;
  })();
  return hydratePromise;
}

export async function saveCareCardSnapshot(snapshot: CareCardSnapshot): Promise<void> {
  memory = snapshot;
  hydrateUserId = snapshot.userId;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // non-fatal
  }
}
