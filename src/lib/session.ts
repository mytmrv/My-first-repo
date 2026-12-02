import type { MarketSession } from "./types";

/** Approximate US equity session in America/New_York terms */
export function detectUsSession(now = new Date()): MarketSession {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const mins = hour * 60 + minute;

  if (weekday === "Sat" || weekday === "Sun") return "after";
  if (mins >= 4 * 60 && mins < 9 * 60 + 30) return "pre";
  if (mins >= 9 * 60 + 30 && mins < 16 * 60) return "regular";
  return "after";
}

export function sessionLabel(session: MarketSession): string {
  switch (session) {
    case "pre":
      return "Pre-market";
    case "regular":
      return "Regular";
    case "after":
      return "After-hours";
    default:
      return "Any session";
  }
}
