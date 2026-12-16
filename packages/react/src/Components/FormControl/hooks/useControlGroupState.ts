// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useCallback, useRef, useState } from "react";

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

  /**
   * Latest uncontrolled value, for updates made before the next render.
   */
  const latestValue = useRef(defaultValue);

  const currentValue = derived(() => {
    if (isUndefined(value)) {
      return uncontrolledValue;
    }

    return value;
  });

  const updateValue = useCallback(
    (getNextValue: (previous: TValue) => TValue) => {
      const previous = isUndefined(value) ? latestValue.current : value;
      const nextValue = getNextValue(previous);

      if (nextValue === previous) {
        return;
      }

      if (isUndefined(value)) {
        latestValue.current = nextValue;
        setUncontrolledValue(nextValue);
      }

      onChange?.(nextValue);
    },
    [value, onChange],
  );

  return { updateValue, currentValue };
}
