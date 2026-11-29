import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Velostrava",
    short_name: "Velostrava",
    description: "Personal training dashboard built on Strava data",
    start_url: "/start",
    display: "standalone",
    background_color: "#016c66",
    theme_color: "#016c66",
    icons: [
      { src: "/pwa-icon?size=192", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon?size=512", sizes: "512x512", type: "image/png" },
      { src: "/pwa-icon?size=512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
