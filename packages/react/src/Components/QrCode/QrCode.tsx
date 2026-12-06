// ** Local Imports
import { Button } from "@/Components/Button";
import type { QrCodeProps } from "@/Components/QrCode";
import { useQrCode } from "@/Components/QrCode";
import { Skeleton } from "@/Components/Skeleton";
import { hasNamedSlot } from "@/Utils";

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
        {isLoading && hasNamedSlot(slots, "loading") && slots?.loading}

        {isLoading && !hasNamedSlot(slots, "loading") && (
          <Skeleton {...skeletonBind} />
        )}

        {!isLoading && (
          <svg {...svgBind}>
            <path {...pathBind} />
          </svg>
        )}

        {!isLoading && hasIcon && <img {...iconBind} />}
      </div>

      <div {...overlayBind}>
        {isExpired && hasNamedSlot(slots, "expired") && slots?.expired}

        {isExpired && !hasNamedSlot(slots, "expired") && (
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
