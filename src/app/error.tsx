"use client";

import { Frame, Status } from "@/components/hosted/views";
import { Asset, PrimaryButton, StatusIcon } from "@/components/hosted/ui";
import { WebLayout } from "@/components/hosted/web";
import { useDeviceMode } from "@/lib/device";
import { useI18n } from "@/lib/i18n/client";

/** App error boundary, laid out for the device like every other screen. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  const mode = useDeviceMode();
  if (!mode) return null;
  const web = mode === "web";
  const status = (
    <Status mode={mode} icon={<StatusIcon name="triangle-alert" size={web ? 72 : 56} />} title={t.errorTitle} body={t.errorBody}>
      <PrimaryButton flat onClick={reset} className={web ? "h-[57px] rounded-full text-[17px]" : undefined}>
        {t.reload}
        <Asset src="rotate-cw.svg" width={20} height={20} />
      </PrimaryButton>
    </Status>
  );
  return <Frame mode={mode}>{web ? <WebLayout left="hero">{status}</WebLayout> : status}</Frame>;
}
