import { TIME_PICKER_MINUTE_INTERVAL } from "./layoutConstants";
import { sanitizeNotesMobile } from "./symptomWizardShared";
import { supabase, TABLES } from "./supabase";

export const MEDICATIONS_GOAL_ACTIVITY_TITLE = 'Completed Today\'s goal "Take Medications"';
export const MEDICATION_ADDED_ACTIVITY_TITLE = "Added new medication";
export const MEDICATION_UPDATED_ACTIVITY_TITLE = "Updated medication";
export const MEDICATION_TRACKING_ACTIVITY_TITLE = "Logged medications";

export type MedicationRow = {
  id: number;
  user_id: string;
  name: string;
  dosage: string | null;
  time_of_day: string | null;
  frequency: string | null;
  reminders_enabled: boolean | null;
  paused?: boolean | null;
  archived?: boolean | null;
  notes: string | null;
  created_at: string;
  updated_at?: string | null;
};

export type MedicationFormState = {
  name: string;
  dosage: string;
  timeOfDay: string;
  frequency: string;
  frequencyMode: "preset" | "custom";
  notes: string;
};

/** Native mobile: reminder time alone controls scheduling (no per-med toggle in the form). */
export function medicationRemindersEnabledFromForm(form: MedicationFormState): boolean {
  const time = form.timeOfDay.trim();
  return Boolean(time) && time !== "as-needed";
}

export const MEDICATION_FREQUENCY_PRESETS = [
  "Once a day",
  "Twice a day",
  "Three times a day",
  "Four times a day",
  "Five times a day",
] as const;

export function sanitizeMedicationNameMobile(name: string): string {
  if (typeof name !== "string") return "";
  return name.replace(/<[^>]*>/g, "").trim().slice(0, 100);
}

export function normalizeFrequencyPreset(value: string | null | undefined): string {
  if (!value || typeof value !== "string") return "";
  const key = value.trim().toLowerCase();
  if (key === "two times a day") return "Twice a day";
  const legacy: Record<string, string> = {
    "once a day": "Once a day",
    "twice a day": "Twice a day",
    "three times a day": "Three times a day",
    "four times a day": "Four times a day",
    "five times a day": "Five times a day",
  };
  return legacy[key] ?? value;
}

export function emptyMedicationFormState(): MedicationFormState {
  return {
    name: "",
    dosage: "",
    timeOfDay: "",
    frequency: "",
    frequencyMode: "preset",
    notes: "",
  };
}

export function medicationFormFromRow(row: MedicationRow): MedicationFormState {
  const dosageNumber = (row.dosage || "").replace(/mg$/i, "").replace(/\D/g, "");
  const frequency = normalizeFrequencyPreset(row.frequency || "");
  const frequencyMode = MEDICATION_FREQUENCY_PRESETS.includes(frequency as (typeof MEDICATION_FREQUENCY_PRESETS)[number])
    ? "preset"
    : "custom";
  return {
    name: row.name || "",
    dosage: dosageNumber,
    timeOfDay: row.time_of_day || "",
    frequency,
    frequencyMode,
    notes: row.notes || "",
  };
}

export function medicationPayloadFromForm(form: MedicationFormState, userId: string) {
  return {
    user_id: userId,
    name: sanitizeMedicationNameMobile(form.name),
    dosage: form.dosage ? `${form.dosage.replace(/\D/g, "").slice(0, 5)}mg` : "",
    time_of_day: form.timeOfDay.trim(),
    frequency: form.frequency.trim(),
    reminders_enabled: medicationRemindersEnabledFromForm(form),
    notes: sanitizeNotesMobile(form.notes),
  };
}

export function medicationUpdatePayloadFromForm(form: MedicationFormState) {
  return {
    name: sanitizeMedicationNameMobile(form.name),
    dosage: form.dosage ? `${form.dosage.replace(/\D/g, "").slice(0, 5)}mg` : "",
    time_of_day: form.timeOfDay.trim(),
    frequency: form.frequency.trim(),
    reminders_enabled: medicationRemindersEnabledFromForm(form),
    notes: sanitizeNotesMobile(form.notes),
  };
}

