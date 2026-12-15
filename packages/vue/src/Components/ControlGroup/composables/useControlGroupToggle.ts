// ** External Imports
import { isNumber, isString } from "es-toolkit";
import { isUndefined } from "es-toolkit/compat";
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type Ref,
} from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type {
  CheckboxGroupContextValue,
  SwitchGroupContextValue,
} from "@/Components/ControlGroup/controlGroupInjectionKey";

export function useControlGroupToggle(
  group: null | SwitchGroupContextValue | CheckboxGroupContextValue,
  props: { defaultChecked?: boolean; disabled?: boolean; value?: SelectValue },
  attrs: Record<string, unknown>,
  model: Ref<boolean | undefined>,
) {
  const uncontrolledChecked = ref(Boolean(props.defaultChecked));

  let registeredGroupValue: undefined | SelectValue;
  let unregisterGroupOption: undefined | (() => void);

  const groupValue = computed<undefined | SelectValue>(() => {
    if (isNumber(props.value) || isString(props.value)) {
      return props.value;
    }

    if (isNumber(attrs.value) || isString(attrs.value)) {
      return attrs.value;
    }

    return undefined;
  });

  const checked = computed(() => {
    if (group && !isUndefined(groupValue.value)) {
      return group.isSelected(groupValue.value);
    }

    return model.value ?? uncontrolledChecked.value;
  });

  function registerGroupOption() {
    const nextGroupValue = groupValue.value;

    const sameValue =
      !isUndefined(nextGroupValue) &&
      !isUndefined(registeredGroupValue) &&
      String(registeredGroupValue) === String(nextGroupValue);

    if (!sameValue) {
      unregisterGroupOption?.();
      unregisterGroupOption = undefined;
      registeredGroupValue = undefined;
    }

    if (group && !isUndefined(nextGroupValue)) {
      if (!unregisterGroupOption) {
        unregisterGroupOption = group.registerOption(
          nextGroupValue,
          Boolean(props.disabled),
        );
      } else {
        group.registerOption(nextGroupValue, Boolean(props.disabled));
      }

      registeredGroupValue = nextGroupValue;
    } else {
      unregisterGroupOption?.();
      registeredGroupValue = undefined;
      unregisterGroupOption = undefined;
    }
  }

  function onChange(event: Event) {
    const target = event.target as HTMLInputElement;

    if (group && !isUndefined(groupValue.value)) {
      group.onToggle(groupValue.value, target.checked);
      return;
    }

    model.value = target.checked;
    uncontrolledChecked.value = target.checked;
  }

  onMounted(registerGroupOption);

  watch([groupValue, () => props.disabled], registerGroupOption);

  onBeforeUnmount(() => {
    unregisterGroupOption?.();
  });

  return { checked, onChange, groupValue };
}
