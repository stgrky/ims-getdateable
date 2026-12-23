function format(input: string | undefined, month: "short" | "long") {
  if (!input) return "";
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return "";
  // Fixed zone so the server and the visitor's browser print the same day.
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month,
    day: "numeric",
    timeZone: "America/Chicago",
  }).format(date);
}

export const formatDate = (input?: string) => format(input, "short");

/** Editorial long form: "June 4, 2026". */
export const formatDateLong = (input?: string) => format(input, "long");

export const formatMinutes = (seconds: number) =>
  `${Math.max(1, Math.round(seconds / 60))} min`;

/** Player clock: 4:07, 1:02:09. */
export function formatClock(seconds: number) {
  const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`;
}
