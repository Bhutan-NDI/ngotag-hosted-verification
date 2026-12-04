"use client";

import Image from "next/image";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Fmt, useI18n } from "@/lib/i18n/client";
import { LANGS } from "@/lib/i18n/messages";
import { currentTheme, setTheme } from "@/lib/theme";

/* ------------------------------------------------------------------------ */
/* Assets — exported from the Figma file into public/figma                   */
/* ------------------------------------------------------------------------ */

const A = "/figma";

/**
 * Icons with colours baked in that change in dark mode. Each has a copy in public/figma/dark with
 * the dark-theme colours (the theme follows the device setting).
 */
const DARK_VARIANTS = new Set([
  "arrow-right.svg",
  "rotate-cw.svg",
  "spinner-button.svg",
  "chevron-up-disabled.svg",
  "icon-circle-x.svg",
  "icon-clock.svg",
  "icon-hourglass.svg",
  "icon-link-off.svg",
  "icon-new-tab.svg",
  "icon-smartphone.svg",
  "icon-triangle-alert.svg",
]);

/** Fixed-size static asset. SVGs keep their own width/height; dark copies swap in with the theme. */
export function Asset({
  src,
  darkSrc,
  width,
  height,
  alt = "",
  className,
}: {
  src: string;
  /** Dark-theme file in public/figma, when it has its own name (otherwise DARK_VARIANTS applies). */
  darkSrc?: string;
  width: number;
  height: number;
  alt?: string;
  className?: string;
}) {
  const img = (path: string, extra?: string, hidden?: boolean) => (
    <Image
      src={path}
      width={width}
      height={height}
      alt={hidden ? "" : alt}
      aria-hidden={alt && !hidden ? undefined : true}
      unoptimized
      loading="eager"
      className={cx("shrink-0", extra, className)}
      style={{ width, height }}
    />
  );
  const dark = darkSrc ? `${A}/${darkSrc}` : DARK_VARIANTS.has(src) ? `${A}/dark/${src}` : null;
  if (!dark) return img(`${A}/${src}`);
  // Both copies are in the page; the theme (device setting or the web view's switch) shows one.
  return (
    <>
      {img(`${A}/${src}`, "dark:hidden")}
      {img(dark, "hidden dark:block", true)}
    </>
  );
}

/** Status-screen icons: mint-soft circle baked into each SVG (Figma). 56px; 62px in the web view. */
export type StatusIconName =
  | "hourglass"
  | "clock"
  | "link-off"
  | "circle-x"
  | "triangle-alert"
  | "smartphone"
  | "new-tab";

export function StatusIcon({ name, size = 56 }: { name: StatusIconName; size?: number }) {
  return <Asset src={`icon-${name}.svg`} width={size} height={size} />;
}

/** "Done": solid mint circle with a white check (Figma 10). */
export function DoneIcon() {
  return (
    <span className="grid size-14 shrink-0 place-items-center rounded-full bg-mint">
      <Asset src="check.svg" width={28} height={28} />
    </span>
  );
}

/** Mint arc spinner (Figma: rotate 360° / 1s). */
export function Spinner({ size = 56 }: { size?: 56 | 20 }) {
  return (
    <Asset
      src={size === 20 ? "spinner-button.svg" : "spinner.svg"}
      width={size}
      height={size}
      className="animate-ndi-spin"
    />
  );
}

/* ------------------------------------------------------------------------ */
/* Primitives                                                                */
/* ------------------------------------------------------------------------ */

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Bhutan NDI Wallet app icon: mint mark on a dark rounded tile (Figma). */
export function NdiMark() {
  const { t } = useI18n();
  return (
    <div
      role="img"
      aria-label={t.logoAlt}
      className="relative size-16 shrink-0 overflow-hidden rounded-[13px] bg-tile shadow-[0_4px_12px_rgba(0,0,0,0.14)]"
    >
      <Image
        src={`${A}/ndi-mark.png`}
        alt=""
        width={51}
        height={50}
        priority
        unoptimized
        className="absolute left-[6.47px] top-[7.17px] h-[49.65px] w-[51.07px] max-w-none object-cover"
      />
    </div>
  );
}

