// ** External Imports
import { useCallback, useState } from "react";

export function useControlGroupState<TValue>(
  value: TValue | undefined,
  defaultValue: TValue,
  onChange?: (value: TValue) => void,
) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const controlled = value !== undefined;
  const currentValue = controlled ? value : uncontrolledValue;

  const setValue = useCallback(
    (nextValue: TValue) => {
      if (!controlled) {
        setUncontrolledValue(nextValue);
      }

      onChange?.(nextValue);
    },
    [controlled, onChange],
  );

  return { setValue, currentValue };
}
