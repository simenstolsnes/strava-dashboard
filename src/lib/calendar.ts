import { db, check } from "./db";
import { day, getActivities, getFtp, sportGroup, tssOf, type SportGroup } from "./queries";
import { keyFacts, type Fact } from "./facts";
import { garminConfigured, plausibleRhr } from "./garmin";
import { addDays, today, weekStart } from "./time";

export const PLAN_SPORTS = ["ride", "run", "strength", "other"] as const satisfies readonly SportGroup[];

export type PlannedWorkout = {
  id: string;
  date: string;
  sport: SportGroup;
  title: string;
  duration_s: number | null;
  distance_m: number | null;
  notes: string | null;
};

export type CalendarActivity = { id: number; name: string; group: SportGroup; facts: Fact[]; moving_time: number };

/** Garmin's numbers for a date. Sleep is the night that ended that morning. */
export type CalendarWellness = { restingHr: number | null; sleepScore: number | null; sleepSeconds: number | null };

export type CalendarDay = {
  date: string;
  inMonth: boolean;
  activities: CalendarActivity[];
  planned: PlannedWorkout[];
  wellness: CalendarWellness | null;
};

/** Sessions planned for one day, in the order they were added. */
export async function getPlannedOn(athleteId: number, date: string): Promise<PlannedWorkout[]> {
  return check(
    await db()
      .from("planned_workouts")
      .select("id,date,sport,title,duration_s,distance_m,notes")
      .eq("athlete_id", athleteId)
      .eq("date", date)
      .order("created_at"),
  ) as PlannedWorkout[];
}

/** "YYYY-MM" for the month a date falls in, shifted by `by` months. */
export function shiftMonth(month: string, by: number) {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + by);
  return d.toISOString().slice(0, 7);
}

/** Whole weeks (Monday first) covering a month, with training, plans and Garmin data per day. */
export async function getCalendarMonth(athleteId: number, month: string) {
  const first = `${month}-01`;
  const last = addDays(`${shiftMonth(month, 1)}-01`, -1);
  const from = weekStart(first);
  const to = addDays(weekStart(last), 6);

  const [acts, { ftp }, planned, garmin] = await Promise.all([
    getActivities(athleteId),
    getFtp(athleteId),
    db()
      .from("planned_workouts")
      .select("id,date,sport,title,duration_s,distance_m,notes")
      .eq("athlete_id", athleteId)
      .gte("date", from)
      .lte("date", to)
      .order("created_at")
      .then(check) as Promise<PlannedWorkout[]>,
    garminConfigured(athleteId)
      ? (db()
          .from("garmin_daily")
          .select("date,resting_hr,min_hr,sleep_score,sleep_seconds")
          .eq("athlete_id", athleteId)
          .gte("date", from)
          .lte("date", to)
          .then(check) as Promise<
          { date: string; resting_hr: number | null; min_hr: number | null; sleep_score: number | null; sleep_seconds: number | null }[]
        >)
      : Promise.resolve(null),
  ]);

  const byDay = new Map<string, CalendarActivity[]>();
  // Activities are newest first; walk backwards so each day lists them in the order they happened
  for (let i = acts.length - 1; i >= 0; i--) {
    const a = acts[i];
    const d = day(a);
    if (d < from || d > to) continue;
    const list = byDay.get(d) ?? [];
    list.push({ id: a.id, name: a.name, group: sportGroup(a.sport_type), facts: keyFacts(a, tssOf(a, ftp)), moving_time: a.moving_time });
    byDay.set(d, list);
  }
  const wellness = new Map(
    (garmin ?? []).map((g) => [
      g.date,
      { restingHr: plausibleRhr(g.resting_hr, g.min_hr), sleepScore: g.sleep_score, sleepSeconds: g.sleep_seconds },
    ]),
  );

  const days: CalendarDay[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const w = wellness.get(d);
    days.push({
      date: d,
      inMonth: d.startsWith(month),
      activities: byDay.get(d) ?? [],
      planned: planned.filter((p) => p.date === d),
      wellness: w && (w.restingHr || w.sleepScore || w.sleepSeconds) ? w : null,
    });
  }

  return { month, today: today(), days, garmin: garmin !== null };
}
