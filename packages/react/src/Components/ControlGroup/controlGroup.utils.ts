// ** External Imports
import clsx from "clsx";
import type { CSSProperties, InputHTMLAttributes } from "react";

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

export function getControlGroupDescriptionIds(
  customProps:
    | undefined
    | {
        input?: { "aria-describedby"?: string };
      },
  groupDescriptionId: string | undefined,
  optionDescriptionId: string | undefined,
  errorMessageId: string | undefined,
  showDescription: boolean,
  showError: boolean,
) {
  const ids = [
    customProps?.input?.["aria-describedby"],
    showDescription ? groupDescriptionId : undefined,
    optionDescriptionId,
    showError ? errorMessageId : undefined,
  ].filter(Boolean);

  if (ids.length > 0) {
    return ids.join(" ");
  }

  return undefined;
}

export function getControlGroupOptionsStyle(
  columns: number | undefined,
  style: undefined | CSSProperties,
): CSSProperties {
  if (!columns || columns < 1) {
    return style ?? {};
  }

  return {
    ...style,
    "--bridge-control-group-columns": Math.floor(columns),
  } as CSSProperties;
}

export function mergeControlGroupDescriptionIds(
  ...ids: Array<string | undefined>
) {
  const uniqueIds = [...new Set(ids.filter(Boolean))];

  if (uniqueIds.length > 0) {
    return uniqueIds.join(" ");
  }

  return undefined;
}

export function mergeControlGroupOptionProps<
  T extends { input?: InputHTMLAttributes<HTMLInputElement> },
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
