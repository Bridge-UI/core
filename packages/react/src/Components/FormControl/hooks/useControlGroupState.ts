// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";

// ** Local Imports
import { derived } from "@/Utils";

/**
 * Holds the value of a group, controlled by `value` when it is set.
 */
export function useControlGroupState<TValue>(
  value: TValue | undefined,
  defaultValue: TValue,
  onChange?: (value: TValue) => void,
) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const [, refresh] = useReducer((count: number) => count + 1, 0);

  /**
   * Value of an update that was not rendered yet, for the updates made after it
   * in the same event.
   */
  const pendingValue = useRef<null | { value: TValue }>(null);

  const currentValue = derived(() => {
    if (isUndefined(value)) {
      return uncontrolledValue;
    }

    return value;
  });

  // The rendered value is the accepted one, even when it did not change.
  useEffect(() => {
    pendingValue.current = null;
  });

  const updateValue = useCallback(
    (getNextValue: (previous: TValue) => TValue) => {
      const pending = pendingValue.current;
      const previous = pending ? pending.value : currentValue;
      const nextValue = getNextValue(previous);

      if (nextValue === previous) {
        return;
      }

      pendingValue.current = { value: nextValue };

      // Renders the group when the parent rejects the change.
      refresh();

      if (isUndefined(value)) {
        setUncontrolledValue(nextValue);
      }

      onChange?.(nextValue);
    },
    [value, onChange, currentValue],
  );

  return { updateValue, currentValue };
}
