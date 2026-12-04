"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { useI18n } from "@/lib/i18n/client";
import { cx, LanguageToggle, PopWords, ScanButton, ThemeToggle, WebFooterBar, WebGuideLink } from "./ui";

/*
 * Web view (Figma "NDI Integration UI design" → "Self Hosted Final"): one large card with a left
 * panel (NDI branding, how to scan or the hero line, the phone illustration) and a right panel
 * (the screen itself and the footer). Below `lg` only the right panel shows.
 */

/**
 * Artwork from the Figma frames, served from public/web/ at 2x. `src` is used in light mode and
 * `dark` in dark mode (`same` reuses `src`). While a file is missing (null), its slot keeps the
 * exact space with a dashed outline.
 * Each is the visible part of a Figma export (which wrapped a much larger bitmap), resized to 2x.
 * - phone: hand holding the app (562×511), both themes; from "HandPhone"
 * - wordmark: "BHUTAN NDI · A dhi Company" (144×32); light theme from "NDI Logo Horizontal dark"
 *   (dark text), dark theme from "Brand" (light text)
 */
type ArtSpec = { src: string | null; dark: string | null | "same"; width: number; height: number };
const ART = {
  phone: { src: "/web/hand-phone.webp", dark: "same", width: 562, height: 511 },
  wordmark: { src: "/web/ndi-logo.png", dark: "/web/ndi-logo-dark.png", width: 144, height: 32 },
} satisfies Record<string, ArtSpec>;

function Slot({ art, className }: { art: ArtSpec; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("block shrink-0 rounded-xl border border-dashed border-muted/40", className)}
      style={{ width: art.width, height: art.height }}
    />
  );
}

/** Exported artwork in each theme, or a dashed slot of the same size where it is missing. */
function Art({ art, className }: { art: ArtSpec; className?: string }) {
  const img = (src: string, extra?: string) => (
    <Image
      src={src}
      alt=""
      width={art.width}
      height={art.height}
      unoptimized
      priority
      className={cx("max-w-none", extra, className)}
    />
  );
  const dark = art.dark === "same" ? art.src : art.dark;
  if (art.src && dark === art.src) return img(art.src);
  return (
    <>
      {art.src ? img(art.src, "dark:hidden") : <Slot art={art} className={cx("dark:hidden", className)} />}
      {dark ? img(dark, "hidden dark:block") : <Slot art={art} className={cx("hidden dark:block", className)} />}
    </>
  );
}

export type LeftPanel = "how-to-scan" | "hero";

/** Staggered pop-in for the left panel (globals.css): `step` items appear 90ms apart. */
const pop = (step: number): { className: string; style: CSSProperties } => ({
  className: "animate-ndi-pop",
  style: { "--ndi-pop-delay": `${step * 90}ms` } as CSSProperties,
});

export function WebLayout({ left, children }: { left: LeftPanel; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1328px] rounded-[40px] border border-line/60 bg-surface p-2 shadow-[0_24px_64px_rgba(18,65,67,0.10)] lg:min-h-[min(912px,calc(100dvh-7rem))] lg:grid lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)]">
      <aside
        className={cx(
          "ndi-panel-grid relative hidden flex-col overflow-hidden rounded-[32px] border border-panel-line px-10 pt-10 lg:flex",
        )}
      >
        <BrandLockup />
        {/* Keyed, so the pop-in plays again when the panel switches between the two texts. */}
        <div key={left} className="mt-14">
          {left === "how-to-scan" ? <HowToScan /> : <Hero />}
        </div>
        {/* Phone left of centre, the hand running off the bottom edge (Figma): the box reserves the
            visible part, the image overflows it by 96px and the panel clips that. */}
        <div className="relative mt-auto h-[415px] shrink-0">
          <div className="animate-ndi-pop-up absolute left-16 top-0" style={{ "--ndi-pop-delay": "420ms" } as CSSProperties}>
            <Art art={ART.phone} />
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-col px-6 pb-8 pt-6 sm:px-12 lg:pt-10">
        {/* On every web screen, so theme and language can be switched at any point. */}
        <div className="flex min-h-9 items-center justify-end gap-4">
          <ThemeToggle />
          <LanguageToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">{children}</div>
        <WebFooterBar />
      </section>
    </div>
  );
}

/** BHUTAN NDI lockup, top-left of the left panel. */
function BrandLockup() {
  const { t } = useI18n();
  return (
    <div role="img" aria-label={t.logoAlt}>
      <Art art={ART.wordmark} />
    </div>
  );
}

/**
 * "How to scan" with three numbered steps and the video guide link (Ready, Scanned, Reconnecting).
 * Each word pops up on hover (PopWords).
 */
function HowToScan() {
  const { t } = useI18n();
  const steps = [
    { title: t.step1Title, body: t.step1Body },
    { title: t.step2Title, body: t.step2Body },
    { title: t.step3Title, body: t.step3Body },
  ];
  return (
    <div className="flex flex-col gap-10">
      <h2 {...pop(0)} className={cx(pop(0).className, "text-[40px] font-semibold leading-tight tracking-[-0.02em] text-ink")}>
        <PopWords text={t.howToScan} />
      </h2>
      <div className="flex flex-col gap-5">
        <ol className="flex flex-col gap-6">
          {steps.map((s, i) => (
            <li key={i} {...pop(i + 1)} className={cx(pop(i + 1).className, "grid grid-cols-[36px_minmax(0,1fr)] items-start gap-4")}>
              <span className="grid size-9 place-items-center rounded-full bg-mint-soft text-[15px] font-medium text-brand">
                {i + 1}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-[17px] font-semibold leading-6 text-ink">
                  <PopWords text={s.title} values={{ scan: <ScanButton size="lg" className="ml-1" /> }} />
                </span>
                <span className="text-[15px] leading-[22px] text-label">
                  <PopWords text={s.body} />
                </span>
              </span>
            </li>
          ))}
        </ol>
        <div {...pop(4)} className={cx(pop(4).className, "pl-[52px]")}>
          <WebGuideLink />
        </div>
      </div>
    </div>
  );
}

/** "Your identity, in your hands." on every other screen. Words pop up on hover, as in How to scan. */
function Hero() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-6">
      <h2 {...pop(0)} className={cx(pop(0).className, "text-[44px] font-bold leading-[1.1] tracking-[-0.035em] text-ink")}>
        <PopWords text={t.heroLine1} />
        <br />
        <span className="text-brand">
          <PopWords text={t.heroLine2} />
        </span>
      </h2>
      <p {...pop(2)} className={cx(pop(2).className, "max-w-[384px] text-base leading-[25px] text-label")}>
        <PopWords text={t.heroBody} />
      </p>
    </div>
  );
}
