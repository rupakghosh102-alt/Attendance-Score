import { addDays, format, isAfter, parseISO } from "date-fns";

export type AttendanceStatus = "present" | "absent" | "holiday";

export interface AttendanceScore {
  present: number;
  absent: number;
  holiday: number;
  /** Present ÷ (present + absent) × 100, holidays excluded; null when no class days are marked. */
  percent: number | null;
}

export function computeScore(statuses: AttendanceStatus[]): AttendanceScore {
  let present = 0;
  let absent = 0;
  let holiday = 0;
  for (const s of statuses) {
    if (s === "present") present++;
    else if (s === "absent") absent++;
    else holiday++;
  }
  const classDays = present + absent;
  return {
    present,
    absent,
    holiday,
    percent: classDays === 0 ? null : Math.round((present / classDays) * 1000) / 10,
  };
}

export function toDateKey(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

/** Days from start up to the earlier of end and today (inclusive) with no mark yet, newest first. */
export function unmarkedDays(
  startDate: string,
  endDate: string,
  today: string,
  marked: Set<string>,
): string[] {
  const end = isAfter(parseISO(endDate), parseISO(today)) ? parseISO(today) : parseISO(endDate);
  const out: string[] = [];
  for (let d = parseISO(startDate); !isAfter(d, end); d = addDays(d, 1)) {
    const key = toDateKey(d);
    if (!marked.has(key)) out.push(key);
  }
  return out.reverse();
}
