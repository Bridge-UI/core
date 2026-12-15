<script setup lang="ts">
// ** External Imports
import { isString } from "es-toolkit";
import { computed, provide, ref, useAttrs, useId, useSlots } from "vue";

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
} from "@/Components/ControlGroup/controlGroup.utils";
import ControlGroupFrame from "@/Components/ControlGroup/ControlGroupFrame.vue";
import { SWITCH_GROUP_INJECTION_KEY } from "@/Components/ControlGroup/controlGroupInjectionKey";
import { useSwitchGroup } from "@/Components/SwitchGroup/composables/useSwitchGroup";
import type {
  SwitchGroupOwnProps,
  SwitchGroupSlots,
} from "@/Components/SwitchGroup/switchGroup.types";

const groupId = useId();
const attrs = useAttrs();
const externalSlots = useSlots();

defineSlots<SwitchGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SwitchGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
  variant: "default",
  hideErrorMessage: false,
  orientation: "vertical",
});

const model = defineModel<SelectValue[]>();

const registeredOptions = ref<ControlGroupOption[]>([]);

const { setValue, currentValue } = useSwitchGroup(
  model,
  props.defaultValue ?? [],
);

const inputName = computed(() => {
  return getControlGroupName(props.name, groupId);
});

const options = computed(() => {
  return registeredOptions.value;
});

const selected = computed(() => {
  return currentValue.value;
});

const showDescription = computed(() => {
  return (
    Boolean(props.description || externalSlots.description) && !props.error
  );
});

const showError = computed(() => {
  return Boolean(
    props.error && (props.errorMessage || externalSlots.errorMessage),
  );
});

const hasLegend = computed(() => {
  return Boolean(props.label || externalSlots.legend);
});

const ariaDescribedBy = computed(() => {
  return mergeControlGroupDescriptionIds(
    isString(attrs["aria-describedby"]) ? attrs["aria-describedby"] : undefined,
    showDescription.value ? `${groupId}-description` : undefined,
    showError.value ? `${groupId}-error` : undefined,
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
  classes: computed(() => props.classes),
  disabled: computed(() => props.disabled),
  readonly: computed(() => props.readonly),
  required: computed(() => props.required),
  customProps: computed(() => props.customProps),
  variant: computed(() => props.variant ?? "default"),
});
</script>

<template>
  <ControlGroupFrame
    v-bind="attrs"
    :group-id="groupId"
    :error="props.error"
    :label="props.label"
    :classes="props.classes"
    :columns="props.columns"
    :variant="props.variant"
    :disabled="props.disabled"
    :readonly="props.readonly"
    :required="props.required"
    :description="props.description"
    :orientation="props.orientation"
    :custom-props="props.customProps"
    :error-message="props.errorMessage"
    :hide-error-message="props.hideErrorMessage"
  >
    <template #legend v-if="hasLegend">
      <slot name="legend">{{ props.label }}</slot>
    </template>

    <template #description v-if="showDescription">
      <slot name="description">{{ props.description }}</slot>
    </template>

    <template #errorMessage v-if="showError">
      <slot name="errorMessage">{{ props.errorMessage }}</slot>
    </template>

    <slot />
  </ControlGroupFrame>
</template>
