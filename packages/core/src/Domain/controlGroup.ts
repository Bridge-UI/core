// ** External Imports
import { isNumber, isString } from "es-toolkit";
import { isNil, isUndefined, sortBy } from "es-toolkit/compat";

// ** Local Imports
import type { SelectValue } from "@/Domain/select";
import { selectValuesEqual } from "@/Domain/select";
import { joinIdRefs } from "@/Utils/merge";

/**
 * The selected values for a checkbox or switch group.
 */
export type ControlGroupSelection = SelectValue[];

/**
 * The visual style of a grouped control.
 */
export type ControlGroupVariant = "card" | "default";

/**
 * Props that a control can inherit from its group.
 */
export interface ControlGroupInheritedProps {
  color?: unknown;
  customProps?: { input?: { "aria-describedby"?: string } };
  disabled?: boolean;
  readonly?: boolean;
  size?: unknown;
  variant?: ControlGroupVariant;
}

/**
 * Group state shared with the controls.
 */
export interface ControlGroupInheritedState<
  TProps extends ControlGroupInheritedProps,
> {
  ariaDescribedBy?: string;
  color?: TProps["color"];
  disabled: boolean;
  readonly: boolean;
  size?: TProps["size"];
  variant?: ControlGroupVariant;
}

/**
 * State that every group shares with its controls.
 */
export interface ControlGroupContextBase<TColor, TSize> {
  /**
   * The IDs of elements that describe the control group.
   */
  ariaDescribedBy?: string;

  /**
   * The color inherited by child controls.
   */
  color?: TColor;

  /**
   * Whether the group is disabled.
   */
  disabled: boolean;

  /**
   * Whether the group is invalid.
   */
  error: boolean;

  /**
   * The name shared by the child inputs.
   */
  name: string;

  /**
   * Whether the group value is read-only.
   */
  readonly: boolean;

  /**
   * The size inherited by child controls.
   */
  size?: TSize;

  /**
   * The visual variant applied to child options.
   */
  variant?: ControlGroupVariant;
}

/**
 * Selection shared by the groups that hold several values.
 */
export interface ControlGroupSelectionState {
  /**
   * Checks whether the group disables an option.
   */
  isOptionDisabled: (value: SelectValue) => boolean;

  /**
   * Checks whether an option is selected.
   */
  isSelected: (value: SelectValue) => boolean;

  /**
   * Updates an option's selected state from its input.
   */
  onToggle: (value: SelectValue, input: HTMLInputElement) => void;

  /**
   * The currently selected values.
   */
  value: SelectValue[];
}

/**
 * Returns the name shared by the inputs of a group, generated from `id` when
 * `name` is not set.
 */
export function getControlGroupName(name: string | undefined, id: string) {
  return name ?? `bridge-control-group-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/**
 * Returns `value` when it can identify an option in a group.
 */
export function resolveControlGroupValue(
  value: unknown,
): undefined | SelectValue {
  if (isNumber(value) || isString(value)) {
    return value;
  }

  return undefined;
}

/**
 * Merges the state of a group into the props of a control. The control's own
 * appearance wins, and either side can disable it or make it read-only. State
 * that neither side sets stays unset, so the configured defaults apply.
 */
export function inheritControlGroupProps<
  TProps extends ControlGroupInheritedProps,
>(props: TProps, group: ControlGroupInheritedState<TProps>): TProps {
  return {
    ...props,
    size: props.size ?? group.size,
    color: props.color ?? group.color,
    variant: props.variant ?? group.variant,
    disabled: group.disabled || props.disabled,
    readonly: group.readonly || props.readonly,
    customProps: {
      ...props.customProps,
      input: {
        ...props.customProps?.input,
        "aria-describedby": joinIdRefs(
          group.ariaDescribedBy,
          props.customProps?.input?.["aria-describedby"],
        ),
      },
    },
  };
}

/**
 * Whether an option value is present in a control group selection.
 */
export function isControlGroupValueSelected(
  selection: ControlGroupSelection,
  value: SelectValue,
) {
  return selection.some((selected) => {
    return selectValuesEqual(selected, value);
  });
}

/**
 * Whether a selection holds the maximum number of values. Every value counts,
 * including the ones without a rendered option.
 */
export function isControlGroupLimitReached(
  selection: ControlGroupSelection,
  max?: number,
) {
  if (isUndefined(max)) {
    return false;
  }

  return selection.length >= Math.max(0, Math.floor(max));
}

/**
 * Returns the group that contains `input`. The element of a group holds the name
 * of its inputs, so groups of other controls in between are skipped.
 */
function getControlGroupRoot(input: HTMLInputElement) {
  let root = input.closest("[data-bridge-control-group]");

  while (
    root &&
    root.getAttribute("data-bridge-control-group") !== input.name
  ) {
    root = root.parentElement?.closest("[data-bridge-control-group]") ?? null;
  }

  return root;
}

/**
 * Returns the inputs that share the group and the name of `input`, in the order
 * they are rendered.
 */
function getControlGroupInputs(input: HTMLInputElement) {
  const root = getControlGroupRoot(input);

  if (!root) {
    return [];
  }

  return Array.from(root.querySelectorAll("input")).filter((element) => {
    return element.name === input.name;
  });
}

/**
 * Orders a selection to match the rendered options of the group that contains
 * `input`. Values without a rendered option are kept at the end, in their
 * current order.
 */
export function orderControlGroupSelection(
  selection: ControlGroupSelection,
  input: HTMLInputElement,
): ControlGroupSelection {
  const rendered = getControlGroupInputs(input).map((element) => {
    return element.value;
  });

  return sortBy(selection, (value) => {
    const index = rendered.indexOf(String(value));

    if (index < 0) {
      return rendered.length;
    }

    return index;
  });
}

/**
 * Adds or removes the value of `input`, keeping the selected values without a
 * rendered option. Returns the same selection when nothing changes, as when it
 * already holds `max` values.
 */
export function toggleControlGroupValue(
  selection: ControlGroupSelection,
  value: SelectValue,
  input: HTMLInputElement,
  max?: number,
): ControlGroupSelection {
  if (isControlGroupValueSelected(selection, value) === input.checked) {
    return selection;
  }

  if (!input.checked) {
    const remaining = selection.filter((selected) => {
      return !selectValuesEqual(selected, value);
    });

    return orderControlGroupSelection(remaining, input);
  }

  if (isControlGroupLimitReached(selection, max)) {
    return selection;
  }

  return orderControlGroupSelection([...selection, value], input);
}

/**
 * Sets the native checked state of every radio in the group of `input` to match
 * `value`. The browser changes it on click even when the new value is rejected.
 */
export function syncControlGroupRadios(
  input: HTMLInputElement,
  value: null | undefined | SelectValue,
) {
  getControlGroupInputs(input).forEach((element) => {
    element.checked = !isNil(value) && selectValuesEqual(element.value, value);
  });
}
