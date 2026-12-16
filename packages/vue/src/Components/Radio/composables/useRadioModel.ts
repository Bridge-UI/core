// ** External Imports
import { isNil, isUndefined } from "es-toolkit/compat";
import {
  computed,
  getCurrentInstance,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type Ref,
} from "vue";

// ** Core Imports
import {
  selectValuesEqual,
  syncControlGroupRadios,
  type SelectValue,
} from "@bridge-ui/core/Domain";
import { observeRadioDeselect } from "@bridge-ui/core/Runtime";

// ** Local Imports
import type { RadioGroupContextValue } from "@/Components/FormControl/controlGroupInjectionKey";
import type { RadioOwnProps } from "@/Components/Radio/radio.types";

/**
 * The value the browser gives to a radio without one.
 */
export const NATIVE_RADIO_VALUE = "on";

/**
 * Holds the selected value of a radio, taken from its group when it has a
 * value, and keeps the native state in step with it.
 */
export function useRadioModel(
  group: null | Ref<RadioGroupContextValue>,
  props: RadioOwnProps,
  model: Ref<undefined | SelectValue>,
) {
  const instance = getCurrentInstance();

  let stopObserving: undefined | (() => void);

  /**
   * Whether the browser moved the selection to another radio with the same name
   * while the model of this one still holds its value.
   */
  const deselected = ref(false);
  const inputRef = ref<null | HTMLInputElement>(null);
  const uncontrolledChecked = ref(Boolean(props.defaultChecked));

  const ownValue = computed(() => {
    return props.value ?? NATIVE_RADIO_VALUE;
  });

  function isControlled() {
    const vnodeProps = instance?.vnode.props ?? {};

    return "modelValue" in vnodeProps || "model-value" in vnodeProps;
  }

  const selectedValue = computed(() => {
    if (group && !isUndefined(props.value)) {
      return group.value.value ?? undefined;
    }

    if (deselected.value) {
      return undefined;
    }

    if (!isNil(model.value) && isControlled()) {
      return model.value;
    }

    if (uncontrolledChecked.value) {
      return ownValue.value;
    }

    return undefined;
  });

  function getModelProp() {
    return instance?.props.modelValue;
  }

  // The local model does not change when the parent sets the value it holds.
  watch([model, getModelProp], ([value]) => {
    deselected.value = false;

    if (!isNil(value)) {
      uncontrolledChecked.value = false;
    }
  });

  /**
   * Vue leaves the native state alone when the parent rejects the change.
   */
  function restoreChecked() {
    const value = selectedValue.value;

    if (inputRef.value) {
      inputRef.value.checked =
        !isNil(value) && selectValuesEqual(value, ownValue.value);
    }
  }

  async function onChange(event: Event) {
    const target = event.target as HTMLInputElement;

    if (group && !isUndefined(props.value)) {
      if (!props.disabled) {
        group.value.onSelect(props.value);
      }

      await nextTick();
      syncControlGroupRadios(target, group.value.value);

      return;
    }

    deselected.value = false;

    if (isControlled()) {
      model.value = ownValue.value;

      // A bound model that stays empty, as in a wrapper without `v-model`.
      uncontrolledChecked.value = isUndefined(model.value);
    } else {
      uncontrolledChecked.value = true;

      // `defineModel` would not emit the same value again after a deselection.
      instance?.emit("update:modelValue", ownValue.value);
    }

    await nextTick();
    restoreChecked();
  }

  async function onDeselect(selected: HTMLInputElement) {
    if (group && !isUndefined(props.value)) {
      return;
    }

    // The selected radio may reject the change, and restores its state first.
    await nextTick();

    if (selected.checked) {
      deselected.value = true;
      uncontrolledChecked.value = false;
    }

    restoreChecked();
  }

  onMounted(() => {
    if (inputRef.value) {
      stopObserving = observeRadioDeselect(inputRef.value, onDeselect);
    }
  });

  onBeforeUnmount(() => {
    stopObserving?.();
  });

  return { inputRef, onChange, selectedValue };
}
