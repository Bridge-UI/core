// ** External Imports
import { isEmpty, isNaN, isNil, isNumber, isString } from "es-toolkit/compat";
import type { ChangeEvent } from "react";
import { useCallback, useRef, useState } from "react";

// ** Core Imports
import { stepNumberFieldValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { NumberFieldProps } from "@/Components/NumberField/numberField.types";
import type { StepperFieldProps } from "@/Components/StepperField/stepperField.types";
import { derived } from "@/Utils";

function toNumericValue(
  raw: NumberFieldProps["value"] | NumberFieldProps["defaultValue"],
): number | undefined {
  if (isNil(raw)) {
    return undefined;
  }

  if (isNumber(raw)) {
    return isNaN(raw) ? undefined : raw;
  }

  if (isString(raw)) {
    if (isEmpty(raw)) {
      return undefined;
    }

    const parsed = Number(raw);

    return isNaN(parsed) ? undefined : parsed;
  }

  return undefined;
}

/**
 * Holds the `NumberField` value and steps it; the `StepperField` it renders
 * owns the form chrome, the registry classes and the stepper controls.
 */
export function useNumberField(props: NumberFieldProps) {
  const {
    min,
    max,
    value,
    onChange,
    step = 1,
    defaultValue,
    controlVariant,
    ...stepperProps
  } = props;

  const [internalValue, setInternalValue] = useState<number | undefined>(() => {
    return toNumericValue(defaultValue);
  });

  const controlledValue = toNumericValue(value);
  const currentValue = controlledValue ?? internalValue;

  const currentValueRef = useRef(currentValue);
  currentValueRef.current = currentValue;

  const setValue = useCallback(
    (next: number) => {
      currentValueRef.current = next;

      if (isNil(controlledValue)) {
        setInternalValue(next);
      }

      onChange?.(next);
    },
    [onChange, controlledValue],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const raw = event.target.value;

      if (raw === "") {
        if (isNil(controlledValue)) {
          setInternalValue(undefined);
        }

        return;
      }

      const parsed = Number(raw);

      if (isNaN(parsed)) {
        return;
      }

      setValue(parsed);
    },
    [setValue, controlledValue],
  );

  const stepBy = useCallback(
    (direction: 1 | -1): boolean => {
      const next = stepNumberFieldValue({
        min,
        max,
        step,
        direction,
        value: currentValueRef.current,
      });

      if (isNil(next)) {
        return false;
      }

      setValue(next);

      return true;
    },
    [max, min, step, setValue],
  );

  const increment = useCallback((): boolean => {
    return stepBy(1);
  }, [stepBy]);

  const decrement = useCallback((): boolean => {
    return stepBy(-1);
  }, [stepBy]);

  const stepperFieldProps = derived((): StepperFieldProps => {
    return {
      ...stepperProps,
      min,
      max,
      step,
      type: "number",
      onChange: handleChange,
      onDecrement: decrement,
      onIncrement: increment,
      registryName: "NumberField",
      value: isNil(currentValue) ? "" : String(currentValue),
      controlVariant: controlVariant as StepperFieldProps["controlVariant"],
    };
  });

  return {
    decrement,
    increment,
    stepperFieldProps,
  };
}