/** "Bhutan NDI" in a title, phone and web: solid mint #5AC994 in both themes. */
export function BrandName() {
  return <span className="text-mint">Bhutan NDI</span>;
}

/** EN | རྫོང་ཁ segmented switch, top-right of the card. Hidden when ENABLE_LANGUAGE_TOGGLE=false. */
export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang, t, toggleEnabled } = useI18n();
  if (!toggleEnabled) return null;
  return (
    <div
      role="group"
      aria-label={t.languageLabel}
      className={cx("flex items-center rounded-[13px] border border-line bg-surface p-0.5", className)}
    >
      {LANGS.map((l) => {
        const active = l === lang;
        return (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={active}
            onClick={() => setLang(l)}
            className={cx(
              // 22px tall in Figma; the ::before extends the tap target to 44px.
              "relative flex h-[22px] min-w-11 items-center justify-center rounded-[11px] px-[9px] transition-colors before:absolute before:-inset-y-[11px] before:inset-x-0",
              focusRing,
              l === "dz" ? "text-base leading-6" : "text-xs font-semibold leading-4",
              active ? "bg-primary text-on-primary" : "text-label hover:bg-canvas",
            )}
          >
            {t.langShort[l]}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Light/dark switch, beside the language switch in the web view (Self Hosted Final: a moon in light
 * mode, a sun in dark mode). The page starts in the device's theme; a click stores the other one.
 * Which icon and label show is decided by CSS (`dark:`), so the first render needs no script.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => setTheme(currentTheme() === "dark" ? "light" : "dark")}
      className={cx("grid size-9 place-items-center rounded-full text-ink hover:bg-canvas", focusRing, className)}
    >
      <span className="sr-only dark:hidden">{t.themeToDark}</span>
      <span className="sr-only hidden dark:inline">{t.themeToLight}</span>
      {/* Filled moon (light mode) */}
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="dark:hidden">
        <path d="M14.2 2.6a.9.9 0 0 0-1.07 1.2 7.6 7.6 0 0 1-8.94 10.1.9.9 0 0 0-1.03 1.22A9.9 9.9 0 1 0 14.2 2.6Z" transform="matrix(-1 0 0 1 24 0)" />
      </svg>
      {/* Filled sun (dark mode) */}
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="hidden dark:block">
        <circle cx="12" cy="12" r="4.5" stroke="none" />
        <path fill="none" d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
    </button>
  );
}

type ButtonBase = { children: ReactNode; className?: string };

const btn = cx(
  "inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[26px] bg-button px-6 text-base font-semibold text-on-button transition",
  focusRing,
);
/** Ready-screen buttons carry a soft shadow; status-screen buttons are flat (Figma). */
const raised = "shadow-[0_6px_14px_rgba(18,64,66,0.25)]";

export function PrimaryButton({
  children,
  className,
  flat = false,
  dim,
  ...rest
}: ButtonBase & { flat?: boolean; dim?: "loading" | "disabled" } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cx(
        btn,
        !flat && raised,
        // Figma: 70% while opening, 60% when disabled after a scan.
        dim === "loading" ? "cursor-progress opacity-70" : dim === "disabled" ? "cursor-not-allowed opacity-60" : "hover:bg-button-hover",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function PrimaryLink({ children, className, ...rest }: ButtonBase & ComponentProps<"a">) {
  return (
    <a className={cx(btn, "hover:bg-button-hover", className)} {...rest}>
      {children}
    </a>
  );
}

/** "Use QR code instead" / "Hide QR code": mint text and chevron, grey when disabled. */
export function QrToggle({
  expanded,
  disabled,
  onClick,
}: {
  expanded: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-expanded={expanded}
      className={cx(
        "relative left-2 inline-flex items-center gap-1.5 rounded-lg px-4 py-3 text-[15px] font-semibold",
        focusRing,
        disabled ? "text-disabled" : "text-mint hover:underline hover:underline-offset-4",
      )}
    >
      {expanded ? t.hideQr : t.useQr}
      <Asset
        src={expanded ? (disabled ? "chevron-up-disabled.svg" : "chevron-up.svg") : "chevron-down.svg"}
        width={14}
        height={14}
      />
    </button>
  );
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cx("h-px w-full border-0 bg-line", className)} />;
}

/** The wallet's scan button, shown inline in the scan steps. */
export function ScanButton({ size = "sm", className }: { size?: "sm" | "lg"; className?: string }) {
  const { t } = useI18n();
  const [w, h] = size === "lg" ? [28, 26] : [21.5, 20];
  return (
    <Asset
      src="scan-button.png"
      width={w}
      height={h}
      alt={t.scanButtonAlt}
      className={cx("inline-block align-middle", className)}
    />
  );
}

/** "1. Open … 2. Tap the scan button [icon] and scan this QR code" (Figma). */
export function ScanSteps() {
  const { t } = useI18n();
  return (
    <ol
      className={cx(
        "list-decimal space-y-1.5 pl-4 text-left text-muted marker:text-muted",
        "w-full max-w-[296px] text-sm leading-[20px]",
      )}
    >
      <li>{t.stepOpenWallet}</li>
      <li>
        <Fmt text={t.stepTapScan} values={{ scan: <ScanButton /> }} />
      </li>
    </ol>
  );
}

/* ------------------------------------------------------------------------ */
/* Footer: download + support                                                */
/* ------------------------------------------------------------------------ */

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "";
const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? "";
const PLAY_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL ?? "https://play.google.com/store/search?q=bhutan%20ndi";
const APPSTORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL ?? "https://apps.apple.com/search?term=bhutan%20ndi";
const VIDEO_GUIDE_URL = process.env.NEXT_PUBLIC_VIDEO_GUIDE_URL ?? "";

const HAS_SUPPORT = Boolean(SUPPORT_EMAIL || SUPPORT_PHONE || VIDEO_GUIDE_URL);
const HAS_CONTACT = Boolean(SUPPORT_EMAIL || SUPPORT_PHONE);

/** App Store on iPhone/iPad, Google Play otherwise. Decided after mount to keep SSR stable. */
function useStoreUrl() {
  const [url, setUrl] = useState(PLAY_URL);
  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (ios) setUrl(APPSTORE_URL);
  }, []);
  return url;
}

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

function NoAppLine({ className }: { className?: string }) {
  const { t } = useI18n();
  const store = useStoreUrl();
  return (
    <p className={cx("text-center", className ?? "text-muted")}>
      <Fmt
        text={t.noApp}
        values={{
          download: (
            <a href={store} {...external} className={cx("inline-block rounded font-semibold text-mint hover:underline", focusRing)}>
              {t.downloadNow}
            </a>
          ),
        }}
      />
    </p>
  );
}

function VideoGuideLink() {
  const { t } = useI18n();
  if (!VIDEO_GUIDE_URL) return null;
  return (
    <a href={VIDEO_GUIDE_URL} {...external} className={cx("inline-flex items-center gap-[5px] rounded py-[7px] text-mint hover:underline", focusRing)}>
      {t.watchGuide}
      <Asset src="Play_light.svg" darkSrc="Play_dark.svg" width={15} height={15} />
    </a>
  );
}

function Phone({ icon }: { icon: number }) {
  if (!SUPPORT_PHONE) return null;
  return (
    <a href={`tel:${SUPPORT_PHONE}`} className={cx("inline-flex items-center gap-[5px] rounded py-[5px] text-label hover:text-ink", focusRing)}>
      <Asset src="call.svg" width={icon} height={icon} />
      {SUPPORT_PHONE}
    </a>
  );
}

function Email({ icon }: { icon: number }) {
  if (!SUPPORT_EMAIL) return null;
  return (
    <a href={`mailto:${SUPPORT_EMAIL}`} className={cx("inline-flex items-center gap-[5px] rounded py-[5px] text-label hover:text-ink", focusRing)}>
      <Asset src="mail.svg" width={icon} height={(icon * 2) / 3} />
      <span className="break-all">{SUPPORT_EMAIL}</span>
    </a>
  );
}

/**
 * Phone footer (Figma 3): "Don't have the wallet? Download Now!", then Get Support
 * with video guide, email · phone. Each support item shows only if configured.
 */
export function MobileFooter() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-2.5 text-[13px]">
      <NoAppLine className="py-[7px]" />
      {HAS_SUPPORT && (
        <div className="flex flex-col items-center gap-0.5 pt-[11px] text-muted">
          <p className="font-semibold text-label">{t.support}</p>
          <VideoGuideLink />
          {HAS_CONTACT && (
            <div className="flex flex-wrap items-center justify-center gap-x-3">
              <Email icon={16} />
              {SUPPORT_PHONE && SUPPORT_EMAIL && (
                <span className="text-dot" aria-hidden>
                  ·
                </span>
              )}
              <Phone icon={16} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const BADGE_W = 168;
const BADGE_H = 46;

/** Official store badges (public/badges), 168×46 each: black, rounded, a soft shadow and no outline. */
function StoreBadges() {
  const { t } = useI18n();
  // Both badges sit in the same black, rounded BADGE_W×BADGE_H box, so they look the same size
  // although their artwork has different proportions.
  // google-play.png is 646×250 with built-in padding; the badge is 562×166 at (42,42), with a 4px
  // grey ring at its edge that curves inward at the corners. Show only 546×150 at (50,50), the badge
  // well inside that ring, at BADGE_H tall (≈168 wide), centred in the black box.
  const scale = BADGE_H / 150;
  // app-store.svg is 119.66×40 (border made black): at BADGE_H tall it is ~138 wide, padded in black.
  const appWidth = Math.round((BADGE_H * 119.66407) / 40);
  // Black, rounded and lifted by a soft shadow (no outline), a little stronger on the dark theme.
  const box = cx(
    "block overflow-hidden rounded-[9px] bg-black shadow-[0_4px_10px_rgba(0,0,0,0.18)] dark:shadow-[0_6px_16px_rgba(0,0,0,0.55)]",
    focusRing,
  );
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <a
        href={PLAY_URL}
        {...external}
        aria-label={t.getItOnGooglePlay}
        className={cx(box, "grid place-items-center")}
        style={{ width: BADGE_W, height: BADGE_H }}
      >
        <span className="block overflow-hidden rounded-[9px]" style={{ width: Math.min(BADGE_W, Math.floor(546 * scale)), height: BADGE_H }}>
          <Image
            src="/badges/google-play.png"
            alt=""
            width={Math.round(646 * scale)}
            height={Math.round(250 * scale)}
            loading="eager"
            unoptimized
            style={{ margin: -Math.round(50 * scale), maxWidth: "none" }}
          />
        </span>
      </a>
      <a
        href={APPSTORE_URL}
        {...external}
        aria-label={t.downloadOnAppStore}
        className={cx(box, "grid place-items-center")}
        style={{ width: BADGE_W, height: BADGE_H }}
      >
        <Image src="/badges/app-store.svg" alt="" width={appWidth} height={BADGE_H} loading="eager" unoptimized />
      </a>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Web view pieces (Figma "Self Hosted Final")                               */
/* ------------------------------------------------------------------------ */

/** "Not sure how? Watch video guide ▶" under the scan steps. Hidden without a guide URL. */
export function WebGuideLink() {
  const { t } = useI18n();
  if (!VIDEO_GUIDE_URL) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-[15px] leading-[22px] text-label">
      {t.notSureHow}
      <a
        href={VIDEO_GUIDE_URL}
        {...external}
        className={cx("inline-flex items-center gap-2 rounded font-semibold text-mint underline underline-offset-4", focusRing)}
      >
        {t.watchGuide}
        <Asset src="Play_light.svg" darkSrc="Play_dark.svg" width={15} height={15} />
      </a>
    </p>
  );
}

/** "Don't have the Bhutan NDI app? Download Now!" and the store badges. */
export function DownloadBlock() {
  return (
    <div className="flex flex-col items-center gap-4 text-[15px]">
      <NoAppLine className="text-faint" />
      <StoreBadges />
    </div>
  );
}

/** Bottom of the right panel: email and phone on the left, the © line on the right. */
export function WebFooterBar() {
  const { t } = useI18n();
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
      {HAS_CONTACT && (
        <div className="flex flex-wrap items-center gap-x-6">
          <Email icon={16} />
          <Phone icon={16} />
        </div>
      )}
      <p className="text-[13px]">{t.copyright}</p>
    </footer>
  );
}
