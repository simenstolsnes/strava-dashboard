import { getProgress } from "@/lib/queries";
import { Card, Empty } from "@/components/ui";
import { SportHoursChart, TrendChart } from "@/components/charts";

/** Across sports: recovery after hard efforts, volume and energy. */
export async function AllSportsSection({ me }: { me: number }) {
  const p = await getProgress(me);
  return (
    <>
      <Card
        title="Heart-rate recovery (HRRc)"
        subtitle={
          p.threshold
            ? `Largest 60-second heart-rate drop starting at ${p.threshold} bpm or above. Higher = faster recovery.`
            : "Needs heart-rate zones from Strava."
        }
        info={
          <>
            <p>
              <strong className="text-ink">What it is:</strong> HRRc measures how quickly you recover after a hard
              effort. It is the largest drop in heart rate over 60 seconds, starting from a heart rate of at least
              threshold. The faster or greater the drop, the better your recovery (PEZ Cycling News).
            </p>
            <p className="mt-2">
              <strong className="text-ink">Your threshold:</strong> {p.threshold ?? "–"} bpm, the bottom of your Strava
              zone 4 (“Threshold”). Sessions that never reach it have no HRRc.
            </p>
            <p className="mt-2">
              Compare like with like: a full stop after an interval drops faster than easy pedalling, and heat,
              caffeine and fatigue slow recovery. A rising trend over weeks is the signal.
            </p>
          </>
        }
      >
        {p.hrrc.length >= 3 ? (
          <TrendChart data={p.hrrc} label="HRRc" kind="bpm" />
        ) : (
          <Empty>Not enough sessions reaching threshold yet. Older sessions fill in as the history refresh runs.</Empty>
        )}
      </Card>

      <Card title="Monthly hours" subtitle="By sport">
        <SportHoursChart data={p.monthly} by="month" />
      </Card>

      <Card
        title="Monthly calories"
        subtitle={`Energy burned in training, by sport. Strava’s estimate is available for ${Math.round(p.kcalCoverage * 100)} % of sessions this year.`}
        info={
          <>
            <p>
              <strong className="text-ink">Where the numbers come from:</strong> Strava estimates calories per session.
              With a power meter it uses the mechanical work you did (kJ), which is the most accurate source. Without
              power it uses heart rate together with your weight, age and sex, and for runs your speed. Without heart
              rate or power it falls back to typical values for the sport.
            </p>
            <p className="mt-2">
              <strong className="text-ink">Rule of thumb for rides:</strong> kilojoules of work ≈ kilocalories burned,
              because your muscles are about 24 % efficient, which cancels the 4.184 kJ-per-kcal conversion. Rides
              missing Strava’s number use that estimate here.
            </p>
            <p className="mt-2">Heart-rate based estimates can be off by 10–25 %; treat them as a trend, not a meal plan.</p>
          </>
        }
      >
        <SportHoursChart data={p.calories} by="month" unit="kcal" />
      </Card>
    </>
  );
}
