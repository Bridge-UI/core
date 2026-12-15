<script setup lang="ts">
// ** External Imports
import { isString } from "es-toolkit";
import { computed, provide, ref, useAttrs, useId } from "vue";

// ** Core Imports
import {
  isControlGroupValueSelected,
  toggleControlGroupValue,
  type ControlGroupOption,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  getControlGroupName,
  mergeControlGroupDescriptionIds,
} from "@/Components/FormControl/controlGroup.utils";
import ControlGroupFrame from "@/Components/FormControl/ControlGroupFrame.vue";
import { SWITCH_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import { useSwitchGroup } from "@/Components/SwitchGroup/composables/useSwitchGroup";
import type {
  SwitchGroupOwnProps,
  SwitchGroupSlots,
} from "@/Components/SwitchGroup/switchGroup.types";

const groupId = useId();
const attrs = useAttrs();

defineSlots<SwitchGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SwitchGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
});

const model = defineModel<SelectValue[]>();

const registeredOptions = ref<ControlGroupOption[]>([]);

const { setValue, currentValue } = useSwitchGroup(
  model,
  props.defaultValue ?? [],
);

const selected = computed(() => {
  return currentValue.value;
});

const options = computed(() => {
  return registeredOptions.value;
});

const inputName = computed(() => {
  return getControlGroupName(props.name, groupId);
});

const ariaDescribedBy = computed(() => {
  return mergeControlGroupDescriptionIds(
    isString(attrs["aria-describedby"]) ? attrs["aria-describedby"] : undefined,
  );
});

function isSelected(value: SelectValue) {
  return isControlGroupValueSelected(selected.value, value);
}

function isOptionDisabled(value: SelectValue, disabled = false) {
  return props.disabled || disabled;
}

function registerOption(value: SelectValue, disabled: boolean) {
  const key = String(value);

  const option: ControlGroupOption = {
    value,
    disabled,
    label: String(value),
  };

  const index = registeredOptions.value.findIndex((registered) => {
    return String(registered.value) === key;
  });

  if (index < 0) {
    registeredOptions.value = [...registeredOptions.value, option];
  } else if (registeredOptions.value[index]?.disabled !== disabled) {
    const nextOptions = [...registeredOptions.value];
    nextOptions[index] = option;
    registeredOptions.value = nextOptions;
  }

  return () => {
    registeredOptions.value = registeredOptions.value.filter((registered) => {
      return String(registered.value) !== key;
    });
  };
}

function onToggle(value: SelectValue, checked: boolean) {
  if (props.disabled || props.readonly || isOptionDisabled(value)) {
    return;
  }

  if (checked !== isSelected(value)) {
    setValue(toggleControlGroupValue(selected.value, value, options.value));
  }
}

provide(SWITCH_GROUP_INJECTION_KEY, {
  onToggle,
  isSelected,
  registerOption,
  ariaDescribedBy,
  name: inputName,
  isOptionDisabled,
  value: currentValue,
  size: computed(() => props.size),
  color: computed(() => props.color),
  error: computed(() => props.error),
  variant: computed(() => props.variant),
  disabled: computed(() => props.disabled),
  readonly: computed(() => props.readonly),
  required: computed(() => props.required),
});
</script>

<template>
  <ControlGroupFrame
    v-bind="attrs"
    :error="props.error"
    :disabled="props.disabled"
    :readonly="props.readonly"
    :required="props.required"
  >
    <slot />
  </ControlGroupFrame>
</template>
