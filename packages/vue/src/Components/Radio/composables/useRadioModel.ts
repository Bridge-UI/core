// ** External Imports
import { isNil, isUndefined } from "es-toolkit/compat";
import {
  computed,
  getCurrentInstance,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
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
import { useModelEmit } from "@/Components/FormControl/composables/useModelEmit";
import type { RadioGroupContextValue } from "@/Components/FormControl/controlGroupInjectionKey";
import type { RadioOwnProps } from "@/Components/Radio/radio.types";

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
  const emitModel = useModelEmit<SelectValue>();

  let stopObserving: undefined | (() => void);

  const inputRef = ref<null | HTMLInputElement>(null);
  const uncontrolledChecked = ref(Boolean(props.defaultChecked));

  function isControlled() {
    const vnodeProps = instance?.vnode.props ?? {};

    return "modelValue" in vnodeProps || "model-value" in vnodeProps;
  }

  const selectedValue = computed(() => {
    if (group && !isUndefined(props.value)) {
      return group.value.value ?? undefined;
    }

    if (!isNil(model.value) && isControlled()) {
      return model.value;
    }

    if (uncontrolledChecked.value) {
      return props.value;
    }

    return undefined;
  });

  /**
   * Vue leaves the native state alone when the parent rejects the change.
   */
  function restoreChecked() {
    const value = selectedValue.value;

    if (inputRef.value) {
      inputRef.value.checked =
        !isNil(value) &&
        !isNil(props.value) &&
        selectValuesEqual(value, props.value);
    }
  }

  async function onChange(event: Event) {
    const target = event.target as HTMLInputElement;

    if (group && !isUndefined(props.value)) {
      if (!props.disabled) {
        emitModel(props.value);
        group.value.onSelect(props.value);
      }

      await nextTick();
      syncControlGroupRadios(target, group.value.value);

      return;
    }

    uncontrolledChecked.value = !isControlled();

    if (!isNil(props.value)) {
      model.value = props.value;
    }

    await nextTick();
    restoreChecked();
  }

  async function onDeselect() {
    if (group && !isUndefined(props.value)) {
      return;
    }

    uncontrolledChecked.value = false;

    await nextTick();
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
