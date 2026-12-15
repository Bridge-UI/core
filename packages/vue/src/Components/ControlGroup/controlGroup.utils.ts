// ** External Imports
import clsx from "clsx";
import type { InputHTMLAttributes } from "vue";

// ** Core Imports
import {
  controlGroupOrientationProps,
  controlGroupVariantProps,
} from "@bridge-ui/core/Tokens";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  ControlGroupOrientation,
  ControlGroupVariant,
} from "@/Components/ControlGroup/controlGroup.types";

export function getControlGroupName(name: string | undefined, id: string) {
  return name ?? `bridge-control-group-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

export function getControlGroupOptionsClass(
  orientation: ControlGroupOrientation,
  columns: number | undefined,
  optionsClassName: string | undefined,
) {
  const hasMultipleColumns = Boolean(columns && columns > 1);

  return cn({
    "grid grid-cols-1 sm:grid-cols-[repeat(var(--bridge-control-group-columns),minmax(0,1fr))]":
      hasMultipleColumns,
    [controlGroupOrientationProps[orientation]]: !hasMultipleColumns,
    [clsx("gap-3", optionsClassName)]: true,
  });
}

export function getControlGroupOptionClass(
  variant: ControlGroupVariant,
  optionClassName: string | undefined,
) {
  return cn(controlGroupVariantProps[variant].option, optionClassName);
}

export function mergeControlGroupDescriptionIds(
  ...ids: Array<string | undefined>
) {
  const uniqueIds = new Set(
    ids.flatMap((id) => {
      return id?.split(/\s+/).filter(Boolean) ?? [];
    }),
  );

  if (uniqueIds.size > 0) {
    return [...uniqueIds].join(" ");
  }

  return undefined;
}

export function mergeControlGroupOptionProps<
  T extends { input?: Partial<InputHTMLAttributes> },
>(
  groupProps: T | undefined,
  props: T | undefined,
  description: string | undefined,
) {
  return {
    ...groupProps,
    ...props,
    input: {
      ...groupProps?.input,
      ...props?.input,
      "aria-describedby": mergeControlGroupDescriptionIds(
        description,
        groupProps?.input?.["aria-describedby"],
        props?.input?.["aria-describedby"],
      ),
    },
  };
}