export function formatMedicationReminderTime(timeOfDay: string | null | undefined): string {
  if (!timeOfDay) return "Not set";
  if (timeOfDay === "as-needed") return "As needed";
  if (/^\d{2}:\d{2}$/.test(timeOfDay)) {
    const [hours, minutes] = timeOfDay.split(":");
    const d = new Date(`2000-01-01T${hours}:${minutes}:00`);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });
    }
  }
  return timeOfDay;
}

export function medicationHasReminder(row: MedicationRow): boolean {
  const time = row.time_of_day?.trim();
  return Boolean(row.reminders_enabled && time && time !== "as-needed");
}

function reminderMinutes(timeOfDay: string | null | undefined): number | null {
  const match = timeOfDay?.trim().match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Clock time for a Still to do row. As needed and a blank time return null. */
export function medicationClockLabel(timeOfDay: string | null | undefined): string | null {
  const hm = timeOfDay?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  if (!hm) return null;
  const label = formatMedicationReminderTime(hm);
  return label === "Not set" ? null : label;
}

export type StillToDoMed =
  | { kind: "medicine"; med: MedicationRow }
  | { kind: "count"; count: number };

/** Still to do medicine row. As needed stays off. A time still ahead wins, otherwise the earliest time. No times become a count. */
export function stillToDoMedication(
  meds: MedicationRow[],
  takenIds: Set<string>,
  now: Date = new Date(),
): StillToDoMed | null {
  const untaken = meds.filter(
    (med) => med.time_of_day?.trim() !== "as-needed" && !takenIds.has(String(med.id)),
  );
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const timed = untaken
    .map((med) => ({ med, minutes: reminderMinutes(med.time_of_day) }))
    .filter((item): item is { med: MedicationRow; minutes: number } => item.minutes != null)
    .sort((a, b) => a.minutes - b.minutes);
  const ahead = timed.find((item) => item.minutes >= nowMinutes);
  if (ahead) return { kind: "medicine", med: ahead.med };
  if (timed[0]) return { kind: "medicine", med: timed[0].med };
  if (untaken.length > 0) return { kind: "count", count: untaken.length };
  return null;
}

export function medicationListSubtitle(row: MedicationRow): string {
  const parts: string[] = [];
  const dosage = row.dosage?.trim();
  if (dosage) parts.push(dosage);
  if (medicationHasReminder(row)) {
    parts.push(formatMedicationReminderTime(row.time_of_day));
  }
  return parts.join(" · ");
}

export function buildMedicationTimeOptions(): { value: string; label: string }[] {
  const options: { value: string; label: string }[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += TIME_PICKER_MINUTE_INTERVAL) {
      const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
      options.push({ value, label: value });
    }
  }
  return options;
}

const medicationsListCacheByUserId: Record<string, MedicationRow[]> = {};

export function getMedicationsListCache(userId: string): MedicationRow[] | undefined {
  return medicationsListCacheByUserId[userId];
}

export function setMedicationsListCache(userId: string, rows: MedicationRow[]) {
  medicationsListCacheByUserId[userId] = rows;
}

export function invalidateMedicationsListCache(userId: string) {
  delete medicationsListCacheByUserId[userId];
}

/** Stack routes for My Meds — load-more expansion survives list ↔ detail only. */
export const MEDS_SECTION_ROUTE_NAMES = ["Meds", "MedicationDetail"] as const;

export function isMedsSectionRoute(routeName: string | undefined): boolean {
  return (MEDS_SECTION_ROUTE_NAMES as readonly string[]).includes(routeName ?? "");
}

/** My Meds: show every medication up to this count. The first page is the same number. The load more link appears once there are more. */
export const MEDS_LIST_INITIAL_VISIBLE = 10;
/** My Meds: how many more medications each load more tap reveals. */
export const MEDS_LIST_LOAD_MORE_INCREMENT = 5;

const medsListExpandedCountByUserId: Record<string, number> = {};

