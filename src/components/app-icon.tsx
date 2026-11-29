/**
 * The app icon: the Today signpost on the shell teal of the header. A rust arm (next) and a
 * white arm (the app's plates) on a wooden post, so the home-screen icon carries the app's colours.
 * Rendered to PNG with next/og (inline styles and hex colours only; CSS variables don't exist there).
 *
 * `rounded`: corners for browser tabs. Home-screen icons stay square: iOS and Android cut their own shape.
 */
export function AppIcon({ size, rounded = false }: { size: number; rounded?: boolean }) {
  // The sign fills ~64 % of the icon: inside the 80 % safe zone Android keeps for maskable icons
  const sign = Math.round(size * 0.64);
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#016c66",
        borderRadius: rounded ? size * 0.2 : 0,
      }}
    >
      <svg width={sign} height={sign} viewBox="0 0 100 100">
        <rect x="43" y="6" width="14" height="90" rx="3" fill="#6b4a2e" />
        <path d="M10 14 H76 L92 29 L76 44 H10 Z" fill="#a54f16" />
        <path d="M90 54 H26 L10 69 L26 84 H90 Z" fill="#ffffff" />
      </svg>
    </div>
  );
}
