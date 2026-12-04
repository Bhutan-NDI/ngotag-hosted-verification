"use client";

import { StateView, Frame } from "@/components/hosted/views";
import { useDeviceMode } from "@/lib/device";

/** Site 404: the not-found screen, laid out for the device like every other screen. */
export default function NotFound() {
  const mode = useDeviceMode();
  if (!mode) return null;
  return (
    <Frame mode={mode}>
      <StateView view="not-found" mode={mode} />
    </Frame>
  );
}