export function getMedsListExpandedCount(
  userId: string,
  initialVisible = MEDS_LIST_INITIAL_VISIBLE,
): number {
  return medsListExpandedCountByUserId[userId] ?? initialVisible;
}

export function setMedsListExpandedCount(userId: string, count: number) {
  medsListExpandedCountByUserId[userId] = count;
}

export function resetMedsListExpansion(userId: string, initialVisible = MEDS_LIST_INITIAL_VISIBLE) {
  medsListExpandedCountByUserId[userId] = initialVisible;
}

export function medicationsListCacheKey(rows: MedicationRow[]): string {
  return rows.map((row) => `${row.id}:${row.updated_at ?? row.created_at}:${row.name}`).join("|");
}

export async function fetchMedicationsForUser(userId: string): Promise<MedicationRow[]> {
  const { data, error } = await supabase
    .from(TABLES.MEDICATIONS)
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  const rows = (data ?? []) as MedicationRow[];
  setMedicationsListCache(userId, rows);
  return rows;
}

function takenTodayStamp(): string {
  return new Date().toISOString().split("T")[0];
}

const takenTodayIdsByUserId: Record<string, { day: string; ids: string[] }> = {};

/** Today's taken medication ids, if this session already loaded them. */
export function getTakenMedicationIdsCache(userId: string): string[] | undefined {
  const hit = takenTodayIdsByUserId[userId];
  if (!hit || hit.day !== takenTodayStamp()) return undefined;
  return hit.ids;
}

export function setTakenMedicationIdsCache(userId: string, ids: string[]) {
  takenTodayIdsByUserId[userId] = { day: takenTodayStamp(), ids: [...ids] };
}

export async function fetchTakenMedicationIdsForToday(userId: string): Promise<string[]> {
  const today = takenTodayStamp();
  const { data, error } = await supabase
    .from(TABLES.MEDICATION_TAKEN)
    .select("medication_id")
    .eq("user_id", userId)
    .eq("taken_date", today);
  if (error) throw error;
  const ids = (data ?? []).map((row) => String(row.medication_id));
  setTakenMedicationIdsCache(userId, ids);
  return ids;
}

export async function toggleMedicationTakenToday(
  userId: string,
  medicationId: number | string,
  currentlyTaken: boolean,
): Promise<void> {
  const today = new Date().toISOString().split("T")[0];
  const medIdStr = String(medicationId);
  if (currentlyTaken) {
    const { error } = await supabase
      .from(TABLES.MEDICATION_TAKEN)
      .delete()
      .eq("user_id", userId)
      .eq("medication_id", medIdStr)
      .eq("taken_date", today);
    if (error) throw error;
    return;
  }
  const { error } = await supabase.from(TABLES.MEDICATION_TAKEN).upsert(
    { user_id: userId, medication_id: medIdStr, taken_date: today },
    { onConflict: "user_id,medication_id,taken_date" },
  );
  if (error) throw error;
}

export async function deleteMedicationForUser(userId: string, medicationId: number | string): Promise<void> {
  const id = typeof medicationId === "number" ? medicationId : parseInt(medicationId, 10);
  const { error } = await supabase.from(TABLES.MEDICATIONS).delete().eq("id", id).eq("user_id", userId);
  if (error) throw error;
  await supabase.from(TABLES.MEDICATION_TAKEN).delete().eq("user_id", userId).eq("medication_id", String(id));
}

export async function deleteMedicationsForUser(userId: string, medicationIds: (number | string)[]): Promise<void> {
  if (medicationIds.length === 0) return;
  const ids = medicationIds
    .map((raw) => (typeof raw === "number" ? raw : parseInt(raw, 10)))
    .filter((id) => !Number.isNaN(id));
  if (ids.length === 0) return;
  const { error } = await supabase.from(TABLES.MEDICATIONS).delete().eq("user_id", userId).in("id", ids);
  if (error) throw error;
  await supabase
    .from(TABLES.MEDICATION_TAKEN)
    .delete()
    .eq("user_id", userId)
    .in(
      "medication_id",
      ids.map(String),
    );
}
