"use client";

import { useEffect, useState } from "react";
import type { DeviceMode } from "./types";

const MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile|IEMobile|Opera Mini/i;

/**
 * Phone or laptop, decided in the browser; ?mode=web|mobile overrides it. The page always offers
 * both paths, so a wrong guess is never a dead end (HVP-SD §5.6).
 */
export function deviceMode(): DeviceMode {
  const forced = new URLSearchParams(window.location.search).get("mode");
  if (forced === "web" || forced === "mobile") return forced;
  const ua = navigator.userAgent;
  const iPadOs = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  return MOBILE_UA.test(ua) || iPadOs ? "mobile" : "web";
}

/** deviceMode() after mount (null until then), for pages outside the hosted flow (error, 404). */
export function useDeviceMode(): DeviceMode | null {
  const [mode, setMode] = useState<DeviceMode | null>(null);
  useEffect(() => setMode(deviceMode()), []);
  return mode;
}
