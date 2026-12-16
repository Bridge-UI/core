<script setup lang="ts">
// ** External Imports
import { computed, useAttrs, useSlots, type FieldsetHTMLAttributes } from "vue";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import ControlGroupLegend from "@/Components/FormControl/ControlGroupLegend.vue";
import type { ControlGroupField } from "@/Components/FormControl/composables/useControlGroupField";
import type { ControlGroupSlots } from "@/Components/FormControl/controlGroup.types";
import { hasSlotOrProp } from "@/Utils";

const attrs = useAttrs();
const slots = useSlots();

defineSlots<ControlGroupSlots>();

defineOptions({ inheritAttrs: false });

defineProps<{
  disabled?: boolean;
  error?: boolean;
  field: ControlGroupField;
  groupName: string;
  readonly?: boolean;
  required?: boolean;
}>();

const ariaInvalid = computed(() => {
  return (attrs as FieldsetHTMLAttributes)["aria-invalid"];
});

const ariaRequired = computed(() => {
  return (attrs as FieldsetHTMLAttributes)["aria-required"];
});
</script>

<template>
  <fieldset
    v-bind="attrs"
    :disabled="disabled"
    :aria-invalid="error || ariaInvalid"
    :aria-describedby="field.describedBy"
    :data-bridge-control-group="groupName"
    :class="cn('min-w-0 border-0 p-0', attrs.class)"
    :aria-readonly="(attrs.role === 'radiogroup' && readonly) || undefined"
    :aria-required="(attrs.role === 'radiogroup' && required) || ariaRequired"
  >
    <ControlGroupLegend
      v-bind="field.legendProps"
      v-if="hasSlotOrProp(slots, 'label', field.label)"
    >
      <slot name="label">{{ field.label }}</slot>
    </ControlGroupLegend>

    <slot />

    <p v-if="field.showDescription" v-bind="field.descriptionBind">
      <slot name="description">{{ field.description }}</slot>
    </p>

    <p v-if="field.showErrorMessage" v-bind="field.errorMessageBind">
      <slot name="errorMessage">{{ field.errorMessage }}</slot>
    </p>
  </fieldset>
</template>
