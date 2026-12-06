// ** External Imports
import { get, isEmpty, isNil, omit } from "es-toolkit/compat";
import { useMemo, type MouseEvent } from "react";

// ** Core Imports
import {
  buildQrCodePath,
  encodeQrCode,
  getQrCodeLayout,
  resolveQrCodeStatus,
} from "@bridge-ui/core/Domain";
import { qrCodeRoundedProps as roundedProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n/useI18nAdapter";
import type {
  QrCodeClasses,
  QrCodeOwnProps,
  QrCodeProps,
} from "@/Components/QrCode/qrCode.types";
import {
  derived,
  hasNamedSlot,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const qrCodeBridgeKeys = [
  "icon",
  "size",
  "color",
  "label",
  "value",
  "status",
  "classes",
  "rounded",
  "bordered",
  "iconSize",
  "background",
  "errorLevel",
  "customProps",
] as const satisfies readonly (keyof QrCodeOwnProps)[];

type QrCodeLibDefaults = LibDefaultsShape<
  QrCodeOwnProps,
  | "size"
  | "color"
  | "status"
  | "rounded"
  | "bordered"
  | "background"
  | "errorLevel"
>;

type QrCodeMerged = MergeLibDefaults<QrCodeOwnProps, QrCodeLibDefaults>;

export function useQrCode(props: QrCodeProps, libDefaults: QrCodeLibDefaults) {
  const resolve = useResolveMessage();

  const { componentProps, inheritedAttrs } = splitComponentProps<
    QrCodeProps,
    typeof qrCodeBridgeKeys
  >({
    props,
    bridgeKeys: qrCodeBridgeKeys,
  });

  const { merged, entry: bridgeQrCode } = useBridgeUIComponent<
    QrCodeMerged,
    "QrCode"
  >({
    libDefaults,
    props: componentProps,
    componentName: "QrCode",
  });

  const slots = derived(() => {
    return props.slots;
  });

  const onRefresh = derived(() => {
    return props.onRefresh;
  });

  const customProps = derived(() => {
    return merged.customProps;
  });

  const rootInheritedAttrs = derived(() => {
    return omit(inheritedAttrs, ["slots", "onRefresh"]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<QrCodeClasses>({
    entry: bridgeQrCode,
    props: componentProps,
  });

  const status = derived(() => {
    return resolveQrCodeStatus(merged.value, merged.status);
  });

  const hasIcon = derived(() => {
    return !isNil(merged.icon) && !isEmpty(merged.icon);
  });

  const matrix = useMemo(() => {
    return encodeQrCode(merged.value, merged.errorLevel);
  }, [merged.value, merged.errorLevel]);

  const layout = useMemo(() => {
    return getQrCodeLayout({
      size: merged.size,
      count: matrix?.count ?? 0,
      iconSize: hasIcon ? merged.iconSize : 0,
    });
  }, [merged.size, merged.iconSize, matrix?.count, hasIcon]);

  const path = useMemo(() => {
    if (isNil(matrix)) {
      return "";
    }

    return buildQrCodePath(matrix, layout.excavation);
  }, [matrix, layout.excavation]);

  const roundedClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeQrCode?.tokens?.rounded,
    );

    return get(classes, merged.rounded);
  }, [merged.rounded, bridgeQrCode?.tokens?.rounded]);

  const isLoading = status === "loading";

  const isExpired = status === "expired";

  const showRefresh = isExpired && !isNil(onRefresh);

  const expiredMessage = resolve("Code expired");

  const refreshLabel = resolve("Refresh");

  const hasLoadingSlot = hasNamedSlot(slots, "loading");

  const hasExpiredSlot = hasNamedSlot(slots, "expired");

  const rootBind = derived(() => {
    return mergePartBind(
      customProps?.root,
      {
        ...rootInheritedAttrs,
        style: {
          padding: layout.quietZone,
          background: merged.background,
          ...rootInheritedAttrs.style,
        },
      },
      cn({
        "relative inline-block shrink-0 overflow-hidden": true,
        "border border-dark-200 dark:border-dark-600": merged.bordered,
        [roundedClass ?? ""]: true,
        [mergedClasses.root ?? ""]: true,
      }),
    );
  });

  const codeBind = derived(() => {
    return mergePartBind(
      customProps?.code,
      {
        role: "img",
        "aria-label": merged.label,
        "aria-busy": isLoading || undefined,
        style: { width: layout.size, height: layout.size },
      },
      cn({
        "relative block transition-[opacity,filter] duration-200": true,
        "opacity-15 blur-[2px]": isExpired,
        [mergedClasses.code ?? ""]: true,
      }),
    );
  });

  const svgBind = derived(() => {
    const count = matrix?.count ?? 0;

    return {
      width: "100%",
      height: "100%",
      focusable: "false",
      className: "block",
      "aria-hidden": true,
      shapeRendering: "crispEdges",
      viewBox: `0 0 ${count} ${count}`,
    } as const;
  });

  const pathBind = derived(() => {
    return { d: path, fill: merged.color };
  });

  const iconBind = derived(() => {
    return mergePartBind(
      customProps?.icon,
      {
        alt: "",
        src: merged.icon,
        "aria-hidden": true,
        style: { width: layout.iconSize, height: layout.iconSize },
      },
      cn({
        "absolute top-1/2 left-1/2 -translate-1/2 object-contain": true,
        [mergedClasses.icon ?? ""]: true,
      }),
    );
  });

  const skeletonBind = derived(() => {
    return {
      rounded: "md" as const,
      ...customProps?.skeleton,
      className: cn(
        "size-full dark:bg-dark-200",
        mergedClasses.skeleton,
        customProps?.skeleton?.className,
      ),
    };
  });

  const overlayBind = derived(() => {
    return mergePartBind(
      customProps?.overlay,
      { "aria-live": "polite" as const },
      cn({
        "absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center text-sm font-medium text-dark-900": true,
        "pointer-events-none": !isExpired,
        [mergedClasses.overlay ?? ""]: true,
      }),
    );
  });

  const refreshButtonBind = derived(() => {
    const custom = customProps?.refreshButton;

    return {
      text: refreshLabel,
      size: "sm" as const,
      type: "button" as const,
      startIcon: "refresh" as const,
      ...custom,
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        custom?.onClick?.(event);

        if (!event.defaultPrevented) {
          onRefresh?.();
        }
      },
    };
  });

  return {
    slots,
    merged,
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
  };
}
