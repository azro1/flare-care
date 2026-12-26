/**
 * Display clock times as 12-hour h:mm am/pm.
 * Hand-built so UK phone settings cannot force 24-hour or change am/pm case.
 * Examples: 8:05 am, 12:00 pm, 5:00 pm, 12:00 am.
 */

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** Format a 24-hour hour and minute. Returns "" when the values are out of range. */
export function formatTime12h(hour24: number, minute: number): string {
  if (!Number.isFinite(hour24) || !Number.isFinite(minute)) return "";
  if (hour24 < 0 || hour24 > 23 || minute < 0 || minute > 59) return "";
  const suffix = hour24 < 12 ? "am" : "pm";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${pad2(minute)} ${suffix}`;
}

/** Parse HH:mm, H:mm, or HH:mm:ss. Returns null when the value is not a clock time. */
export function parseClockHm(value: string | null | undefined): { hour: number; minute: number } | null {
  if (value == null) return null;
  const match = String(value).trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return null;
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

/** Format a stored clock string such as 08:05 or 08:05:00. Returns "" when it cannot be parsed. */
export function formatTime12hFromHm(value: string | null | undefined): string {
  const parsed = parseClockHm(value);
  if (!parsed) return "";
  return formatTime12h(parsed.hour, parsed.minute);
}

/** Format a Date using local hours and minutes. */
export function formatTime12hFromDate(d: Date): string {
  if (Number.isNaN(d.getTime())) return "";
  return formatTime12h(d.getHours(), d.getMinutes());
}

/** Format an ISO timestamp using local hours and minutes. */
export function formatTime12hFromIso(iso: string | null | undefined): string {
  if (!iso) return "";
  return formatTime12hFromDate(new Date(iso));
}
