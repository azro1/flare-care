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
  /** One HH:MM (or "") per dose. Index 0 mirrors time_of_day for the website and older builds. */
  dose_times?: string[] | null;
  /** Reminder on/off per entry in dose_times. Null follows reminders_enabled. */
  dose_reminders?: boolean[] | null;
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
  frequency: string;
  frequencyMode: "preset" | "custom" | "asNeeded";
  /** One HH:MM or "" per dose of the chosen frequency. */
  doseTimes: string[];
  /** Reminder switch per dose, same order as doseTimes. Only fires for doses that have a time. */
  doseReminders: boolean[];
  notes: string;
};

/** Stored in time_of_day for meds taken only when needed. */
export const MEDICATION_AS_NEEDED = "as-needed";
export const MEDICATION_AS_NEEDED_LABEL = "Only when I need it";
export const MEDICATION_AMOUNT_MAX_LENGTH = 30;

export const MEDICATION_FREQUENCY_PRESETS = [
  "Once a day",
  "Twice a day",
  "Three times a day",
  "Four times a day",
  "Five times a day",
] as const;

const DOSES_PER_PRESET: Record<(typeof MEDICATION_FREQUENCY_PRESETS)[number], number> = {
  "Once a day": 1,
  "Twice a day": 2,
  "Three times a day": 3,
  "Four times a day": 4,
  "Five times a day": 5,
};

function isClockHm(value: string | null | undefined): value is string {
  return typeof value === "string" && /^\d{2}:\d{2}$/.test(value.trim());
}

/** Doses a day for a frequency picked in the form. As needed has none on the schedule. */
export function dosesPerDayForForm(form: Pick<MedicationFormState, "frequency" | "frequencyMode">): number {
  if (form.frequencyMode === "asNeeded") return 0;
  if (form.frequencyMode === "custom") return 1;
  return DOSES_PER_PRESET[form.frequency as (typeof MEDICATION_FREQUENCY_PRESETS)[number]] ?? 1;
}

/** True when at least one timed dose has its reminder on. Keeps the website's single switch in step. */
export function medicationRemindersEnabledFromForm(form: MedicationFormState): boolean {
  return form.frequencyMode !== "asNeeded" && form.doseTimes.some((t, i) => isClockHm(t) && form.doseReminders[i] !== false);
}

/** Reminder on/off for each scheduled dose. Older saves follow the one reminders_enabled switch. */
export function medicationDoseReminders(
  row: Pick<MedicationRow, "time_of_day" | "frequency" | "dose_times" | "dose_reminders" | "reminders_enabled">,
): boolean[] {
  const saved = Array.isArray(row.dose_reminders) ? row.dose_reminders : null;
  return medicationDoseTimes(row).map((_, i) => (saved ? saved[i] !== false : Boolean(row.reminders_enabled)));
}

export function medicationIsAsNeeded(row: Pick<MedicationRow, "time_of_day">): boolean {
  return row.time_of_day?.trim() === MEDICATION_AS_NEEDED;
}

export function medicationDosesPerDay(row: Pick<MedicationRow, "time_of_day" | "frequency">): number {
  if (medicationIsAsNeeded(row)) return 0;
  const preset = normalizeFrequencyPreset(row.frequency) as (typeof MEDICATION_FREQUENCY_PRESETS)[number];
  return DOSES_PER_PRESET[preset] ?? 1;
}

/** One entry per scheduled dose: HH:MM, or "" when that dose has no time. */
export function medicationDoseTimes(row: Pick<MedicationRow, "time_of_day" | "frequency" | "dose_times">): string[] {
  const count = medicationDosesPerDay(row);
  const saved = Array.isArray(row.dose_times) ? row.dose_times : null;
  const first = isClockHm(row.time_of_day) ? row.time_of_day.trim() : "";
  return Array.from({ length: count }, (_, i) => {
    if (!saved) return i === 0 ? first : "";
    const time = saved[i];
    return isClockHm(time) ? time.trim() : "";
  });
}

/** Amount as the person reads it. Older saves are digits or "20mg". */
export function formatMedicationAmount(dosage: string | null | undefined): string {
  const raw = dosage?.trim() ?? "";
  const legacy = raw.match(/^(\d+(?:\.\d+)?)\s*(mg)?$/i);
  if (legacy) return `${legacy[1]} mg`;
  return raw;
}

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
    frequency: "Once a day",
    frequencyMode: "preset",
    doseTimes: [""],
    doseReminders: [true],
    notes: "",
  };
}

