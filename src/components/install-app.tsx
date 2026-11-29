"use client";

import { useState, useSyncExternalStore } from "react";
import { Card } from "./ui";

/**
 * "Add to home screen" for phones.
 *
 * Android (Chrome, Edge, Samsung) fires `beforeinstallprompt` once, early in the page load, so
 * <InstallCatcher /> sits in the app layout and keeps the event until Settings asks for it.
 * iPhone has no such API: only the Share sheet can add a web app, so there we show the steps.
 */

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let deferred: InstallEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", onChange);
  return () => {
    listeners.delete(onChange);
    mq.removeEventListener("change", onChange);
  };
}

type Platform = "installed" | "prompt" | "ios" | "android" | "desktop";

function platform(): Platform {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone || installed) return "installed";
  if (deferred) return "prompt";
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac; a touch screen gives it away
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

// Listen as soon as this module loads in the browser (before React hydrates), so the
// event isn't missed when it fires early in the page load.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // no mini-infobar; Settings offers the button instead
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    notify();
  });
}

/** Mounted in the app layout so the listener above is loaded on every page. Renders nothing. */
export function InstallCatcher() {
  return null;
}

/** Settings card: shown on phones until the app is on the home screen. */
export function InstallCard() {
  const p = useSyncExternalStore(subscribe, platform, () => "desktop" as Platform);
  const [steps, setSteps] = useState(false);
  const [busy, setBusy] = useState(false);

  if (p === "installed" || p === "desktop") return null;

  async function install() {
    if (p === "prompt" && deferred) {
      setBusy(true);
      const e = deferred;
      await e.prompt();
      const { outcome } = await e.userChoice;
      deferred = null; // a prompt can only be used once
      if (outcome === "accepted") installed = true;
      setBusy(false);
      notify();
    } else {
      setSteps((s) => !s);
    }
  }

  return (
    <Card title="Home screen" subtitle="Open Velostrava like an app: full screen, from its own icon.">
      <button
        type="button"
        onClick={install}
        disabled={busy}
        aria-expanded={p === "prompt" ? undefined : steps}
        className="flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-60"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="6" y="2" width="12" height="20" rx="2" />
          <path d="M12 8v6M9 11h6" />
        </svg>
        Add to home screen
      </button>

      {steps && p === "ios" && (
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink-2">
          <li>
            Tap the <strong className="text-ink">Share</strong> button{" "}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Share icon" role="img" className="-mt-1 inline-block text-teal">
              <path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>{" "}
            in the browser’s toolbar.
          </li>
          <li>
            Scroll down and choose <strong className="text-ink">Add to Home Screen</strong>.
          </li>
          <li>
            Tap <strong className="text-ink">Add</strong>.
          </li>
        </ol>
      )}
      {steps && p === "android" && (
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink-2">
          <li>
            Open the browser menu <strong className="text-ink">⋮</strong>.
          </li>
          <li>
            Choose <strong className="text-ink">Add to Home screen</strong> or <strong className="text-ink">Install app</strong>.
          </li>
        </ol>
      )}
    </Card>
  );
}
