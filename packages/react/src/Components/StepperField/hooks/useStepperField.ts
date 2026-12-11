// ** External Imports
import { get } from "es-toolkit/compat";
import type { KeyboardEvent } from "react";
import { useCallback, useMemo } from "react";

// ** Core Imports
import {
  getNumberFieldStepper,
  resolveNumberFieldStepperIconSize,
} from "@bridge-ui/core/Domain";
import { numberFieldControlVariantProps as controlVariantProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  mergeBridgeUILayeredClasses,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useFormField } from "@/Components/FormField/hooks/useFormField";
import type {
  StepperFieldClasses,
  StepperFieldProps,
} from "@/Components/StepperField/stepperField.types";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

type StepperFieldRegistryProps = Pick<
  StepperFieldProps,
  "classes" | "controlVariant"
>;

type StepperFieldLibDefaults = LibDefaultsShape<
  StepperFieldRegistryProps,
  "controlVariant"
>;

type StepperFieldMerged = MergeLibDefaults<
  StepperFieldRegistryProps,
  StepperFieldLibDefaults
>;

/**
 * Composes `StepperField` form chrome, input bind, registry classes, and the
 * increment / decrement controls. The value stays with the caller.
 */
export function useStepperField(props: StepperFieldProps) {
  const {
    slots,
    classes,
    customProps,
    onDecrement,
    onIncrement,
    registryName = "StepperField",
    controlVariant: controlVariantProp,
    ...formFieldProps
  } = props;

  const registryProps = useMemo((): StepperFieldRegistryProps => {
    return {
      classes,
      controlVariant: controlVariantProp,
    };
  }, [classes, controlVariantProp]);

  const { entry, merged: stepperFieldMerged } = useBridgeUIComponent<
    StepperFieldMerged,
    "NumberField" | "StepperField"
  >({
    chrome: "FormField",
    props: registryProps,
    componentName: registryName,
    libDefaults: {
      controlVariant: "stacked",
    },
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<StepperFieldClasses>({
    entry,
    props: registryProps,
  });

  const controlVariant = stepperFieldMerged.controlVariant ?? "stacked";

  const controlVariantClasses = useMemo(() => {
    return mergeBridgeUILayeredClasses(
      controlVariantProps,
      entry?.tokens?.controlVariant,
    );
  }, [entry?.tokens?.controlVariant]);

  const controlVariantItem = derived(() => {
    return (
      get(controlVariantClasses, controlVariant) ?? controlVariantProps.stacked
    );
  });

  const stepper = getNumberFieldStepper(controlVariant);

  const steppersLocked = derived(() => {
    return Boolean(props.disabled || props.readonly);
  });

  const increment = useCallback((): boolean => {
    return onIncrement?.() !== false;
  }, [onIncrement]);

  const decrement = useCallback((): boolean => {
    return onDecrement?.() !== false;
  }, [onDecrement]);

  /**
   * A number input steps on the arrow keys by itself; any other input steps
   * through the callbacks, after the caller's own keydown handler, which can
   * cancel the step with `preventDefault()`.
   */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (
        steppersLocked ||
        event.defaultPrevented ||
        formFieldProps.type === "number"
      ) {
        return;
      }

      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();

        if (event.key === "ArrowUp") {
          increment();
        } else {
          decrement();
        }
      }
    },
    [decrement, increment, steppersLocked, formFieldProps.type],
  );

  const formField = useFormField(
    {
      ...formFieldProps,
      slots,
      customProps,
      showErrorIcon: false,
      classes: mergedClasses,
    },
    {
      size: "md",
      rounded: "md",
      color: "primary",
      variant: "outline",
      showErrorIcon: false,
    },
    {
      componentName: registryName,
      reservedSlots: () => (stepper.isSplit ? ["start", "end"] : ["end"]),
    },
  );

  const stepperIconSize = resolveNumberFieldStepperIconSize(
    formField.merged.size,
    controlVariant,
  );

  const inputBind = derived(() => {
    const bind = mergePartBind(
      formField.inputBind,
      {},
      cn({
        "appearance:textfield [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none": true,
      }),
    );

    return {
      ...bind,
      onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
        bind.onKeyDown?.(event);
        handleKeyDown(event);
      },
    };
  });

  return {
    decrement,
    formField,
    increment,
    inputBind,
    mergedClasses,
    steppersLocked,
    stepperIconSize,
    controlVariantItem,
    isSplit: stepper.isSplit,
    decrementIcon: stepper.decrementIcon,
    incrementIcon: stepper.incrementIcon,
    incrementFirst: stepper.incrementFirst,
  };
}
