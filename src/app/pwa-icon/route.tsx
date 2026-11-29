import { ImageResponse } from "next/og";
import { AppIcon } from "@/components/app-icon";

/** Manifest icons (Android home screen, install prompt), rendered at the size asked for. */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const size = Math.min(1024, Math.max(32, Number(params.get("size") ?? 192)));
  return new ImageResponse(<AppIcon size={size} />, { width: size, height: size });
}