/** Resize the dose times to the frequency, keeping times already picked. */
export function resizeDoseTimes(times: string[], count: number): string[] {
  return Array.from({ length: count }, (_, i) => times[i] ?? "");
}

/** Resize the reminder switches to the frequency. New doses start with the reminder on. */
export function resizeDoseReminders(reminders: boolean[], count: number): boolean[] {
  return Array.from({ length: count }, (_, i) => reminders[i] ?? true);
}

export function medicationFormFromRow(row: MedicationRow): MedicationFormState {
  if (medicationIsAsNeeded(row)) {
    return {
      name: row.name || "",
      dosage: formatMedicationAmount(row.dosage),
      frequency: MEDICATION_AS_NEEDED_LABEL,
      frequencyMode: "asNeeded",
      doseTimes: [],
      doseReminders: [],
      notes: row.notes || "",
    };
  }
  const frequency = normalizeFrequencyPreset(row.frequency || "") || "Once a day";
  const frequencyMode = MEDICATION_FREQUENCY_PRESETS.includes(frequency as (typeof MEDICATION_FREQUENCY_PRESETS)[number])
    ? "preset"
    : "custom";
  return {
    name: row.name || "",
    dosage: formatMedicationAmount(row.dosage),
    frequency,
    frequencyMode,
    doseTimes: medicationDoseTimes(row),
    doseReminders: medicationDoseReminders(row),
    notes: row.notes || "",
  };
}

function medicationSchedulePayload(form: MedicationFormState) {
  const asNeeded = form.frequencyMode === "asNeeded";
  const count = asNeeded ? 0 : dosesPerDayForForm(form);
  const doseTimes = resizeDoseTimes(form.doseTimes, count).map((t) => (isClockHm(t) ? t : ""));
  const doseReminders = resizeDoseReminders(form.doseReminders, count);
  return {
    dosage: form.dosage.trim().slice(0, MEDICATION_AMOUNT_MAX_LENGTH),
    time_of_day: asNeeded ? MEDICATION_AS_NEEDED : doseTimes[0] ?? "",
    dose_times: doseTimes,
    dose_reminders: doseReminders,
    frequency: asNeeded ? MEDICATION_AS_NEEDED_LABEL : form.frequency.trim(),
    reminders_enabled: medicationRemindersEnabledFromForm(form),
  };
}

export function medicationPayloadFromForm(form: MedicationFormState, userId: string) {
  return {
    user_id: userId,
    name: sanitizeMedicationNameMobile(form.name),
    ...medicationSchedulePayload(form),
    notes: sanitizeNotesMobile(form.notes),
  };
}

