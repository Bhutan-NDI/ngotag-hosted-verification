"use client";

import { Frame, PageNotFound } from "@/components/hosted/views";
import { useDeviceMode } from "@/lib/device";

/**
 * Site 404 (out/404.html): any address other than / and /v/…, laid out for the device. A request
 * link with a bad id is handled on /v/ and shows "This request is no longer available" instead.
 */
export default function NotFound() {
  const mode = useDeviceMode();
  if (!mode) return null;
  return (
    <Frame mode={mode}>
      <PageNotFound mode={mode} />
    </Frame>
  );
}
