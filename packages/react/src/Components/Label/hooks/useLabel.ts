// ** External Imports
import { get, omit } from "es-toolkit/compat";
import { useMemo } from "react";

// ** Core Imports
import { labelSizeProps as sizeProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  LabelClasses,
  LabelOwnProps,
  LabelProps,
} from "@/Components/Label/label.types";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const labelBridgeKeys = [
  "size",
  "error",
  "classes",
  "required",
] as const satisfies readonly (keyof LabelOwnProps)[];

type LabelLibDefaults = LibDefaultsShape<LabelOwnProps, "size">;

type LabelMerged = MergeLibDefaults<LabelOwnProps, LabelLibDefaults>;

export function useLabel(props: LabelProps, libDefaults: LabelLibDefaults) {
  const { componentProps, inheritedAttrs } = splitComponentProps<
    LabelProps,
    typeof labelBridgeKeys
  >({
    props,
    bridgeKeys: labelBridgeKeys,
  });

  const { merged, entry: bridgeLabel } = useBridgeUIComponent<
    LabelMerged,
    "Label"
  >({
    libDefaults,
    props: componentProps,
    componentName: "Label",
  });

  const children = derived(() => {
    return props.children;
  });

  const rootInheritedAttrs = derived(() => {
    return omit(inheritedAttrs, ["children"]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<LabelClasses>({
    entry: bridgeLabel,
    props: componentProps,
  });

  const sizeClass = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeLabel?.tokens?.size,
    );

    return get(classes, merged.size);
  }, [merged.size, bridgeLabel?.tokens?.size]);

  const requiredBind = derived(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "text-error-500 dark:text-error-500 select-none": true,
        [mergedClasses.required ?? ""]: true,
      }),
    );
  });

  const rootBind = derived(() => {
    return mergePartBind(
      {},
      rootInheritedAttrs,
      cn({
        "inline-flex items-center gap-x-0.5 font-medium": true,
        "text-dark-700 dark:text-dark-300": !merged.error,
        "text-error-600 dark:text-error-400": merged.error,
        [sizeClass ?? ""]: true,
        "leading-none": true,
        [mergedClasses.root ?? ""]: true,
      }),
    );
  });

  return {
    merged,
    children,
    rootBind,
    requiredBind,
  };
}
