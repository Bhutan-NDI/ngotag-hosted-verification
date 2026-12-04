"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Fmt, useI18n } from "@/lib/i18n/client";
import { cx, LanguageToggle, ScanButton, ThemeToggle, WebFooterBar, WebGuideLink } from "./ui";

/*
 * Web view (Figma "NDI Integration UI design" → "Self Hosted Final"): one large card with a left
 * panel (NDI branding, how to scan or the hero line, the phone illustration) and a right panel
 * (the screen itself and the footer). Below `desk` (1140px) only the right panel shows.
 * The card fits its content, at least 700px tall on desktop so status screens keep a proper phone and
 * the card barely changes height between screens. The left panel stretches to the right side's height
 * and the phone fills whatever space is left, so nothing overflows the card.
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

/**
 * Staggered pop-in for the left panel's content (globals.css): it starts once the card itself has
 * popped in (`animate-ndi-card`), and `step` items appear 90ms apart.
 */
const POP_START_MS = 220;
const pop = (step: number): { className: string; style: CSSProperties } => ({
  className: "animate-ndi-pop",
  style: { "--ndi-pop-delay": `${POP_START_MS + step * 90}ms` } as CSSProperties,
});

export function WebLayout({ left, children }: { left: LeftPanel; children: ReactNode }) {
  return (
    <div className="ndi-web relative mx-auto w-full max-w-[1328px] rounded-[32px] border border-line/60 bg-surface p-2 shadow-[0_24px_64px_rgba(18,65,67,0.10)] desk:grid desk:h-[min(760px,calc(100dvh-4rem))] desk:min-h-min desk:grid-cols-[minmax(0,540px)_minmax(0,1fr)]">
      {/* On a laptop the card fits the window (up to 760px) and the hand-phone shrinks to the space left;
          it only grows past the window, and the page scrolls, when the content itself is taller. */}
      {/* Theme and language switches in the card's top-right corner. The language switch shows on the
          Ready family only, the screens with the scan steps on the left (UXD-11). The card is 32px
          round: the 24px panel plus the 8px gap, so the corners stay parallel. */}
      <div className="absolute right-6 top-6 z-10 flex items-center gap-4">
        <ThemeToggle className="hidden desk:grid" />
        {left === "how-to-scan" && <LanguageToggle />}
      </div>
      <aside
        className={cx(
          "ndi-panel-grid animate-ndi-card relative hidden flex-col overflow-hidden rounded-[24px] border border-panel-line px-10 pt-8 desk:flex",
        )}
      >
        <BrandLockup />
        {/* Keyed, so the pop-in plays again when the panel switches between the two texts. */}
        <div key={left} className="mt-10">
          {left === "how-to-scan" ? <HowToScan /> : <Hero />}
        </div>
        {/* Phone left of centre, the hand running off the bottom edge (Figma): it fills the space left
            in the panel and overflows it by 23% (96 of 415px at full size), which the panel clips. */}
        <div className="relative mt-6 min-h-0 flex-1">
          <div className="animate-ndi-pop-up absolute left-16 top-0 h-[123%]" style={{ "--ndi-pop-delay": `${POP_START_MS + 420}ms` } as CSSProperties}>
            <Art art={ART.phone} className="h-full w-auto" />
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-col px-6 pb-8 pt-16 sm:px-12 desk:pt-12 desk:short:pb-6 desk:short:pt-10">
        <div className="flex flex-1 items-center justify-center py-10 desk:py-6 desk:short:py-3">{children}</div>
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
      <h2 {...pop(0)} className={cx(pop(0).className, "font-display text-[40px] font-semibold leading-tight tracking-[-0.02em] text-ink")}>
        {t.howToScan}
      </h2>
      <div className="flex flex-col gap-5">
        <ol className="flex flex-col gap-6">
          {steps.map((s, i) => (
            <li key={i} {...pop(i + 1)} className={cx(pop(i + 1).className, "grid grid-cols-[36px_minmax(0,1fr)] items-start gap-4")}>
              <span className="grid size-9 place-items-center rounded-full bg-mint-soft font-display text-[15px] font-semibold text-brand dark:text-mint">
                {i + 1}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-[17px] font-semibold leading-6 text-ink">
                  <Fmt text={s.title} values={{ scan: <ScanButton size="lg" className="ml-1" /> }} />
                </span>
                <span className="text-[15px] leading-[22px] text-label">
                  {s.body}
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

/** "Your identity, in your hands." on every other screen. */
function Hero() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-6">
      <h2 {...pop(0)} className={cx(pop(0).className, "font-display text-[44px] font-semibold leading-[1.1] tracking-[-0.035em] text-ink")}>
        {t.heroLine1}
        <br />
        <span className="ndi-wave-text">
          {t.heroLine2}
        </span>
      </h2>
      <p {...pop(2)} className={cx(pop(2).className, "max-w-[384px] text-base leading-[25px] text-label")}>
        {t.heroBody}
      </p>
    </div>
  );
}
