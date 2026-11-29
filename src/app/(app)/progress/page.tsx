import Link from "next/link";
import { requireAthlete } from "@/lib/auth";
import { PageTitle } from "@/components/ui";
import { CyclingSection } from "./cycling";
import { RunningSection } from "./running";
import { AllSportsSection } from "./all-sports";

export const metadata = { title: "Progress" };

const CATEGORIES = [
  { key: "ride", label: "Cycling", sub: "Power, FTP and your aerobic engine on the bike." },
  { key: "run", label: "Running", sub: "Your aerobic engine on foot. Last 12 months." },
  { key: "all", label: "All sports", sub: "Recovery, volume and energy across sports. Last 12 months." },
] as const;
type Category = (typeof CATEGORIES)[number]["key"];

/** Power and Progress in one tab, split by sport. `/power` redirects to the cycling category. */
export default async function ProgressPage({ searchParams }: PageProps<"/progress">) {
  const me = await requireAthlete();
  const sp = await searchParams;
  const current = CATEGORIES.find((c) => c.key === sp.sport) ?? CATEGORIES[0];
  const key: Category = current.key;

  return (
    <>
      <PageTitle wide sub={current.sub}>
        Progress
      </PageTitle>
      <div className="max-w-3xl space-y-4">
        <nav aria-label="Category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {CATEGORIES.map((c) => {
            const active = c.key === key;
            return (
              <Link
                key={c.key}
                href={c.key === "ride" ? "/progress" : `/progress?sport=${c.key}`}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${active ? "border-teal bg-teal font-semibold text-white" : "border-line bg-plate text-ink-2 hover:border-teal"}`}
              >
                {c.label}
              </Link>
            );
          })}
        </nav>

        {key === "ride" && <CyclingSection me={me} />}
        {key === "run" && <RunningSection me={me} />}
        {key === "all" && <AllSportsSection me={me} />}
      </div>
    </>
  );
}
