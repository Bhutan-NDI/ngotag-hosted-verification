"use client";

import { QRCodeSVG } from "qrcode.react";
import type { ReactNode } from "react";
import type { View } from "@/lib/flow";
import { Fmt, useI18n } from "@/lib/i18n/client";
import { returnHref } from "@/lib/platform";
import type { DeviceMode, PublicSession, ReturnReason } from "@/lib/types";
import {
  Asset,
  BrandName,
  cx,
  Divider,
  DoneIcon,
  DownloadBlock,
  LanguageToggle,
  MobileFooter,
  NdiMark,
  PrimaryButton,
  PrimaryLink,
  QrToggle,
  ScanSteps,
  Spinner,
  StatusIcon,
  type StatusIconName,
} from "./ui";
import { WebLayout } from "./web";

export interface ViewActions {
  /** Phone: opens the wallet in this tab (Continue). */
  onOpenWallet?: () => void;
  /** Web: the "Open Bhutan NDI app" link opens the wallet in a new tab; this records the tap. */
  onTapDeepLink?: () => void;
  onShowQr?: () => void;
  onHideQr?: () => void;
}

export interface StateViewProps extends ViewActions {
  view: View;
  mode: DeviceMode;
  session?: PublicSession;
}

/* ------------------------------------------------------------------------ */
/* Layout                                                                    */
/* ------------------------------------------------------------------------ */

/** Phone cards. The edge only shows in dark mode (--color-card-line, see .ndi-phone in globals.css). */
const cardBase = "relative w-full min-w-0 rounded-3xl bg-surface shadow-[0_4px_16px_rgba(0,0,0,0.06)] ring-1 ring-inset ring-card-line";

/**
 * Card for the Ready family of screens, with the language toggle top-right.
 * Phone: 358px wide in a 390px frame (Figma 3). Desktop: 586px, content 386px (Figma 3w).
 */
function ConnectCard({ mode, children }: { mode: DeviceMode; children: ReactNode }) {
  const web = mode === "web";
  return (
    <section
      className={cx(
        cardBase,
        web ? "max-w-[586px] px-5 pb-10 pt-12 sm:px-[100px] sm:pt-10" : "max-w-[420px] px-5 pb-6 pt-16",
      )}
    >
      <LanguageToggle className="absolute right-4 top-4" />
      <div className={cx("animate-ndi-fade mx-auto flex flex-col items-center", web ? "max-w-[386px] gap-10" : "gap-4")}>
        {children}
      </div>
    </section>
  );
}

