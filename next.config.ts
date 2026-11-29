import type { NextConfig } from "next";

// Every page here is personal, live data behind a login, so we render
// dynamically on each request instead of using Cache Components.
const nextConfig: NextConfig = {
  experimental: {
    // Keep a page you just visited in the browser for 30 s, so switching back
    // to it is instant instead of a new server render. Saving in a form
    // (revalidatePath) and "Sync now" (router.refresh) still show fresh data.
    staleTimes: { dynamic: 30 },
  },
  // Power now lives under Progress → Cycling (old bookmarks and home-screen links)
  redirects() {
    return [{ source: "/power", destination: "/progress", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
