import { stillToDoMedication, type MedicationRow } from "../lib/medicationShared";

const mesalazine: MedicationRow = {
  id: 1,
  user_id: "user-1",
  name: "Mesalazine",
  dosage: "400mg",
  time_of_day: "08:00",
  frequency: "Once a day",
  reminders_enabled: true,
  notes: null,
  created_at: "2026-12-01T00:00:00Z",
};

const sevenAm = new Date(2026, 11, 1, 7, 0, 0);

test("the main screen shows the medicine still to take", () => {
  expect(stillToDoMedication([mesalazine], new Set(), sevenAm)).toEqual({
    kind: "medicine",
    med: mesalazine,
  });
});

test("the main screen shows nothing left once that medicine is taken", () => {
  expect(stillToDoMedication([mesalazine], new Set(["1"]), sevenAm)).toBeNull();
});
