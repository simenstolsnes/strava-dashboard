import { getProgress } from "@/lib/queries";
import { Card } from "@/components/ui";
import { SportHoursChart } from "@/components/charts";
import { HrrcCard } from "./shared";

/** Across sports: recovery after hard efforts, volume and energy. */
export async function AllSportsSection({ me }: { me: number }) {
  const p = await getProgress(me);
  return (
    <>
      <HrrcCard points={p.hrrc} threshold={p.threshold} sport="all" />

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
