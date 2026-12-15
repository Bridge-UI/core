// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useCallback, useState } from "react";

export function useControlGroupState<TValue>(
  value: TValue | undefined,
  defaultValue: TValue,
  onChange?: (value: TValue) => void,
) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const controlled = !isUndefined(value);
  const currentValue = controlled ? value : uncontrolledValue;

  const setValue = useCallback(
    (nextValue: TValue) => {
      if (!controlled) {
        setUncontrolledValue(nextValue);
      }

      onChange?.(nextValue);
    },
    [onChange, controlled],
  );

  return { setValue, currentValue };
}
