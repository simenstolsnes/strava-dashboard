"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import type { CalendarDay, PlannedWorkout } from "@/lib/calendar";
import type { SportGroup } from "@/lib/queries";
import { hmin, planMeta } from "@/lib/format";
import { Card, Icon, SPORT_COLOR, SportDot } from "@/components/ui";
import { createPlanned, deletePlanned, updatePlanned } from "./actions";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SPORTS: { value: SportGroup; label: string }[] = [
  { value: "ride", label: "Ride" },
  { value: "run", label: "Run" },
  { value: "strength", label: "Strength" },
  { value: "other", label: "Other" },
];
const input = "w-full rounded-lg border border-line bg-plate px-3 py-2 text-sm text-ink placeholder:text-muted";

const longDay = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** A planned session: an open ring in the sport's colour (done sessions are filled dots). */
function PlanRing({ group }: { group: SportGroup }) {
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border-2" style={{ borderColor: SPORT_COLOR[group] }} aria-hidden />;
}

export function CalendarView({ days, today, garmin }: { days: CalendarDay[]; today: string; garmin: boolean }) {
  const inMonth = days.filter((d) => d.inMonth);
  const initial = inMonth.find((d) => d.date === today)?.date ?? inMonth[0].date;
  const [selected, setSelected] = useState(initial);
  const sel = days.find((d) => d.date === selected) ?? inMonth[0];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
      <div>
        <div className="overflow-hidden rounded-[10px] border border-line bg-plate">
          <div className="grid grid-cols-7 border-b border-line bg-rock">
            {WEEKDAYS.map((w) => (
              <p key={w} className="label py-2 text-center">
                {w}
              </p>
            ))}
          </div>
          <div className="grid grid-cols-7" role="grid" aria-label="Training calendar">
            {days.map((d) => {
              const isSel = d.date === selected;
              const isToday = d.date === today;
              const markers = [
                ...d.activities.map((a) => ({ key: `a${a.id}`, done: true, group: a.group })),
                ...d.planned.map((p) => ({ key: `p${p.id}`, done: false, group: p.sport })),
              ];
              const label = `${longDay(d.date)}: ${d.activities.length} done, ${d.planned.length} planned`;
              return (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => setSelected(d.date)}
                  aria-pressed={isSel}
                  aria-label={label}
                  className={`relative flex min-h-14 flex-col items-start gap-1 border-b border-r border-hairline p-1.5 text-left lg:min-h-24 [&:nth-child(7n)]:border-r-0 ${
                    d.inMonth ? "" : "bg-rock/40"
                  } ${isSel ? "z-[1] outline outline-2 -outline-offset-2 outline-teal" : "hover:bg-rock/60"}`}
                >
                  <span
                    className={`num flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday ? "bg-ink text-white" : d.inMonth ? "text-ink" : "text-muted"
                    }`}
                  >
                    {Number(d.date.slice(8))}
                  </span>
                  {/* Phones: markers only */}
                  <span className="flex flex-wrap gap-0.5 lg:hidden">
                    {markers.slice(0, 4).map((m) => (m.done ? <SportDot key={m.key} group={m.group} /> : <PlanRing key={m.key} group={m.group} />))}
                  </span>
                  {/* Wide screens: names */}
                  <span className="hidden w-full min-w-0 space-y-0.5 lg:block">
                    {d.activities.slice(0, 2).map((a) => (
                      <span key={a.id} className="flex items-center gap-1 text-[11px] leading-tight text-ink">
                        <SportDot group={a.group} />
                        <span className="truncate">{a.name}</span>
                      </span>
                    ))}
                    {d.planned.slice(0, 2).map((p) => (
                      <span key={p.id} className="flex items-center gap-1 text-[11px] leading-tight text-ink-2">
                        <PlanRing group={p.sport} />
                        <span className="truncate">{p.title}</span>
                      </span>
                    ))}
                    {markers.length > 4 && <span className="text-[11px] text-muted">+{markers.length - 4} more</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-2 flex items-center gap-4 text-xs text-ink-2">
          <span className="flex items-center gap-1.5">
            <SportDot group="ride" /> Done
          </span>
          <span className="flex items-center gap-1.5">
            <PlanRing group="ride" /> Planned
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-ink" aria-hidden /> Today
          </span>
        </p>
      </div>

      <DayPanel key={sel.date} day={sel} today={today} garmin={garmin} />
    </div>
  );
}

function DayPanel({ day, today, garmin }: { day: CalendarDay; today: string; garmin: boolean }) {
  const future = day.date >= today;
  const w = day.wellness;
  const empty = !day.activities.length && !day.planned.length;

  return (
    <Card title={longDay(day.date)} subtitle={day.date === today ? "Today" : future ? "Coming up" : undefined} className="lg:sticky lg:top-16">
      <div className="space-y-4">
        {w && (
          <section aria-label="Garmin" className="grid grid-cols-3 gap-3 rounded-lg bg-rock/60 p-3">
            <Mini label="Resting HR" value={w.restingHr ?? "–"} unit={w.restingHr ? "bpm" : undefined} />
            <Mini label="Sleep score" value={w.sleepScore ?? "–"} />
            <Mini label="Sleep" value={w.sleepSeconds ? hmin(w.sleepSeconds / 3600) : "–"} />
          </section>
        )}
        {!w && garmin && !future && <p className="text-xs text-muted">No Garmin data for this day.</p>}

        {day.activities.length > 0 && (
          <section>
            <h3 className="label mb-1">Done</h3>
            <ul className="-mx-1 divide-y divide-hairline">
              {day.activities.map((a) => (
                <li key={a.id}>
                  <Link href={`/activities/${a.id}`} className="flex items-center gap-3 rounded-md px-1 py-2.5 hover:bg-rock/60">
                    <SportDot group={a.group} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{a.name}</p>
                      <p className="num truncate text-xs text-ink-2">
                        {a.facts.map((f) => `${f.value}${f.unit ? ` ${f.unit}` : ""}`).join(" · ")}
                      </p>
                    </div>
                    <Icon name="chevron" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {day.planned.length > 0 && (
          <section>
            <h3 className="label mb-1">Planned</h3>
            <ul className="-mx-1 divide-y divide-hairline">
              {day.planned.map((p) => (
                <PlannedRow key={p.id} p={p} />
              ))}
            </ul>
          </section>
        )}

        {empty && !future && <p className="text-sm text-ink-2">Nothing logged. A rest day?</p>}

        {future && <PlanForm date={day.date} first={!day.planned.length} />}
      </div>
    </Card>
  );
}

function Mini({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="min-w-0">
      <p className="label truncate">{label}</p>
      <p className="num mt-0.5 text-base font-extrabold text-ink">
        {value}
        {unit && <span className="ml-0.5 text-xs font-semibold text-ink-2">{unit}</span>}
      </p>
    </div>
  );
}

function PlannedRow({ p }: { p: PlannedWorkout }) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const meta = planMeta(p);

  if (editing) {
    return (
      <li className="px-1 py-3">
        <EditPlan p={p} onDone={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className={`flex items-start gap-3 px-1 py-2.5 ${pending ? "opacity-50" : ""}`}>
      <span className="mt-1.5">
        <PlanRing group={p.sport} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{p.title}</p>
        {meta && <p className="num text-xs text-ink-2">{meta}</p>}
        {p.notes && <p className="mt-1 whitespace-pre-line text-xs text-ink-2">{p.notes}</p>}
      </div>
      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          disabled={pending}
          onClick={() => setEditing(true)}
          className="rounded-md px-2 py-1 text-xs font-semibold text-teal hover:underline"
          aria-label={`Edit ${p.title}`}
        >
          Edit
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => start(() => deletePlanned(p.id))}
          className="rounded-md px-2 py-1 text-xs font-semibold text-ink-2 hover:text-critical"
          aria-label={`Remove ${p.title}`}
        >
          Remove
        </button>
      </div>
    </li>
  );
}

/** The inputs shared by "Plan a session" and "Edit". With `withDate`, the session can move to another day. */
function PlanFields({ p, date, withDate }: { p?: PlannedWorkout; date: string; withDate?: boolean }) {
  return (
    <>
      {withDate ? (
        <label className="block text-xs text-muted">
          Date
          <input name="date" type="date" required defaultValue={date} className={`${input} mt-1`} />
        </label>
      ) : (
        <input type="hidden" name="date" value={date} />
      )}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2">
        <label className="text-xs text-muted">
          Sport
          <select name="sport" defaultValue={p?.sport ?? "ride"} className={`${input} mt-1`}>
            {SPORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted">
          Session
          <input name="title" maxLength={80} defaultValue={p?.title} placeholder="e.g. 3×10 min threshold" className={`${input} mt-1`} />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-muted">
          Duration (min)
          <input
            name="minutes"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            defaultValue={p?.duration_s ? +(p.duration_s / 60).toFixed(1) : undefined}
            className={`${input} mt-1`}
          />
        </label>
        <label className="text-xs text-muted">
          Distance (km, optional)
          <input
            name="km"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            defaultValue={p?.distance_m ? +(p.distance_m / 1000).toFixed(2) : undefined}
            className={`${input} mt-1`}
          />
        </label>
      </div>
      <label className="block text-xs text-muted">
        Notes (optional)
        <textarea name="notes" rows={2} maxLength={500} defaultValue={p?.notes ?? undefined} className={`${input} mt-1`} />
      </label>
    </>
  );
}

function EditPlan({ p, onDone }: { p: PlannedWorkout; onDone: () => void }) {
  const [pending, start] = useTransition();
  return (
    <form
      action={(fd) =>
        start(async () => {
          await updatePlanned(p.id, fd);
          onDone();
        })
      }
      className="space-y-3"
      aria-label={`Edit ${p.title}`}
    >
      <PlanFields p={p} date={p.date} withDate />
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onDone} className="rounded-lg px-4 py-2 text-sm text-ink-2">
          Cancel
        </button>
      </div>
    </form>
  );
}

function PlanForm({ date, first }: { date: string; first: boolean }) {
  const [open, setOpen] = useState(first);
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-plate py-2.5 text-sm font-semibold text-teal hover:border-teal"
      >
        <Icon name="plus" size={16} />
        Plan another session
      </button>
    );
  }

  return (
    <form
      ref={form}
      action={(fd) =>
        start(async () => {
          await createPlanned(fd);
          form.current?.reset();
        })
      }
      className="space-y-3 border-t border-hairline pt-4"
    >
      <h3 className="label">Plan a session</h3>
      <PlanFields date={date} />
      <button disabled={pending} className="rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-60">
        {pending ? "Saving…" : "Add to plan"}
      </button>
    </form>
  );
}
