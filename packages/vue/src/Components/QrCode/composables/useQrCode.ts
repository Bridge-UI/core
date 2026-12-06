// ** External Imports
import { get, isEmpty, isNil } from "es-toolkit/compat";
import {
  computed,
  getCurrentInstance,
  useAttrs,
  useSlots,
  type SetupContext,
  type StyleValue,
  type SVGAttributes,
} from "vue";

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
  QrCodeEmits,
  QrCodeProps,
} from "@/Components/QrCode/qrCode.types";
import {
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
] as const satisfies readonly (keyof QrCodeProps)[];

type QrCodeLibDefaults = LibDefaultsShape<
  QrCodeProps,
  | "size"
  | "color"
  | "status"
  | "rounded"
  | "bordered"
  | "background"
  | "errorLevel"
>;

type QrCodeMerged = MergeLibDefaults<QrCodeProps, QrCodeLibDefaults>;

export function useQrCode(
  props: QrCodeProps,
  libDefaults: QrCodeLibDefaults,
  emit: SetupContext<QrCodeEmits>["emit"],
) {
  const attrs = useAttrs();
  const slots = useSlots();
  const instance = getCurrentInstance();
  const resolve = useResolveMessage();

  const split = computed(() => {
    return splitComponentProps<QrCodeProps, typeof qrCodeBridgeKeys>({
      bridgeKeys: qrCodeBridgeKeys,
      props: { ...attrs, ...props },
    });
  });

  const { merged, entry: bridgeQrCode } = useBridgeUIComponent<
    QrCodeMerged,
    "QrCode"
  >({
    libDefaults,
    componentName: "QrCode",
    props: () => split.value.componentProps,
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<QrCodeClasses>({
    entry: bridgeQrCode,
    props: () => split.value.componentProps,
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const status = computed(() => {
    return resolveQrCodeStatus(merged.value.value, merged.value.status);
  });

  const isLoading = computed(() => {
    return status.value === "loading";
  });

  const isExpired = computed(() => {
    return status.value === "expired";
  });

  const hasIcon = computed(() => {
    return !isNil(merged.value.icon) && !isEmpty(merged.value.icon);
  });

  const hasRefreshListener = computed(() => {
    const vnodeProps = instance?.vnode.props;

    if (isNil(vnodeProps)) {
      return false;
    }

    return "onRefresh" in vnodeProps || "onRefreshOnce" in vnodeProps;
  });

  const showRefresh = computed(() => {
    return isExpired.value && hasRefreshListener.value;
  });

  const hasLoadingSlot = computed(() => {
    return hasNamedSlot(slots, "loading");
  });

  const hasExpiredSlot = computed(() => {
    return hasNamedSlot(slots, "expired");
  });

  const expiredMessage = computed(() => {
    return resolve("Code expired");
  });

  const matrix = computed(() => {
    return encodeQrCode(merged.value.value, merged.value.errorLevel);
  });

  const layout = computed(() => {
    return getQrCodeLayout({
      size: merged.value.size,
      count: matrix.value?.count ?? 0,
      iconSize: hasIcon.value ? merged.value.iconSize : 0,
    });
  });

  const path = computed(() => {
    if (isNil(matrix.value)) {
      return "";
    }

    return buildQrCodePath(matrix.value, layout.value.excavation);
  });

  const roundedClass = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeQrCode.value?.tokens?.rounded,
    );

    return get(classes, merged.value.rounded);
  });

  function handleRefresh() {
    emit("refresh");
  }

  const rootBind = computed(() => {
    const { style, ...inheritedAttrs } = split.value.inheritedAttrs as {
      style?: StyleValue;
    };

    return mergePartBind(
      customProps.value?.root,
      {
        ...inheritedAttrs,
        style: [
          style,
          {
            background: merged.value.background,
            padding: `${layout.value.quietZone}px`,
          },
        ] as StyleValue,
      },
      cn({
        "relative inline-block shrink-0 overflow-hidden": true,
        "border border-dark-200 dark:border-dark-600": merged.value.bordered,
        [roundedClass.value ?? ""]: true,
        [mergedClasses.value.root ?? ""]: true,
      }),
    );
  });

  const codeBind = computed(() => {
    return mergePartBind(
      customProps.value?.code,
      {
        role: "img",
        "aria-label": merged.value.label,
        "aria-busy": isLoading.value || undefined,
        style: {
          width: `${layout.value.size}px`,
          height: `${layout.value.size}px`,
        },
      },
      cn({
        "relative block transition-[opacity,filter] duration-200": true,
        "opacity-15 blur-[2px]": isExpired.value,
        [mergedClasses.value.code ?? ""]: true,
      }),
    );
  });

  const svgBind = computed((): SVGAttributes => {
    const count = matrix.value?.count ?? 0;

    return {
      width: "100%",
      class: "block",
      height: "100%",
      focusable: "false",
      "aria-hidden": "true",
      "shape-rendering": "crispEdges",
      viewBox: `0 0 ${count} ${count}`,
    };
  });

  const pathBind = computed(() => {
    return { d: path.value, fill: merged.value.color };
  });

  const iconBind = computed(() => {
    return mergePartBind(
      customProps.value?.icon,
      {
        alt: "",
        src: merged.value.icon,
        "aria-hidden": "true" as const,
        style: {
          width: `${layout.value.iconSize}px`,
          height: `${layout.value.iconSize}px`,
        },
      },
      cn({
        "absolute top-1/2 left-1/2 -translate-1/2 object-contain": true,
        [mergedClasses.value.icon ?? ""]: true,
      }),
    );
  });

  const skeletonBind = computed(() => {
    return {
      rounded: "md" as const,
      ...customProps.value?.skeleton,
      class: cn(
        "size-full dark:bg-dark-200",
        mergedClasses.value.skeleton,
        customProps.value?.skeleton?.class as string | undefined,
      ),
    };
  });

  const overlayBind = computed(() => {
    return mergePartBind(
      customProps.value?.overlay,
      { "aria-live": "polite" as const },
      cn({
        "absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center text-sm font-medium text-dark-900": true,
        "pointer-events-none": !isExpired.value,
        [mergedClasses.value.overlay ?? ""]: true,
      }),
    );
  });

  const refreshButtonBind = computed(() => {
    return {
      size: "sm" as const,
      type: "button" as const,
      text: resolve("Refresh"),
      startIcon: "refresh" as const,
      ...customProps.value?.refreshButton,
    };
  });

  return {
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
    handleRefresh,
    hasLoadingSlot,
    hasExpiredSlot,
    expiredMessage,
    refreshButtonBind,
  };
}
