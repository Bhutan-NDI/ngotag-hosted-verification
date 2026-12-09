"use client";

import { Frame, HomeScreen } from "@/components/hosted/views";
import { useDeviceMode } from "@/lib/device";

/** The bare address (/), with no request id: a home screen, laid out for the device. */
export default function Home() {
  const mode = useDeviceMode();
  if (!mode) return null;
  return (
    <Frame mode={mode}>
      <HomeScreen mode={mode} />
    </Frame>
  );
}
