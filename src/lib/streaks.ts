import { differenceInDays, format, parseISO, subDays } from "date-fns";

export type Checkin = {
  date: string; // yyyy-mm-dd
  sugar_clean: boolean | null;
  bread_clean: boolean | null;
};

export type Relapse = {
  date: string;
  type: "sugar" | "bread" | "both";
};

const today = () => format(new Date(), "yyyy-MM-dd");

// Returns current streak (consecutive days ending today or yesterday) where flag is true
export function computeStreak(
  checkins: Checkin[],
  field: "sugar_clean" | "bread_clean",
): number {
  const byDate = new Map(checkins.map((c) => [c.date, c[field]]));
  let streak = 0;
  const start = new Date();
  // if today not marked yet, start from yesterday
  const todayVal = byDate.get(today());
  let cursor = todayVal === true ? start : subDays(start, 1);
  for (let i = 0; i < 400; i++) {
    const key = format(cursor, "yyyy-MM-dd");
    const v = byDate.get(key);
    if (v === true) {
      streak++;
      cursor = subDays(cursor, 1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeLongestStreak(
  checkins: Checkin[],
  field: "sugar_clean" | "bread_clean",
): number {
  if (checkins.length === 0) return 0;
  const sorted = [...checkins].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let current = 0;
  let prev: Date | null = null;
  for (const c of sorted) {
    if (c[field] === true) {
      const d = parseISO(c.date);
      if (prev && differenceInDays(d, prev) === 1) current++;
      else current = 1;
      longest = Math.max(longest, current);
      prev = d;
    } else {
      current = 0;
      prev = null;
    }
  }
  return longest;
}

export function computeCleanDays(checkins: Checkin[], goal: "sugar" | "bread" | "both") {
  return checkins.filter((c) => {
    if (goal === "sugar") return c.sugar_clean === true;
    if (goal === "bread") return c.bread_clean === true;
    return c.sugar_clean === true && c.bread_clean === true;
  }).length;
}

export function computeCommitmentPercent(
  checkins: Checkin[],
  goal: "sugar" | "bread" | "both",
  days: number,
) {
  const from = subDays(new Date(), days - 1);
  const window = checkins.filter((c) => parseISO(c.date) >= from);
  if (window.length === 0) return 0;
  const clean = computeCleanDays(window, goal);
  return Math.round((clean / days) * 100);
}

export function todayKey() {
  return today();
}
