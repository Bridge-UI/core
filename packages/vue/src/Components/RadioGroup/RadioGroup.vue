<script setup lang="ts">
// ** External Imports
import { isString } from "es-toolkit";
import { computed, provide, useAttrs, useId } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  getControlGroupName,
  mergeControlGroupDescriptionIds,
} from "@/Components/FormControl/controlGroup.utils";
import ControlGroupFrame from "@/Components/FormControl/ControlGroupFrame.vue";
import { RADIO_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import { useRadioGroup } from "@/Components/RadioGroup/composables/useRadioGroup";
import type {
  RadioGroupOwnProps,
  RadioGroupSlots,
} from "@/Components/RadioGroup/radioGroup.types";

const groupId = useId();
const attrs = useAttrs();

defineSlots<RadioGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<RadioGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
});

const model = defineModel<null | SelectValue>();

const { setValue, currentValue } = useRadioGroup(
  model,
  props.defaultValue ?? null,
);

const inputName = computed(() => {
  return getControlGroupName(props.name, groupId);
});

const ariaDescribedBy = computed(() => {
  return mergeControlGroupDescriptionIds(
    isString(attrs["aria-describedby"]) ? attrs["aria-describedby"] : undefined,
  );
});

const context = {
  ariaDescribedBy,
  name: inputName,
  value: currentValue,
  size: computed(() => props.size),
  color: computed(() => props.color),
  error: computed(() => props.error),
  variant: computed(() => props.variant),
  disabled: computed(() => props.disabled),
  readonly: computed(() => props.readonly),
  required: computed(() => props.required),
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
    :error="props.error"
    :disabled="props.disabled"
    :readonly="props.readonly"
    :required="props.required"
  >
    <slot />
  </ControlGroupFrame>
</template>
