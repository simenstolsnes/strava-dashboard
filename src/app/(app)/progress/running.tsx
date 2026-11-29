import { getProfile, getProgress } from "@/lib/queries";
import { Card, Empty } from "@/components/ui";
import { TrendChart } from "@/components/charts";
import { DecouplingCard, HrrcCard, WhyRefHr } from "./shared";

/** Running: aerobic progress on foot. */
export async function RunningSection({ me }: { me: number }) {
  const [p, profile] = await Promise.all([getProgress(me), getProfile(me)]);
  return (
    <>
      <Card
        title={`Estimated running pace at ${p.refHr} bpm`}
        subtitle="From each road run of 20 min or more. Lower = fitter."
        info={
          <>
            <p>
              <strong className="text-ink">How it is estimated:</strong> for each run we divide average speed by average
              heart rate (the <em>efficiency factor</em>, metres per minute per beat), then work out what pace that
              efficiency gives at {p.refHr} bpm. Trail runs are left out because terrain swamps the signal.
            </p>
            <p className="mt-2">
              <WhyRefHr refHr={p.refHr} z2min={profile.hrZones?.[1]?.min} />
            </p>
            <p className="mt-2">Hills, heat, wind and tired legs add noise, so read the dashed 6-week trend, not single runs.</p>
          </>
        }
      >
        {p.runs.length >= 3 ? <TrendChart data={p.runs} label="Pace" kind="pace" /> : <Empty>Not enough runs with heart rate yet.</Empty>}
      </Card>

      <HrrcCard points={p.hrrcBySport.run} threshold={p.threshold} sport="run" />

      <DecouplingCard rows={p.decoupling.run} sport="run" />
    </>
  );
}
