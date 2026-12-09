import { medicationPayloadFromForm } from "../lib/medicationShared";

test("saving a medicine stores the name, the amount as typed, and a time for each dose", () => {
  const saved = medicationPayloadFromForm(
    {
      name: " Mesalazine ",
      dosage: "400 mg",
      frequency: "Twice a day",
      frequencyMode: "preset",
      doseTimes: ["08:00", ""],
      doseReminders: [true, true],
      notes: "",
    },
    "user-1",
  );

  expect(saved).toMatchObject({
    user_id: "user-1",
    name: "Mesalazine",
    dosage: "400 mg",
    time_of_day: "08:00",
    dose_times: ["08:00", ""],
    dose_reminders: [true, true],
    reminders_enabled: true,
  });
});

test("a medicine taken only when needed has no times", () => {
  const saved = medicationPayloadFromForm(
    {
      name: "Loperamide",
      dosage: "2 mg",
      frequency: "Only when I need it",
      frequencyMode: "asNeeded",
      doseTimes: [],
      doseReminders: [],
      notes: "",
    },
    "user-1",
  );

  expect(saved).toMatchObject({
    time_of_day: "as-needed",
    dose_times: [],
    reminders_enabled: false,
  });
});