/** "Continue with Bhutan NDI Wallet" / "Scan with …" with an optional return line (DL-009). */
function TitleStack({ title, session, showReturn }: { title: string; session?: PublicSession; showReturn: boolean }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <h1 className="text-[19px] font-semibold leading-tight text-ink">
        <Fmt text={title} values={{ brand: <BrandName /> }} />
      </h1>
      {showReturn && session && (
        <p className="text-[13px] leading-[18px] text-muted">
          <Fmt text={t.returnLine} values={{ host: <span className="font-semibold">{session.returnHost}</span> }} />
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* QR frame                                                                  */
/* ------------------------------------------------------------------------ */

/** Round QR badge: a 192px PNG export of NDI's QR logo (the source artwork is not in this repo). */
const QR_LOGO = "/qr-logo.png";

/**
 * Phone: 162px code (Figma 8). Web: 232px code (Self Hosted Final). The frame has a fixed size:
 * the code plus 20px padding and the 3px border on each side, so "Scanned" takes exactly the same
 * space (its text wraps inside).
 */
const QR = {
  sm: { frame: "size-[208px] rounded-[20px] border-3", code: 162, badge: 40, title: "text-[19px]", body: "text-sm leading-5" },
  lg: { frame: "size-[278px] rounded-[28px] border-3", code: 232, badge: 56, title: "text-xl", body: "text-[15px] leading-[22px]" },
} as const;

/**
 * Mint-bordered frame. Holds the QR code, or — once the wallet has scanned — the "Scanned" status
 * in its place, so the page layout never moves and a used code can't be scanned again (DL-016).
 * Light mode: black code on white. Dark mode: white code on the dark frame (inverted), no white
 * background. Kept as is for the device test (spec Q17, PR #16 review): if any scanner fails,
 * dark mode goes back to black modules on a white tile with a white quiet zone (UXD-15).
 */
function QrFrame({ session, scanned, size = "sm" }: { session?: PublicSession; scanned: boolean; size?: "sm" | "lg" }) {
  const { t } = useI18n();
  const value = session?.proofRequestURL;
  const q = QR[size];
  return (
    <div className={cx("flex shrink-0 flex-col items-center justify-center gap-3 border-mint bg-surface p-5", q.frame)}>
      {scanned ? (
        <div role="status" aria-live="polite" className="flex flex-col items-center gap-3">
          <Spinner />
          <div className="flex flex-col items-center gap-[5px] text-center">
            <p className={cx(q.title, "font-semibold text-ink")}>{t.scanned}</p>
            <p className={cx(q.body, "text-muted")}>{t.scannedBody}</p>
          </div>
        </div>
      ) : value ? (
        // The QR code carries the bare invitation only, never the deep link (DL-004).
        // Level H tolerates ~30% damage, so the centre badge stays scannable.
        // Modules in the text colour on a transparent background: black in light mode, white in dark mode.
        <span className="block text-black dark:text-white">
          <QRCodeSVG
            value={value}
            size={q.code}
            level="H"
            fgColor="currentColor"
            bgColor="transparent"
            title={t.qrTitle}
            className="block shrink-0"
            imageSettings={{ src: QR_LOGO, width: q.badge, height: q.badge, excavate: false }}
          />
        </span>
      ) : (
        <Spinner />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Ready screens                                                             */
/* ------------------------------------------------------------------------ */

/**
 * Phone (Figma 3–5, 8, 9): "Continue" opens the wallet; the QR code expands in
 * place. Opening/still-opening/scanned only change the button and title stack.
 */
function MobileConnect({ view, session, onOpenWallet, onShowQr, onHideQr }: StateViewProps) {
  const { t } = useI18n();
  const opening = view === "opening";
  const stillOpening = view === "still-opening";
  const scanned = view === "scanned";
  const qrOpen = view === "qr" || scanned;
  // Figma 3, 4, 8: the return line shows until the wallet has scanned (hidden in Figma 9).
  const showReturn = !scanned;

  return (
    <ConnectCard mode="mobile">
      <NdiMark />
      <TitleStack title={t.continueTitle} session={session} showReturn={showReturn} />

      {stillOpening && (
        <p className="text-center text-sm text-label" role="status">
          {t.walletDidNotOpen}
        </p>
      )}

      {opening ? (
        <PrimaryButton dim="loading" disabled aria-live="polite">
          <Spinner size={20} />
          {t.opening}
        </PrimaryButton>
      ) : scanned ? (
        // Native disabled: drops out of the tab order; the "Scanned" status says why (Figma 9).
        <PrimaryButton dim="disabled" disabled>
          {t.continue}
          <Asset src="arrow-right.svg" width={20} height={20} />
        </PrimaryButton>
      ) : (
        <PrimaryButton onClick={onOpenWallet} disabled={!session?.deepLinkURL}>
          {stillOpening ? t.tryAgain : t.continue}
          <Asset src={stillOpening ? "rotate-cw.svg" : "arrow-right.svg"} width={20} height={20} />
        </PrimaryButton>
      )}

      {qrOpen ? (
        <div className="animate-ndi-fade flex flex-col items-center gap-4">
          <QrToggle expanded disabled={scanned} onClick={onHideQr} />
          <QrFrame session={session} scanned={scanned} />
          <ScanSteps />
        </div>
      ) : (
        <QrToggle expanded={false} onClick={onShowQr} />
      )}

      <Divider className={qrOpen ? "mt-2" : undefined} />
      <MobileFooter />
    </ConnectCard>
  );
}

/**
 * Web view, right panel (Self Hosted Final 1–2): QR code first; "Scanned" replaces it in place.
 * The scan steps and the video guide sit in the left panel (web.tsx).
 */
function WebScan({ view, session, onTapDeepLink }: StateViewProps) {
  const { t } = useI18n();
  const scanned = view === "scanned";
  return (
    <div className="animate-ndi-fade flex w-full max-w-[480px] flex-col items-center gap-8 short:gap-5">
      <TitleStack title={t.scanTitle} session={session} showReturn={!scanned} />
      <QrFrame session={session} scanned={scanned} size="lg" />
      {/* The other path, so a wrong device guess is never a dead end (HVP-SD §5.6). */}
      {session?.deepLinkURL && <OpenOnThisDevice href={session.deepLinkURL} disabled={scanned} onTap={onTapDeepLink} />}
      <hr className="h-px w-80 max-w-full border-0 bg-line" />
      <DownloadBlock />
    </div>
  );
}

/**
 * "Have the Bhutan NDI app on this device? Open Bhutan NDI app →" under the QR frame. Greyed out
 * and disabled once the wallet has scanned, like the phone's Continue button. It opens the deep link
 * in a new tab (UXD-02, UXD-24): on a laptop without the app, the wallet's fallback page loads there
 * and this page keeps its QR and keeps polling.
 */
function OpenOnThisDevice({ href, disabled, onTap }: { href: string; disabled: boolean; onTap?: () => void }) {
  const { t } = useI18n();
  const label = (
    <>
      {t.openNdiApp}
      <Asset src="arrow-right-brand.svg" width={16} height={16} className={disabled ? "opacity-40 grayscale" : undefined} />
    </>
  );
  const base =
    "inline-flex items-center gap-1.5 rounded font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
  return (
    <p className={cx("text-center text-sm leading-5", disabled ? "text-disabled" : "text-muted")}>
      <Fmt
        text={t.haveAppOnDevice}
        values={{
          open: disabled ? (
            <button type="button" disabled className={cx(base, "cursor-not-allowed text-disabled")}>
              {label}
            </button>
          ) : (
            <a href={href} target="_blank" rel="noopener" onClick={onTap} className={cx(base, "text-mint underline underline-offset-4 hover:text-[#3da876] hover:decoration-2 dark:hover:text-[#7ddcac]")}>
              {label}
            </a>
          ),
        }}
      />
    </p>
  );
}

/* ------------------------------------------------------------------------ */
/* Status screens                                                            */
/* ------------------------------------------------------------------------ */

/**
 * Centred status screen (Figma 2, 6, 7, 10–17). Phone: its own 358px card, no language toggle and
 * no footer. Web: no card of its own; it sits in the right panel of the web layout, which carries
 * the footer.
 */
export function Status({
  mode,
  icon,
  title,
  body,
  children,
  live = true,
  roomyText = false,
}: {
  mode: DeviceMode;
  icon: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
  /** A live region by default (the state changed). False on a page that never changes, such as Home. */
  live?: boolean;
  /** 12px between heading and message instead of 8px (the home screen). */
  roomyText?: boolean;
}) {
  const web = mode === "web";
  const content = (
    <div
      className={cx("animate-ndi-fade flex flex-col items-center text-center", web ? "w-full max-w-[460px] gap-6" : "gap-5")}
      role={live ? "status" : undefined}
      aria-live={live ? "polite" : undefined}
    >
      {icon}
      <div className={cx("flex flex-col items-center", roomyText ? "gap-3" : "gap-2")}>
        <h1 className={cx("font-semibold leading-tight text-ink", web ? "text-[26px]" : "text-xl")}>{title}</h1>
        {body && (
          <p className={cx("text-muted", web ? "text-base leading-6" : "max-w-[400px] text-sm leading-[21px]")}>
            {body}
          </p>
        )}
      </div>
      {children}
    </div>
  );
  if (web) return content;
  // Phone: the language switch on every card, as on Ready (UXD-11), with the same 64px above the icon.
  return (
    <section className={cx(cardBase, "max-w-[420px] px-5 pb-7 pt-16")}>
      <LanguageToggle className="absolute right-4 top-4" />
      {content}
    </section>
  );
}

/**
 * Every way back is a button the citizen presses (DL-019): the coded returnUrl while it is still
 * valid, otherwise redirectUri with `error=<reason>`. Never the bare redirectUri (DL-013).
 */
function BackButton({
  session,
  reason,
  label,
  web,
}: {
  session?: PublicSession;
  reason: ReturnReason;
  label?: string;
  web?: boolean;
}) {
  const { t } = useI18n();
  if (!session) return null;
  return (
    <PrimaryLink href={returnHref(session, reason)} className={web ? "h-[57px] rounded-full text-[17px]" : undefined}>
      <Fmt text={label ?? t.returnTo} values={{ host: session.returnHost }} />
    </PrimaryLink>
  );
}

/**
 * The bare address (/): someone typed it, for example to check the page is genuine. There is no
 * request, so no request logic: the brand, what this page is for, and the usual footer (download,
 * support, language toggle). Other unknown paths stay on Not found.
 */
export function HomeScreen({ mode }: { mode: DeviceMode }) {
  const { t } = useI18n();
  if (mode === "web") {
    return (
      <WebLayout left="hero">
        <Status mode="web" live={false} roomyText icon={<NdiMark />} title={t.homeTitle} body={t.homeBody}>
          {/* 24px more above the divider, so the message stands on its own (48px in all). */}
          <hr className="mt-6 h-px w-80 max-w-full border-0 bg-line" />
          <DownloadBlock />
        </Status>
      </WebLayout>
    );
  }
  return (
    <Status mode="mobile" live={false} roomyText icon={<NdiMark />} title={t.homeTitle} body={t.homeBody}>
      {/* 24px more above the divider (44px in all). */}
      <Divider className="mt-6" />
      <MobileFooter />
    </Status>
  );
}

/**
 * The site's 404: an address that is neither the home screen (/) nor a request link (/v/…). Not the
 * "request no longer available" screen, which is about a request; a /v/ link with a bad id keeps that.
 */
export function PageNotFound({ mode }: { mode: DeviceMode }) {
  const { t } = useI18n();
  const web = mode === "web";
  const status = (
    <Status
      mode={mode}
      live={false}
      // A page with a question mark, not the broken link of "This request is no longer available".
      icon={<StatusIcon name="file-question" size={web ? 72 : 56} />}
      title={t.pageNotFoundTitle}
      body={t.pageNotFoundBody}
    />
  );
  return web ? <WebLayout left="hero">{status}</WebLayout> : status;
}

/* ------------------------------------------------------------------------ */
/* Router                                                                    */
/* ------------------------------------------------------------------------ */

/** Web view: the left panel shows the scan steps while a code is on screen (Self Hosted Final 1, 2, 10). */
const HOW_TO_SCAN_VIEWS: View[] = ["ready", "opening", "still-opening", "qr", "scanned", "reconnecting"];

export function StateView(props: StateViewProps) {
  const { view, mode } = props;
  const screen = <Screen {...props} />;
  if (mode !== "web") return screen;
  return (
    <WebLayout left={HOW_TO_SCAN_VIEWS.includes(view) ? "how-to-scan" : "hero"}>
      {screen}
    </WebLayout>
  );
}

function Screen(props: StateViewProps) {
  const { t } = useI18n();
  const { view, mode, session } = props;
  const host = session?.returnHost ?? "";
  const web = mode === "web";
  const icon = (name: StatusIconName) => <StatusIcon name={name} size={web ? 72 : 56} />;
  const spinner = <Spinner size={web ? 72 : 56} />;

  switch (view) {
    case "ready":
    case "opening":
    case "still-opening":
    case "qr":
      return web ? <WebScan {...props} view="ready" /> : <MobileConnect {...props} />;

    case "scanned":
      return web ? <WebScan {...props} /> : <MobileConnect {...props} />;

    // First paint: NDI branding only, no service name (Figma 2).
    case "loading":
      return <Status mode={mode} icon={spinner} title={t.loadingTitle} body={t.loadingBody} />;

    // Deep link tapped: the wallet returns the citizen itself (DL-007, E7); the page only waits.
    case "waiting":
      return (
        <Status
          mode={mode}
          icon={icon("smartphone")}
          title={<Fmt text={t.waitingTitle} values={{ brand: <BrandName /> }} />}
          body={<Fmt text={t.waitingBody} values={{ host }} />}
        >
          {/* Still pending, so no code yet: the citizen gave up waiting, `error=cancelled` (DL-019(2)). */}
          <BackButton session={session} reason="cancelled" web={web} />
        </Status>
      );

    // Done here (Figma 7): completed after the deep link (manual Return in case the wallet's return
    // did not arrive, DL-007), another tab returned, or no valid code is left (error=unavailable).
    case "returned":
      return (
        <Status
          mode={mode}
          icon={icon("new-tab")}
          title={t.returnedTitle}
          body={<Fmt text={t.returnedBody} values={{ host }} />}
        >
          <BackButton session={session} reason="unavailable" web={web} />
          <p className="-mt-2 text-[13px] leading-[18px] text-muted">{t.closeTab}</p>
        </Status>
      );

    // Completed (cross-device): leave within seconds (§5.6, Figma 10).
    case "returning":
      return (
        <Status
          mode={mode}
          icon={<DoneIcon size={web ? 72 : 56} />}
          title={t.doneTitle}
          body={<Fmt text={t.returningBody} values={{ host: <span className="font-medium">{host}</span> }} />}
        />
      );

    case "declined":
      return (
        <Status mode={mode} icon={icon("circle-x")} title={t.declinedTitle} body={<Fmt text={t.declinedBody} values={{ host }} />}>
          <BackButton session={session} reason="declined" web={web} />
        </Status>
      );

    case "failed":
      return (
        <Status mode={mode} icon={icon("triangle-alert")} title={t.failedTitle} body={<Fmt text={t.failedBody} values={{ host }} />}>
          <BackButton session={session} reason="failed" web={web} />
        </Status>
      );

    case "expired":
      return (
        <Status mode={mode} icon={icon("hourglass")} title={t.expiredTitle} body={<Fmt text={t.expiredBody} values={{ host }} />}>
          {/* A button only: the page never sends the citizen back on its own (DL-013). */}
          <BackButton session={session} reason="expired" label={t.startAgainAt} web={web} />
        </Status>
      );

    // Scanned but unanswered until the deadline (DL-016, Figma 14).
    case "timed-out":
      return (
        <Status mode={mode} icon={icon("clock")} title={t.timedOutTitle} body={<Fmt text={t.timedOutBody} values={{ host }} />}>
          <BackButton session={session} reason="expired" label={t.startAgainAt} web={web} />
        </Status>
      );

    // Unknown or already-expired link: no way back — the page never learned the host (DL-013, Figma 15).
    case "not-found":
      return <Status mode={mode} icon={icon("link-off")} title={t.notFoundTitle} body={t.notFoundBody} />;

    // Loaded, then the status check stopped finding it (Figma 17).
    case "gone":
      return (
        <Status mode={mode} icon={icon("link-off")} title={t.notFoundTitle} body={<Fmt text={t.goneBody} values={{ host }} />}>
          {/* Lost mid-flow: no code to hand over, so the reason is `unavailable` (DL-019). */}
          <BackButton session={session} reason="unavailable" web={web} />
        </Status>
      );

    // Polling errors: keeps retrying on its own, so no button (Figma 16).
    case "reconnecting":
      return <Status mode={mode} icon={spinner} title={t.reconnectingTitle} body={t.reconnectingBody} />;
  }
}

/**
 * Page frame. Phone: the card on the canvas, 16px side gutters, 32px from the top (Figma).
 * Web: the two-panel card centred on the mint-glow canvas (Self Hosted Final).
 */
export function Frame({ children, mode }: { children: ReactNode; mode?: DeviceMode }) {
  if (mode === "web") {
    return (
      <main className="ndi-web-canvas flex min-h-dvh w-full items-center justify-center px-4 py-8 lg:px-14 lg:py-14 desk:py-8">
        {children}
      </main>
    );
  }
  return <main className="ndi-phone flex min-h-dvh w-full items-start justify-center bg-canvas px-4 pb-8 pt-8 sm:pt-16">{children}</main>;
}
