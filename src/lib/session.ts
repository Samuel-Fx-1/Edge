import type { Session } from "./types";

// Pure UTC-hour buckets per Phase 1 spec.
// Sydney 21–06, Tokyo 23–08, London 07–16, New York 12–21.
// Overlap allowed; pick primary by entry hour with priority NY > London > Tokyo > Sydney
// (most active first when overlapping), else "other".
export function sessionFromUTC(iso: string): Session {
  const d = new Date(iso);
  const h = d.getUTCHours();
  const inRange = (start: number, end: number) =>
    start <= end ? h >= start && h < end : h >= start || h < end;

  // Priority order favors the most liquid session in overlaps.
  if (inRange(12, 21)) return "newyork";
  if (inRange(7, 16)) return "london";
  if (inRange(23, 8)) return "tokyo";
  if (inRange(21, 6)) return "sydney";
  return "other";
}

export const SESSION_LABEL: Record<Session, string> = {
  london: "London",
  newyork: "New York",
  tokyo: "Tokyo",
  sydney: "Sydney",
  other: "Other",
};

export const SESSION_ORDER: Session[] = ["sydney", "tokyo", "london", "newyork", "other"];