export function medicationUpdatePayloadFromForm(form: MedicationFormState) {
  return {
    name: sanitizeMedicationNameMobile(form.name),
    ...medicationSchedulePayload(form),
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

/** True when today's clock is past this HH:MM. No time is never passed. */
export function medicationTimePassed(timeOfDay: string | null | undefined, now: Date = new Date()): boolean {
  const minutes = reminderMinutes(timeOfDay);
  return minutes != null && minutes < now.getHours() * 60 + now.getMinutes();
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

/** One dose on today's schedule. */
export type ScheduledDose = {
  key: string;
  med: MedicationRow;
  index: number;
  /** HH:MM, or "" when the dose has no time. */
  time: string;
  /** Doses a day for this med. */
  count: number;
};

/** Taken time for a dose. "" means taken, time unknown (ticked on the website or an older build). */
export type TakenDoses = Record<string, string>;

export type AsNeededDose = { index: number; takenAt: string };

export type TodayDoses = {
  day: string;
  taken: TakenDoses;
  /** As-needed doses logged today, by medication id, oldest first. */
  asNeeded: Record<string, AsNeededDose[]>;
};

export function doseKey(medicationId: number | string, index: number): string {
  return `${medicationId}:${index}`;
}

function medicationActive(med: MedicationRow): boolean {
  return !med.paused && !med.archived;
}

/** Today's scheduled doses. Timed doses first by clock, then untimed in list order. As-needed meds are left out. */
export function scheduledDosesForToday(meds: MedicationRow[]): ScheduledDose[] {
  const doses: ScheduledDose[] = [];
  for (const med of meds) {
    if (!medicationActive(med) || medicationIsAsNeeded(med)) continue;
    const times = medicationDoseTimes(med);
    times.forEach((time, index) => {
      doses.push({ key: doseKey(med.id, index), med, index, time, count: times.length });
    });
  }
  return doses
    .map((dose, order) => ({ dose, order, minutes: reminderMinutes(dose.time) }))
    .sort((a, b) => {
      if (a.minutes != null && b.minutes != null) return a.minutes - b.minutes || a.order - b.order;
      if (a.minutes != null) return -1;
      if (b.minutes != null) return 1;
      return a.order - b.order;
    })
    .map((item) => item.dose);
}

export type MedicationReminderSlot = { medicationId: number; name: string; index: number; time: string };

/** One daily reminder per timed dose whose own switch is on. Older saves with a non-clock time keep their single reminder. */
export function medicationReminderSlots(
  meds: Pick<MedicationRow, "id" | "name" | "time_of_day" | "frequency" | "dose_times" | "dose_reminders" | "reminders_enabled">[],
): MedicationReminderSlot[] {
  return meds.flatMap((med) => {
    if (!med.reminders_enabled || medicationIsAsNeeded(med)) return [];
    const times = medicationDoseTimes(med);
    const reminders = medicationDoseReminders(med);
    if (!Array.isArray(med.dose_times) && !times.some(Boolean)) {
      return [{ medicationId: med.id, name: med.name, index: 0, time: med.time_of_day?.trim() ?? "" }];
    }
    return times
      .map((time, index) => ({ medicationId: med.id, name: med.name, index, time }))
      .filter((slot) => isClockHm(slot.time) && reminders[slot.index]);
  });
}

/** One medicine's doses today. `next` is the first untaken dose by clock, `last` the most recent one ticked. */
export type MedicationDayProgress = {
  med: MedicationRow;
  doses: ScheduledDose[];
  takenCount: number;
  next: ScheduledDose | null;
  last: ScheduledDose | null;
};

/** One entry per scheduled medicine, never one per dose. Ordered by each medicine's next dose. */
export function medicationDayProgress(
  meds: MedicationRow[],
  isTaken: (key: string) => boolean,
  takenAt: (key: string) => string | undefined,
): MedicationDayProgress[] {
  const byMed = new Map<string, ScheduledDose[]>();
  for (const dose of scheduledDosesForToday(meds)) {
    const id = String(dose.med.id);
    const list = byMed.get(id) ?? [];
    list.push(dose);
    byMed.set(id, list);
  }
  return [...byMed.values()].map((doses) => {
    const taken = doses.filter((dose) => isTaken(dose.key));
    const last = taken.reduce<ScheduledDose | null>((latest, dose) => {
      if (!latest) return dose;
      return (takenAt(dose.key) ?? "") >= (takenAt(latest.key) ?? "") ? dose : latest;
    }, null);
    return {
      med: doses[0].med,
      doses,
      takenCount: taken.length,
      next: doses.find((dose) => !isTaken(dose.key)) ?? null,
      last,
    };
  });
}

export function asNeededMedications(meds: MedicationRow[]): MedicationRow[] {
  return meds.filter((med) => medicationActive(med) && medicationIsAsNeeded(med));
}

/** Small line under a dose: its time, or which dose it is when there is no time. */
export function scheduledDoseLabel(dose: Pick<ScheduledDose, "time" | "index" | "count">): string {
  const clock = medicationClockLabel(dose.time);
  if (clock) return clock;
  return dose.count > 1 ? `Dose ${dose.index + 1} of ${dose.count}` : "";
}

/** "9:14 am", or "" when the time is unknown. */
export function formatTakenClock(takenAt: string | null | undefined): string {
  if (!takenAt) return "";
  const d = new Date(takenAt);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });
}

export function formatTakenAt(takenAt: string): string {
  const clock = formatTakenClock(takenAt);
  return clock ? `Taken ${clock}` : "Taken";
}

export type StillToDoDose =
  | { kind: "medicine"; med: MedicationRow; time: string; index: number }
  | { kind: "count"; count: number };

/** Still to do dose. A time still ahead wins, otherwise the earliest untaken time. No times become a count. */
/** How often Today re-picks the Still to do medicine while it stays open. */
export const STILL_TO_DO_TICK_MS = 30000;

export function stillToDoDose(
  meds: MedicationRow[],
  taken: TakenDoses,
  now: Date = new Date(),
): StillToDoDose | null {
  const untaken = scheduledDosesForToday(meds).filter((dose) => !(dose.key in taken));
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const timed = untaken.filter((dose) => reminderMinutes(dose.time) != null);
  const ahead = timed.find((dose) => (reminderMinutes(dose.time) ?? 0) >= nowMinutes);
  // Once every timed dose has passed, the latest missed one is the one to show.
  const pick = ahead ?? timed[timed.length - 1];
  if (pick) return { kind: "medicine", med: pick.med, time: pick.time, index: pick.index };
  if (untaken.length > 0) return { kind: "count", count: untaken.length };
  return null;
}

export function countTakenDoses(meds: MedicationRow[], taken: TakenDoses): { taken: number; total: number } {
  const doses = scheduledDosesForToday(meds);
  return { taken: doses.filter((dose) => dose.key in taken).length, total: doses.length };
}

const todayDosesByUserId: Record<string, TodayDoses> = {};

export function getTodayDosesCache(userId: string): TodayDoses | undefined {
  const hit = todayDosesByUserId[userId];
  return hit && hit.day === takenTodayStamp() ? hit : undefined;
}

function storeTodayDoses(userId: string, meds: MedicationRow[], next: TodayDoses) {
  todayDosesByUserId[userId] = next;
  const doneIds = meds
    .filter((med) => !medicationIsAsNeeded(med))
    .filter((med) => {
      const times = medicationDoseTimes(med);
      return times.length > 0 && times.every((_, i) => doseKey(med.id, i) in next.taken);
    })
    .map((med) => String(med.id));
  setTakenMedicationIdsCache(userId, doneIds);
}

/** Today's ticked doses. A med ticked as a whole (website, older build) counts as every dose taken. */
export async function fetchTodayDoses(userId: string, meds: MedicationRow[]): Promise<TodayDoses> {
  const day = takenTodayStamp();
  const [dosesRes, legacyRes] = await Promise.all([
    supabase
      .from(TABLES.MEDICATION_DOSES_TAKEN)
      .select("medication_id,dose_index,taken_at")
      .eq("user_id", userId)
      .eq("taken_date", day),
    supabase.from(TABLES.MEDICATION_TAKEN).select("medication_id").eq("user_id", userId).eq("taken_date", day),
  ]);
  if (dosesRes.error) throw dosesRes.error;
  if (legacyRes.error) throw legacyRes.error;

  const asNeededIds = new Set(meds.filter(medicationIsAsNeeded).map((med) => String(med.id)));
  const taken: TakenDoses = {};
  const asNeeded: Record<string, AsNeededDose[]> = {};
  const medsWithRows = new Set<string>();
  for (const row of dosesRes.data ?? []) {
    const medId = String(row.medication_id);
    if (asNeededIds.has(medId)) {
      (asNeeded[medId] ??= []).push({ index: row.dose_index, takenAt: row.taken_at });
      continue;
    }
    medsWithRows.add(medId);
    taken[doseKey(medId, row.dose_index)] = row.taken_at;
  }
  for (const list of Object.values(asNeeded)) list.sort((a, b) => a.index - b.index);

  for (const row of legacyRes.data ?? []) {
    const medId = String(row.medication_id);
    if (medsWithRows.has(medId) || asNeededIds.has(medId)) continue;
    const med = meds.find((m) => String(m.id) === medId);
    if (!med) continue;
    medicationDoseTimes(med).forEach((_, i) => {
      taken[doseKey(medId, i)] = "";
    });
  }

  const next: TodayDoses = { day, taken, asNeeded };
  storeTodayDoses(userId, meds, next);
  return next;
}

async function syncWholeMedTaken(userId: string, med: MedicationRow, taken: TakenDoses) {
  const times = medicationDoseTimes(med);
  const allDone = times.length > 0 && times.every((_, i) => doseKey(med.id, i) in taken);
  const day = takenTodayStamp();
  const medIdStr = String(med.id);
  if (allDone) {
    const { error } = await supabase
      .from(TABLES.MEDICATION_TAKEN)
      .upsert({ user_id: userId, medication_id: medIdStr, taken_date: day }, { onConflict: "user_id,medication_id,taken_date" });
    if (error) throw error;
    return;
  }
  const { error } = await supabase
    .from(TABLES.MEDICATION_TAKEN)
    .delete()
    .eq("user_id", userId)
    .eq("medication_id", medIdStr)
    .eq("taken_date", day);
  if (error) throw error;
}

async function insertDoseRow(userId: string, medicationId: number, index: number): Promise<string> {
  const { data, error } = await supabase
    .from(TABLES.MEDICATION_DOSES_TAKEN)
    .upsert(
      { user_id: userId, medication_id: medicationId, taken_date: takenTodayStamp(), dose_index: index },
      { onConflict: "user_id,medication_id,taken_date,dose_index" },
    )
    .select("taken_at")
    .single();
  if (error) throw error;
  return data.taken_at as string;
}

async function deleteDoseRow(userId: string, medicationId: number, index: number) {
  const { error } = await supabase
    .from(TABLES.MEDICATION_DOSES_TAKEN)
    .delete()
    .eq("user_id", userId)
    .eq("medication_id", medicationId)
    .eq("taken_date", takenTodayStamp())
    .eq("dose_index", index);
  if (error) throw error;
}

/** Tick or untick one scheduled dose. Keeps the whole-med "taken today" row in step for the website and graphs. */
export async function setScheduledDoseTaken(
  userId: string,
  meds: MedicationRow[],
  med: MedicationRow,
  index: number,
  taken: boolean,
  current: TodayDoses,
): Promise<TodayDoses> {
  const nextTaken: TakenDoses = { ...current.taken };
  const key = doseKey(med.id, index);
  if (taken) {
    nextTaken[key] = await insertDoseRow(userId, med.id, index);
  } else {
    const times = medicationDoseTimes(med);
    for (let i = 0; i < times.length; i++) {
      const other = doseKey(med.id, i);
      if (i !== index && nextTaken[other] === "") nextTaken[other] = await insertDoseRow(userId, med.id, i);
    }
    await deleteDoseRow(userId, med.id, index);
    delete nextTaken[key];
  }
  await syncWholeMedTaken(userId, med, nextTaken);
  const next: TodayDoses = { ...current, taken: nextTaken };
  storeTodayDoses(userId, meds, next);
  return next;
}

/** Log one more as-needed dose now. */
export async function logAsNeededDose(
  userId: string,
  meds: MedicationRow[],
  med: MedicationRow,
  current: TodayDoses,
): Promise<TodayDoses> {
  const medId = String(med.id);
  const list = current.asNeeded[medId] ?? [];
  const index = list.length ? list[list.length - 1].index + 1 : 0;
  const takenAt = await insertDoseRow(userId, med.id, index);
  const next: TodayDoses = { ...current, asNeeded: { ...current.asNeeded, [medId]: [...list, { index, takenAt }] } };
  storeTodayDoses(userId, meds, next);
  return next;
}

/** Remove the latest as-needed dose logged today. */
export async function undoAsNeededDose(
  userId: string,
  meds: MedicationRow[],
  med: MedicationRow,
  current: TodayDoses,
): Promise<TodayDoses> {
  const medId = String(med.id);
  const list = current.asNeeded[medId] ?? [];
  const last = list[list.length - 1];
  if (!last) return current;
  await deleteDoseRow(userId, med.id, last.index);
  const next: TodayDoses = { ...current, asNeeded: { ...current.asNeeded, [medId]: list.slice(0, -1) } };
  storeTodayDoses(userId, meds, next);
  return next;
}

export function medicationListSubtitle(row: MedicationRow): string {
  const parts: string[] = [];
  const dosage = formatMedicationAmount(row.dosage);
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
  return rows
    .map(
      (row) =>
        `${row.id}:${row.updated_at ?? row.created_at}:${row.name}:${row.dosage ?? ""}:${row.frequency ?? ""}:${row.time_of_day ?? ""}:${(row.dose_times ?? []).join(",")}`,
    )
    .join("|");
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
