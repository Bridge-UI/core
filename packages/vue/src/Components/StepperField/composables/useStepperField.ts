// ** External Imports
import { get } from "es-toolkit/compat";
import { computed, mergeProps, useAttrs } from "vue";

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
import { useFormField } from "@/Components/FormField/composables/useFormField";
import type {
  StepperFieldClasses,
  StepperFieldOwnProps,
} from "@/Components/StepperField/stepperField.types";
import {
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

type StepperFieldRegistryProps = Pick<
  StepperFieldOwnProps,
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
export function useStepperField(props: StepperFieldOwnProps) {
  const attrs = useAttrs();

  const registryName = props.registryName ?? "StepperField";

  const registryProps = computed((): StepperFieldRegistryProps => {
    return {
      classes: props.classes,
      controlVariant: props.controlVariant,
    };
  });

  const { entry, merged: stepperFieldMerged } = useBridgeUIComponent<
    StepperFieldMerged,
    "NumberField" | "StepperField"
  >({
    chrome: "FormField",
    componentName: registryName,
    props: () => registryProps.value,
    libDefaults: {
      controlVariant: "stacked",
    },
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<StepperFieldClasses>({
    entry,
    props: () => registryProps.value,
  });

  const controlVariant = computed(() => {
    return stepperFieldMerged.value.controlVariant ?? "stacked";
  });

  const stepper = computed(() => {
    return getNumberFieldStepper(controlVariant.value);
  });

  const controlVariantItem = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      controlVariantProps,
      entry.value?.tokens?.controlVariant,
    );

    return get(classes, controlVariant.value) ?? controlVariantProps.stacked;
  });

  const formField = useFormField(
    () => {
      const {
        classes: _classes,
        onDecrement: _onDecrement,
        onIncrement: _onIncrement,
        registryName: _registryName,
        controlVariant: _controlVariant,
        ...rest
      } = props;

      return {
        ...attrs,
        ...rest,
        showErrorIcon: false,
        classes: mergedClasses.value,
      };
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
      reservedSlots: () => {
        return stepper.value.isSplit ? ["start", "end"] : ["end"];
      },
    },
  );

  const stepperIconSize = computed(() => {
    return resolveNumberFieldStepperIconSize(
      formField.merged.value.size,
      controlVariant.value,
    );
  });

  const steppersLocked = computed(() => {
    return Boolean(props.disabled || props.readonly);
  });

  const increment = (): boolean => {
    return props.onIncrement?.() !== false;
  };

  const decrement = (): boolean => {
    return props.onDecrement?.() !== false;
  };

  /**
   * A number input steps on the arrow keys by itself; any other input steps
   * through the callbacks, after the caller's own keydown handler, which can
   * cancel the step with `preventDefault()`.
   */
  const onKeydown = (event: KeyboardEvent) => {
    if (
      steppersLocked.value ||
      event.defaultPrevented ||
      attrs.type === "number"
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
  };

  const inputBind = computed(() => {
    const bind = mergePartBind(
      formField.inputBind.value,
      {},
      cn({
        "appearance:textfield [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none": true,
      }),
    );

    return mergeProps(bind, { onKeydown });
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
    isSplit: computed(() => stepper.value.isSplit),
    decrementIcon: computed(() => stepper.value.decrementIcon),
    incrementIcon: computed(() => stepper.value.incrementIcon),
    incrementFirst: computed(() => stepper.value.incrementFirst),
  };
}
