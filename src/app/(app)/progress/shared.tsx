import Link from "next/link";
import { Card, Empty } from "@/components/ui";
import { TrendChart } from "@/components/charts";
import { shortDate } from "@/lib/format";

/** Why progress is measured at one fixed heart rate (shared by the cycling and running trends). */
export function WhyRefHr({ refHr, z2min }: { refHr: number; z2min?: number }) {
  return (
    <>
      <strong className="text-ink">Why {refHr} bpm?</strong> It is the top of your heart-rate zone 2 in Strava
      {z2min ? ` (zone 2 = ${z2min}–${refHr} bpm)` : ""}. The top of zone 2 sits close to your aerobic threshold: the
      hardest effort you can hold for hours. Comparing every session at that one heart rate shows whether you go faster
      for the same cost to your heart. Change your zones in Strava → Settings → My Performance and this updates.
    </>
  );
}

function driftLabel(v: number) {
  if (v < 0) return { text: "Negative", tone: "text-ink-2" };
  if (v < 5) return { text: "Steady", tone: "text-good" };
  if (v <= 10) return { text: "Some drift", tone: "text-ink" };
  return { text: "Large drift", tone: "text-critical" };
}

export type DecouplingRow = { id: number; name: string; date: string; value: number };

export function DecouplingCard({ rows, sport }: { rows: DecouplingRow[]; sport: "ride" | "run" }) {
  const output = sport === "ride" ? "power" : "pace";
  return (
    <Card
      title="Aerobic decoupling"
      subtitle={`How much your ${output} per heartbeat drops from the first to the second half of ${sport === "ride" ? "rides" : "runs"} over 1 hour.`}
      info={
        <>
          <p>
            <strong className="text-ink">What it is:</strong> also called {sport === "ride" ? "Pw:HR" : "Pa:HR"}. We compare{" "}
            {output} per heartbeat in the first half of a session with the second half. If your heart rate drifts up while
            your {output} stays the same, the ratio falls: that fall, in percent, is the decoupling.
          </p>
          <p className="mt-2">
            <strong className="text-ink">How to read it</strong> (for steady sessions):
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>Under 5 %: a solid aerobic base for that duration and intensity.</li>
            <li>5–10 %: some drift; you are near the edge of your aerobic endurance.</li>
            <li>Over 10 %: large drift; the session was too long or too hard for your current base, or heat, dehydration or low fuel played in.</li>
            <li>Negative: output rose relative to heart rate, typical when you start easy and finish harder.</li>
          </ul>
          <p className="mt-2">
            <strong className="text-ink">How to use it:</strong> go steadily for 1–2 hours at an easy effort a few times a
            month. As your base grows, decoupling stays under 5 % for longer sessions.
          </p>
        </>
      }
    >
      {rows.length ? (
        <ul className="divide-y divide-hairline">
          {rows.map((d) => {
            const l = driftLabel(d.value);
            return (
              <li key={d.id}>
                <Link href={`/activities/${d.id}`} className="flex items-center gap-3 py-2 text-sm hover:bg-rock/50">
                  <span className="min-w-0 flex-1 truncate text-ink">{d.name}</span>
                  <span className="text-xs text-muted">{shortDate(d.date)}</span>
                  <span className={`w-20 text-right text-xs font-semibold ${l.tone}`}>{l.text}</span>
                  <span className="num w-16 text-right font-semibold text-ink">
                    {d.value > 0 ? "+" : ""}
                    {d.value.toFixed(1)} %
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>No {sport === "ride" ? "rides" : "runs"} over an hour with heart rate yet.</Empty>
      )}
      <p className="mt-2 text-xs text-ink-2">
        Only meaningful for steady efforts. Intervals, hilly routes and group sessions will show high or negative values.
      </p>
    </Card>
  );
}

type HrrcPoint = { date: string; name: string; value: number; trend: number; from: number | null };

const HRRC_SESSIONS = { all: "sessions", ride: "rides", run: "runs" } as const;

/** Heart-rate recovery after hard efforts, for one sport or all of them. */
export function HrrcCard({ points, threshold, sport }: { points: HrrcPoint[]; threshold: number | null; sport: "all" | "ride" | "run" }) {
  const sessions = HRRC_SESSIONS[sport];
  return (
    <Card
      title={sport === "all" ? "Heart-rate recovery (HRRc), all sports" : `Heart-rate recovery (HRRc), ${sport === "ride" ? "cycling" : "running"}`}
      subtitle={
        threshold
          ? `Largest 60-second heart-rate drop in ${sessions} starting at ${threshold} bpm or above. Higher = faster recovery.`
          : "Needs heart-rate zones from Strava."
      }
      info={
        <>
          <p>
            <strong className="text-ink">What it is:</strong> HRRc measures how quickly you recover after a hard effort. It
            is the largest drop in heart rate over 60 seconds, starting from a heart rate of at least threshold. The faster
            or greater the drop, the better your recovery (PEZ Cycling News).
          </p>
          <p className="mt-2">
            <strong className="text-ink">Your threshold:</strong> {threshold ?? "–"} bpm, the bottom of your Strava zone 4
            (“Threshold”). Sessions that never reach it have no HRRc.
          </p>
          <p className="mt-2">
            Compare like with like: a full stop after an interval drops faster than easy pedalling or jogging, and heat,
            caffeine and fatigue slow recovery.{" "}
            {sport === "all"
              ? "Riding and running recover differently, so the Cycling and Running tabs show each on its own."
              : "A rising trend over weeks is the signal."}
          </p>
        </>
      }
    >
      {points.length >= 3 ? (
        <TrendChart data={points} label="HRRc" kind="bpm" />
      ) : (
        <Empty>Not enough {sessions} reaching threshold yet. Older sessions fill in as the history refresh runs.</Empty>
      )}
    </Card>
  );
}
