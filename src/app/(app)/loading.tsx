/**
 * Shown the moment you tap a link, while the server renders the page.
 *
 * Every page here is dynamic (personal data behind a login). Without this
 * boundary Next.js can't prefetch them, so a tap did nothing until the whole
 * page had rendered on the server. With it, links prefetch up to here, the
 * header, bottom nav and this placeholder appear instantly, and the page
 * streams in when ready.
 */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      {/* Matches PageTitle's teal band so the header doesn't jump */}
      <div className="-mt-4 mb-4 bg-teal pb-5 pt-1" style={{ marginInline: "calc(50% - 50vw)" }}>
        <div className="mx-auto max-w-6xl px-4">
          <div className="h-8 w-40 rounded-md bg-white/15 motion-safe:animate-pulse" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <div className="space-y-4">
          <Block h="h-28" />
          <Block h="h-20" />
        </div>
        <div className="space-y-4">
          <Block h="h-64" />
          <Block h="h-48" />
        </div>
      </div>
    </div>
  );
}

function Block({ h }: { h: string }) {
  return (
    <div className={`rounded-[10px] border border-line bg-plate p-4 ${h}`}>
      <div className="h-3 w-1/3 rounded bg-rock-2 motion-safe:animate-pulse" />
      <div className="mt-3 h-3 w-2/3 rounded bg-hairline motion-safe:animate-pulse" />
    </div>
  );
}
