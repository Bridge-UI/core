// ** External Imports
import { isUndefined } from "es-toolkit/compat";

// ** Local Imports
import type { SelectOption, SelectValue } from "@/Domain/select";
import { selectValuesEqual } from "@/Domain/select";

/**
 * An option displayed by a control group.
 */
export type ControlGroupOption = SelectOption;

/**
 * The selected values for a checkbox or switch group.
 */
export type ControlGroupSelection = SelectValue[];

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
 * Orders selected values to match the options and removes values without an option.
 */
export function normalizeControlGroupSelection(
  selection: ControlGroupSelection,
  options: ControlGroupOption[],
): ControlGroupSelection {
  return options
    .filter((option) => isControlGroupValueSelected(selection, option.value))
    .map((option) => option.value);
}

/**
 * Toggles a value while preserving the order of the options.
 */
export function toggleControlGroupValue(
  selection: ControlGroupSelection,
  value: SelectValue,
  options: ControlGroupOption[],
  max?: number,
): ControlGroupSelection {
  const normalized = normalizeControlGroupSelection(selection, options);
  const selected = new Set(normalized.map(String));
  const key = String(value);
  let limit = Number.POSITIVE_INFINITY;

  if (!isUndefined(max)) {
    limit = Math.max(0, Math.floor(max));
  }

  if (selected.has(key)) {
    selected.delete(key);
  } else if (selected.size < limit) {
    selected.add(key);
  }

  return options
    .filter((option) => selected.has(String(option.value)))
    .map((option) => option.value);
}

/**
 * Toggles all enabled options, respecting the maximum selection count.
 */
export function toggleAllControlGroupValues(
  selection: ControlGroupSelection,
  options: ControlGroupOption[],
  max?: number,
): ControlGroupSelection {
  const normalized = normalizeControlGroupSelection(selection, options);
  const enabled = options.filter((option) => !option.disabled);
  const allEnabledSelected = enabled.every((option) => {
    return isControlGroupValueSelected(normalized, option.value);
  });

  if (allEnabledSelected) {
    const enabledValues = new Set(
      enabled.map((option) => String(option.value)),
    );

    return normalized.filter((value) => !enabledValues.has(String(value)));
  }

  const selected = new Set(normalized.map(String));
  let limit = Number.POSITIVE_INFINITY;

  if (!isUndefined(max)) {
    limit = Math.max(0, Math.floor(max));
  }

  for (const option of enabled) {
    if (selected.size >= limit) {
      break;
    }

    selected.add(String(option.value));
  }

  return options
    .filter((option) => selected.has(String(option.value)))
    .map((option) => option.value);
}
