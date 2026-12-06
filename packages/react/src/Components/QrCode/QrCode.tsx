// ** Local Imports
import { Button } from "@/Components/Button";
import type { QrCodeProps } from "@/Components/QrCode";
import { useQrCode } from "@/Components/QrCode";
import { Skeleton } from "@/Components/Skeleton";

function QrCode(props: QrCodeProps) {
  const {
    slots,
    hasIcon,
    svgBind,
    rootBind,
    codeBind,
    pathBind,
    iconBind,
    isLoading,
    isExpired,
    showRefresh,
    overlayBind,
    skeletonBind,
    hasLoadingSlot,
    hasExpiredSlot,
    expiredMessage,
    refreshButtonBind,
  } = useQrCode(props, {
    size: 160,
    rounded: "xl",
    color: "#000",
    bordered: true,
    errorLevel: "M",
    status: "active",
    background: "#fff",
  });

  return (
    <div {...rootBind}>
      <div {...codeBind}>
        {isLoading && hasLoadingSlot && slots?.loading}

        {isLoading && !hasLoadingSlot && <Skeleton {...skeletonBind} />}

        {!isLoading && (
          <svg {...svgBind}>
            <path {...pathBind} />
          </svg>
        )}

        {!isLoading && hasIcon && <img {...iconBind} />}
      </div>

      <div {...overlayBind}>
        {isExpired && hasExpiredSlot && slots?.expired}

        {isExpired && !hasExpiredSlot && (
          <>
            <span>{expiredMessage}</span>

            {showRefresh && <Button {...refreshButtonBind} />}
          </>
        )}
      </div>
    </div>
  );
}

export default QrCode;
