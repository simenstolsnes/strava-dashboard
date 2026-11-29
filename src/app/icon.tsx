import { ImageResponse } from "next/og";
import { AppIcon } from "@/components/app-icon";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Browser-tab icon; replaces the default Next.js favicon. */
export default function Icon() {
  return new ImageResponse(<AppIcon size={64} rounded />, size);
}
