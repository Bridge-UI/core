<script setup lang="ts">
// ** External Imports
import { ref } from "vue";

// ** Local Imports
import { FORM_FIELD_CHROME_SLOT_NAMES } from "@/Components/FormField";
import { useNumberField } from "@/Components/NumberField/composables/useNumberField";
import type {
  NumberFieldEmits,
  NumberFieldOwnProps,
  NumberFieldSlots,
} from "@/Components/NumberField/numberField.types";
import { StepperField } from "@/Components/StepperField";
import { presentSlotNames, useOptionalModel } from "@/Utils";

defineSlots<NumberFieldSlots>();

defineOptions({ inheritAttrs: false });

const emit = defineEmits<NumberFieldEmits>();

const model = defineModel<null | number | undefined>();

const props = withDefaults(defineProps<NumberFieldOwnProps>(), {
  step: 1,
  hideErrorMessage: undefined,
  showDescriptionOnError: undefined,
});

const uncontrolledValue = ref<null | number | undefined>(props.defaultValue);

const value = useOptionalModel(model, uncontrolledValue);

const { stringModel, stepperFieldProps } = useNumberField(props, value, {
  onChange: (next) => emit("change", next),
});
</script>

<template>
  <StepperField
    v-model="stringModel"
    v-bind="{ ...$attrs, ...stepperFieldProps }"
  >
    <template
      #[name]="slotData"
      v-for="name in presentSlotNames(FORM_FIELD_CHROME_SLOT_NAMES, $slots)"
    >
      <slot :name="name" v-bind="slotData || {}" />
    </template>
  </StepperField>
</template>
