<script setup lang="ts">
// ** External Imports
import { isFunction, omit } from "es-toolkit/compat";
import { computed, useSlots } from "vue";

// ** Core Imports
import { activateControlCard } from "@bridge-ui/core/Runtime";

// ** Local Imports
import FormControlLabel from "@/Components/FormControl/FormControlLabel.vue";
import type { UseFormControlReturn } from "@/Components/FormControl/composables/useFormControl";
import type { FormControlSlots } from "@/Components/FormControl/formControl.types";
import { hasNamedSlot, hasSlotOrProp, isPropPresent } from "@/Utils";

defineSlots<FormControlSlots>();

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  field: UseFormControlReturn;
}>();

const slots = useSlots();

let activatingCard = false;

const api = computed((): UseFormControlReturn => {
  return {
    ...props.field,
    slots: {
      ...props.field.slots,
      ...slots,
    },
  };
});

function onClick(event: PointerEvent) {
  if (activatingCard) {
    return;
  }

  const rootBind = api.value.rootBind.value;
  if ("onClick" in rootBind && isFunction(rootBind.onClick)) {
    rootBind.onClick(event);
  }

  if (
    api.value.isCard.value &&
    !event.defaultPrevented &&
    !api.value.isDisabled.value &&
    !api.value.isReadonly.value &&
    event.currentTarget instanceof HTMLElement
  ) {
    activatingCard = true;
    try {
      activateControlCard(
        event.currentTarget,
        event.target,
        api.value.controlId.value,
      );
    } finally {
      activatingCard = false;
    }
  }
}
</script>

<template>
  <div
    v-on:click="onClick"
    v-bind="omit(api.rootBind.value, ['onClick'])"
    :data-invalid="api.invalidated.value || undefined"
    :aria-disabled="api.isDisabled.value || undefined"
    :aria-readonly="api.isReadonly.value || undefined"
  >
    <div v-bind="api.rowBind.value">
      <FormControlLabel :api="api" name="startLabel">
        <template #startLabel v-if="hasNamedSlot(slots, 'startLabel')">
          <slot name="startLabel" />
        </template>
      </FormControlLabel>

      <slot />

      <FormControlLabel :api="api" name="endLabel">
        <template #endLabel v-if="hasNamedSlot(slots, 'endLabel')">
          <slot name="endLabel" />
        </template>
      </FormControlLabel>
    </div>

    <p
      v-bind="api.descriptionBind.value"
      v-if="
        !api.hidesDescription.value &&
        hasSlotOrProp(slots, 'description', api.merged.value.description)
      "
    >
      <slot name="description" v-if="hasNamedSlot(slots, 'description')" />

      <template v-else-if="isPropPresent(api.merged.value.description)">
        {{ api.merged.value.description }}
      </template>
    </p>

    <p
      v-bind="api.errorMessageBind.value"
      v-if="!api.merged.value.hideErrorMessage"
      :aria-hidden="api.showErrorMessageContent.value ? undefined : true"
    >
      <template v-if="api.showErrorMessageContent.value">
        <slot name="errorMessage" v-if="hasNamedSlot(slots, 'errorMessage')" />

        <template v-else-if="isPropPresent(api.merged.value.errorMessage)">
          {{ api.merged.value.errorMessage }}
        </template>
      </template>
    </p>
  </div>
</template>
