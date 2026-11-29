import Link from "next/link";
import { requireAthlete } from "@/lib/auth";
import { getCalendarMonth, shiftMonth } from "@/lib/calendar";
import { PageTitle } from "@/components/ui";
import { today } from "@/lib/time";
import { CalendarView } from "./calendar-view";

export const metadata = { title: "Calendar" };

const monthName = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  const me = await requireAthlete();
  const sp = await searchParams;
  const thisMonth = today().slice(0, 7);
  const month = typeof sp.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.month) ? sp.month : thisMonth;
  const data = await getCalendarMonth(me, month);

  const nav = "flex h-9 w-9 items-center justify-center rounded-md text-teal-ink hover:bg-white/10 hover:text-white";
  return (
    <>
      <PageTitle
        wide
        sub="Plan ahead, look back. Tap a day for sessions and Garmin sleep and resting heart rate."
        aside={
          <div className="flex items-center gap-1 pb-0.5">
            {month !== thisMonth && (
              <Link href="/calendar" className="mr-1 rounded-md px-2 py-1.5 text-xs font-semibold text-teal-ink hover:text-white">
                Today
              </Link>
            )}
            <Link href={`/calendar?month=${shiftMonth(month, -1)}`} className={nav} aria-label="Previous month">
              <span className="rotate-180">
                <ChevronIcon />
              </span>
            </Link>
            <Link href={`/calendar?month=${shiftMonth(month, 1)}`} className={nav} aria-label="Next month">
              <ChevronIcon />
            </Link>
          </div>
        }
      >
        {monthName(month)}
      </PageTitle>
      {/* Keyed by month so the selected day resets when you change month */}
      <CalendarView key={month} days={data.days} today={data.today} garmin={data.garmin} />
    </>
  );
}

function ChevronIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="block">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
