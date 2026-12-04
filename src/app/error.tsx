"use client";

import { Frame, Status } from "@/components/hosted/views";
import { Asset, PrimaryButton, StatusIcon } from "@/components/hosted/ui";
import { WebLayout } from "@/components/hosted/web";
import { useI18n } from "@/lib/i18n/client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  return (
    <Frame mode="web">
      <WebLayout left="hero">
        <Status mode="web" icon={<StatusIcon name="triangle-alert" size={62} />} title={t.errorTitle} body={t.errorBody}>
          <PrimaryButton flat onClick={reset} className="h-[57px] rounded-full text-[17px]">
            {t.reload}
            <Asset src="rotate-cw.svg" width={20} height={20} />
          </PrimaryButton>
        </Status>
      </WebLayout>
    </Frame>
  );
}
