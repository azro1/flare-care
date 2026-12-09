import { rescheduleMedicationNotificationsForUser } from "../lib/medicationNotifications";
import { medicationFormFromRow, medicationPayloadFromForm, type MedicationRow } from "../lib/medicationShared";

let mockNextId = 0;
const mockScheduled = new Map<string, { body: string; hour: number; minute: number }>();

jest.mock("../lib/appointmentShared", () => ({ appointmentHasReminder: () => false, getAppointmentDateTime: () => null }));
jest.mock("../lib/medicalSuppliesShared", () => ({ fetchKitListEntries: async () => [], parseYmdLocal: () => new Date(NaN) }));

jest.mock("@react-native-async-storage/async-storage", () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: async (key: string) => store.get(key) ?? null,
      setItem: async (key: string, value: string) => void store.set(key, value),
      multiRemove: async (keys: string[]) => keys.forEach((key) => store.delete(key)),
      multiGet: async (keys: string[]) => keys.map((key) => [key, store.get(key) ?? null]),
    },
  };
});

jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest.fn(async () => ({ status: "granted" })),
  setNotificationChannelAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async ({ content, trigger }) => {
    const id = `n${++mockNextId}`;
    mockScheduled.set(id, { body: content.body, hour: trigger.hour, minute: trigger.minute });
    return id;
  }),
  cancelScheduledNotificationAsync: jest.fn(async (id: string) => {
    mockScheduled.delete(id);
  }),
  SchedulableTriggerInputTypes: { DAILY: "daily", DATE: "date" },
  AndroidImportance: { HIGH: 4 },
  AndroidNotificationPriority: { MAX: "max" },
}));

let mockRows: Partial<MedicationRow>[] = [];

jest.mock("../lib/supabase", () => {
  const query = () => {
    const filters: Record<string, unknown> = {};
    const builder: any = {
      select: () => builder,
      eq: (column: string, value: unknown) => {
        filters[column] = value;
        return builder;
      },
      then: (resolve: (r: unknown) => void) =>
        resolve({
          data: mockRows.filter((row: any) => Object.entries(filters).every(([k, v]) => k === "user_id" || row[k] === v)),
          error: null,
        }),
    };
    return builder;
  };
  return {
    supabase: { from: query },
    TABLES: { MEDICATIONS: "medications" },
  };
});

/** Loperamide as saved on Simon's phone: five times a day, five times. */
const LOPERAMIDE: MedicationRow = {
  id: 327,
  user_id: "user-1",
  name: "Loperamide",
  dosage: "2 mg",
  frequency: "Five times a day",
  time_of_day: "07:30",
  dose_times: ["07:30", "12:00", "05:00", "08:30", "18:00"],
  dose_reminders: null,
  reminders_enabled: true,
  notes: null,
  created_at: "2026-12-09T12:00:00Z",
};

/** Save the medicine with one switch per dose, as the Edit medication sheet does. */
function saveWithSwitches(switches: boolean[]) {
  const form = { ...medicationFormFromRow(LOPERAMIDE), doseReminders: switches };
  const payload = medicationPayloadFromForm(form, "user-1");
  mockRows = [{ ...LOPERAMIDE, ...payload }];
  return payload;
}

function scheduledTimes(): string[] {
  return [...mockScheduled.values()]
    .map((n) => `${String(n.hour).padStart(2, "0")}:${String(n.minute).padStart(2, "0")}`)
    .sort();
}

beforeEach(() => {
  mockScheduled.clear();
  mockNextId = 0;
  mockRows = [];
});

test("five doses with every switch on schedule five separate reminders", async () => {
  saveWithSwitches([true, true, true, true, true]);
  const result = await rescheduleMedicationNotificationsForUser("user-1");

  expect(result.scheduledCount).toBe(5);
  expect(scheduledTimes()).toEqual(["05:00", "07:30", "08:30", "12:00", "18:00"]);
  expect([...mockScheduled.values()].every((n) => n.body === "Time to take Loperamide")).toBe(true);
});

test("turning one dose off cancels only that dose's reminder", async () => {
  saveWithSwitches([true, true, true, true, true]);
  await rescheduleMedicationNotificationsForUser("user-1");

  const payload = saveWithSwitches([true, true, false, true, true]);
  expect(payload.dose_reminders).toEqual([true, true, false, true, true]);
  expect(payload.reminders_enabled).toBe(true);

  const result = await rescheduleMedicationNotificationsForUser("user-1");
  expect(result.scheduledCount).toBe(4);
  expect(scheduledTimes()).toEqual(["07:30", "08:30", "12:00", "18:00"]);
});

test("turning that dose back on brings back only its reminder", async () => {
  saveWithSwitches([true, true, false, true, true]);
  await rescheduleMedicationNotificationsForUser("user-1");
  expect(scheduledTimes()).not.toContain("05:00");

  saveWithSwitches([true, true, true, true, true]);
  await rescheduleMedicationNotificationsForUser("user-1");
  expect(scheduledTimes()).toEqual(["05:00", "07:30", "08:30", "12:00", "18:00"]);
});

test("each switch controls its own dose", async () => {
  for (let off = 0; off < 5; off++) {
    const switches = [true, true, true, true, true].map((_, i) => i !== off);
    saveWithSwitches(switches);
    await rescheduleMedicationNotificationsForUser("user-1");
    const expected = LOPERAMIDE.dose_times!.filter((_, i) => i !== off).sort();
    expect(scheduledTimes()).toEqual(expected);
  }
});

test("every switch off leaves no reminders for the medicine", async () => {
  const payload = saveWithSwitches([false, false, false, false, false]);
  expect(payload.reminders_enabled).toBe(false);

  const result = await rescheduleMedicationNotificationsForUser("user-1");
  expect(result.scheduledCount).toBe(0);
  expect(mockScheduled.size).toBe(0);
});

test("a dose with no time never gets a reminder, even with its switch on", async () => {
  mockRows = [{ ...LOPERAMIDE, dose_times: ["07:30", "", "05:00", "", "18:00"], dose_reminders: [true, true, true, true, true] }];
  await rescheduleMedicationNotificationsForUser("user-1");
  expect(scheduledTimes()).toEqual(["05:00", "07:30", "18:00"]);
});

test("medicines saved before per-dose switches keep a reminder on every timed dose", async () => {
  mockRows = [LOPERAMIDE];
  const result = await rescheduleMedicationNotificationsForUser("user-1");
  expect(result.scheduledCount).toBe(5);
});
