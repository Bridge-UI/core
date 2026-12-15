<script setup lang="ts">
// ** External Imports
import { isString } from "es-toolkit";
import { computed, provide, useAttrs, useId, useSlots } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  getControlGroupName,
  mergeControlGroupDescriptionIds,
} from "@/Components/ControlGroup/controlGroup.utils";
import ControlGroupFrame from "@/Components/ControlGroup/ControlGroupFrame.vue";
import { RADIO_GROUP_INJECTION_KEY } from "@/Components/ControlGroup/controlGroupInjectionKey";
import { useRadioGroup } from "@/Components/RadioGroup/composables/useRadioGroup";
import type {
  RadioGroupOwnProps,
  RadioGroupSlots,
} from "@/Components/RadioGroup/radioGroup.types";

const groupId = useId();
const attrs = useAttrs();
const externalSlots = useSlots();

defineSlots<RadioGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<RadioGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
  variant: "default",
  hideErrorMessage: false,
  orientation: "vertical",
});

const model = defineModel<null | SelectValue>();

const { setValue, currentValue } = useRadioGroup(
  model,
  props.defaultValue ?? null,
);

const inputName = computed(() => {
  return getControlGroupName(props.name, groupId);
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

const context = {
  ariaDescribedBy,
  name: inputName,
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
  onSelect(value: SelectValue) {
    if (!props.disabled && !props.readonly) {
      setValue(value);
    }
  },
};

provide(RADIO_GROUP_INJECTION_KEY, context);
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
