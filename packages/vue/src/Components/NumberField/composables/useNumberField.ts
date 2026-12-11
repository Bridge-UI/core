// ** External Imports
import { isNil, omit } from "es-toolkit/compat";
import { computed, type Ref } from "vue";

// ** Core Imports
import { stepNumberFieldValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { NumberFieldOwnProps } from "@/Components/NumberField/numberField.types";
import type { StepperFieldOwnProps } from "@/Components/StepperField/stepperField.types";

export type UseNumberFieldOptions = {
  onChange?: (value: number) => void;
};

/**
 * Holds the `NumberField` value and steps it; the `StepperField` it renders
 * owns the form chrome, the registry classes and the stepper controls.
 */
export function useNumberField(
  props: NumberFieldOwnProps,
  model: Ref<null | number | undefined>,
  options: UseNumberFieldOptions = {},
) {
  const step = computed(() => {
    return props.step ?? 1;
  });

  const currentValue = computed(() => {
    return model.value ?? undefined;
  });

  const stringModel = computed({
    get: () => {
      if (isNil(currentValue.value)) {
        return "";
      }

      return String(currentValue.value);
    },
    set: (raw: null | number | string | undefined) => {
      if (raw === "" || isNil(raw)) {
        model.value = undefined;

        return;
      }

      const parsed = Number(raw);

      if (!Number.isNaN(parsed)) {
        model.value = parsed;
        options.onChange?.(parsed);
      }
    },
  });

  const setValue = (next: number) => {
    model.value = next;
    options.onChange?.(next);
  };

  const stepBy = (direction: 1 | -1): boolean => {
    const next = stepNumberFieldValue({
      direction,
      min: props.min,
      max: props.max,
      step: step.value,
      value: currentValue.value,
    });

    if (isNil(next)) {
      return false;
    }

    setValue(next);

    return true;
  };

  const increment = (): boolean => {
    return stepBy(1);
  };

  const decrement = (): boolean => {
    return stepBy(-1);
  };

  const stepperFieldProps = computed(() => {
    const rest = omit(props, [
      "min",
      "max",
      "step",
      "modelValue",
      "defaultValue",
      "controlVariant",
    ]);

    return {
      ...rest,
      type: "number",
      min: props.min,
      max: props.max,
      step: step.value,
      onDecrement: decrement,
      onIncrement: increment,
      registryName: "NumberField" as const,
      controlVariant:
        props.controlVariant as StepperFieldOwnProps["controlVariant"],
    };
  });

  return {
    decrement,
    increment,
    stringModel,
    stepperFieldProps,
  };
}
