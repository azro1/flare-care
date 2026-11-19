import {
  type AppointmentRow,
  getAppointmentDateTime,
} from "./appointmentShared";
import { todayYmd } from "./bowelMovementShared";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function addDaysToYmd(ymd: string, days: number): string {
  const m = String(ymd).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = m
    ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    : new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function appointmentDateOnly(row: AppointmentRow): string | null {
  return String(row.date || "").match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? null;
}

/** Earliest still-upcoming appointment on today or tomorrow (calendar). */
export function findNearTermAppointment(
  rows: AppointmentRow[],
  today: string = todayYmd(),
  nowMs: number = Date.now(),
): AppointmentRow | null {
  const tomorrow = addDaysToYmd(today, 1);
  const candidates = rows
    .map((apt) => {
      const date = appointmentDateOnly(apt);
      if (date !== today && date !== tomorrow) return null;
      const dt = getAppointmentDateTime(apt);
      if (!dt) return null;
      // Today's appointment drops once its time has passed (e.g. 8am shouldn't linger all day).
      if (date === today && dt.getTime() < nowMs) return null;
      return { apt, date, sortKey: dt.getTime() };
    })
    .filter((x): x is { apt: AppointmentRow; date: string; sortKey: number } => x != null)
    .sort((a, b) => a.sortKey - b.sortKey);
  return candidates[0]?.apt ?? null;
}

/** Today or tomorrow, for the Still to do row. */
export function nearTermAppointmentWhen(
  row: AppointmentRow,
  today: string = todayYmd(),
): "Today" | "Tomorrow" {
  return appointmentDateOnly(row) === today ? "Today" : "Tomorrow";
}
