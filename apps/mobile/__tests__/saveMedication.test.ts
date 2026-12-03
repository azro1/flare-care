import { medicationPayloadFromForm } from "../lib/medicationShared";

test("saving a medicine stores the name, the dose in milligrams, and a reminder", () => {
  const saved = medicationPayloadFromForm(
    {
      name: " Mesalazine ",
      dosage: "400",
      timeOfDay: "08:00",
      frequency: "Once a day",
      frequencyMode: "preset",
      notes: "",
    },
    "user-1",
  );

  expect(saved).toMatchObject({
    user_id: "user-1",
    name: "Mesalazine",
    dosage: "400mg",
    time_of_day: "08:00",
    reminders_enabled: true,
  });
});
